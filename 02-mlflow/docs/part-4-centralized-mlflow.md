# 4. Triển khai MLflow tập trung

Ở mục 2.3, chúng ta đã so sánh ba detector sử dụng 1, 4 và 8 ảnh mẫu trong cùng một Experiment. Giả sử bạn thử hai cấu hình 1-shot và 4-shot, còn một đồng nghiệp thử cấu hình 8-shot trên máy khác. Nếu cả hai cùng đặt tên Experiment là `mvtec-demo`, liệu bạn có thấy đủ ba Run khi mở MLflow UI trên máy mình?

Dù trùng tên, hai Experiment vẫn có lịch sử thực nghiệm riêng nếu mỗi người lưu kết quả trong một cơ sở dữ liệu khác nhau. Trong phần này, chúng ta sẽ dùng chung một Tracking Server để so sánh kết quả của cả hai thành viên, sau đó chia sẻ detector đã chọn qua Model Registry.

## 4.1. Kiến trúc và triển khai MLflow Tracking Server

### Kiến trúc MLflow Tracking

> **MLflow Tracking Server**
>
> MLflow Tracking Server cung cấp REST API để các chương trình ghi và truy vấn kết quả thực nghiệm, cùng giao diện MLflow UI để người dùng xem và so sánh các Run trên trình duyệt.

![Chương trình Python và trình duyệt truy cập Tracking Server dùng chung với PostgreSQL và RustFS](assets/diagrams/mlflow-tracking-architecture.svg)

*Hình 4.1. Kiến trúc MLflow Tracking với PostgreSQL và RustFS.*

Ở mục 2.2, chương trình huấn luyện dùng `mlflow.log_metrics()` để ghi các chỉ số, trong đó có ngưỡng phát hiện bất thường `threshold`, và `mlflow.log_artifacts()` để lưu các tệp của Run. Một trong các tệp này là `reference.csv`, chứa điểm bất thường của từng ảnh validation.

Trong cấu hình ở Hình 4.1, MLflow Python SDK gửi cả hai loại dữ liệu đến Tracking Server qua REST API. Server lưu giá trị `threshold` trong Backend Store và tệp `reference.csv` trong Artifact Store. Nhờ cách tổ chức này, chúng ta có thể so sánh ngưỡng giữa các Run ngay trên MLflow UI và chỉ cần tải tệp chứa điểm của từng ảnh khi muốn tính lại ngưỡng.

| Thành phần | Dữ liệu của Run | Lựa chọn trong bài thực hành |
|---|---|---|
| Backend Store | Run ID, Parameters, Metrics, Tags và vị trí lưu Artifacts | PostgreSQL hỗ trợ nhiều kết nối đồng thời, phù hợp khi các thành viên cùng ghi và truy vấn kết quả. |
| Artifact Store | Các tệp như `model.json`, `reference.csv` và biểu đồ đánh giá | RustFS là hệ thống lưu trữ đối tượng tương thích với API S3, có thể triển khai ngay trên máy cá nhân. |

