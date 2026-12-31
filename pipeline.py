"""Local DVC -> MLflow registry -> FastAPI workflow."""
import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import sys

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "01-dvc/workspace"
ML = ROOT / "02-mlflow"
RUNTIME = ML / "runtime"
API = ROOT / "03-monitoring/05-drift"
DEPLOY = RUNTIME / "outputs/deployment"
os.environ.setdefault("MLFLOW_ENABLE_ARTIFACTS_PROGRESS_BAR", "false")
os.environ.setdefault("MLFLOW_DISABLE_TELEMETRY", "true")
os.environ.setdefault("DVC_NO_ANALYTICS", "1")


def run(folder, *args):
    subprocess.run([sys.executable, "-X", "utf8", *map(str, args)], cwd=folder, check=True)


def prepare(source, limit):
    DATA.mkdir(parents=True, exist_ok=True)
    if not (DATA / ".dvc").exists():
        run(DATA, "-m", "dvc", "init", "--no-scm")
    if not (DATA / "data/raw").exists():
        with TemporaryDirectory(dir=DATA) as tmp:
            run(tmp, ROOT / "01-dvc/prepare.py", source or "demo", "--limit", limit)
            (DATA / "data").mkdir(exist_ok=True)
            (Path(tmp) / "data/raw").rename(DATA / "data/raw")
    elif source or limit != 64:
        raise SystemExit("Snapshot already exists. Reuse without flags or archive 01-dvc/workspace first.")
    run(DATA, "-m", "dvc", "add", "data/raw")
    print("DVC snapshot ready:", DATA / "data/raw.dvc")


def tracking():
    RUNTIME.mkdir(parents=True, exist_ok=True)
    os.chdir(RUNTIME)
    uri = "sqlite:///" + (RUNTIME / "tracking.db").as_posix()
    os.environ.update(MLFLOW_TRACKING_URI=uri, MLFLOW_REGISTRY_URI=uri)
    return uri


def train():
    if not (DATA / "data/raw.dvc").is_file():
        raise SystemExit("Run python pipeline.py data first.")
    status = subprocess.check_output([sys.executable, "-m", "dvc", "status", "data/raw.dvc", "--json"], cwd=DATA)
    if json.loads(status):
        raise SystemExit("Snapshot changed. Review the files and run python pipeline.py data.")
    if not __debug__ or os.getenv("MLFLOW_RUN_ID"):
        raise SystemExit("Use normal Python without an inherited MLFLOW_RUN_ID.")
    tracking()
    sys.path.insert(0, str(ML))
    import mlflow
    import numpy as np
    import pandas as pd
    import yaml
    from src.train import train as fit, read_image
    from src.packaging import log_candidate
    from src.lifecycle import export_bundle
    from shared.detector import predict

    params = yaml.safe_load((ROOT / "01-dvc/05-s3/params.yaml").read_text())
    run_id = fit(DATA, **params)
    training = mlflow.get_run(run_id)
    state = mlflow.artifacts.load_dict(f"runs:/{run_id}/bundle/model.json")
    names = mlflow.artifacts.load_dict(f"runs:/{run_id}/splits.json")["validation/good"][:4]
    files = [DATA / "data/raw" / name for name in names]
    batch = pd.DataFrame({"image_base64": [base64.b64encode(p.read_bytes()).decode() for p in files]})
    name = "local-ad-" + state["category"]
    with mlflow.start_run(run_name="package-and-check") as evidence:
        mlflow.set_tag("training_run", run_id)
        uri = log_candidate(ML, run_id, batch)
        actual = mlflow.pyfunc.load_model(uri).predict(batch)
        expected = pd.DataFrame([read_image(p, predict, np.array(state["center"])) for p in files])
        expected["is_anomaly"] = (expected.score > state["threshold"]).astype("int64")
        pd.testing.assert_frame_equal(actual, expected)
        mlflow.log_metric("parity_images", len(files))
        selected = mlflow.register_model(uri, name)
    client = mlflow.MlflowClient()
    # Validate a complete candidate before changing the local alias or serving files.
    with TemporaryDirectory(dir=RUNTIME) as tmp:
        metadata = export_bundle(Path(tmp), client, name, selected, training,
                                 evidence.info.run_id, True, require_champion=False)
        candidate = Path(tmp) / "outputs/deployment"
        client.set_registered_model_alias(name, "champion", selected.version)
        if str(client.get_model_version_by_alias(name, "champion").version) != str(selected.version):
            raise RuntimeError("Champion changed during export")
        (DEPLOY / "bundle").mkdir(parents=True, exist_ok=True)
        for item in ("bundle/reference.csv", "bundle/model.json", "deployment.json"):
            (candidate / item).replace(DEPLOY / item)
    print("DEPLOYED", json.dumps(metadata))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", choices=["data", "train", "test", "all", "serve", "ui", "stack"])
    parser.add_argument("--source", help="Category directory for a new snapshot")
    parser.add_argument("--limit", type=int, default=64)
    args = parser.parse_args()
    if args.stage not in ("data", "all") and (args.source or args.limit != 64):
        parser.error("Only data and all accept snapshot options.")
    if args.stage in ("data", "all"):
        prepare(str(Path(args.source).resolve()) if args.source else None, args.limit)
    if args.stage in ("train", "all"):
        train()
    if args.stage == "ui":
        uri = tracking()
        run(RUNTIME, "-m", "mlflow", "ui", "--backend-store-uri", uri,
            "--host", "127.0.0.1", "--port", "5000")
    if args.stage in ("test", "serve", "all", "stack"):
        if not (DEPLOY / "deployment.json").exists():
            raise SystemExit("Run python pipeline.py train first.")
        os.environ["BUNDLE"] = str(DEPLOY / "bundle")
        if args.stage == "serve":
            os.environ.setdefault("LOKI", "")
            run(API, "-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", "8000")
        elif args.stage == "stack":
            os.environ["BUNDLE_DIR"] = "../../02-mlflow/runtime/outputs/deployment/bundle"
            subprocess.run(["docker", "compose", "up", "-d", "--build", "--force-recreate"], cwd=API, check=True)
        else:
            os.environ["CHECK_PIPELINE"] = "1"
            run(API, "-m", "unittest", "-b", "-q", "test_service", "test_pipeline")
            print("PASS: DVC -> MLflow -> Monitoring")


if __name__ == "__main__":
    main()
