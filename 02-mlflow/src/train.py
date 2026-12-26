"""Fit one detector. Only the DVC entry point writes workspace outputs."""
import argparse
import csv
import hashlib
import json
import os
import platform
import statistics
import subprocess
from importlib.metadata import version
from pathlib import Path
from tempfile import TemporaryDirectory
from time import perf_counter

import mlflow
import numpy as np
import yaml
from mlflow.data.code_dataset_source import CodeDatasetSource
from mlflow.data.meta_dataset import MetaDataset
from PIL import Image

from .detector import features, predict

ROOT = Path(__file__).resolve().parents[1]


def write_json(path, obj):
    path.write_text(json.dumps(obj, indent=2, allow_nan=False) + "\n", encoding="utf8", newline="\n")


def read_image(path, fn, *args):
    with Image.open(path) as image:
        return fn(image, *args)


def snapshot(root):
    raw = root / "data/raw"
    manifest = {p.relative_to(raw).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                for p in sorted(raw.rglob("*")) if p.is_file()}
    # Keep validation first (>=50 references). Never move a test image into training.
    seen = set()
    splits = {}
    for split in ("validation/good", "train/good", "test_public/good", "test_public/bad"):
        splits[split] = []
        for name, digest in manifest.items():
            if name.startswith(split + "/") and digest not in seen:
                splits[split].append(name)
                seen.add(digest)
    return manifest, splits


def log_split(context, names, manifest):
    files = {name: manifest[name] for name in names}
    digest = hashlib.sha256(json.dumps(files, sort_keys=True).encode()).hexdigest()
    source = CodeDatasetSource({"manifest": "manifest.json", "context": context})
    mlflow.log_input(MetaDataset(source, name=context, digest=digest[:32]), context=context)


def fit(raw, selected, validation, quantile):
    def build_center():
        return np.mean([read_image(raw / p, features) for p in selected], axis=0)

    center = build_center()
    durations = []
    for _ in range(5):
        start = perf_counter()
        build_center()
        durations.append(perf_counter() - start)

    rows = [read_image(raw / p, predict, center) for p in validation]
    scores = np.array([row["score"] for row in rows])
    metrics = dict(threshold=float(np.quantile(scores, quantile)),
                   val_score_mean=float(scores.mean()), val_score_std=float(scores.std()),
                   val_score_median=float(np.median(scores)),
                   fit_duration_sec=statistics.median(durations))
    return center, rows, metrics


def connect(root):
    mlflow.set_tracking_uri(os.getenv("MLFLOW_TRACKING_URI", "http://127.0.0.1:5000"))
    category = (root / "data/raw/category.txt").read_text(encoding="utf8").strip()
    if not os.getenv("MLFLOW_RUN_ID"):
        mlflow.set_experiment(f"mvtec-{category}")
    return category


def train(root, shots, quantile, *, output=None, sweep_id=None, replay=None):
    root = Path(root).resolve()
    category = connect(root)
    params = dict(shots=shots, quantile=quantile)
    with mlflow.start_run(run_name=f"{shots}-shot") as run, TemporaryDirectory() as tmp:
        work = Path(tmp)
        mlflow.log_params(params)
        git_sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
        dirty = subprocess.check_output(["git", "status", "--porcelain", "--", "src"], cwd=ROOT)
        mlflow.set_tag("source_dirty", str(bool(dirty)).lower())
        raw_hash = yaml.safe_load((root / "data/raw.dvc").read_text())["outs"][0]["md5"]
        mlflow.set_tags(dict(category=category, raw_dvc_hash=raw_hash, git_sha=git_sha,
                             python=platform.python_version(), final="false",
                             **{pkg: version(pkg) for pkg in ("mlflow", "numpy", "pillow", "dvc")}))
        if sweep_id:
            mlflow.set_tag("sweep_id", sweep_id)
        manifest, splits = snapshot(root)
        train_files = splits["train/good"]
        val = splits["validation/good"]
        if type(shots) is not int or not 1 <= shots <= len(train_files) or not 0 < quantile < 1:
            raise ValueError("Invalid shots or quantile")
        if len(val) < 50:
            raise ValueError("Need at least 50 unique validation images")
        selected = train_files[:shots]
        target = output or work
        target.mkdir(parents=True, exist_ok=True)
        write_json(target / "manifest.json", manifest)
        data_id = hashlib.sha256((target / "manifest.json").read_bytes()).hexdigest()
        mlflow.set_tag("data_id", data_id)
        log_split("training", selected, manifest)
        log_split("validation", val, manifest)
        center, rows, metrics = fit(root / "data/raw", selected, val, quantile)
        metrics.update(n_train_available=len(train_files), n_train_used=shots, n_validation=len(val))
        mlflow.log_metrics(metrics)
        bundle = target / "bundle"
        bundle.mkdir(exist_ok=True)
        model = dict(schema=1, category=category, data_id=data_id, run_id="local",
                     center=center.tolist(), threshold=metrics["threshold"], **params)
        write_json(bundle / "model.json", model)
        with (bundle / "reference.csv").open("w", newline="", encoding="utf8") as f:
            writer = csv.DictWriter(f, fieldnames=["brightness", "score"], lineterminator="\n")
            writer.writeheader()
            writer.writerows(rows)
        if output:
            write_json(output / "metrics.json", {k: v for k, v in metrics.items() if k != "fit_duration_sec"})
        write_json(work / "splits.json", splits)
        write_json(work / "selected_images.json", selected)
        (work / "params.yaml").write_text(yaml.safe_dump(params), encoding="utf8")
        mlflow.log_artifacts(str(work))
        if output:
            mlflow.log_artifact(str(target / "manifest.json"))
            mlflow.log_artifacts(str(bundle), "bundle")
        for path in (root / "data/raw.dvc", ROOT / "requirements.txt", ROOT / "src/detector.py",
                     ROOT / "src/train.py", ROOT / "src/compare.py", ROOT / "MLproject"):
            mlflow.log_artifact(str(path))
        mlflow.log_artifact(str(ROOT.parent / "01-dvc/requirements.txt"), "01-dvc")
        if (root / "dvc.lock").exists():
            mlflow.log_artifact(str(root / "dvc.lock"), "workspace_before_fit")
        if replay:
            original = mlflow.get_run(replay).data
            mlflow.set_tag("replay_of", replay)
            if original.tags["data_id"] != data_id or any(
                original.metrics[k] != v for k, v in metrics.items() if k != "fit_duration_sec"
            ) or any(original.params[k] != str(v) for k, v in params.items()):
                raise ValueError("Replay differs from the original snapshot, parameters or validation metrics")
            mlflow.set_tag("verified", "true")
        print(run.info.run_id, metrics)
        return run.info.run_id


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--workspace", type=Path, default=Path.cwd())
    parser.add_argument("--shots", type=int)
    parser.add_argument("--quantile", type=float)
    parser.add_argument("--replay")
    parser.add_argument("--dvc", action="store_true", help="Write outputs of the DVC fit stage")
    args = parser.parse_args()
    if args.dvc and (args.replay or args.shots is not None or args.quantile is not None):
        parser.error("--dvc uses only params.yaml")
    config = yaml.safe_load((args.workspace / "params.yaml").read_text())
    if args.replay:
        connect(args.workspace)
        config = mlflow.get_run(args.replay).data.params
        config = dict(shots=int(config["shots"]), quantile=float(config["quantile"]))
    if args.shots is not None:
        config["shots"] = args.shots
    if args.quantile is not None:
        config["quantile"] = args.quantile
    train(args.workspace, **config, output=args.workspace / "outputs" if args.dvc else None, replay=args.replay)