Trong [kiến trúc MLflow Tracking](https://mlflow.org/docs/latest/self-hosting/architecture/overview/), cách Client truy cập Artifact Store phụ thuộc vào cấu hình của Tracking Server. Ở bài thực hành này, server đóng vai trò **Artifact Proxy**, lưu tệp nhận từ Client vào RustFS và đọc lại các tệp đó khi có yêu cầu tải xuống. Nhờ vậy, các thành viên có thể dùng chung Artifacts mà không cần cấu hình thông tin truy cập RustFS trên từng máy.

### Triển khai Tracking Server

Sau khi chuẩn bị môi trường theo [hướng dẫn trong README](../README.md), chúng ta chạy lệnh sau tại thư mục `02-mlflow/05-collaboration` để Docker Compose khởi động Tracking Server, PostgreSQL và RustFS.

```powershell
docker compose up -d
```

Trong bài thực hành, hai Client và Tracking Server đều chạy trên cùng một máy. Khi server sẵn sàng, chúng ta mở [MLflow UI](http://127.0.0.1:5001) tại `http://127.0.0.1:5001` và dùng chính địa chỉ này làm **Tracking URI** để kết nối cả hai Client đến server.

Vì server mới sử dụng các kho lưu trữ riêng, các Run đã tạo ở mục 2 và 3 sẽ không xuất hiện trên giao diện này.

### Ghi nhận và truy xuất kết quả thực nghiệm

Trước khi huấn luyện lại detector 4-shot trên bộ dữ liệu V2, chúng ta dùng `mlflow.set_tracking_uri()` để chọn server cho phiên Python hiện tại. Để hàm `train()` ở mục 2 kết nối đến cùng server, chúng ta gán địa chỉ vừa chọn cho biến môi trường `MLFLOW_TRACKING_URI`.

```python
uri = "http://127.0.0.1:5001"
mlflow.set_tracking_uri(uri)
os.environ["MLFLOW_TRACKING_URI"] = uri

run_id = train(root, shots=4, quantile=0.95)
```

Từ Run ID mà hàm huấn luyện trả về, chúng ta dùng `get_run()` để xem vị trí lưu Artifacts của Run `4-shot` trong Experiment `mvtec-demo`.

```python
client = mlflow.MlflowClient()
run = client.get_run(run_id)
print(run.info.artifact_uri)
```

```text
mlflow-artifacts:/1/082df0aa683f448d9b45c4f35ecc0621/artifacts
```

Tiền tố `mlflow-artifacts:/` cho biết Client sẽ tải các tệp thông qua Tracking Server. Với cùng Run ID, chúng ta đọc Metric `threshold` từ thông tin của Run rồi tải thư mục `bundle` để kiểm tra lại ngưỡng đã ghi.

```python
threshold = run.data.metrics["threshold"]
bundle = client.download_artifacts(run_id, "bundle")
```

Trong thư mục `bundle`, tệp `model.json` chứa ngưỡng mà detector dùng khi dự đoán, còn `reference.csv` chứa điểm bất thường của 56 ảnh validation. Với `quantile = 0.95`, chúng ta lấy phân vị 95% của 56 điểm này rồi đối chiếu với hai giá trị đã lưu.

| Cách lấy ngưỡng | Giá trị |
|---|---:|
| Đọc Metric `threshold` của Run | 0,043313 |
| Đọc ngưỡng trong `model.json` | 0,043313 |
| Tính lại từ `reference.csv` | 0,043313 |

### Truy xuất lại Run sau khi tạo lại các dịch vụ

Chúng ta giữ nguyên phiên Python để dùng lại Run ID và các tệp vừa tải, sau đó chạy lần lượt hai lệnh sau trong terminal tại thư mục `05-collaboration`.

```powershell
docker compose down
docker compose up -d
```

Khi MLflow UI hoạt động trở lại, chúng ta tạo một Client mới và truy vấn Run theo ID cũ.

```python
reader = mlflow.MlflowClient(tracking_uri=uri)
saved = reader.get_run(run_id)
saved_bundle = reader.download_artifacts(run_id, "bundle")
```

Chúng ta kiểm tra dữ liệu trong Backend Store bằng cách đối chiếu Metric `threshold` của Run vừa truy vấn với giá trị đã đọc trước đó. Với Artifact Store, chúng ta so sánh nội dung `model.json` và từng điểm trong `reference.csv` với bản đã tải trước khi tạo lại các dịch vụ.

## 4.2. Làm việc nhóm với MLflow

### Tổ chức thực nghiệm giữa nhiều thành viên

Ở mục 4.1, chúng ta đã tạo một Run tên `4-shot` trong Experiment `mvtec-demo`. Khi thử lại cấu hình này cùng với 1-shot và 8-shot, làm sao biết Run `4-shot` nào thuộc đợt so sánh hiện tại?

Chúng ta mô phỏng hai thành viên bằng hai tiến trình Python độc lập chạy lần lượt trên cùng một máy, trong đó Client A thử hai cấu hình 1-shot và 4-shot, còn Client B thử cấu hình 8-shot. Để tìm lại đúng ba Run trong Experiment, hai Client cùng ghi một mã nhận diện đợt thực nghiệm vào Tag `sweep_id`.

| Thông tin | Ví dụ | Mục đích |
|---|---|---|
| Experiment | `mvtec-demo` | Tập hợp các Run của cùng bài toán |
| Run Name | `4-shot` | Nhận biết cấu hình huấn luyện |
| Tag `client` | `client-a` | Xác định Client đã thực hiện Run |
| Tag `sweep_id` | Mã chung của ba Run | Phân biệt các đợt thực nghiệm |
| Tag `data_id` | Mã băm tính từ danh sách tệp và nội dung ảnh | Đối chiếu dữ liệu giữa các Run |

Ngoài hai Tag `sweep_id` và `data_id` do hàm `train()` ghi lại như ở mục 2, mỗi Client còn dùng Run ID vừa nhận để gắn tên của mình vào Run. Chẳng hạn, khi thử cấu hình 1-shot, Client A gọi `set_tag()` ngay sau khi huấn luyện xong.

```python
run_id = train(root, shots=1, quantile=0.95, sweep_id=sweep_id)
client.set_tag(run_id, "client", "client-a")
```

### Truy vấn và so sánh kết quả thực nghiệm

Sau khi cả hai Client hoàn tất việc huấn luyện, chúng ta dùng `search_runs()` để tìm các Run có cùng `sweep_id` và trạng thái `FINISHED`.

```python
query = f"tags.sweep_id = '{sweep_id}' AND attributes.status = 'FINISHED'"
runs = mlflow.search_runs(experiment_names=["mvtec-demo"], filter_string=query)
```

Trên MLflow UI, chúng ta mở Experiment `mvtec-demo` (1), nhập nội dung của `query` vào ô tìm kiếm (2) và hiển thị thêm cột `client` (3). Trong hai Run cùng tên `4-shot`, chỉ Run do Client A vừa tạo thuộc đợt thực nghiệm này.

![Ba Run trong Experiment mvtec-demo sau khi lọc theo sweep_id, gồm hai Run của Client A và một Run của Client B](assets/screenshots/multi-client-tracking.png)

*Hình 4.2. Kết quả thực nghiệm của hai Client trong cùng một Experiment.*

Sau khi lọc, chúng ta đối chiếu từng cấu hình với phân công ban đầu và kiểm tra xem cả ba Run có cùng `data_id` và `quantile = 0.95` hay không.

| Client | Run | Độ lệch chuẩn của điểm validation | Thời gian huấn luyện (giây) | Đủ điều kiện |
|---|---|---:|---:|---|
| A | 1-shot | 0,010907 | 0,000335 | Có |
| A | 4-shot | 0,012168 | 0,001726 | Không |
| B | 8-shot | 0,012084 | 0,002188 | Không |

Theo tiêu chí ở mục 2.3, chỉ Run 1-shot của Client A có độ lệch chuẩn nằm trong giới hạn cho phép. Từ kết quả truy vấn, Client B có thể lấy ID của Run này (`source_id`) để đọc trực tiếp tệp `model.json` do Client A lưu lại.

```python
model = mlflow.artifacts.load_dict(f"runs:/{source_id}/bundle/model.json")
```

### Đăng ký và kiểm tra mô hình dùng chung

Từ tệp `model.json`, Client B có thể xem prototype và ngưỡng phát hiện, nhưng vẫn cần mã xử lý ảnh để tính điểm bất thường. Vì vậy, Client A đóng gói detector dưới dạng PyFunc như ở mục 3.1 và ghi ID của Run 1-shot vào Tag `source_run_id` trên Run đóng gói để Client B có thể truy xuất kết quả huấn luyện sau này.

Với URI của gói PyFunc (`model_uri`), Client A đăng ký mô hình dưới tên `team-anomaly-detector` trên server dùng chung và đặt Tag `validation_status` là `pending` để báo cho nhóm biết phiên bản này đang chờ kiểm tra.

```python
mlflow.set_registry_uri(uri)
name = "team-anomaly-detector"
version = mlflow.register_model(
    model_uri, name,
    tags={
        "validation_status": "pending",
        "publisher": "client-a",
        "source_run_id": source_id,
        "sweep_id": sweep_id,
    },
)
number = str(version.version)
```

Trong lần đăng ký đầu tiên, Version 1 có trạng thái `READY` trong khi Tag `validation_status` vẫn mang giá trị `pending`.

| Thông tin trên Model Version | Bên cập nhật | Ý nghĩa |
|---|---|---|
| Status `READY` | MLflow | Quá trình đăng ký phiên bản đã hoàn tất. |
| Tag `validation_status = pending` | Client A | Phiên bản đang chờ kiểm tra. |
| Tag `validation_status = approved` | Client B | Phiên bản đã vượt qua bước kiểm tra của nhóm. |

Client A gửi tên mô hình và số phiên bản cho Client B. Dựa vào hai thông tin này, Client B nạp đúng phiên bản cần kiểm tra rồi truy xuất Run đóng gói để tìm lại Run huấn luyện.

```python
detector = mlflow.pyfunc.load_model(f"models:/{name}/{number}")
version = client.get_model_version(name, number)
packaging_run = client.get_run(version.run_id)
training_id = packaging_run.data.tags["source_run_id"]
```

Với ID này, Client B tải tệp `bundle/reference.csv` và đọc Metric `threshold` của cùng Run huấn luyện. Trên lô ảnh validation nhận từ Client A, người kiểm tra đối chiếu điểm dự đoán của từng ảnh với điểm đã lưu trong tệp và kiểm tra nhãn theo quy tắc `score > threshold`.

Vì cả 56 ảnh đều có điểm khớp trong sai số cho phép và nhãn trùng với kết quả tham chiếu, Client B ghi tên mình vào Tag `reviewer` và cập nhật Tag `validation_status` của Version 1 thành `approved`.

```python
client.set_model_version_tag(name, number, "reviewer", "client-b")
client.set_model_version_tag(name, number, "validation_status", "approved")
```

Trong bài thực hành, `approved` chỉ cho biết gói PyFunc tái tạo được dự đoán của detector gốc. Để quyết định có nên thay thế mô hình đang vận hành hay không, nhóm vẫn cần đánh giá Recall và FPR như ở mục 3.3.

### Chia sẻ mô hình thông qua Alias

Tag `validation_status` ghi nhận kết quả kiểm tra, còn Alias `champion` xác định phiên bản mà các thành viên sẽ nạp khi dùng chung một URI. Sau khi phê duyệt Version 1, Client B kiểm tra xem nhóm đã gán Alias này cho phiên bản nào chưa.

```python
current = client.get_registered_model(name).aliases.get("champion")
if current is None:
    client.set_registered_model_alias(name, "champion", number)
elif str(current) != str(number):
    raise ValueError("Another version is champion. Review it before switching.")
```

Nếu mô hình chưa có Alias `champion`, Client B gán Alias này cho phiên bản vừa kiểm tra. Trường hợp `champion` đã trỏ đến một phiên bản khác, chương trình dừng để nhóm xem xét trước khi thay thế.

Trên trang chi tiết Version 1, hai Tag `publisher` và `reviewer` (1) cho biết Client A đã đăng ký mô hình và Client B đã kiểm tra phiên bản này. Tag `validation_status` (2) ghi nhận kết quả `approved`, còn Alias `champion` (3) cho biết nhóm đã chọn Version 1 để sử dụng.

![Version 1 với publisher là client-a, reviewer là client-b, validation_status là approved và Alias champion](assets/screenshots/collaborative-model-review.png)

*Hình 4.4. Thông tin đăng ký, kết quả kiểm tra và Alias của Version 1.*

Client A có thể nạp phiên bản này bằng URI `models:/team-anomaly-detector@champion`.

```python
detector = mlflow.pyfunc.load_model(f"models:/{name}@champion")
```

Trên cả 56 ảnh validation, Client A thu được cùng kết quả dự đoán khi nạp mô hình qua `champion` và khi nạp trực tiếp Version 1. Nếu sau này nhóm chuyển `champion` sang phiên bản khác, các thành viên chỉ cần gọi lại `load_model()` với cùng URI để sử dụng phiên bản mới.

## Phụ lục – Tài liệu thực hành trên GitHub

- **Mục 4.1** — [Notebook 07 – Tracking Server](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/feat/mlflow-workflows/02-mlflow/05-collaboration/07-tracking-server.ipynb), [Docker Compose](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/feat/mlflow-workflows/02-mlflow/05-collaboration/docker-compose.yml), [cấu hình mẫu](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/feat/mlflow-workflows/02-mlflow/05-collaboration/.env.example).
- **Mục 4.2** — [Notebook 08 – Multi-client Tracking](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/feat/mlflow-workflows/02-mlflow/05-collaboration/08-multi-client-tracking.ipynb), [Notebook 09 – Collaborative Model Registry](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/feat/mlflow-workflows/02-mlflow/05-collaboration/09-collaborative-registry.ipynb).
