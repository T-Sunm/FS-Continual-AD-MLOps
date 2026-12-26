"""Select a detector before looking at any public-test predictions."""
import argparse
from pathlib import Path
from uuid import uuid4

import mlflow
import numpy as np
import pandas as pd

from .detector import predict
from .train import connect, log_split, read_image, snapshot, train

RULE = "Lowest validation score std; within 5% prefer lower median fit time, then fewer shots."


def sweep(root):
    sweep_id = uuid4().hex
    for shots in (1, 4, 8):
        train(root, shots, 0.95, sweep_id=sweep_id)
    return sweep_id


def compare(root, sweep_id):
    category = connect(root)
    runs = mlflow.search_runs(
        experiment_names=[f"mvtec-{category}"],
        filter_string=f"tags.sweep_id = '{sweep_id}' AND attributes.status = 'FINISHED'",
    )
    if (len(runs) != 3 or set(runs["params.shots"]) != {"1", "4", "8"}
            or set(runs["params.quantile"]) != {"0.95"}
            or runs["tags.data_id"].nunique() != 1):
        raise ValueError("Expected one complete sweep on a single snapshot")
    table = runs[["run_id", "params.shots", "metrics.val_score_std",
                  "metrics.fit_duration_sec"]].copy()
    table.columns = ["run_id", "shots", "score_std", "fit_seconds"]
    table["eligible"] = table.score_std <= 1.05 * table.score_std.min()
    return table.sort_values(["eligible", "fit_seconds", "shots"], ascending=[False, True, True])


def evaluate_selected(root, sweep_id):
    table = compare(root, sweep_id)
    winner = table.iloc[0].run_id
    uri = f"runs:/{winner}/"
    model = mlflow.artifacts.load_dict(uri + "bundle/model.json")
    manifest, splits = snapshot(root)
    if manifest != mlflow.artifacts.load_dict(uri + "manifest.json"):
        raise ValueError("Dataset has changed since selection")
    if splits != mlflow.artifacts.load_dict(uri + "splits.json"):
        raise ValueError("Split membership changed since selection")
    if mlflow.get_run(winner).data.tags.get("final") == "true":
        return winner

    with mlflow.start_run(run_id=winner):
        mlflow.set_tag("selection_reason", RULE)
        mlflow.log_text(table.to_csv(index=False), "selection.csv")
        records = []
        center = np.array(model["center"])
        for label, split in enumerate(("test_public/good", "test_public/bad")):
            names = splits[split]
            if not names:
                raise ValueError(f"No unique images in {split}")
            for name in names:
                score = read_image(root / "data/raw" / name, predict, center)["score"]
                records.append((name, label, score, int(score > model["threshold"])))
        df = pd.DataFrame(records, columns=["image", "label", "score", "prediction"])
        log_split("testing", df.image, manifest)
        mlflow.models.evaluate(
            data=df[["label", "prediction"]], targets="label",
            predictions="prediction", model_type="classifier",
        )
        rates = df.groupby("label").prediction.mean()
        mlflow.log_metrics(dict(good_flag_rate=rates[0], bad_flag_rate=rates[1],
                                n_test_good=int((df.label == 0).sum()),
                                n_test_bad=int((df.label == 1).sum())))
        mlflow.log_text(df.to_csv(index=False), "test_predictions.csv")
        mlflow.set_tag("final", "true")
    return winner


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--workspace", type=Path, default=Path.cwd())
    args = parser.parse_args()
    batch = sweep(args.workspace)
    print(batch, RULE)
    print(compare(args.workspace, batch).to_string(index=False))
    winner = evaluate_selected(args.workspace, batch)
    print("Selected:", winner, mlflow.get_run(winner).data.metrics)
