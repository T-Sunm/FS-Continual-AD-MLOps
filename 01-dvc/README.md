# 01 — Data & Pipeline Versioning (DVC)

This module implements reproducible data management, model fitting, and artifact storage for [MVTec AD 2](https://www.mvtec.com/company/research/datasets/mvtec-ad-2) using Git and DVC.

![DVC module pipeline across stages 01 to 05](assets/pipeline.png)

The integrated pipeline writes a single snapshot to `01-dvc/workspace/data/`. [MLflow](../02-mlflow/README.md) reads the images and DVC pointer directly from this directory.

## Integrated Setup

Complete the [installation](../README.md#installation) and activate the Python 3.12 environment. Run these commands from the repository root.

```powershell
python pipeline.py data
python -m dvc --cd 01-dvc/workspace status data/raw.dvc
```

The first command initializes a local DVC workspace with `--no-scm` and records the snapshot. The default demo contains 64 images in each split and one `category.txt` file. Inspect `workspace/data/raw.dvc` for the directory hash, byte size, and file count. DVC should report that the data is up to date.

## Dataset Layout

For a real dataset, point `--source` at a single category directory on the first run.

```text
can/
├── train/good/        Normal images used to build the prototype
├── validation/good/   Normal images used to calibrate the threshold
├── test_public/good/  Normal evaluation images
└── test_public/bad/   Anomalous evaluation images
```

```powershell
python pipeline.py data --source "D:\mvtecad2\can" --limit 100
```

The importer selects up to the specified limit per split in sorted path order. Supported formats include PNG, JPEG, BMP, and TIFF. Keep at least 50 distinct validation images and enough unique training images for the configured number of shots.

> [!IMPORTANT]
> Archive the existing `workspace/` before changing sources. For intentional edits to an existing snapshot, review the changes before running `python pipeline.py data` again. This updates the DVC pointer.

Run `python pipeline.py train` to continue to [experiment tracking](../02-mlflow/README.md). The local workspace is ignored by Git. The exercises below show how to track pointers in Git and recover snapshots from remotes.

## Progressive Stages

The standalone exercises build on one another. Follow each guide to copy the stage and its shared dependencies into an isolated workspace.

| Stage | Directory | Capability Added |
| --- | --- | --- |
| 1 | [`01-git/`](01-git/README.md) | Git metadata pointers (`.dvc`) and local DVC cache checkout |
| 2 | [`02-data/`](02-data/README.md) | Bounded MVTec AD 2 category snapshot ingestion (`prepare.py`) |
| 3 | [`03-fit/`](03-fit/README.md) | Parameterized `dvc.yaml` pipeline, SHA-256 manifests, metrics, and serving bundle export |
| 4 | [`04-local/`](04-local/README.md) | Local filesystem DVC remote push, pull, and clean-clone reproduction |
| 5 | [`05-s3/`](05-s3/README.md) | Amazon S3 remote storage and automated execution (`run.ps1`) |

## Standalone Setup

Install the shared DVC virtual environment from the repository root before running any stage:

1. Create the virtual environment:

```powershell
python -m venv .venv-dvc
```

2. Install the pinned dependencies:

```powershell
./.venv-dvc/Scripts/python.exe -m pip install -r 01-dvc/requirements.txt
```

## Standalone Pipeline Outputs

Running `03-fit`, `04-local`, or `05-s3` produces a baseline bundle with `run_id=local`. These exercises use `raw/` inside the stage workspace.

| Artifact | Purpose |
| --- | --- |
| `raw.dvc` | DVC hash pointer for the input image snapshot |
| `dvc.lock` | Locked dependency, parameter, and output hashes for reproducibility |
| `manifest.json` | File-level SHA-256 manifest of `raw/` (hashed to produce `data_id`) |
| `metrics.json` | Public test evaluation rates (`good_flag_rate`, `bad_flag_rate`) |
| `bundle/model.json` | Schema v1 detector weights, threshold, parameters, and identity metadata |
| `bundle/reference.csv` | Normal validation `brightness,score` baseline for drift monitoring |
