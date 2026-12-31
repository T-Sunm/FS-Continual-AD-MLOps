# 03 · Phục vụ model và giám sát

[Phần 01](../01-dvc/README.md) quản lý ảnh đầu vào. [Phần 02](../02-mlflow/README.md) đăng ký model và xuất bundle của champion. API mở trực tiếp `02-mlflow/runtime/outputs/deployment/bundle` khi khởi động. Có thể tắt MLflow UI sau khi export.

## Cài đặt và chạy

Từ root của bản clone, dùng Python 3.12 và Git. Nếu đã cài môi trường theo [README chính](../README.md#installation), chỉ cần kích hoạt lại trong terminal mới. Trên Linux dùng `source .venv/bin/activate`.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python pipeline.py all
python pipeline.py serve
```

Nếu đã có deployment, thay all bằng test để tránh tạo version mới. Mở terminal thứ hai tại root với cùng môi trường.

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
python shared/send.py --source 01-dvc/workspace/data/raw/validation/good --count 60
curl.exe -f http://127.0.0.1:8000/report -o normal.html
python shared/send.py --source 01-dvc/workspace/data/raw/validation/good --factor 1.8 --count 60
curl.exe -f http://127.0.0.1:8000/report -o drift.html
```

Mở hai file trong trình duyệt và so sánh phân phối brightness, score. POST /predict nhận bytes ảnh trực tiếp. HTTP 400 báo sai định dạng. GET /report trả 409 cho đến khi đủ 50 dự đoán hợp lệ. Sau đó API dùng 50 ảnh gần nhất. Tại /metrics/, ad_drift bằng -1 khi chờ, 0 khi chưa phát hiện thay đổi, 1 khi p-value KS dưới 0,01. Cảnh báo theo cửa sổ và nhãn flagged của từng ảnh có ý nghĩa khác nhau.

## Chạy kèm hệ thống quan sát

Dừng serve bằng Ctrl+C. Bật Docker với Linux containers, BuildKit và Compose v2.17+ rồi chạy từ root.

```powershell
python pipeline.py stack
docker compose -f 03-monitoring/05-drift/compose.yaml ps
```

Gửi lại ảnh. Mở Grafana /d/mvtec, xem request rate, độ trễ và ad_drift. Trong Explore chọn Loki, truy vấn `{job="detector"}`. Khi chạy serve cục bộ, mặc định chỉ in JSON ra terminal. Stack dùng Loki qua mạng Docker. Sau khi đổi model, chạy lại stack để nạp phiên bản mới.

Dừng bằng `docker compose -f 03-monitoring/05-drift/compose.yaml down`. Các bài bên dưới dùng bundle riêng nếu gọi Compose trực tiếp. Khi tích hợp hãy dùng pipeline.py stack để mount đúng bundle MLflow.

---

## Workshop reference · bài thực hành riêng

This module serves a versioned anomaly detection bundle (`bundle/`) behind FastAPI and layers production observability across five progressive stages using Prometheus, Grafana, Loki, and Evidently AI.

## Progressive Stages

Each directory uses the repository-level shared/ code and incrementally adds one observability capability:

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

## Prerequisites

- Complete the [monitoring virtual environment installation](../README.md#installation).
- Start Docker Desktop (or Docker Engine) with Linux containers for stages `02-metrics` through `05-drift`.
- Prepare a schema-compliant `bundle/` directory either from [`01-dvc`](../01-dvc/05-s3/README.md), [`02-mlflow`](../02-mlflow/README.md#bundle-schema), or by running `python demo.py` inside the chosen stage directory.
