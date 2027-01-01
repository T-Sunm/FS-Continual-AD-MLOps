# FS-Continual-AD-MLOps

An end-to-end MLOps workshop for few-shot visual anomaly detection on [MVTec AD 2](https://www.mvtec.com/company/research/datasets/mvtec-ad-2). Track an image dataset with DVC, register a detector in MLflow, and trace a FastAPI prediction back to its training run and dataset version.

![End-to-end pipeline across DVC, MLflow, and monitoring](assets/pipeline.png)

[Installation](#installation) · [Quick Start](#quick-start) · [Pipeline Commands](#pipeline-commands) · [Workshop Modules](#workshop-modules)

## Architecture

```mermaid
flowchart LR
    A["01 · DVC"] -->|Image snapshot and DVC hash| B["02 · MLflow"]
    B -->|Champion bundle| C["03 · FastAPI"]
    C --> D[Prometheus]
    C --> E[Loki]
    D --> F[Grafana]
    E --> F
    C --> G[Evidently]
```

| Directory | Responsibility | Output |
| --- | --- | --- |
| [01-dvc](01-dvc/README.md) | Prepare and version a single product category | Images and a DVC pointer |
| [02-mlflow](02-mlflow/README.md) | Train, package, verify, and register the detector | Champion bundle and deployment metadata |
| [03-monitoring](03-monitoring/README.md) | Serve predictions and monitor changes in incoming images | Metrics, logs, and drift reports |
| [shared](shared/README.md) | Keep image preparation and scoring consistent across modules | Reusable Python functions and workshop utilities |

The CPU baseline averages four normal training images to form a 16 × 16 grayscale prototype. An image is flagged if its mean absolute deviation from the prototype exceeds the 95th percentile of normal validation scores. Adjust these defaults in [params.yaml](01-dvc/05-s3/params.yaml).

## Installation

Use Python 3.12 and Git. The integrated workflow reads the current Git commit, so run it from a clone. The synthetic demo runs locally without a GPU, AWS credentials, or a separate tracking server.

```bash
git clone https://github.com/ThuanNaN/FS-Continual-AD-MLOps.git
cd FS-Continual-AD-MLOps
```

**Windows PowerShell**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

**Linux and macOS**

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Run the following commands from the repository root. Activate the same environment in each terminal. If PowerShell blocks activation, substitute `.\.venv\Scripts\python.exe` for `python`.

## Quick Start

### 1. Train and test the detector

```bash
python pipeline.py all
```

The first run generates 256 synthetic images, records the DVC snapshot, trains the detector, verifies PyFunc predictions, and publishes a local champion bundle. The integration tests finish with `PASS: DVC -> MLflow -> Monitoring`.

> [!NOTE]
> Each subsequent run records the current images and creates a new model version. To check an existing deployment without retraining, run `python pipeline.py test`.

### 2. Inspect the training run

```bash
python pipeline.py ui
```

Open [MLflow](http://127.0.0.1:5000), select **mvtec-demo**, and inspect the training parameters and validation metrics. Under **Models**, find the version of **local-ad-demo** assigned to the **champion** alias.

### 3. Serve and verify the model

In a second terminal, start the API.

```bash
python pipeline.py serve
```

Open [API documentation](http://127.0.0.1:8000/docs). Compare [the health response](http://127.0.0.1:8000/health) with `02-mlflow/runtime/outputs/deployment/deployment.json`.

| API field | Deployment field | Meaning |
| --- | --- | --- |
| `run_id` | `training_run` | MLflow run that trained the detector |
| `model_version` | `version` | Registered model version |
| `data_id` | `data_id` | SHA-256 digest of the image manifest |

### 4. Simulate drift

In a third terminal, send normal images and open the [drift report](http://127.0.0.1:8000/report).

```bash
python shared/send.py --source 01-dvc/workspace/data/raw/validation/good --count 60
```

Increase the brightness of the same images, then refresh the report and inspect `ad_drift` in [Prometheus metrics](http://127.0.0.1:8000/metrics/).

```bash
python shared/send.py --source 01-dvc/workspace/data/raw/validation/good --factor 1.8 --count 60
```

Stop the API and MLflow UI with Ctrl+C in their respective terminals.

## Pipeline Commands

[The pipeline entry point](pipeline.py) supports the following stages.

| Command | Behavior |
| --- | --- |
| `python pipeline.py data` | Create or update the DVC snapshot in `01-dvc/workspace/`. |
| `python pipeline.py train` | Check the snapshot, train a model, register a version, and export the bundle. |
| `python pipeline.py test` | Verify dataset identity, predictions, API errors, metrics, and drift reporting in process. |
| `python pipeline.py all` | Run `data`, `train`, and `test` in order. |
| `python pipeline.py ui` | Start the MLflow UI on port 5000. |
| `python pipeline.py serve` | Start FastAPI on port 8000. |
| `python pipeline.py stack` | Build and start FastAPI, Prometheus, Grafana, and Loki with Docker Compose. |

For real images, follow the [dataset layout](01-dvc/README.md#dataset-layout) and start with a fresh workspace.

```powershell
python pipeline.py all --source "D:\mvtecad2\can" --limit 100
```

## Workshop Modules

The individual exercises use separate environments and workspaces. Keep the repository-level `shared/` directory available. The linked guides cover setup, expected artifacts, and verification for each module.

| Stage | Data Versioning (`01-dvc`) | Serving & Monitoring (`03-monitoring`) |
| --- | --- | --- |
| 01 | [Git and DVC synchronization](01-dvc/01-git/README.md) | [Inference API with FastAPI](03-monitoring/01-api/README.md) |
| 02 | [MVTec AD 2 dataset snapshots](01-dvc/02-data/README.md) | [Prometheus metrics collection](03-monitoring/02-metrics/README.md) |
| 03 | [Reproducible DVC pipeline](01-dvc/03-fit/README.md) | [Grafana service dashboards](03-monitoring/03-dashboard/README.md) |
| 04 | [Local filesystem remote storage](01-dvc/04-local/README.md) | [Structured prediction logs with Loki](03-monitoring/04-logs/README.md) |
| 05 | [Amazon S3 remote and automation](01-dvc/05-s3/README.md) | [KS drift gauges and Evidently AI reports](03-monitoring/05-drift/README.md) |

For experiment tracking, model registration, retraining, and rollback, follow the [nine MLflow notebooks](02-mlflow/README.md#notebook-workflow) in order.

<details>
<summary>Install the standalone workshop environments on Windows</summary>

```powershell
python -m venv .venv-dvc
.\.venv-dvc\Scripts\python.exe -m pip install -r 01-dvc/requirements.txt
python -m venv .venv-mlflow
.\.venv-mlflow\Scripts\python.exe -m pip install -r 02-mlflow/requirements.txt
python -m venv .venv-monitor
.\.venv-monitor\Scripts\python.exe -m pip install -r 03-monitoring/05-drift/requirements.txt
```

</details>

## Operational Notes

- Stop the local API before starting the [Docker stack](03-monitoring/README.md#docker-compose). Both bind to port 8000.
- Restart the API after replacing a bundle. Run only one deployment writer at a time.
- The local workflow promotes a model after checking prediction parity and bundle integrity. Evaluate model quality separately before production use.
- Investigate drift alerts and review labels before retraining. The monitoring service does not trigger training automatically.
- Back up `01-dvc/workspace/` and `02-mlflow/runtime/` to preserve local data and model history. Git ignores both directories.
- Keep credentials outside Git and load MLflow packages only from trusted sources.
