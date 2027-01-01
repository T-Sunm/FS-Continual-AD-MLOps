# 03 — Model Serving & Observability (Monitoring)

[DVC](../01-dvc/README.md) records the dataset version. [MLflow](../02-mlflow/README.md) exports the champion model and validation scores. FastAPI loads both files from `02-mlflow/runtime/outputs/deployment/bundle/` at startup and can continue serving after the MLflow UI stops.

![Monitoring stack built up across stages 01 to 05](assets/pipeline.png)

## Integrated Setup

Complete the [installation](../README.md#installation) and activate the Python 3.12 environment. Run these commands from the repository root.

```bash
python pipeline.py all
python pipeline.py serve
```

If a deployment already exists, replace `all` with `test` to keep the current model version. Open [the health endpoint](http://127.0.0.1:8000/health) and verify the returned model and dataset identifiers.

## Compare Normal and Shifted Traffic

Open a second PowerShell terminal and activate the same environment.

```powershell
python shared/send.py --source 01-dvc/workspace/data/raw/validation/good --count 60
curl.exe -f http://127.0.0.1:8000/report -o normal.html

python shared/send.py --source 01-dvc/workspace/data/raw/validation/good --factor 1.8 --count 60
curl.exe -f http://127.0.0.1:8000/report -o drift.html
```

Open both reports and compare the brightness and anomaly score distributions. The `flagged` field describes one image. The `ad_drift` gauge compares the latest 50 predictions with the validation reference using a two-sample Kolmogorov–Smirnov test.

| Signal | Interpretation |
| --- | --- |
| HTTP 400 on `POST /predict` | Send raw image bytes in a supported format. |
| HTTP 409 on `GET /report` | The service needs 50 valid predictions before generating a report. |
| `ad_drift = -1` | The observation window is still filling. |
| `ad_drift = 0` | The test did not detect a shift at the configured significance level. |
| `ad_drift = 1` | The feature distribution has shifted (p-value below 0.01). Investigate before retraining. |

## Docker Compose

Stop the local API with Ctrl+C. Use Linux containers, BuildKit, and Docker Compose v2.17 or later for the shared build context.

```bash
python pipeline.py stack
docker compose -f 03-monitoring/05-drift/compose.yaml ps
```

Send traffic again, check [Prometheus targets](http://127.0.0.1:9090/targets), and open the [Grafana dashboard](http://127.0.0.1:3000/d/mvtec). In **Explore**, select Loki and query `{job="detector"}`. Local serving prints JSON to the terminal. The Compose stack also sends events to Loki.

Run `python pipeline.py stack` again after deploying a new version. To stop the stack, run the following command.

```bash
docker compose -f 03-monitoring/05-drift/compose.yaml down
```

## Progressive Stages

Each standalone stage adds one capability. Running Compose directly uses the local stage bundle by default.

| Stage | Directory | Services Included | Capability Added |
| --- | --- | --- | --- |
| 1 | [`01-api/`](01-api/README.md) | FastAPI (local Uvicorn) | `/health` and `/predict` endpoints with bundle schema validation |
| 2 | [`02-metrics/`](02-metrics/README.md) | FastAPI + Prometheus | `/metrics/` exposition for request rate, latency histograms, and score histograms |
| 3 | [`03-dashboard/`](03-dashboard/README.md) | FastAPI + Prometheus + Grafana | Provisioned Grafana datasource and service dashboard |
| 4 | [`04-logs/`](04-logs/README.md) | FastAPI + Prometheus + Grafana + Loki | Structured JSON prediction logs shipped to Loki with failure counter |
| 5 | [`05-drift/`](05-drift/README.md) | Full stack + SciPy + Evidently AI | Rolling 50-request KS drift gauges (`ad_drift`) and HTML `/report` endpoint |

## Service Endpoints & Local Ports

All Docker Compose bindings are restricted to `127.0.0.1`:

| Service | Local URL | Purpose |
| --- | --- | --- |
| Inference API | `http://127.0.0.1:8000` | `/health`, `/predict`, `/metrics/`, `/report`, `/docs` |
| Prometheus | `http://127.0.0.1:9090` | Metric scraping, target status, and PromQL queries |
| Grafana | `http://127.0.0.1:3000` | Provisioned dashboard (`/d/mvtec`) and LogQL Explore |
| Loki | `http://127.0.0.1:3100` | Structured log aggregation (`/ready`) |

## Standalone Prerequisites

- Complete the [monitoring virtual environment installation](../README.md#installation).
- Start Docker Desktop (or Docker Engine) with Linux containers for stages `02-metrics` through `05-drift`.
- Prepare a schema-compliant `bundle/` directory either from [`01-dvc`](../01-dvc/05-s3/README.md), [`02-mlflow`](../02-mlflow/README.md#bundle-schema), or by running `python demo.py` inside the chosen stage directory.
