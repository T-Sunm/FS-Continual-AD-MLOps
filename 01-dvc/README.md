# 01 · Quản lý dữ liệu bằng DVC

Phần đầu tạo snapshot cố định cho một nhóm sản phẩm. MLflow đọc trực tiếp thư mục này nên cả quá trình huấn luyện và kiểm tra API cùng dùng một phiên bản ảnh.

## Cài đặt và chạy

Từ root của bản clone, dùng Python 3.12 và Git. Nếu đã cài môi trường theo [README chính](../README.md#installation), chỉ cần kích hoạt lại trong terminal mới. Trên Linux dùng `source .venv/bin/activate`.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python pipeline.py data
python -m dvc --cd 01-dvc/workspace status data/raw.dvc
```

Lần đầu lệnh data khởi tạo DVC local với `--no-scm`, tạo dữ liệu tổng hợp và ghi pointer `workspace/data/raw.dvc`. Mở file này để xem md5 của thư mục, dung lượng và số file. Bản demo mặc định gồm 256 ảnh và category.txt. Sau khi add, trạng thái DVC phải sạch. Pointer và cache của demo nằm trong workspace bị Git bỏ qua. Các bài bên dưới hướng dẫn phiên bản hóa pointer bằng Git và đưa dữ liệu lên remote.

## Đưa dữ liệu thật vào

Ở lần tạo đầu tiên, thay lệnh data bằng `python pipeline.py data --source "D:/mvtec/apple" --limit 100`. Thư mục nguồn cần có bố cục sau.

```text
apple/
  train/good/        ảnh bình thường để tạo mẫu
  validation/good/   ảnh bình thường để đặt ngưỡng và đo drift
  test_public/good/  ảnh bình thường để kiểm tra
  test_public/bad/   ảnh có lỗi để kiểm tra
```

Script chọn tối đa limit file mỗi tập theo thứ tự tên và sao chép vào `workspace/data/raw`. Giữ ít nhất 50 ảnh validation khác nhau và đủ ảnh train sau khi loại trùng. Có thể dùng PNG, JPG, JPEG, BMP hoặc TIFF. Dùng tên nhóm sản phẩm đơn giản, ví dụ apple hoặc metal_part.

Nếu đổi nguồn, đổi tên workspace cũ trước để giữ cache. Nếu chủ động sửa ảnh trong snapshot, xem lại thay đổi trước khi chạy `python pipeline.py data` để cập nhật pointer. Chạy tiếp [phần 02](../02-mlflow/README.md) bằng `python pipeline.py train`. Các bài 03–05 bên dưới còn hỗ trợ train baseline riêng, sử dụng raw/ ở thư mục bài và run_id local.

---

## Workshop reference · bài thực hành riêng

This module implements reproducible data management, model fitting, and artifact storage for [MVTec AD 2](https://www.mvtec.com/company/research/datasets/mvtec-ad-2) using Git and DVC.

## Progressive Stages

Each directory uses the repository-level shared/ code and builds on the previous stage:

| Stage | Directory | Capability Added |
| --- | --- | --- |
| 1 | [`01-git/`](01-git/README.md) | Git metadata pointers (`.dvc`) and local DVC cache checkout |
| 2 | [`02-data/`](02-data/README.md) | Bounded MVTec AD 2 category snapshot ingestion (`prepare.py`) |
| 3 | [`03-fit/`](03-fit/README.md) | Parameterized `dvc.yaml` pipeline, SHA-256 manifests, metrics, and serving bundle export |
| 4 | [`04-local/`](04-local/README.md) | Local filesystem DVC remote push, pull, and clean-clone reproduction |
| 5 | [`05-s3/`](05-s3/README.md) | Amazon S3 remote storage and automated execution (`run.ps1`) |

## Prerequisites

Install the shared DVC virtual environment from the repository root before running any stage:

1. Create the virtual environment:

```powershell
python -m venv .venv-dvc
```

2. Install the pinned dependencies:

```powershell
./.venv-dvc/Scripts/python.exe -m pip install -r 01-dvc/requirements.txt
```

## Outputs for Downstream Stages

Running `03-fit`, `04-local`, or `05-s3` produces the following standalone artifacts compatible with [`02-mlflow`](../02-mlflow/README.md) and [`03-monitoring`](../03-monitoring/README.md):

| Artifact | Purpose |
| --- | --- |
| `raw.dvc` | DVC hash pointer for the input image snapshot |
| `dvc.lock` | Locked dependency, parameter, and output hashes for reproducibility |
| `manifest.json` | File-level SHA-256 manifest of `raw/` (hashed to produce `data_id`) |
| `metrics.json` | Public test evaluation rates (`good_flag_rate`, `bad_flag_rate`) |
| `bundle/model.json` | Schema v1 detector weights, threshold, parameters, and identity metadata |
| `bundle/reference.csv` | Normal validation `brightness,score` baseline for drift monitoring |
