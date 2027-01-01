# Từ quản lý thực nghiệm đến chia sẻ mô hình với MLflow trong MLOps

## Mục lục

1. [Giới thiệu](#gioi-thieu)
2. [Quản lý thực nghiệm](#thuc-nghiem)
3. [Quản lý mô hình](#mo-hinh)
4. [Triển khai MLflow tập trung](#trien-khai)

<a name="gioi-thieu"></a>

# 1. Giới thiệu

Với cùng một bài toán Machine Learning, việc thay đổi tham số hoặc dữ liệu huấn luyện có thể dẫn đến những kết quả khác nhau. Khi số lượng thực nghiệm tăng lên, chúng ta gặp khó khăn trong việc so sánh kết quả và xác định cấu hình tương ứng với từng mô hình.

Để giải quyết vấn đề này, chúng ta có thể sử dụng **MLflow**, nền tảng mã nguồn mở hỗ trợ quản lý vòng đời mô hình Machine Learning. Kết hợp với Git và DVC, MLflow cho phép chúng ta theo dõi các lần thực nghiệm, truy xuất nguồn gốc và quản lý các phiên bản mô hình trước khi triển khai.

[![Git quản lý mã nguồn, DVC quản lý dữ liệu, MLflow theo dõi các Run và phiên bản mô hình](assets/figures/01-mlflow-in-mlops.png)](assets/figures/01-mlflow-in-mlops.pdf)

*Hình 1. Vai trò của Git, DVC và MLflow trong quy trình MLOps.*

Trong bài viết này, chúng ta tiếp tục với bài toán phát hiện bất thường trên ảnh sản phẩm ở bài DVC. Từ pipeline đã xây dựng, chúng ta sẽ tích hợp MLflow để quản lý thực nghiệm, lựa chọn mô hình phù hợp và chia sẻ mô hình giữa các thành viên trong nhóm.

## Yêu cầu chuẩn bị

Trước khi thực hành, chúng ta cần chuẩn bị các công cụ sau. Bạn có thể tham khảo hướng dẫn cài đặt trong tài liệu chính thức của từng công cụ.

- **Python 3.12 và uv** để thiết lập môi trường thực hành và cài đặt các thư viện của dự án.
- **DVC và MLflow** để quản lý phiên bản dữ liệu, theo dõi thực nghiệm và quản lý mô hình.
- **Docker và Docker Compose** để triển khai MLflow Tracking Server cùng PostgreSQL và RustFS.
- **Mã nguồn của tutorial:** Tải mã nguồn ở phần [Phụ lục](#phu-luc) và thực hiện theo hướng dẫn trong [README của bài MLflow](../README.md). Mặc định, chúng ta chạy các lệnh từ thư mục `02-mlflow/` và chạy các notebook theo thứ tự thư mục từ 01 đến 05. Trong mỗi thư mục, bắt đầu từ notebook 01.

<a name="thuc-nghiem"></a>

# 2. Quản lý thực nghiệm

Trong pipeline từ bài DVC, chúng ta dùng bốn ảnh sản phẩm bình thường để xây dựng mẫu đại diện (prototype). Với mỗi ảnh mới, mô hình tính điểm bất thường dựa trên mức độ khác biệt so với prototype và đưa ra cảnh báo nếu điểm này vượt ngưỡng xác định trên tập validation.

Khi thay đổi số ảnh tham chiếu, cả prototype và ngưỡng phát hiện đều có thể thay đổi. Để so sánh các lần huấn luyện, chúng ta dùng **MLflow Tracking** để lưu lại cấu hình, dữ liệu và kết quả của từng lần chạy trong cùng một Experiment.

[![Ba cấu hình huấn luyện tạo ra ba Run với Parameters, Metrics, Tags, Datasets và Artifacts riêng](assets/figures/02-experiment-management.png)](assets/figures/02-experiment-management.pdf)

*Hình 2. Các Run trong một Experiment và thông tin được lưu cho Run 2.*

## 2.1. Theo dõi thực nghiệm

Để kiểm tra lại kết quả của cấu hình dùng bốn ảnh tham chiếu, chúng ta cần biết bốn ảnh nào đã được chọn, các tham số huấn luyện được thiết lập ra sao và phiên bản mã nguồn nào đã tạo ra mô hình đó.

> **Experiment Tracking**
>
> Quá trình ghi nhận có hệ thống các điều kiện và kết quả của từng lần thực nghiệm nhằm phục vụ việc so sánh, truy vết và tái lập kết quả.

MLflow Tracking cung cấp API để chương trình huấn luyện ghi nhận và truy xuất những thông tin này, cùng giao diện web (Tracking UI) để chúng ta xem và so sánh kết quả giữa các lần chạy.

### Tổ chức thực nghiệm trong MLflow

MLflow Tracking tổ chức thông tin thực nghiệm theo hai cấp độ.

- **Experiment** là tập hợp các lần thử có chung mục tiêu.
- **Run** là một lần thực thi cụ thể trong một Experiment, chẳng hạn như huấn luyện hoặc đánh giá mô hình. Mỗi Run được gán một mã định danh duy nhất (Run ID).

Trong Experiment `mvtec-demo`, ba lần huấn luyện với 1, 4 và 8 ảnh tham chiếu tương ứng với ba Run. Nếu huấn luyện lại với bốn ảnh, chúng ta sẽ có thêm một Run với Run ID riêng, kể cả khi cả hai lần chạy đều mang tên `4-shot`.

Nếu hai Run `4-shot` cho ngưỡng phát hiện khác nhau, trước hết chúng ta cần kiểm tra xem cả hai có sử dụng cùng bốn ảnh tham chiếu và cùng cách tính ngưỡng hay không. Để tìm nguyên nhân, chúng ta có thể đối chiếu thông tin của hai Run theo từng nhóm trong bảng dưới đây.

| Thành phần | Vai trò | Ví dụ |
|---|---|---|
| Parameters | Các tham số cấu hình thực nghiệm | `shots = 4`, `quantile = 0.95` |
| Metrics | Các đại lượng đo lường trong quá trình thực nghiệm | `threshold`, `val_score_std`, thời gian huấn luyện |
| Tags | Thông tin bổ sung để mô tả, phân loại và tìm kiếm Run | Git SHA, danh mục sản phẩm, trạng thái lựa chọn |
| Datasets | Thông tin về nguồn gốc, mã nhận diện và vai trò của tập dữ liệu | Tập huấn luyện, tập validation |
| Artifacts | Các tệp được lưu cùng Run | Prototype, danh sách ảnh, báo cáo, biểu đồ |

Vì `shots = 4` chỉ cho biết số lượng ảnh tham chiếu, chúng ta lưu thêm danh sách đường dẫn vào tệp `selected_images.json` dưới dạng Artifact. Dựa vào Run ID, chúng ta có thể lấy lại tệp này của từng Run để đối chiếu hai danh sách ảnh.

### Backend Store và Artifact Store

Khi lọc các Run theo ngưỡng phát hiện `threshold`, MLflow truy vấn giá trị đã ghi trong Backend Store. Còn khi chúng ta mở `selected_images.json`, MLflow lấy tệp từ Artifact Store. Cách tổ chức này cho phép chúng ta truy vấn các tham số và chỉ số trong cơ sở dữ liệu, đồng thời lưu các tệp đầu ra trên ổ đĩa hoặc trên dịch vụ Object Storage như Amazon S3.

| Thành phần | Dữ liệu lưu trữ | Ví dụ hệ thống lưu trữ |
|---|---|---|
| Backend Store | Run ID, trạng thái, thời gian, Parameters, Metrics và Tags | SQLite, PostgreSQL |
| Artifact Store | Tệp mô hình, biểu đồ, báo cáo và các tệp đầu ra khác | Local File System, Amazon S3, Azure Blob Storage |

Để so sánh kết quả từ Jupyter Notebook, chương trình Python và pipeline huấn luyện tự động, chúng ta có thể kết nối các ứng dụng này đến cùng một MLflow Tracking Server. Khi đó, Tracking Server đóng vai trò trung gian giữa các ứng dụng khách (Client) và hệ thống lưu trữ.

[![SDK và trình duyệt truy cập Tracking Server qua HTTP để đọc và ghi metadata cùng Artifact](assets/figures/03-tracking-architecture.png)](assets/figures/03-tracking-architecture.pdf)

*Hình 3. Kiến trúc MLflow Tracking với SQLite và hệ thống tệp cục bộ.*

Khi các Client gửi dữ liệu qua MLflow Tracking API, Tracking Server tiếp nhận yêu cầu qua HTTP, ghi thông tin về Run vào Backend Store và lưu các tệp đầu ra vào Artifact Store. Từ trình duyệt, người dùng có thể truy cập Tracking UI để so sánh kết quả thực nghiệm và tải xuống các Artifact của từng Run.

### Thiết lập MLflow trên máy cá nhân

Các notebook dùng chung mã xử lý ảnh trong `shared/` nên chúng ta cần clone toàn bộ repo. Từ thư mục `02-mlflow/`, chúng ta cài các thư viện trong `requirements.txt` vào môi trường Python 3.12 và chọn môi trường này làm kernel cho các notebook.

Tracking Server của bài thực hành lưu metadata trong SQLite và các Artifact trên ổ đĩa. Nếu đang chạy `python pipeline.py ui`, hãy dừng lệnh này trước khi khởi động server dưới đây vì cả hai cùng dùng cổng 5000.

```powershell
New-Item -ItemType Directory -Force .mlflow/artifacts | Out-Null
mlflow server --host 127.0.0.1 --port 5000 --workers 1 `
    --backend-store-uri sqlite:///.mlflow/mlflow.db `
    --artifacts-destination ./.mlflow/artifacts
```

Trong câu lệnh trên, chúng ta cấu hình Tracking Server với các tham số sau.

- `--host` và `--port` xác định địa chỉ và cổng mà Tracking Server lắng nghe.
- `--workers` quy định số tiến trình xử lý yêu cầu.
- `--backend-store-uri` chỉ định cơ sở dữ liệu SQLite dùng làm Backend Store.
- `--artifacts-destination` chỉ định thư mục lưu trữ Artifact.

Khi Tracking Server đã sẵn sàng, chúng ta kết nối từ Python và chọn Experiment `mvtec-demo` để lưu kết quả huấn luyện.

```python
import mlflow

mlflow.set_tracking_uri("http://127.0.0.1:5000")
mlflow.set_experiment("mvtec-demo")
```

Hàm `set_tracking_uri()` nhận địa chỉ của Tracking Server (Tracking URI), còn `set_experiment()` tạo Experiment mới nếu tên đã chọn chưa tồn tại. Để xem danh sách Run, chúng ta mở `http://127.0.0.1:5000` trong trình duyệt rồi chọn `mvtec-demo` trong mục **Experiments**. Với Experiment vừa tạo, danh sách Run còn trống và sẽ được cập nhật khi chúng ta thực hiện các thí nghiệm ở phần tiếp theo.

![MLflow Tracking UI](assets/screenshots/tracking-ui-overview.png)

*Giao diện MLflow Tracking sau khi thử nghiệm với các cấu hình 1-shot, 4-shot và 8-shot.*

Trong Experiment `mvtec-demo` (1), mỗi dòng trong danh sách **Runs** (2) tương ứng với một lần huấn luyện. Tại đây, chúng ta có thể đối chiếu kết quả với cấu hình của từng Run (4, 5) và kiểm tra dữ liệu đã sử dụng (3).

## 2.2. Ghi nhận thông tin thực nghiệm

Để các thông tin này xuất hiện trên Tracking UI, chương trình huấn luyện cần ghi chúng vào từng Run. MLflow hỗ trợ hai cách ghi nhận thông tin thực nghiệm (Logging) là **Manual Logging** và **Autologging**.

### Manual Logging

Với cấu hình 4-shot, chúng ta chọn trước số ảnh tham chiếu (`shots = 4`) và phân vị (`quantile = 0.95`), nhưng chỉ xác định được ngưỡng phát hiện sau khi tính điểm bất thường trên tập validation. Vậy làm thế nào để lưu các giá trị này vào cùng một Run?

> **Manual Logging**
>
> Phương thức ghi nhận thực nghiệm trong đó người phát triển chủ động chọn nội dung và thời điểm ghi qua API của MLflow.

Trong khối `with mlflow.start_run()`, các hàm `mlflow.log_param()` và `mlflow.log_metric()` cùng ghi dữ liệu vào Run đang hoạt động. Chẳng hạn, với năm điểm bất thường giả định dưới đây, chúng ta có thể lưu phân vị trước khi tính ngưỡng và ghi kết quả ngay sau đó.

```python
scores = [0.010, 0.020, 0.030, 0.040, 0.050]
quantile = 0.95

with mlflow.start_run(run_name="threshold-example"):
    mlflow.log_param("quantile", quantile)
    threshold = float(np.quantile(scores, quantile))
    mlflow.log_metric("threshold", threshold)
```

Cả `quantile` và `threshold` đều là số, nhưng mỗi giá trị có vai trò khác nhau trong Run.

- `quantile = 0.95` là **Parameter** vì chúng ta chọn phân vị trước khi tính ngưỡng và giữ nguyên giá trị này trong suốt Run.
- `threshold = 0.048` là **Metric** vì đây là ngưỡng tính được từ năm điểm trên. Nếu thay tập điểm, ngưỡng có thể thay đổi dù phân vị vẫn giữ nguyên.

Nếu phép tính ngưỡng hoàn tất và chương trình thoát khỏi khối `with` mà không gặp lỗi, MLflow đánh dấu Run là `FINISHED`. Nếu có ngoại lệ thoát khỏi khối `with`, Run chuyển sang trạng thái `FAILED` và vẫn giữ các giá trị đã ghi trước đó.

Một Metric có thể nhận nhiều giá trị trong cùng một Run. Chẳng hạn, khi huấn luyện mạng nơ-ron, chúng ta có thể ghi `validation_loss` sau mỗi epoch và dùng `step` để theo dõi sự thay đổi của chỉ số này.

```python
mlflow.log_metric("validation_loss", val_loss, step=epoch)
```

Ngoài Parameters và Metrics, chúng ta có thể ghi thêm thông tin về dữ liệu và các tệp đầu ra của từng Run bằng các API trong bảng dưới đây.

| Thành phần | API | Chức năng |
|---|---|---|
| Parameters | `mlflow.log_param()`, `mlflow.log_params()` | Ghi một hoặc nhiều tham số |
| Metrics | `mlflow.log_metric()`, `mlflow.log_metrics()` | Ghi một hoặc nhiều giá trị đo lường |
| Tags | `mlflow.set_tag()`, `mlflow.set_tags()` | Gắn thông tin mô tả cho Run |
| Datasets | `mlflow.log_input()` | Liên kết Dataset với Run và ghi nhận vai trò của tập dữ liệu |
| Artifacts | `mlflow.log_artifact()`, `mlflow.log_artifacts()` | Lưu một tệp hoặc nội dung thư mục |
| Artifacts | `mlflow.log_dict()` | Lưu dữ liệu dưới dạng tệp JSON hoặc YAML |

### Autologging

Khi thử nhiều mô hình trong cùng một thư viện, chúng ta thường phải lặp lại các lệnh ghi tham số và chỉ số đánh giá cho từng mô hình.

> **Autologging**
>
> Cơ chế tự động ghi nhận thông tin thực nghiệm thông qua các tích hợp có sẵn giữa MLflow và thư viện huấn luyện.

Chẳng hạn, với mô hình Random Forest của scikit-learn, chúng ta có thể kích hoạt Autologging bằng cách gọi `mlflow.sklearn.autolog()` trước khi huấn luyện.

```python
mlflow.sklearn.autolog()
with mlflow.start_run(run_name="autolog-example"):
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)
mlflow.sklearn.autolog(disable=True)
```

Khi chúng ta gọi `model.fit()`, MLflow tự động ghi `n_estimators = 100` và `random_state = 42` vào nhóm **Parameters** của Run `autolog-example` dù chúng ta không gọi `mlflow.log_params()`.

Với detector trong bài DVC, hàm `fit()` do chúng ta tự viết nằm ngoài phạm vi hỗ trợ của Autologging trong scikit-learn. Vì vậy, sau khi `fit()` trả về kết quả, chúng ta dùng Manual Logging để lưu thông tin huấn luyện vào Run `tracking-demo`.

```python
with mlflow.start_run(run_name="tracking-demo") as demo:
    mlflow.set_tags({"category": category, "purpose": "demo"})
    mlflow.log_params(params)
    mlflow.log_metrics(metrics)
    mlflow.log_dict(selected, "selected_images.json")
    log_split("training", selected, manifest)
    log_split("validation", validation, manifest)
```

Trong ví dụ trên, `log_split()` dùng `mlflow.log_input()` để ghi nhận vai trò của từng Dataset trong Run (`training` hoặc `validation`). Sau khi Run kết thúc, chúng ta có thể truy xuất các tham số và chỉ số đã lưu bằng `mlflow.get_run()`.

```python
run = mlflow.get_run(demo.info.run_id)
print(run.data.params)
print(run.data.metrics)
```

Với cấu hình 4-shot, `run.data.params` chứa `shots` và `quantile` dưới dạng chuỗi (`'4'` và `'0.95'`), còn `run.data.metrics` chứa giá trị số của `threshold`, xấp xỉ `0.04116`. Để biết bốn ảnh nào đã được chọn, chúng ta mở tệp `selected_images.json` trong tab **Artifacts** của Run `tracking-demo`.

### Tích hợp MLflow Tracking vào pipeline DVC

Nếu `fit()` gặp lỗi trong ví dụ trên, chương trình sẽ dừng trước khi tạo Run `tracking-demo`. Để lưu lại cả những lần chạy thất bại, hàm `train()` trong `src/train.py` mở Run và ghi các tham số trước khi kiểm tra tính hợp lệ của chúng.

```python
with mlflow.start_run(run_name=f"{shots}-shot"):
    mlflow.log_params(params)

    # Validate parameters and prepare the data.
    _, _, metrics = fit(root / "data/raw", selected, val, quantile)
    mlflow.log_metrics(metrics)
```

Chẳng hạn, nếu `shots` vượt quá số ảnh có sẵn, chúng ta vẫn thấy giá trị này trong nhóm **Parameters** của Run có trạng thái `FAILED`.

Trong `dvc.yaml`, stage `fit` phụ thuộc vào cả dữ liệu huấn luyện và mã nguồn, bao gồm `../shared/detector.py`. Chúng ta chạy pipeline với cấu hình ban đầu để đối chiếu kết quả với Run `tracking-demo` trong Notebook.

```powershell
dvc repro
```

Khi DVC thực thi stage `fit`, MLflow tạo Run `4-shot`. Trên Tracking UI, chúng ta có thể chọn Run này cùng với `tracking-demo` để kiểm tra xem hai lần huấn luyện với `shots = 4` và `quantile = 0.95` có cho cùng ngưỡng phát hiện hay không.

## 2.3. So sánh thực nghiệm và đánh giá mô hình

Nếu thay bốn ảnh tham chiếu của cấu hình ban đầu bằng một hoặc tám ảnh, thời gian xây dựng prototype và độ phân tán của điểm bất thường sẽ thay đổi như thế nào?

Để so sánh ba cấu hình, chúng ta chỉ thay đổi `shots` và giữ nguyên phiên bản dữ liệu, cách tiền xử lý cùng `quantile = 0.95`. Chúng ta dùng tập validation để xác định ngưỡng phát hiện cho từng cấu hình và lựa chọn ứng viên, sau đó mới đánh giá mô hình đã chọn trên tập test.

[![Ba ứng viên được hiệu chỉnh ngưỡng trên tập validation, chỉ mô hình đã chọn được đánh giá trên tập test](assets/figures/04-model-selection-evaluation.png)](assets/figures/04-model-selection-evaluation.pdf)

*Hình 4. Lựa chọn mô hình trên tập validation và đánh giá trên tập test.*

Mỗi lần gọi `sweep()`, chương trình huấn luyện ba mô hình và gán cùng một giá trị cho Tag `sweep_id` của cả ba Run. Hàm trả về mã này để chúng ta tìm lại đúng nhóm Run trong Experiment `mvtec-demo`.

```python
sweep_id = sweep(root)
print(sweep_id)
```

### Tìm kiếm và so sánh các Run

Trong tab **Runs** của Experiment `mvtec-demo`, nhập `params.shots = '4'` vào thanh tìm kiếm để xem các Run sử dụng bốn ảnh tham chiếu. Giá trị `4` được đặt trong dấu nháy đơn vì MLflow lưu Parameters và Tags dưới dạng chuỗi, còn với Metrics, chúng ta có thể so sánh trực tiếp các giá trị số.

| Nhóm thuộc tính | Điều kiện tìm kiếm | Kết quả |
|---|---|---|
| Parameters | `params.shots = '4'` | Các Run sử dụng bốn ảnh tham chiếu |
| Metrics | `metrics.val_score_std < 0.011` | Các Run có độ lệch chuẩn của điểm bất thường trên tập validation dưới 0,011 |
| Tags | `tags.sweep_id = '<sweep_id>'` | Các Run thuộc cùng một lượt thực nghiệm |
| Attributes | `attributes.status = 'FINISHED'` | Các Run có trạng thái `FINISHED` |

Kết quả tìm kiếm theo `shots` bao gồm cả Run 4-shot ở mục 2.2 và Run 4-shot vừa tạo. Để chỉ lấy các Run đã hoàn thành trong lượt thử nghiệm mới nhất, chúng ta dùng toán tử `AND` kết hợp điều kiện về `sweep_id` với trạng thái `FINISHED`.

```python
query = f"tags.sweep_id = '{sweep_id}' AND attributes.status = 'FINISHED'"
print(query)
```

Thay điều kiện trên Tracking UI bằng biểu thức vừa in để xem ba Run cùng nhóm. Trong Python, chúng ta có thể truyền biểu thức này vào `mlflow.search_runs()` để lấy kết quả dưới dạng pandas DataFrame, trong đó mỗi hàng tương ứng với một Run.

```python
runs = mlflow.search_runs(
    experiment_names=["mvtec-demo"],
    filter_string=query,
)
runs[["params.shots", "metrics.val_score_std", "metrics.fit_duration_sec"]]
```

Trước khi so sánh, chúng ta kiểm tra xem mỗi cấu hình có đúng một Run với `quantile = 0.95` và cả ba Run có cùng mã dữ liệu `data_id` hay không. Trên Tracking UI, chọn ba Run vừa lọc rồi mở **Compare → Parallel Coordinates Plot** để xem hai chỉ số thay đổi theo số ảnh tham chiếu.

![So sánh ba Run 1-shot, 4-shot và 8-shot trên Tracking UI](assets/screenshots/experiment-comparison.png)

*So sánh ba cấu hình bằng Parallel Coordinates Plot.*

Trong **Parameters** (1), chúng ta chọn `shots` để biểu diễn số ảnh tham chiếu. Trong **Metrics** (2), chúng ta chọn thời gian xây dựng prototype (`fit_duration_sec`) và độ lệch chuẩn của điểm bất thường trên tập validation (`val_score_std`).

Mỗi đường màu tương ứng với một Run (3). Vì các trục có thang đo riêng, chúng ta so sánh vị trí của các đường trên từng trục. Trong lượt thử này, đường màu xanh lá (4) cho thấy cấu hình 1-shot có giá trị thấp nhất ở cả hai chỉ số.

### Lựa chọn mô hình ứng viên

Ở những lần thử khác, cấu hình có độ lệch chuẩn thấp nhất có thể mất nhiều thời gian hơn để xây dựng prototype. Để cân nhắc cả hai chỉ số, chúng ta áp dụng quy tắc lựa chọn mô hình (Model Selection) gồm hai bước.

1. Giữ lại các cấu hình có `val_score_std` không vượt quá 105% giá trị nhỏ nhất trong nhóm.
2. Trong số các cấu hình còn lại, chọn cấu hình có `fit_duration_sec` thấp nhất. Nếu thời gian bằng nhau, ưu tiên cấu hình dùng ít ảnh tham chiếu hơn.

Hàm `compare()` xếp ứng viên được chọn ở hàng đầu tiên. Chúng ta lưu Run ID tương ứng để kiểm tra xem kết quả đánh giá trên tập test có thuộc đúng Run này hay không.

```python
table = compare(root, sweep_id)
candidate = table.iloc[0].run_id
```

Trong bảng xếp hạng dưới đây, thời gian xây dựng prototype được quy đổi từ giây sang mili giây. Giá trị này có thể dao động giữa các lần chạy.

| Cấu hình | Độ lệch chuẩn | Thời gian xây dựng prototype (ms) | Đủ điều kiện |
|---|---:|---:|---|
| **1-shot** | **0,009870** | **0,319** | Có |
| 4-shot | 0,010342 | 1,174 | Có |
| 8-shot | 0,011706 | 2,239 | Không |

Với độ lệch chuẩn nhỏ nhất là 0,009870, giới hạn cho phép xấp xỉ 0,010364. Cả 1-shot và 4-shot đều đạt yêu cầu, nhưng 1-shot được chọn vì thời gian xây dựng prototype ngắn hơn.

### Đánh giá hiệu suất mô hình

Tập validation chỉ gồm ảnh bình thường nên chưa cho biết detector có phát hiện được ảnh lỗi hay không. Để kiểm tra khả năng này, chúng ta giữ nguyên prototype và ngưỡng phát hiện của mô hình 1-shot rồi đánh giá trên tập test gồm cả ảnh bình thường và ảnh lỗi. Do một phần tập test đã được dùng để đánh giá baseline trong bài DVC, kết quả lần này chưa hoàn toàn độc lập.

> **MLflow Model Evaluation**
>
> Chức năng đo lường hiệu suất mô hình trên tập dữ liệu đánh giá và lưu kết quả dưới dạng Metrics và Artifacts.

Nếu đã có nhãn dự đoán cho từng mẫu, chúng ta có thể truyền trực tiếp tập dữ liệu vào `mlflow.models.evaluate()`. Nếu chưa có dự đoán, chúng ta cung cấp thêm mô hình hoặc hàm Python để MLflow thực hiện bước này.

| Phương thức | Đầu vào | Cách thực hiện |
|---|---|---|
| Model Evaluation | MLflow Model và tập dữ liệu có nhãn | MLflow nạp mô hình đã đóng gói để dự đoán |
| Dataset Evaluation | Tập dữ liệu chứa nhãn thực tế và nhãn dự đoán | MLflow đánh giá trực tiếp các dự đoán có sẵn |
| Function Evaluation | Hàm dự đoán và tập dữ liệu có nhãn | MLflow gọi hàm Python được cung cấp để dự đoán |

Hàm `evaluate_selected()` dùng detector đã chọn để dự đoán trên từng ảnh test rồi áp dụng Dataset Evaluation. Sau khi đánh giá, chúng ta đối chiếu Run ID mà hàm trả về với Run ID đã lưu ở bước lựa chọn mô hình.

```python
winner = evaluate_selected(root, sweep_id)
assert winner == candidate
```

Để lưu kết quả đánh giá cùng cấu hình huấn luyện, `evaluate_selected()` mở lại Run đã chọn bằng `mlflow.start_run()`. Khi đã có dự đoán, chúng ta chỉ cần truyền hai cột chứa nhãn thực tế và nhãn dự đoán cho `mlflow.models.evaluate()`.

```python
with mlflow.start_run(run_id=winner):
    mlflow.models.evaluate(
        data=df[["label", "prediction"]],
        targets="label",
        predictions="prediction",
        model_type="classifier",
    )
    mlflow.log_metrics({
        "bad_flag_rate": rates[1],
        "good_flag_rate": rates[0],
    })
    mlflow.set_tag("final", "true")
```

Với `model_type="classifier"`, MLflow tự động tính các chỉ số phân loại và lưu ma trận nhầm lẫn (Confusion Matrix) dưới dạng Artifact. Để đối chiếu với kết quả ở bài DVC, chúng ta dùng `mlflow.log_metrics()` để ghi thêm hai Metric là `bad_flag_rate` (Recall) và `good_flag_rate` (False Positive Rate, FPR).

Sau khi đánh giá, chương trình gắn Tag `final=true` cho Run đã chọn. Để tìm lại Run này trên Tracking UI, chúng ta thêm `AND tags.final = 'true'` vào cuối biểu thức lọc theo `sweep_id` rồi mở Run `1-shot`.

![Chi tiết Run 1-shot với Metrics, Parameters, Datasets và Tags](assets/screenshots/tracking-run-details.png)

*Thông tin Run 1-shot sau khi đánh giá trên tập test.*

Trong tab **Overview**, chúng ta có thể đối chiếu kết quả đánh giá trên tập test (1, 3) với cấu hình và thông tin thực nghiệm ban đầu (2, 4). Mô hình 1-shot phát hiện cả 60 ảnh bất thường, đạt Recall 100%. Tuy nhiên, mô hình cũng nhận diện nhầm 8 trong số 45 ảnh bình thường, tương ứng với tỷ lệ cảnh báo nhầm 17,78%. Để xem tỷ lệ dự đoán đúng và sai của từng nhóm ảnh, chúng ta chuyển sang tab **Artifacts** và mở tệp `confusion_matrix.png`.

![Thư mục bundle và Confusion Matrix trong tab Artifacts](assets/screenshots/tracking-run-artifacts.png)

*Confusion Matrix của mô hình 1-shot trên Tracking UI.*

Bên cạnh các tệp đã lưu khi huấn luyện (1), chúng ta có thể xem trực tiếp Confusion Matrix do MLflow tạo khi đánh giá mô hình (2, 3). Giá trị `0.18` ở hàng đầu tiên, cột thứ hai là FPR sau khi làm tròn. Để xác định tám ảnh bị báo nhầm, chúng ta mở `test_predictions.csv` và lọc các dòng có `label = 0` và `prediction = 1`.

## 2.4. Tái lập thực nghiệm

Giả sử một đồng nghiệp muốn huấn luyện lại mô hình 1-shot đã chọn ở mục 2.3 để kiểm tra ngưỡng phát hiện và độ lệch chuẩn của điểm bất thường. Với `shots = 1` và `quantile = 0.95`, người đó vẫn có thể chọn một ảnh tham chiếu khác hoặc xử lý ảnh bằng một phiên bản mã nguồn khác. Vậy ngoài các Parameters, chúng ta cần lưu những gì để có thể tái lập kết quả?

> **Experiment Reproducibility**
>
> Khả năng thực hiện lại một thực nghiệm trong các điều kiện đã xác định và thu được kết quả nhất quán với lần chạy ban đầu.

Để chạy lại một thực nghiệm, chúng ta cần khôi phục mã nguồn, dữ liệu, tham số và môi trường của Run gốc. Sau khi chạy lại bằng MLflow Projects, chúng ta đối chiếu dữ liệu và tham số của hai Run trước khi so sánh các Metrics.

[![MLflow Projects chạy lại thực nghiệm để đối chiếu dữ liệu, tham số và Metrics với Run gốc](assets/figures/05-reproducibility.png)](assets/figures/05-reproducibility.pdf)

*Hình 5. Khôi phục điều kiện thực nghiệm và đối chiếu hai Run.*

### Truy vết mã nguồn và dữ liệu

Git quản lý các phiên bản mã nguồn, còn DVC quản lý các phiên bản dữ liệu. Để biết một Run đã sử dụng phiên bản nào, chúng ta lưu mã commit của Git và mã phiên bản dữ liệu của DVC dưới dạng Tags trong MLflow, đồng thời lưu tệp `raw.dvc` dưới dạng Artifact.

```python
mlflow.set_tags({
    "git_sha": git_sha,
    "source_dirty": str(bool(dirty)).lower(),
    "raw_dvc_hash": raw_hash,
    "data_id": data_id,
})
mlflow.log_artifact(str(root / "data/raw.dvc"))
```

Khi `source_dirty=true`, mã nguồn trong `src/` hoặc `../shared/` còn thay đổi chưa được commit nên chỉ khôi phục mã nguồn theo `git_sha` có thể chưa đủ. Trong trường hợp này, chúng ta cần đối chiếu các tệp Python đã lưu trong tab **Artifacts** với mã nguồn của commit đó.

Với dữ liệu, `raw_dvc_hash` cho biết phiên bản mà tệp `raw.dvc` trỏ tới, còn `data_id` được tính từ danh sách đường dẫn và nội dung các tệp ảnh trên máy. Sau khi khôi phục dữ liệu bằng DVC, chúng ta có thể so sánh `data_id` giữa hai Run để kiểm tra bộ ảnh có thay đổi hay không.

### Theo dõi tập dữ liệu với MLflow Dataset Tracking

Ở mục 2.3, cả ba Run đều có cùng `data_id` nhưng mỗi mô hình chỉ sử dụng 1, 4 hoặc 8 ảnh để xây dựng prototype. Để phân biệt các tập con này, chúng ta cần ghi nhận những ảnh thực sự tham gia vào từng bước huấn luyện và đánh giá.

> **MLflow Dataset Tracking**
>
> Cơ chế liên kết từng Run với các tập dữ liệu đã sử dụng, bao gồm nguồn gốc, mã nhận diện và vai trò của từng tập.

Trong MLflow, đối tượng `Dataset` mô tả tập dữ liệu qua các thuộc tính như tên (`name`), nguồn dữ liệu (`source`) và mã nhận diện (`digest`). Khi liên kết Dataset với Run bằng `mlflow.log_input()`, chúng ta dùng tham số `context` để cho biết tập dữ liệu được dùng cho bước nào.

Vì DVC đã quản lý các tệp ảnh, hàm `log_split()` ở mục 2.2 sử dụng `MetaDataset` để lưu thông tin mô tả mà không cần tải ảnh lên MLflow. Với tập huấn luyện, chương trình tính Digest từ đường dẫn và mã băm của từng ảnh tham chiếu rồi ghi nhận Dataset như sau.

```python
dataset = MetaDataset(source=source, name="training", digest=digest[:32])
mlflow.log_input(dataset, context="training")
```

Khi đối chiếu ba Run trên Tracking UI, chúng ta thấy Digest của tập `training` thay đổi theo danh sách ảnh tham chiếu, còn Digest của tập `validation` giống nhau vì cả ba mô hình được đánh giá trên cùng một tập ảnh. Nếu cần xác định chính xác ảnh nào đã được chọn cho Run 1-shot, chúng ta có thể mở `selected_images.json` trong tab **Artifacts**.

### Ghi nhận môi trường thực thi

Ngay cả khi sử dụng cùng mã nguồn và dữ liệu, hai máy có thể cho kết quả khác nhau nếu thư viện xử lý ảnh thay đổi cách đọc hoặc chuyển đổi ảnh giữa các phiên bản. Để người chạy lại có thể đối chiếu môi trường của mình với môi trường huấn luyện, chúng ta ghi phiên bản Python và các thư viện chính vào Tags, đồng thời lưu `requirements.txt` dưới dạng Artifact.

```python
mlflow.set_tags({
    "python": platform.python_version(),
    "mlflow": version("mlflow"),
    "numpy": version("numpy"),
    "pillow": version("pillow"),
})
mlflow.log_artifact(str(root / "requirements.txt"))
```

Khi tái lập thực nghiệm trên máy khác, chúng ta dùng `requirements.txt` để cài đặt các thư viện rồi đối chiếu phiên bản đã cài với các Tags của Run gốc.

### Thực thi dự án với MLflow Projects

Cấu hình mặc định trong `params.yaml` vẫn là `shots: 4`, trong khi mô hình đã chọn ở mục 2.3 chỉ dùng một ảnh tham chiếu. Nếu muốn thực hiện lại nhiều Run, việc sửa tệp cấu hình trước mỗi lần huấn luyện dễ dẫn đến nhầm lẫn. Với MLflow Projects, chúng ta có thể khai báo cách khởi chạy chương trình để người dùng chỉ cần cung cấp Run ID của thực nghiệm muốn tái lập.

> **MLflow Projects**
>
> Định dạng chuẩn để đóng gói mã nguồn dự án học máy cùng thông tin về môi trường thực thi, tham số đầu vào và cách khởi chạy chương trình.

Trong tệp `MLproject`, mỗi tác vụ được khai báo dưới dạng một Entry Point với các tham số đầu vào (`parameters`) và lệnh thực thi (`command`). Với tác vụ huấn luyện lại, chúng ta khai báo Entry Point `main` nhận Run ID qua tham số `replay`.

```yaml
name: few-shot-detector
entry_points:
  main:
    parameters:
      replay: string
    command: "python -X utf8 -m src.train --replay {replay}"
```

Khi thực thi `main`, MLflow thay `{replay}` trong câu lệnh bằng Run ID được cung cấp. Chương trình huấn luyện dùng ID này để lấy các Parameters của Run gốc qua `mlflow.get_run()` rồi chuyển chúng từ chuỗi về kiểu số tương ứng.

```python
params = mlflow.get_run(replay).data.params
shots = int(params["shots"])
quantile = float(params["quantile"])
```

### Đối chiếu kết quả với Run gốc

Trên Tracking UI, chúng ta mở Run 1-shot có Tag `final=true` trong nhóm vừa so sánh và sao chép Run ID. Trong terminal, chúng ta đặt `MLFLOW_TRACKING_URI` trỏ đến cùng Tracking Server rồi nhập Run ID khi được hỏi. Tùy chọn `--env-manager local` cho phép `mlflow run` sử dụng môi trường Python đã chuẩn bị từ đầu bài.

```powershell
$env:MLFLOW_TRACKING_URI = "http://127.0.0.1:5000"
$runId = Read-Host "Selected Run ID"
mlflow run . --env-manager local --experiment-name mvtec-demo -P replay=$runId
```

Ở mục 2.3, chúng ta mở lại Run huấn luyện để bổ sung kết quả đánh giá trên tập test. Lần này, `mlflow run` tạo một Run mới (Replay Run) để chúng ta có thể đối chiếu kết quả huấn luyện lại với Run gốc.

| Thông tin | Run gốc | Replay Run |
|---|---:|---:|
| `shots` | 1 | 1 |
| `quantile` | 0.95 | 0.95 |
| `threshold` | 0.041368 | 0.041368 |
| `val_score_std` | 0.009870 | 0.009870 |

Cả hai Run đều cho cùng ngưỡng phát hiện và độ lệch chuẩn trên tập validation. Trong bài thực hành, chương trình đối chiếu `data_id`, các tham số và các chỉ số huấn luyện, ngoại trừ `fit_duration_sec` vì thời gian xây dựng prototype có thể dao động giữa các lần chạy. Nếu các giá trị này đều khớp, chương trình gắn Tag `verified=true` cho Replay Run mà không đánh giá lại trên tập test.

![Thông tin Replay Run trên MLflow Tracking UI](assets/screenshots/experiment-reproducibility.png)

*Thông tin Replay Run trên MLflow Tracking UI.*

Replay Run có Run ID riêng (1), còn Parameter `replay` và Tag `replay_of` (3, 4) đều trỏ về Run gốc. Để xác nhận phiên bản mã nguồn và thư viện, chúng ta cần đối chiếu thêm các Tags (2) giữa hai Run vì chương trình chưa tự động kiểm tra những thông tin này.

<!-- Ghi chú biên tập: Ảnh tab Artifacts chụp ở lần chạy lại sau khi dọn logging. Số liệu xếp hạng lấy từ selection.csv của nhóm Run trên biểu đồ Parallel Coordinates. Hai lượt cho cùng kết quả validation và test, thời gian fit có dao động. -->

<a name="mo-hinh"></a>

# 3. Quản lý mô hình

Ở mục 2.4, chúng ta đã huấn luyện lại mô hình để đối chiếu kết quả với Run gốc. Nếu đồng nghiệp muốn dùng ngay mô hình đã huấn luyện để kiểm tra ảnh sản phẩm mới, chúng ta có thể dùng **MLflow Models** để đóng gói mô hình cùng mã xử lý và thông tin về các thư viện đi kèm.

Khi mô hình được huấn luyện lại trên dữ liệu mới, **MLflow Model Registry** giúp cả nhóm quản lý các phiên bản và xác định phiên bản đang được sử dụng. Bằng cách lưu ID của Run huấn luyện trong Run đóng gói, chúng ta có thể truy xuất dữ liệu, tham số và kết quả huấn luyện từ một phiên bản trong Registry.

[![Từ Version 3 có thể truy về Logged Model, Run đóng gói và Run huấn luyện](assets/figures/06-model-management.png)](assets/figures/06-model-management.pdf)

*Hình 6. Từ Run huấn luyện đến phiên bản mô hình trong Registry.*

## 3.1. Đóng gói và sử dụng mô hình

Tệp `bundle/model.json` của Run 1-shot ở mục 2.3 chứa prototype và ngưỡng phát hiện. Để có thể gọi `predict()` trên ảnh mới, chúng ta cần thêm mã xử lý ảnh, tính điểm bất thường và gán nhãn theo ngưỡng đã lưu.

> **MLflow Model**
>
> Định dạng chuẩn của MLflow để lưu mô hình cùng thông tin về cách nạp mô hình và môi trường thực thi.

### Cấu trúc mô hình và Model Flavors

Tệp `MLmodel` ở thư mục gốc của gói mô hình mô tả từng cách nạp và sử dụng mô hình dưới dạng **Model Flavor**. Chẳng hạn, mục `flavors` của một `Pipeline` trong scikit-learn có thể gồm hai Flavor sau.

```yaml
flavors:
  sklearn:
    pickled_model: model.pkl
  python_function:
    loader_module: mlflow.sklearn
```

Với cùng một Model URI, chúng ta có thể dùng `mlflow.sklearn.load_model()` để lấy lại đối tượng `Pipeline` và xem từng bước xử lý. Nếu chỉ cần dự đoán, chúng ta dùng `mlflow.pyfunc.load_model()` để nạp mô hình qua Flavor `python_function` rồi gọi `predict()`.

### Xây dựng mô hình tùy chỉnh với MLflow PyFunc

Với detector tự xây dựng bằng NumPy và Pillow, chúng ta cần định nghĩa cách nạp và sử dụng mô hình. MLflow PyFunc cho phép chúng ta đưa phần xử lý riêng của detector vào cùng giao diện `predict()` như trong ví dụ với scikit-learn.

> **MLflow PyFunc**
>
> Flavor cung cấp giao diện dự đoán thống nhất cho các mô hình trong Python.

Chúng ta tạo lớp `AnomalyDetector` kế thừa `mlflow.pyfunc.PythonModel` và tách phần khởi tạo detector trong `load_context()` khỏi phần xử lý từng lô ảnh trong `predict()`. Để máy chạy mô hình có thể đọc ảnh mà không cần truy cập thư mục của người gửi, mỗi ảnh được mã hóa thành chuỗi Base64 và lưu trên một dòng của cột `image_base64` trong DataFrame.

```python
class AnomalyDetector(mlflow.pyfunc.PythonModel):
    def load_context(self, context):
        from src.detector import predict

        self.score_image = predict
        state = json.loads(Path(context.artifacts["model"]).read_text(encoding="utf-8"))
        self.center = np.asarray(state["center"], dtype=float)
        self.threshold = state["threshold"]

    def predict(self, context, model_input, params=None):
        rows = []
        for value in model_input["image_base64"]:
            with Image.open(BytesIO(base64.b64decode(value, validate=True))) as image:
                row = self.score_image(image, self.center)
            row["is_anomaly"] = int(row["score"] > self.threshold)
            rows.append(row)
        return pd.DataFrame(rows, columns=["brightness", "score", "is_anomaly"])
```

Khi nạp mô hình, MLflow truyền đường dẫn đến `model.json` qua `context.artifacts["model"]` để `load_context()` đọc prototype và ngưỡng phát hiện một lần. Mỗi lần gọi `predict()` sau đó, detector sử dụng lại hai giá trị này để tính điểm bất thường (`score`) và gán nhãn `is_anomaly` cho từng ảnh. Ngoài điểm và nhãn dự đoán, kết quả còn có độ sáng trung bình (`brightness`) của ảnh.

### Model Signature và Input Example

Để chuẩn bị DataFrame đầu vào và đọc kết quả từ `predict()`, người dùng cần biết tên và kiểu dữ liệu của từng cột. Chúng ta lưu thông tin này trong tệp `MLmodel` dưới dạng **Model Signature**.

> **Model Signature**
>
> Đặc tả cấu trúc và kiểu dữ liệu của đầu vào, đầu ra và các tham số tùy chọn khi dự đoán.

Với dữ liệu dạng bảng, chúng ta dùng `Schema` để mô tả các cột đầu vào và đầu ra. Mỗi `ColSpec` khai báo kiểu dữ liệu và tên của một cột.

```python
signature = ModelSignature(
    inputs=Schema([ColSpec("string", "image_base64")]),
    outputs=Schema([
        ColSpec("double", "brightness"),
        ColSpec("double", "score"),
        ColSpec("long", "is_anomaly"),
    ]),
)
```

Kiểu `string` chưa cho biết cách mã hóa ảnh trong cột `image_base64`. Vì vậy, chúng ta dùng `encode_images()` để tạo mẫu đầu vào (**Input Example**) từ một ảnh validation. MLflow lưu mẫu này cùng mô hình nên chúng ta cần chọn ảnh được phép chia sẻ.

```python
names = splits["validation/good"]
input_example = encode_images(names[:1])
```

Nếu đã có cả dữ liệu đầu vào và kết quả dự đoán mẫu, chúng ta có thể dùng `infer_signature(input_example, output_example)` để suy ra Signature thay cho việc khai báo từng cột. Với detector này, chúng ta chỉ cần truyền `input_example` cho `mlflow.pyfunc.log_model()`. MLflow sẽ chạy thử detector trên ảnh mẫu rồi suy ra Signature từ hai DataFrame đầu vào và đầu ra.

### Đóng gói mô hình

Hàm `mlflow.pyfunc.save_model()` lưu mô hình vào thư mục trên máy. Để chia sẻ mô hình qua Tracking Server, chúng ta dùng `mlflow.pyfunc.log_model()` rồi gửi cho đồng nghiệp Model URI của gói đã lưu (**Logged Model**).

Với detector 1-shot đã chọn ở mục 2.3, chúng ta dùng ID của Run huấn luyện (`source_run_id`) để tải `model.json` từ Artifact Store. Khi tạo Run `package-detector`, chúng ta lưu ID này vào Tag `source_run_id` để có thể tìm lại kết quả đánh giá từ gói mô hình.

```python
source_uri = f"runs:/{source_run_id}/bundle/model.json"
local_state = mlflow.artifacts.download_artifacts(artifact_uri=source_uri)

with mlflow.start_run(run_name="package-detector", tags={"source_run_id": source_run_id}):
    model_info = mlflow.pyfunc.log_model(
        name="anomaly-detector",
        python_model=AnomalyDetector(),
        artifacts={"model": local_state},
        code_paths=[str(code)],
        extra_pip_requirements=[f"pillow=={version('pillow')}"],
        input_example=input_example,
    )

model_uri = model_info.model_uri
```

Trong `log_model()`, khóa `model` của `artifacts` cho phép `load_context()` truy cập `model.json` qua `context.artifacts["model"]`. Chúng ta dùng `code_paths` để đưa thư mục `src` tạm chứa bản sao của `../shared/detector.py` vào gói và `extra_pip_requirements` để bổ sung phiên bản Pillow đang dùng vào danh sách thư viện do MLflow tự động tạo.

Sau khi đóng gói, chúng ta mở **Models** trong Experiment `mvtec-demo` rồi chọn `anomaly-detector`. Trong tab **Artifacts**, chúng ta có thể đối chiếu nội dung gói với cấu hình đã truyền cho `log_model()`.

![Các tệp của detector và Model Signature trên MLflow UI](assets/screenshots/model-artifacts.png)

*Gói mô hình `anomaly-detector` trên MLflow Tracking UI.*

Ngoài mã nguồn và trạng thái của mô hình (1, 2), MLflow còn lưu danh sách thư viện trong `requirements.txt` (5). Khi mở tệp `MLmodel` (3), chúng ta có thể xác định Run đã tạo ra gói mô hình (6) và đối chiếu Model Signature (8) do MLflow tự động suy ra với cấu trúc dữ liệu đã khai báo ở phần trước.

<!-- Ghi chú biên tập: Ảnh chụp gói mô hình và output `02-models/01-mlflow-models.ipynb` thuộc hai lần đóng gói cùng Run 1-shot. Model ID và Run ID đóng gói khác nhau. -->

### Nạp mô hình và thực hiện dự đoán

Trong MLflow 3, Model URI mà `log_model()` trả về có dạng `models:/<model_id>`. Chúng ta truyền URI này cho `mlflow.pyfunc.load_model()` để nạp detector rồi gọi `predict()` trên các ảnh validation đã mã hóa theo mẫu đầu vào.

```python
loaded = mlflow.pyfunc.load_model(model_uri)
batch = encode_images(names)
predictions = loaded.predict(batch)
display(predictions.head(3))
```

```text
   brightness     score  is_anomaly
0    0.423146  0.024678           0
1    0.409835  0.015870           0
2    0.395726  0.015548           0
```

Khi gọi `load_model()`, PyFunc khởi tạo mô hình và nạp các Artifact cần thiết một lần. Sau đó, mỗi lần gọi `predict()`, PyFunc kiểm tra dữ liệu đầu vào theo Signature trước khi chuyển cho mô hình thực hiện dự đoán, như minh họa trong Hình 7.

[![PyFunc khởi tạo mô hình khi nạp và kiểm tra từng batch trước khi dự đoán](assets/figures/07-mlflow-model-pyfunc.png)](assets/figures/07-mlflow-model-pyfunc.pdf)

*Hình 7. Nạp mô hình và kiểm tra đầu vào theo Signature với PyFunc.*

Để xem điều gì xảy ra khi thiếu cột bắt buộc, chúng ta giữ nguyên ảnh mẫu và đổi tên cột `image_base64` thành `image` trước khi gọi `loaded.predict()`.

```python
loaded.predict(input_example.rename(columns={"image_base64": "image"}))
```

Do thiếu cột `image_base64`, MLflow báo lỗi `MlflowException` trước khi detector giải mã ảnh. Nếu giữ đúng tên cột nhưng truyền vào chuỗi Base64 không hợp lệ, dữ liệu vẫn có thể vượt qua bước kiểm tra kiểu `string` và chỉ gây lỗi khi detector giải mã chuỗi hoặc mở ảnh.

### Kiểm tra mô hình sau khi đóng gói

Trước khi chia sẻ mô hình, chúng ta nên chạy thử trong môi trường độc lập với các thư viện được cài đặt theo `requirements.txt`. Với detector này, chúng ta dùng cùng 58 ảnh validation để đối chiếu độ sáng, điểm bất thường và nhãn dự đoán của mô hình đã đóng gói với kết quả của detector gốc trên từng ảnh.

Khi kết quả dự đoán trùng khớp, chúng ta dùng `set_logged_model_tags()` để gắn Tag `packaging_validation=passed` cho Logged Model. Tag này giúp chúng ta lọc các mô hình đã qua kiểm tra trước khi đăng ký vào Model Registry.

```python
client = mlflow.MlflowClient()
model_id = model_uri.removeprefix("models:/")
client.set_logged_model_tags(model_id, {"packaging_validation": "passed"})
```

## 3.2. Đăng ký và quản lý phiên bản mô hình

Mỗi lần đóng gói `anomaly-detector` như ở mục 3.1, MLflow tạo một Logged Model với `model_id` riêng. Khi có nhiều gói cùng tên, chúng ta có thể đăng ký chúng vào **MLflow Model Registry** để theo dõi các lần cập nhật và nạp lại mô hình theo tên và số phiên bản.

> **MLflow Model Registry**
>
> Thành phần của MLflow dùng để quản lý phiên bản, nguồn gốc và vòng đời của mô hình.

Trong Registry, **Registered Model** tập hợp các phiên bản dưới cùng tên. Mỗi lần đăng ký, MLflow tạo **Model Version** liên kết với gói mô hình nguồn và đánh số theo thứ tự đăng ký. Nếu đăng ký cùng gói mô hình dưới tên mới, MLflow sẽ cấp Version 1.

### Đăng ký mô hình

MLflow cho phép đăng ký mô hình ngay khi đóng gói bằng cách truyền `registered_model_name` cho `log_model()` hoặc đăng ký sau bằng `mlflow.register_model()`. Để đăng ký đúng gói đã kiểm tra ở mục 3.1, chúng ta dùng `search_logged_models()` để lọc theo tên mô hình, `model_id` và Tag `packaging_validation=passed` trong Experiment `mvtec-demo`.

```python
name = "anomaly-detector"
experiment = mlflow.get_experiment_by_name("mvtec-demo")
query = (
    f"name = '{name}' AND tags.packaging_validation = 'passed' "
    f"AND model_id = '{model_id}'"
)

matches = client.search_logged_models(
    [experiment.experiment_id], filter_string=query
)
```

Để tránh đăng ký trùng, chúng ta dùng `search_model_versions()` để đối chiếu trường `source` của các phiên bản hiện có với Model URI của gói đã chọn. Nếu chưa có phiên bản nào trỏ đến gói này, chúng ta mới gọi `mlflow.register_model()`.

```python
if len(matches) != 1:
    raise ValueError("Expected one verified model package.")

logged = matches[0]
model_uri = f"models:/{logged.model_id}"

versions = client.search_model_versions(f"name = '{name}'")
version = next((v for v in versions if v.source == model_uri), None)
if version is None:
    version = mlflow.register_model(model_uri, name)

number = version.version
```

### Quản lý thông tin mô hình và phiên bản

Khi đăng ký `anomaly-detector` lần đầu, MLflow tạo Registered Model và Version 1. Chúng ta có thể bổ sung **Description** và **Tags** ở hai cấp tùy theo phạm vi áp dụng.

- **Registered Model** lưu nhiệm vụ phát hiện bất thường trên ảnh sản phẩm, áp dụng cho mọi phiên bản.
- **Model Version** lưu cách tính điểm và định dạng ảnh đầu vào của phiên bản đang xét.

```python
client.update_registered_model(
    name, description="Detect anomalies in product images."
)
client.set_registered_model_tag(name, "task", "anomaly-detection")

client.update_model_version(
    name, number,
    description="Scores each image against a prototype and flags scores above the fitted threshold.",
)
client.set_model_version_tag(name, number, "input_format", "base64")
```

Trên MLflow UI, chúng ta mở **Model registry** rồi chọn `anomaly-detector`. Tag `task` nằm trong phần thông tin chung của mô hình (2), còn `input_format` nằm trên dòng Version 1 trong danh sách **Versions** (3).

![Tên, mô tả, Tags và danh sách phiên bản của anomaly-detector](assets/screenshots/registered-model.png)

*Thông tin chung và danh sách phiên bản của `anomaly-detector`.*

### Truy xuất nguồn gốc mô hình

Để tìm lại cấu hình huấn luyện và kết quả đánh giá của phiên bản vừa đăng ký, chúng ta chọn **Version 1** trong danh sách **Versions**. Từ đây, chúng ta có thể lần theo các liên kết đến gói mô hình và các Run liên quan.

> **Model Lineage**
>
> Mối liên hệ giữa mô hình với dữ liệu, mã nguồn và các lần thực nghiệm đã tạo ra mô hình đó.

![Run đóng gói, mô hình nguồn, mô tả và Tags của Version 1](assets/screenshots/model-version.png)

*Nguồn gốc của Version 1 trong Model Registry.*

Trên trang **Version 1**, **Source Model** và **Source Run** (2) lần lượt dẫn đến gói `anomaly-detector` và Run đóng gói `package-detector`. Để truy về Run huấn luyện bằng Python, chúng ta lấy ID của Run đóng gói từ thuộc tính `run_id` của phiên bản rồi đọc Tag `source_run_id` đã lưu ở mục 3.1.

```python
selected = client.get_model_version(name, number)
packaging = client.get_run(selected.run_id)
training = client.get_run(packaging.data.tags["source_run_id"])

print(training.data.params)
print(training.data.metrics)
```

Trong **Parameters**, `shots = 1` và `quantile = 0.95` khớp với cấu hình đã chọn ở mục 2.3. Chúng ta cũng có thể xem lại kết quả đánh giá trên tập test trong **Metrics** của cùng Run.

### Nạp mô hình từ Model Registry

Để nạp mô hình theo tên và số phiên bản, chúng ta truyền URI có dạng `models:/<model_name>/<version>` cho `mlflow.pyfunc.load_model()`. Với Version 1 của `anomaly-detector`, chúng ta dùng lại Input Example ở mục 3.1 để so sánh dự đoán trên cùng ảnh mẫu.

```python
package = mlflow.artifacts.download_artifacts(artifact_uri=model_uri)
input_example = mlflow.models.Model.load(package).load_input_example(package)

version_uri = f"models:/{name}/{number}"
detector = mlflow.pyfunc.load_model(version_uri)
predictions = detector.predict(input_example)
```

## 3.3. Quản lý vòng đời mô hình

Với URI `models:/anomaly-detector/1` ở mục 3.2, mỗi lần chuyển sang phiên bản mới, chúng ta phải cập nhật số phiên bản trong từng ứng dụng. Để giữ nguyên URI, chúng ta có thể thay số phiên bản bằng **Model Alias** rồi chuyển Alias sang phiên bản mới ngay trong Model Registry.

> **Model Alias**
>
> Tên tham chiếu có thể gán lại cho các phiên bản khác nhau của cùng một Registered Model.

### Quản lý phiên bản bằng Model Alias

Trước khi thay thế mô hình đang dùng, chúng ta cần đánh giá phiên bản mới và chuẩn bị phương án khôi phục phiên bản cũ. Trong bài thực hành này, chúng ta quy ước ba Alias theo vai trò của từng phiên bản.

| Alias | Vai trò |
|---|---|
| `champion` | Phiên bản đang được sử dụng |
| `challenger` | Phiên bản được đánh giá để thay thế Champion |
| `previous` | Phiên bản trước đó để khôi phục khi cần |

URI tham chiếu đến mô hình qua Alias có dạng `models:/<model_name>@<alias>`. Chúng ta dùng `set_registered_model_alias()` để gán `champion` cho Version 1 rồi nạp mô hình qua `@champion`.

```python
name = "anomaly-detector"
baseline = client.get_model_version(name, "1")
client.set_registered_model_alias(name, "champion", baseline.version)

champion_uri = f"models:/{name}@champion"
champion = mlflow.pyfunc.load_model(champion_uri)
```

MLflow tra cứu phiên bản mà `champion` trỏ đến mỗi khi chúng ta gọi `mlflow.pyfunc.load_model()`. Vì vậy, sau khi đổi Alias, ứng dụng vẫn dùng mô hình đã nạp cho đến khi gọi lại `load_model()` với cùng URI.

Để quyết định có thay Champion hay không, chúng ta đánh giá cả hai phiên bản trên cùng tập dữ liệu. Challenger phải đạt các ngưỡng tối thiểu và đáp ứng tiêu chí so sánh với Champion như minh họa trong Hình 8.

[![Nếu B đạt tiêu chí, nhóm chuyển champion từ A sang B. Khi cần khôi phục, nhóm gán lại champion cho A](assets/figures/08-champion-challenger.png)](assets/figures/08-champion-challenger.pdf)

*Hình 8. Đánh giá Challenger và khôi phục Champion cũ khi cần.*

Nếu B đạt yêu cầu, chúng ta gán `previous` cho A rồi chuyển `champion` sang B (**Promotion**). Nếu cần khôi phục mô hình cũ (**Rollback**), chúng ta chuyển `champion` về phiên bản mà `previous` trỏ đến.

### Huấn luyện lại mô hình khi dữ liệu thay đổi

Giả sử đèn trên dây chuyền sản xuất yếu dần khiến ảnh sản phẩm tối hơn so với dữ liệu huấn luyện. Để xem Champion còn phát hiện chính xác sản phẩm lỗi hay không, chúng ta mô phỏng tình huống này bằng cách giảm dần độ sáng của ảnh từ 100% xuống 80% rồi dùng Version 1 để dự đoán.

![Ảnh bình thường và ảnh lỗi dưới ba mức sáng](assets/figures/lighting-examples.png)

*Dự đoán của Version 1 ở ba mức sáng.*

Ở hàng đầu tiên, khi độ sáng giảm từ 100% xuống 85%, điểm bất thường tăng từ 0,021 lên 0,057 và vượt ngưỡng 0,0414 dù sản phẩm vẫn đạt yêu cầu. Để xem cảnh báo nhầm có phổ biến ở mức sáng này hay không, chúng ta so sánh phân phối độ sáng và điểm bất thường trên toàn bộ nhóm ảnh bình thường.

![Phân phối độ sáng và điểm bất thường của ảnh bình thường](assets/figures/lighting-distributions.png)

*Phân phối độ sáng và điểm bất thường ở mức sáng 100% và 85%.*

Ở biểu đồ bên trái, phân phối độ sáng dịch về phía các giá trị thấp hơn khi đèn yếu dần. Sự thay đổi phân phối dữ liệu đầu vào theo thời gian (**Data Drift**) có thể ảnh hưởng đến dự đoán của mô hình. Trong trường hợp này, biểu đồ bên phải cho thấy khi ảnh tối đi, tỷ lệ sản phẩm đạt yêu cầu bị cảnh báo nhầm cũng tăng lên.

![Recall và FPR của Version 1 theo mức sáng](assets/figures/lighting-performance.png)

*Recall và FPR của Version 1 khi giảm độ sáng.*

Khi độ sáng giảm 15%, FPR tăng từ khoảng 19% lên 59%, còn Recall giảm từ 100% xuống khoảng 91%. Với giả định tình trạng thiếu sáng sẽ kéo dài, chúng ta tạo **Dataset V2** bằng cách giảm độ sáng của ảnh huấn luyện và validation trong **Dataset V1** xuống còn 80% đến 90% so với ban đầu.

Để đánh giá ảnh hưởng của dữ liệu mới, chúng ta huấn luyện lại detector với cấu hình `shots = 1` và `quantile = 0.95` của Version 1. Sau đó, chúng ta mở lại Run huấn luyện bằng `mlflow.start_run(run_id=run_id)` để lưu kết quả đánh giá Champion và hệ số điều chỉnh độ sáng của từng ảnh dưới dạng Artifact.

```python
with mlflow.start_run(run_id=run_id):
    mlflow.log_dict(dict(recipe, factors=factors), "lighting.json")
    mlflow.log_text(summary.to_csv(), "champion-probes.csv")
```

Sau khi đóng gói và kiểm tra detector như ở mục 3.1, chúng ta đăng ký mô hình thành Version 2 rồi gán Alias `challenger`. Nhờ đó, chúng ta có thể đánh giá ứng viên mới qua `@challenger` trong khi các ứng dụng dùng `@champion` vẫn nạp Version 1.

```python
first = client.get_model_version(name, "2")
client.set_registered_model_alias(name, "challenger", first.version)
```

### Đánh giá Champion và Challenger

Chúng ta dựa vào kết quả trên **ảnh thiếu sáng** để quyết định có nên thay thế Champion hay không. Với mỗi chỉ số, chúng ta xét cả giá trị mà Challenger đạt được và mức thay đổi so với Champion.

| Chỉ số | Yêu cầu đối với Challenger | So với Champion |
|---|---|---|
| Recall | Tối thiểu 95% | Giảm tối đa 2 điểm phần trăm |
| FPR | Tối đa 20% | Giảm ít nhất 5 điểm phần trăm |

Để so sánh hai phiên bản, chúng ta dùng tập ảnh mới gồm 64 ảnh bình thường và 64 ảnh lỗi ở mỗi mức sáng. Ngoài ảnh thiếu sáng, chúng ta cũng đánh giá trên ảnh ở mức sáng ban đầu để dự phòng trường hợp nhà máy thay đèn.

![So sánh Version 1 và Version 2](assets/figures/comparison-v1-v2.png)

*Recall và FPR của Version 1 và Version 2.*

Trên ảnh thiếu sáng, Version 2 giảm FPR từ 54,7% xuống 0% nhưng Recall cũng giảm từ 90,6% xuống 82,8%. Vì Recall thấp hơn ngưỡng 95% và giảm quá 2 điểm phần trăm so với Version 1, chúng ta giữ nguyên Champion và gắn Tag `lighting_validation=failed` cho Version 2.

```python
client.set_model_version_tag(name, first.version, "lighting_validation", "failed")
```

Kết quả này không làm thay đổi Tag `packaging_validation=passed` trên Logged Model. Detector vẫn cho cùng dự đoán sau khi đóng gói, nhưng khả năng phát hiện sản phẩm lỗi khi thiếu sáng chưa đạt yêu cầu của dây chuyền.

### Lựa chọn Challenger mới

Để tìm Challenger có Recall cao hơn, chúng ta so sánh `dev_recall` và `dev_fpr` của sáu cấu hình huấn luyện trên Dataset V2. Hai Metric này được tính trên tập ảnh dành riêng cho việc chọn cấu hình. Nhờ Tag `lighting_search`, chúng ta có thể lọc cả sáu Run bằng `mlflow.search_runs()` hoặc trực tiếp trong tab **Runs** của Experiment `mvtec-demo`.

```python
packaging = client.get_run(first.run_id)
training = client.get_run(packaging.data.tags["source_run_id"])
group = training.data.tags["lighting_search"]

query = f"tags.lighting_search = '{group}' AND attributes.status = 'FINISHED'"
results = mlflow.search_runs(
    experiment_ids=[training.info.experiment_id], filter_string=query
)
print(query)
```

![Các Run huấn luyện trên Dataset V2](assets/screenshots/challenger-runs.png)

*So sánh các cấu hình huấn luyện trên Dataset V2 trong MLflow Tracking.*

Với `quantile = 0.9`, hai cấu hình 1-shot và 8-shot cùng đạt Recall 95,31%. Vì cấu hình 1-shot (3) có FPR thấp hơn (15,6% so với 18,8%), chúng ta chọn mô hình từ Run này để đóng gói, đăng ký thành Version 3 và gán Alias `challenger`.

```python
candidate = client.get_model_version(name, "3")
client.set_registered_model_alias(name, "challenger", candidate.version)
```

| Phiên bản mô hình | Phiên bản dữ liệu | `shots` | `quantile` |
|---|---|---:|---:|
| Version 1 | V1 | 1 | 0.95 |
| Version 2 | V2 | 1 | 0.95 |
| Version 3 | V2 | 1 | 0.90 |

Với Version 3, chúng ta vẫn áp dụng bốn tiêu chí đã đặt ra nhưng dùng tập ảnh mới, tách biệt với tập chọn cấu hình và tập đánh giá Version 2. Để so sánh hai phiên bản trên cùng dữ liệu, chúng ta đánh giá lại Champion trên tập ảnh này.

![So sánh Version 1 và Version 3](assets/figures/comparison-v1-v3.png)

*Recall và FPR của Version 1 và Version 3.*

Trên ảnh thiếu sáng, Version 3 đạt Recall 100% và giảm FPR từ 50% xuống 14,1% so với Champion, đáp ứng cả bốn tiêu chí. Chúng ta lưu kết quả đánh giá vào Artifact `decision.json` trong Run huấn luyện và gắn Tag `lighting_validation=passed` cho phiên bản này.

```python
client.set_model_version_tag(name, candidate.version, "lighting_validation", "passed")
```

### Promotion và Rollback trong Model Registry

Để có thể quay lại Version 1 khi cần, chúng ta gán `previous` cho phiên bản này trước khi chuyển `champion` sang Version 3. Sau đó, chúng ta nạp lại mô hình qua URI `models:/anomaly-detector@champion`.

```python
baseline = client.get_model_version_by_alias(name, "champion")
candidate = client.get_model_version_by_alias(name, "challenger")

client.set_registered_model_alias(name, "previous", baseline.version)
client.set_registered_model_alias(name, "champion", candidate.version)
detector = mlflow.pyfunc.load_model(champion_uri)
```

Ở mức sáng ban đầu, FPR của Version 3 lên đến 89,1%, trong khi FPR của Version 1 chỉ ở mức 15,6%. Giả sử nhà máy thay đèn và độ sáng trở lại như cũ, chúng ta có thể thực hiện Rollback bằng cách gán lại `champion` cho phiên bản mà `previous` đang tham chiếu đến.

```python
prior = client.get_model_version_by_alias(name, "previous")
client.set_registered_model_alias(name, "champion", prior.version)
detector = mlflow.pyfunc.load_model(champion_uri)
```

Sau khi thử Rollback, chúng ta chuyển `champion` trở lại Version 3 để tiếp tục sử dụng trong điều kiện thiếu sáng. Lúc này, chúng ta có thể gỡ Alias `challenger` bằng `delete_registered_model_alias()`.

```python
client.set_registered_model_alias(name, "champion", candidate.version)
client.delete_registered_model_alias(name, "challenger")
detector = mlflow.pyfunc.load_model(champion_uri)
```

### Theo dõi lịch sử thay đổi Alias

Mở `anomaly-detector` trong **Model registry**, chúng ta thấy `champion` và `previous` lần lượt trỏ đến Version 3 và Version 1 (1, 3). Dù không còn Alias, Version 2 vẫn có thể được nạp theo số phiên bản.

![Các phiên bản và Alias của anomaly-detector](assets/screenshots/model-aliases.png)

*Các Alias của `anomaly-detector` sau khi chuyển Champion.*

Cột **Aliases** chỉ hiển thị trạng thái hiện tại nên chúng ta lưu lịch sử thay đổi dưới dạng Artifact trong Run huấn luyện của Version 3. Để xem lại từng lần chuyển, chúng ta mở tab **Artifacts** của Run này rồi chọn `lifecycle/v1-vs-v3/alias-history.json`.

![Lịch sử chuyển Alias champion trong Run được chọn](assets/screenshots/alias-history.png)

*Lịch sử thay đổi Alias `champion` trong MLflow Tracking.*

Sau mỗi lần chuyển, chúng ta nạp mô hình qua `@champion` và qua số phiên bản để so sánh dự đoán trên cùng tập ảnh. Giá trị `Matched` cho biết hai cách nạp cho kết quả trùng khớp ở bước tương ứng.

### Đánh giá Champion trên tập test

Để đánh giá Version 3 trên những sản phẩm chưa dùng khi chọn cấu hình và so sánh phiên bản, chúng ta dành riêng một tập test. Kết quả được lưu trong `final-test.csv` cùng thư mục với `decision.json`.

| Điều kiện ánh sáng | Recall | FPR |
|---|---:|---:|
| Ban đầu | 100% | 85,94% |
| Thiếu sáng | 95,31% | 6,25% |

Trên tập test, Version 3 vẫn đạt các ngưỡng Recall và FPR khi thiếu sáng nhưng cảnh báo nhầm hơn 85% số ảnh bình thường ở mức sáng ban đầu. Nếu dây chuyền hoạt động trong cả hai điều kiện, chúng ta cần xem xét lại việc dùng Version 3 cho toàn bộ ảnh.

Khi theo dõi mô hình sau triển khai, chúng ta cần dữ liệu tham chiếu của đúng phiên bản đang sử dụng. Từ Alias `champion`, chúng ta tìm lại Run huấn luyện như ở mục 3.2 rồi truy cập thư mục `bundle` của Run này.

```python
selected = client.get_model_version_by_alias(name, "champion")
packaging = client.get_run(selected.run_id)
training = client.get_run(packaging.data.tags["source_run_id"])
source = f"runs:/{training.info.run_id}/bundle/"
```

Điểm bất thường của từng ảnh validation trong `reference.csv` được tính theo prototype lưu trong `model.json` nên hai tệp phải lấy từ cùng một Run. Khi chuyển Champion, chúng ta cần tải lại cả hai tệp vì việc đổi Alias trong Registry không tự cập nhật các bản sao trên máy.

<a name="trien-khai"></a>

# 4. Triển khai MLflow tập trung

Sau khi chuyển Alias `champion` sang Version 3, chúng ta có thể nạp phiên bản mới với cùng Model URI. Tuy nhiên, nếu mỗi thành viên dùng Tracking Server riêng, việc đổi Alias trên máy của chúng ta chỉ có hiệu lực với các ứng dụng kết nối đến server này.

Để cả nhóm cùng theo dõi kết quả thực nghiệm và nạp đúng phiên bản mô hình đã chọn, chúng ta sẽ kết nối các Client đến một **MLflow Tracking Server** dùng chung.

## 4.1. Kiến trúc và triển khai MLflow Tracking Server

Ở mục 2.1, Tracking Server lưu thông tin thực nghiệm trong SQLite và các Artifact trên ổ đĩa. Khi triển khai MLflow cho cả nhóm, chúng ta có thể thay đổi nơi lưu dữ liệu mà vẫn giữ nguyên cách các Client ghi và truy vấn kết quả qua Tracking Server.

[![Client A và B dùng chung Tracking Server, metadata lưu trong PostgreSQL và Artifact lưu trong RustFS](assets/figures/09-centralized-mlflow.png)](assets/figures/09-centralized-mlflow.pdf)

*Hình 9. Tracking Server dùng chung với PostgreSQL và RustFS.*

Trong kiến trúc này, khi một thành viên mở Run trên MLflow UI, Tracking Server truy vấn PostgreSQL để hiển thị các Parameters và Metrics. Nếu người dùng tải mô hình hoặc báo cáo đánh giá của Run đó, Tracking Server sẽ lấy các tệp tương ứng từ RustFS.

| Thành phần | Công nghệ | Lý do lựa chọn |
|---|---|---|
| Backend Store | PostgreSQL | Hỗ trợ nhiều kết nối đồng thời khi các thành viên cùng ghi và truy vấn kết quả. |
| Artifact Store | RustFS | Cung cấp dịch vụ Object Storage tương thích với API của Amazon S3 và có thể triển khai trên máy cá nhân. |

Nếu truy cập trực tiếp RustFS, mỗi thành viên phải cấu hình địa chỉ kết nối và thông tin xác thực trên máy của mình. Với **Artifact Proxy**, chúng ta chỉ cần thiết lập kết nối đến RustFS trên Tracking Server.

> **Artifact Proxy**
>
> Cơ chế chuyển tiếp yêu cầu tải lên và tải xuống Artifact giữa Client và Artifact Store thông qua Tracking Server.

### Triển khai Tracking Server

Để mô phỏng môi trường làm việc nhóm, chúng ta chạy các Client và Tracking Server trên cùng máy. Trong thư mục `02-mlflow/05-collaboration`, chúng ta tạo tệp `.env` từ mẫu nếu chưa có rồi dùng Docker Compose để khởi động Tracking Server, PostgreSQL và RustFS.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose up -d
```

Khi Tracking Server sẵn sàng, chúng ta mở `http://127.0.0.1:5001` trong trình duyệt để truy cập MLflow UI và dùng địa chỉ này làm Tracking URI cho các Client. Do sử dụng hệ thống lưu trữ riêng, server mới không hiển thị các Run và phiên bản mô hình đã tạo trên server ở cổng `5000`.

### Ghi nhận và truy xuất kết quả thực nghiệm

Trong Notebook, chúng ta dùng `mlflow.set_tracking_uri()` để kết nối đến Tracking Server vừa triển khai. Vì hàm `train()` đọc Tracking URI từ biến môi trường `MLFLOW_TRACKING_URI`, chúng ta gán cùng địa chỉ cho biến này trước khi huấn luyện detector trên Dataset V2.

```python
uri = "http://127.0.0.1:5001"
mlflow.set_tracking_uri(uri)
os.environ["MLFLOW_TRACKING_URI"] = uri

run_id = train(root, shots=4, quantile=0.95)

client = mlflow.MlflowClient()
run = client.get_run(run_id)
print(run.info.artifact_uri)
```

```text
mlflow-artifacts:/1/082df0aa683f448d9b45c4f35ecc0621/artifacts
```

Với Run `4-shot` vừa tạo trong Experiment `mvtec-demo`, tiền tố `mlflow-artifacts:/` cho biết Client truy cập các tệp thông qua Tracking Server. Dựa vào Run ID, chúng ta có thể đọc Metric `threshold` từ Backend Store và tải thư mục `bundle` từ Artifact Store.

```python
threshold = run.data.metrics["threshold"]
bundle = Path(client.download_artifacts(run_id, "bundle"))
```

Để kiểm tra ngưỡng phát hiện đã ghi trong Run, chúng ta đối chiếu `threshold` với giá trị lưu trong `model.json`. Từ các điểm bất thường trong `reference.csv`, chúng ta cũng có thể tính lại ngưỡng theo giá trị `quantile` đã dùng khi huấn luyện.

| Nguồn dữ liệu | Cách lấy ngưỡng | Giá trị |
|---|---|---:|
| Backend Store | Metric `threshold` của Run | 0,043313 |
| Artifact Store | Ngưỡng trong `model.json` | 0,043313 |
| Artifact Store | Phân vị 95% từ `reference.csv` | 0,043313 |

### Kiểm tra dữ liệu sau khi khởi động lại hệ thống

Nhờ sử dụng Docker Volume, PostgreSQL và RustFS vẫn giữ được dữ liệu khi các container bị xóa và tạo lại. Để kiểm tra khả năng truy xuất dữ liệu sau khi khởi động lại, chúng ta giữ nguyên phiên Python và chạy hai lệnh sau trong terminal.

```powershell
docker compose down
docker compose up -d
```

Khi MLflow UI hoạt động trở lại, chúng ta tạo Client mới và dùng Run ID đã lưu để truy xuất Run `4-shot`. Sau đó, chúng ta đối chiếu Parameters, Metrics và nội dung hai tệp trong `bundle` với dữ liệu đã lấy trước khi khởi động lại.

```python
reader = mlflow.MlflowClient(tracking_uri=uri)
saved = reader.get_run(run_id)
assert saved.data.params == run.data.params
assert saved.data.metrics == run.data.metrics

with TemporaryDirectory() as tmp:
    saved_bundle = Path(reader.download_artifacts(run_id, "bundle", dst_path=tmp))
    for filename in ("model.json", "reference.csv"):
        assert (saved_bundle / filename).read_bytes() == (bundle / filename).read_bytes()

print("Verified run metadata and artifacts for", run_id)
```

## 4.2. Làm việc nhóm với MLflow

Giả sử Client A thử hai cấu hình 1-shot và 4-shot, còn Client B thử cấu hình 8-shot trong cùng Experiment `mvtec-demo`. Để phân biệt ba Run mới với Run `4-shot` ở mục 4.1, hai Client dùng chung giá trị `sweep_id` cho đợt thực nghiệm này. Qua Tag `client` của từng Run, cả nhóm có thể biết ai đã thử cấu hình nào.

```python
run_id = train(root, shots=1, quantile=0.95, sweep_id=sweep_id)
client.set_tag(run_id, "client", "client-a")
```

### So sánh kết quả thực nghiệm giữa các thành viên

Dù làm việc trên Client A hay Client B, chúng ta đều có thể dùng `mlflow.search_runs()` để xem kết quả của cả nhóm. Biểu thức lọc dưới đây chỉ lấy các Run thuộc đợt thực nghiệm hiện tại và đã hoàn tất huấn luyện (`FINISHED`).

```python
query = f"tags.sweep_id = '{sweep_id}' AND attributes.status = 'FINISHED'"
runs = mlflow.search_runs(
    experiment_names=["mvtec-demo"],
    filter_string=query,
)
print(query)
```

Để xem kết quả trên Tracking UI, chúng ta mở tab **Runs** của Experiment `mvtec-demo` rồi dán biểu thức lọc vào thanh tìm kiếm (2). Trong **Columns**, chúng ta chọn Tag `client` để hiển thị tên thành viên bên cạnh kết quả của từng Run (3).

![Ba Run trong Experiment mvtec-demo sau khi lọc theo sweep_id, gồm hai Run của Client A và một Run của Client B](assets/screenshots/multi-client-tracking.png)

*Kết quả thực nghiệm của hai Client trong Experiment `mvtec-demo`.*

Trước khi so sánh, chúng ta kiểm tra xem cả ba Run có cùng giá trị `data_id` và đều sử dụng `quantile = 0.95` hay không. Áp dụng tiêu chí lựa chọn ở mục 2.3, chúng ta thấy chỉ Run 1-shot của Client A có `val_score_std` nằm trong giới hạn cho phép. Với Run ID tương ứng, Client B có thể đọc trực tiếp tệp `model.json` qua Tracking Server mà không cần yêu cầu Client A gửi tệp.

```python
ranking = compare(root, sweep_id)
source_id = ranking.iloc[0].run_id
model = mlflow.artifacts.load_dict(f"runs:/{source_id}/bundle/model.json")
```

### Đăng ký và kiểm tra mô hình dùng chung

Trước khi chia sẻ mô hình trong nhóm, Client A đăng ký mô hình vào Model Registry để Client B có thể nạp đúng phiên bản và đối chiếu kết quả dự đoán với điểm tham chiếu từ Run huấn luyện. Kết quả kiểm tra được ghi nhận bằng Tag `validation_status` trên phiên bản tương ứng.

[![Client A đăng ký Version 1, Client B đối chiếu dự đoán với kết quả tham chiếu và cả hai nạp cùng phiên bản qua champion](assets/figures/10-collaborative-model-review.png)](assets/figures/10-collaborative-model-review.pdf)

*Hình 10. Đăng ký, kiểm tra và chia sẻ mô hình qua Alias `champion`.*

Để Client B có thể chạy thử mô hình đã chọn, Client A đóng gói detector từ Run 1-shot dưới dạng PyFunc rồi đăng ký với tên `team-anomaly-detector`. Vì Model Registry và Tracking Server dùng chung địa chỉ, chúng ta truyền Tracking URI ở mục 4.1 cho `mlflow.set_registry_uri()`.

```python
mlflow.set_registry_uri(uri)
name = "team-anomaly-detector"
versions = client.search_model_versions(f"name = '{name}'")
existing = next((v for v in versions if v.source == model_uri), None)

version = existing or mlflow.register_model(
    model_uri, name,
    tags={
        "publisher": "client-a",
        "validation_status": "pending",
        "source_run_id": source_id,
        "sweep_id": sweep_id,
    },
)
number = str(version.version)
```

Khi đăng ký thành công, MLflow chuyển trạng thái của phiên bản mới sang `READY`. Để phân biệt bước đăng ký với bước kiểm tra dự đoán, nhóm dùng thêm Tag `validation_status` với giá trị ban đầu là `pending`.

Với tên mô hình và số phiên bản do Client A cung cấp, Client B nạp detector từ Model Registry. Để lấy ngưỡng phát hiện và điểm tham chiếu của từng ảnh validation, Client B tìm lại Run huấn luyện qua Tag `source_run_id` của Run đóng gói.

```python
detector = mlflow.pyfunc.load_model(f"models:/{name}/{number}")
version = client.get_model_version(name, number)
packaging = client.get_run(version.run_id)
training_id = packaging.data.tags["source_run_id"]

threshold = client.get_run(training_id).data.metrics["threshold"]
path = client.download_artifacts(training_id, "bundle/reference.csv")
reference = pd.read_csv(path, float_precision="round_trip")
```

Client B chạy thử detector trên tập ảnh validation do Client A cung cấp rồi đối chiếu từng dự đoán theo thứ tự ảnh trong `reference.csv`. Nếu điểm bất thường của từng ảnh khớp trong phạm vi sai số cho phép và tất cả các nhãn đều trùng khớp, Client B cập nhật Tag `reviewer` và chuyển `validation_status` thành `approved`.

```python
predictions = detector.predict(batch)
assert len(predictions) == len(reference) > 0
np.testing.assert_allclose(
    predictions.score, reference.score, rtol=1e-7, atol=1e-9, equal_nan=False
)
np.testing.assert_array_equal(
    predictions.is_anomaly, (reference.score > threshold).astype(int)
)

client.set_model_version_tag(name, number, "reviewer", "client-b")
client.set_model_version_tag(name, number, "validation_status", "approved")
```

### Chia sẻ mô hình thông qua Alias

Việc chuyển `validation_status` thành `approved` không tự động thay đổi mô hình mà cả nhóm đang sử dụng. Nếu nhóm chưa có Champion, Client B gán Alias `champion` cho phiên bản vừa kiểm tra. Khi đã có Champion, nhóm cần so sánh hai phiên bản theo các tiêu chí ở mục 3.3 trước khi quyết định thay thế.

```python
current = client.get_registered_model(name).aliases.get("champion")
if current is None:
    client.set_registered_model_alias(name, "champion", number)
```

Trong **Model registry**, chúng ta mở **Version 1** của `team-anomaly-detector` để xem kết quả. Bên cạnh Alias `champion` (3), chúng ta có thể xem thông tin về hai thành viên phụ trách đăng ký và kiểm tra mô hình trong phần **Tags** (1, 2).

![Version 1 với publisher là client-a, reviewer là client-b, validation_status là approved và Alias champion](assets/screenshots/collaborative-model-review.png)

*Thông tin đăng ký và kiểm tra Version 1 của `team-anomaly-detector`.*

Từ đây, các thành viên có thể nạp mô hình qua `@champion` mà không cần biết số phiên bản. Khi nhóm chuyển Alias sang phiên bản mới, các ứng dụng chỉ cần gọi lại `load_model()` với cùng URI.

```python
detector = mlflow.pyfunc.load_model("models:/team-anomaly-detector@champion")
```

<a name="phu-luc"></a>

## Phụ lục

1. **Mã nguồn:** Các tệp mã nguồn hoàn chỉnh của tutorial có thể được tải tại [đây](https://github.com/T-Sunm/FS-Continual-AD-MLOps).
