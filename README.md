# FS-Continual-AD-MLOps

Phát hiện bất thường trên ảnh sản phẩm với ít ảnh mẫu bình thường. Dự án theo dõi một phiên bản dữ liệu từ lúc huấn luyện đến khi API trả dự đoán. Bạn có thể chạy bằng CPU với dữ liệu tổng hợp hoặc dùng một nhóm sản phẩm của [MVTec AD 2](https://www.mvtec.com/company/research/datasets/mvtec-ad-2).

**Chạy thử** — Xem [hướng dẫn cài đặt](#installation), sau đó chạy `python pipeline.py all` để kiểm tra cả ba phần.

## Luồng dữ liệu

```text
01-dvc/workspace/data/raw + raw.dvc
        │   ảnh và mã phiên bản DVC
        ▼
02-mlflow/src/train.py → MLflow Tracking → PyFunc → Registry @champion
        │   runtime/outputs/deployment/{deployment.json,bundle/}
        ▼
03-monitoring/05-drift → FastAPI → Prometheus + Grafana + Loki
        └── cửa sổ 50 ảnh → kiểm định KS và báo cáo Evidently
```

| Thành phần | Trách nhiệm và hướng dẫn |
| --- | --- |
| [01-dvc](01-dvc/README.md) | Chuẩn bị bốn tập ảnh, lưu snapshot vào cache DVC và kiểm tra thay đổi. Các bài riêng hướng dẫn Git, local remote và S3. |
| [02-mlflow](02-mlflow/README.md) | Đọc thẳng snapshot của phần 1, huấn luyện, lưu tham số, kiểm tra gói PyFunc, đăng ký và xuất phiên bản model. |
| [03-monitoring](03-monitoring/README.md) | Đọc bundle của phần 2, dự đoán, đo độ trễ, ghi log và phát hiện thay đổi phân phối ảnh. |
| [shared](shared/README.md) | Dùng chung hàm đọc ảnh, tính điểm, chuẩn bị dữ liệu, baseline và công cụ tạo lưu lượng. |
| [pipeline.py](pipeline.py) | Điều phối bằng Python ở root. Các bài thực hành cũ có thể chạy riêng. |

Mỗi ảnh được chuyển sang thang xám, thu về 16 × 16 và chuẩn hóa về [0, 1]. Trung bình của 4 ảnh tốt tạo vector mẫu 256 phần tử. Điểm bất thường là trung bình độ lệch tuyệt đối so với mẫu. API đánh dấu ảnh khi điểm vượt phân vị 95% của điểm validation. Đây là baseline phục vụ thực hành. Việc kiểm tra gói model chỉ xác nhận kết quả suy luận khớp nhau. Cần đánh giá chất lượng trên dữ liệu thực trước khi triển khai.

## Installation

Dùng **Python 3.12**, Git và một bản clone có thư mục `.git`. Cần Internet để cài thư viện lần đầu. Chạy từ thư mục chứa `pipeline.py`. Một môi trường ảo dùng cho cả ba phần trong luồng tích hợp.

### Windows PowerShell

```powershell
git clone https://github.com/ThuanNaN/FS-Continual-AD-MLOps.git
Set-Location FS-Continual-AD-MLOps
```

Nếu đã có repo, mở đúng thư mục đang chứa bản tích hợp và bỏ qua lệnh clone. Khi thử bản sửa chưa push, dùng chính thư mục đã sửa.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe pipeline.py all
```

### Linux hoặc macOS

```bash
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python pipeline.py all
```

Các lệnh tiếp theo dùng `python` của môi trường trên. Kích hoạt bằng `.\.venv\Scripts\Activate.ps1` hoặc `source .venv/bin/activate` trong từng terminal. Nếu PowerShell chặn script, gọi trực tiếp `.\.venv\Scripts\python.exe` thay cho `python`.

## Chạy và kiểm tra

| Lệnh từ root | Kết quả |
| --- | --- |
| `python pipeline.py data` | Lần đầu tạo 64 ảnh mỗi tập và chạy DVC add. Lần sau ghi nhận dữ liệu hiện có. |
| `python pipeline.py train` | Từ chối snapshot thay đổi chưa ghi nhận. Tạo run, so sánh 4 dự đoán, đăng ký phiên bản mới, gán alias champion và xuất bundle. |
| `python pipeline.py test` | Kiểm tra hash, định danh, ảnh tốt/lỗi, HTTP 400, 409, metrics và báo cáo HTML. Không cần mở server. |
| `python pipeline.py all` | Chạy lần lượt data, train, test. Kết thúc bằng `PASS: DVC -> MLflow -> Monitoring`. Mỗi lần chạy lại tạo phiên bản mới. |
| `python pipeline.py ui` | Mở [MLflow](http://127.0.0.1:5000) trên SQLite của project. |
| `python pipeline.py serve` | Mở [FastAPI](http://127.0.0.1:8000/docs) ở terminal khác. |
| `python pipeline.py stack` | Thay cho serve khi cần Docker Desktop hoặc Engine chạy Linux containers, BuildKit và Compose v2.17+. Dựng lại API, Prometheus, Grafana, Loki. |

Kiểm tra `GET /health` với `02-mlflow/runtime/outputs/deployment/deployment.json`. Giá trị `run_id` phải khớp `training_run`, `model_version` khớp `version` và `data_id` phải trùng. Sau khi train lại, khởi động lại API hoặc chạy lại stack để nạp model mới. Chỉ chạy một tiến trình ghi deployment tại một thời điểm.

## Dữ liệu thật và huấn luyện lại

Xem [cấu trúc dữ liệu](01-dvc/README.md). Với workspace mới, dùng `python pipeline.py all --source "D:/mvtec/apple" --limit 100`. Để thay dataset, lưu trữ hoặc đổi tên toàn bộ `01-dvc/workspace` trước. Lệnh train đọc [params.yaml](01-dvc/05-s3/params.yaml). Giữ tối thiểu 50 ảnh validation khác nhau.

Khi phát hiện drift, kiểm tra ảnh, điều kiện ánh sáng và nhãn. Chỉ đưa dữ liệu đã duyệt vào snapshot mới, chạy lại quy trình rồi so sánh phiên bản trong MLflow. Cảnh báo không tự động kích hoạt training. Luồng local tự chọn phiên bản vừa qua kiểm tra tương thích. Bài so sánh chất lượng, promotion và rollback nằm trong notebook 05–06.

## Các bài thực hành độc lập

Các thư mục số bên trong từng phần hướng dẫn từng kỹ thuật. Chúng dùng workspace và môi trường riêng. Giữ thư mục `shared/` khi sao chép bài thực hành. Cài theo nhu cầu từ root.

```powershell
python -m venv .venv-dvc
.\.venv-dvc\Scripts\python.exe -m pip install -r 01-dvc/requirements.txt
python -m venv .venv-mlflow
.\.venv-mlflow\Scripts\python.exe -m pip install -r 02-mlflow/requirements.txt
python -m venv .venv-monitor
.\.venv-monitor\Scripts\python.exe -m pip install -r 03-monitoring/05-drift/requirements.txt
```

Dữ liệu, cache DVC, SQLite và model tích hợp được lưu cục bộ và bỏ qua trong Git. Sao lưu cả workspace và runtime nếu cần giữ lịch sử. Giữ thông tin AWS trong profile cục bộ, tránh commit khóa hoặc file .env. Chỉ nạp gói MLflow từ nguồn tin cậy. Các dịch vụ demo được bind vào loopback.
