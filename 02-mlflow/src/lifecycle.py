"""Supporting computations for the MLflow lifecycle notebook."""

import base64
import json
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

import matplotlib.pyplot as plt
import mlflow
import numpy as np
import pandas as pd
from PIL import Image

from .detector import predict
from .drift import replacement_pairs
from .train import snapshot, train


def prepare_search(root, manifests, runs, client):
    evidence_run = runs[1].info.run_id
    fresh = pd.DataFrame(replacement_pairs(*manifests))
    dev = fresh.query("split == 'dev'")
    manifest, splits = snapshot(root)
    assert manifest == manifests[1], "Restore Dataset V2 before the sweep."
    digest = runs[1].data.tags["raw_dvc_hash"]
    assert (root.parent / "shared/detector.py").read_text(encoding="utf8") == mlflow.artifacts.load_text(
        f"runs:/{evidence_run}/detector.py")
    experiment_id = runs[1].info.experiment_id
    assert mlflow.get_experiment_by_name("mvtec-demo").experiment_id == experiment_id
    group = f"lighting-search-{digest}"
    return fresh, splits, digest, experiment_id, group


def development_metrics(run_id, dev, data_id):
    state = mlflow.artifacts.load_dict(f"runs:/{run_id}/bundle/model.json")
    assert state["data_id"] == data_id
    flags = []
    for value in dev.dimmed:
        with Image.open(BytesIO(base64.b64decode(value))) as im:
            score = predict(im, np.asarray(state["center"]))["score"]
        flags.append(score > state["threshold"])
    flags = np.array(flags)
    return {"Recall": flags[dev.label == 1].mean(), "FPR": flags[dev.label == 0].mean()}


def track_grid(client, experiment_id, root, digest, group, dev, data_id, grid):
    for shots, quantile in grid:
        query = (f"tags.raw_dvc_hash = '{digest}' AND params.shots = '{shots}' "
                 f"AND params.quantile = '{quantile}'")
        found = client.search_runs([experiment_id], filter_string=query)
        if len(found) > 1 or (found and found[0].info.status != "FINISHED"):
            raise ValueError(f"Review matching runs for {shots}, {quantile}.")
        rid = found[0].info.run_id if found else train(root, shots, quantile, sweep_id=group)
        metrics = development_metrics(rid, dev, data_id)
        client.set_tag(rid, "lighting_search", group)
        stored = client.get_run(rid).data.metrics
        for metric, value in metrics.items():
            key = "dev_" + metric.lower()
            if key not in stored:
                client.log_metric(rid, key, float(value))
            else:
                assert stored[key] == value


def plot_comparison(scores, limits):
    numbers = scores.Version.unique()
    plt.rcParams.update({"font.family": "serif", "font.serif": ["Times New Roman", "DejaVu Serif"],
                         "figure.dpi": 115, "font.size": 13})
    fig, axes = plt.subplots(1, 2, figsize=(10, 4.2))
    fig.subplots_adjust(top=.79, bottom=.14, left=.07, right=.98, wspace=.20)
    for ax, metric, target in zip(axes, ["Recall", "FPR"], [limits["min_recall"], limits["max_fpr"]]):
        for i, color in enumerate(["#28568B", "#27805D"]):
            values = scores.loc[scores.Version == str(numbers[i]), metric] * 100
            bars = ax.bar(np.arange(2) + (i-.5)*.36, values, .34, color=color, label=f"Version {numbers[i]}")
            for bar, value in zip(bars, values):
                inside = value > 12
                ax.text(bar.get_x() + bar.get_width()/2, value - (7 if metric == "FPR" else 12) if inside else value + 5,
                        f"{value:.1f}%", ha="center", va="center", fontsize=12,
                        color="white" if inside else "#172333", weight="bold")
        ax.set_xticks([0, 1], ["Original", "Dimmed"])
        ax.set(ylim=(0, 110), yticks=range(0,101,20))
        ax.set_title("Recall (%)" if metric == "Recall" else "False positive rate (%)", weight="bold")
        ax.spines[["top", "right"]].set_visible(False)
        ax.text(1.45, 100*target, f"{target:.0%}", va="center", color="#A02431", fontsize=11)
        ax.set_xlim(-.55, 1.74)
        ax.hlines(100*target, .6, 1.4, colors="#B52C38", linestyles="--", lw=1.5)
    fig.legend(*axes[0].get_legend_handles_labels(), loc="upper center", ncol=2, frameon=False)
    return fig


def export_bundle(root, client, name, selected, run, evidence_run, passed, *, require_champion=True):
    source = f"runs:/{run.info.run_id}/bundle/"
    state = mlflow.artifacts.load_dict(source + "model.json")
    package = Path(mlflow.artifacts.download_artifacts(artifact_uri=selected.source))
    assert state == json.loads((package / "artifacts/model.json").read_text(encoding="utf8"))
    assert state["data_id"] == run.data.tags["data_id"]
    assert state["threshold"] == run.data.metrics["threshold"]
    assert state["schema"] == 1 and state["category"] == run.data.tags["category"]
    center = np.asarray(state["center"])
    assert center.shape == (256,) and ((center >= 0) & (center <= 1)).all()
    assert 0 <= state["threshold"] <= 1

    reference = Path(mlflow.artifacts.download_artifacts(artifact_uri=source + "reference.csv"))
    values = pd.read_csv(reference)[["brightness", "score"]]
    assert len(values) == run.data.metrics["n_validation"] and len(values) >= 50
    assert np.isfinite(values.to_numpy()).all()
    assert np.isclose(values.score.quantile(state["quantile"]), state["threshold"])

    output = root / "outputs/deployment"
    bundle = output / "bundle"
    metadata = {"model": name, "version": selected.version, "source": selected.source,
                "training_run": run.info.run_id, "data_id": state["data_id"],
                "dvc_hash": run.data.tags["raw_dvc_hash"], "evidence_run": evidence_run,
                "purpose": "monitoring", "promotion_passed": passed}
    if require_champion:
        assert client.get_model_version_by_alias(name, "champion").source == selected.source
    bundle.mkdir(parents=True, exist_ok=True)
    state["run_id"] = run.info.run_id
    state["model_version"] = str(selected.version)
    (bundle / "model.json").write_text(json.dumps(state, indent=2), encoding="utf8")
    (bundle / "reference.csv").write_bytes(reference.read_bytes())
    (output / "deployment.json").write_text(json.dumps(metadata, indent=2), encoding="utf8")
    print("Bundle", bundle.relative_to(root), "| Reference images", len(values))
    return metadata


def save_decision(client, limits, run_id, versions, checks, scores, fig, grid=None):
    number = versions[1].version
    folder = f"lifecycle/v1-vs-v{number}"
    decision = {"sources": [v.source for v in versions], "criteria": limits, "checks": checks,
                "selected_version": number if all(checks.values()) else versions[0].version}
    existing = {f.path for f in client.list_artifacts(run_id, folder)}
    if f"{folder}/decision.json" in existing:
        assert mlflow.artifacts.load_dict(f"runs:/{run_id}/{folder}/decision.json") == decision
    with TemporaryDirectory() as tmp:
        path = Path(tmp)
        scores.to_csv(path / "comparison.csv", index=False)
        fig.savefig(path / "comparison.png", dpi=180, bbox_inches="tight")
        (path / "decision.json").write_text(json.dumps(decision, indent=2), encoding="utf8")
        if grid is not None:
            grid.to_csv(path / "development.csv", index=False)
        for file in path.iterdir():
            if f"{folder}/{file.name}" not in existing:
                client.log_artifact(run_id, str(file), artifact_path=folder)
    return folder
