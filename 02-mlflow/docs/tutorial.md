# MLflow trong MLOps – Từ quản lý thực nghiệm đến chia sẻ mô hình

## Mục lục

1. [Giới thiệu](#gioi-thieu)
2. [Quản lý thực nghiệm](#thuc-nghiem)
3. [Quản lý mô hình](#mo-hinh)
4. [Triển khai MLflow tập trung](#trien-khai)

<a name="gioi-thieu"></a>

# 1. Giới thiệu

<a name="thuc-nghiem"></a>

# 2. Quản lý thực nghiệm

Ở bài DVC, chúng ta đã dùng `dvc repro` để chạy pipeline phát hiện bất thường trên ảnh. Mô hình ban đầu dùng bốn ảnh bình thường để xây dựng prototype. Nếu chỉ dùng một ảnh hoặc tăng lên tám ảnh, ngưỡng phát hiện và thời gian huấn luyện sẽ thay đổi như thế nào?

Để trả lời câu hỏi này, chúng ta cần đối chiếu kết quả của từng lần chạy với cấu hình và dữ liệu đã dùng. Trong phần này, chúng ta sẽ dùng MLflow để lưu lại các lần thử, chọn một cấu hình rồi kiểm tra xem có thể tái lập kết quả hay không. Dữ liệu thực hành vẫn là bộ ảnh tổng hợp từ bài DVC, có cấu trúc thư mục tương tự MVTec AD 2.

## 2.1. Theo dõi thực nghiệm

### Các khái niệm trong MLflow Tracking

> **Experiment Tracking**
>
> Theo dõi thực nghiệm là quá trình ghi lại điều kiện và kết quả của từng lần thử để có thể so sánh các phương án và truy vết nguồn gốc mô hình.

MLflow Tracking cung cấp API để chương trình huấn luyện ghi và truy xuất thông tin, cùng giao diện web để người dùng xem và so sánh kết quả. Để tìm lại một lần thử, trước hết cần phân biệt hai khái niệm trên giao diện.

- **Experiment** là nhóm các lần thử có chung mục tiêu, chẳng hạn tìm cấu hình phát hiện bất thường cho một danh mục sản phẩm.
- **Run** là một lần thực hiện công việc trong Experiment. MLflow cấp cho mỗi Run một mã định danh riêng (Run ID), kể cả khi nhiều Run trùng tên.

Trong bài này, ba lần thử với 1, 4 và 8 ảnh đều thuộc Experiment `mvtec-demo`. Nếu chạy lại cấu hình 4-shot, chúng ta có thêm một Run trong cùng Experiment.

**[Chưa vẽ hình 2.1]**

*Hình 2.1. Cấu trúc tổ chức thực nghiệm trong MLflow.*

<!-- Ghi chú thiết kế: Một Experiment chứa ba Run 1/4/8-shot. Phóng to một Run để thể hiện Parameters, Metrics, Tags, Datasets và Artifacts. -->

Giả sử hai Run 4-shot cho ngưỡng phát hiện khác nhau. Để tìm nguyên nhân, trước hết chúng ta cần biết hai lần chạy có dùng đúng bốn ảnh như nhau và có cùng cách tính ngưỡng hay không. Mỗi nhóm thông tin trong Run giúp trả lời một phần câu hỏi này.

| Thành phần | Vai trò | Ví dụ |
|---|---|---|
| Parameters | Giá trị đầu vào quyết định cấu hình thực nghiệm | `shots = 4`, `quantile = 0.95` |
| Metrics | Kết quả đo lường dưới dạng số, có thể ghi theo từng bước | `threshold`, `val_score_std`, thời gian fit |
| Tags | Metadata bổ sung để mô tả, phân loại hoặc tìm kiếm Run | Git SHA, danh mục sản phẩm, trạng thái lựa chọn |
| Datasets | Thông tin về nguồn, danh tính và vai trò của dữ liệu được sử dụng | Training, validation |
| Artifacts | Các tệp được lưu cùng Run | Prototype, manifest, báo cáo, biểu đồ |

Chẳng hạn, `shots = 4` chỉ cho biết số lượng ảnh. Muốn biết cụ thể bốn ảnh nào đã được chọn, chúng ta cần lưu thêm danh sách đường dẫn trong `selected_images.json`. Khi truy xuất tệp này theo Run ID, chúng ta có thể đối chiếu từng ảnh giữa hai lần chạy.

### Backend Store và Artifact Store

Khi lọc các Run theo `threshold`, MLflow cần truy vấn một giá trị số. Khi mở `selected_images.json`, MLflow cần tìm và đọc nội dung một tệp. Hai thao tác trên cùng một Run sử dụng hai nơi lưu trữ khác nhau.

| Thành phần | Dữ liệu lưu trữ | Ví dụ hệ thống lưu trữ |
|---|---|---|
| Backend Store | Run ID, trạng thái, thời gian, Parameters, Metrics và Tags | SQLite, PostgreSQL |
| Artifact Store | Tệp mô hình, biểu đồ, báo cáo và các tệp đầu ra khác | Local filesystem, object storage tương thích S3 |

Trong cấu hình của bài này, chương trình Python gửi cả chỉ số và tệp đến Tracking Server qua HTTP. Server ghi chỉ số vào SQLite và chuyển tệp vào thư mục lưu artifact trên máy. Khi chúng ta mở Run trên giao diện web, server truy xuất thông tin từ hai nơi này theo yêu cầu.

**[Chưa vẽ hình 2.2]**

*Hình 2.2. Kiến trúc MLflow Tracking trên máy cục bộ.*

<!-- Ghi chú thiết kế: Vẽ Notebook và stage fit của DVC chạy train.py như hai Python Client; DVC nhận lại bundle và metrics đầu ra của pipeline; cả hai client và Tracking UI kết nối Tracking Server qua HTTP, Server truy xuất SQLite và filesystem qua artifact proxy. Dùng lại bố cục cho phần 4. -->

Như hình 2.2 minh họa, cả notebook lẫn chương trình `train.py` do DVC gọi đều có thể gửi kết quả tới cùng một Tracking Server. Nhờ đó, chúng ta có thể so sánh các lần thử trong notebook với kết quả của pipeline ngay trên một giao diện.

### Thiết lập MLflow trên máy cục bộ

Với SQLite, chúng ta có thể lưu lịch sử thực nghiệm ngay trên máy mà không cần chạy thêm dịch vụ cơ sở dữ liệu. Sau khi chuẩn bị môi trường Python và dữ liệu DVC, mở terminal tại thư mục `02-mlflow/` và khởi động Tracking Server.

```powershell
New-Item -ItemType Directory -Force .mlflow/artifacts | Out-Null
mlflow server --host 127.0.0.1 --port 5000 --workers 1 `
    --backend-store-uri sqlite:///.mlflow/mlflow.db `
    --artifacts-destination ./.mlflow/artifacts
```

Trong lệnh trên, `--backend-store-uri` chỉ định cơ sở dữ liệu SQLite, `--artifacts-destination` chỉ định nơi lưu tệp và `--port` xác định cổng kết nối. Để chương trình huấn luyện gửi dữ liệu đến server vừa khởi động, chúng ta cấu hình Tracking URI và chọn Experiment.

```python
import mlflow

mlflow.set_tracking_uri("http://127.0.0.1:5000")
mlflow.set_experiment("mvtec-demo")
```

Trong Python, `set_tracking_uri()` trỏ đến địa chỉ server, còn `set_experiment()` chọn Experiment theo tên và tạo mới nếu cần. Trong mã thực hành, hàm `connect()` lấy địa chỉ từ biến môi trường `MLFLOW_TRACKING_URI` và đặt tên Experiment theo danh mục sản phẩm.

Mở [Tracking UI](http://127.0.0.1:5000) và chọn `mvtec-demo`. Nếu vừa tạo Experiment, bạn sẽ thấy danh sách Run còn trống. Hình 2.3 cho thấy giao diện sau khi hoàn thành các ví dụ trong phần này.

![MLflow Tracking UI](assets/screenshots/tracking-ui-overview.png)

*Hình 2.3. Giao diện MLflow Tracking.*

Trong Experiment `mvtec-demo` (1), danh sách Run (2) có hai dòng cùng tên `4-shot`. Hãy đối chiếu mã nhận diện tập ảnh ở cột Dataset (3), ngưỡng `threshold` ở nhóm Metrics (4) và giá trị `quantile` ở nhóm Parameters (5). Ở cả hai dòng, ngưỡng đều xấp xỉ `0.04116` dù thời gian chạy khác nhau. Để tìm lại các lần thử này khi danh sách dài hơn, nhập `params.shots = '4'` vào ô tìm kiếm (6). Bộ lọc cũng trả về những Run mang tên khác nếu chúng dùng cùng số ảnh.

*Đọc thêm* · [MLflow Tracking](https://mlflow.org/docs/latest/ml/tracking/), [Backend Stores](https://mlflow.org/docs/latest/self-hosting/architecture/backend-store/) và [Artifact Stores](https://mlflow.org/docs/latest/self-hosting/architecture/artifact-store/).

## 2.2. Ghi nhận thông tin thực nghiệm

### Ghi nhận thủ công và tự động

Với cấu hình baseline, chúng ta chọn `shots = 4` và `quantile = 0.95` trước khi huấn luyện. Đến khi tính điểm trên tập validation, chúng ta mới biết ngưỡng phát hiện. Làm thế nào để lưu cả cấu hình lẫn kết quả tính toán vào đúng lần chạy?

> **Manual Logging**
>
> Khi ghi nhận thủ công, người viết chương trình chọn thông tin cần lưu và thời điểm gọi từng API của MLflow.

Hàm `mlflow.start_run()` mở một Run để tiếp nhận thông tin. Trong khối `with`, các lệnh ghi tham số và chỉ số cùng sử dụng Run ID đang hoạt động. Ví dụ dưới đây minh họa riêng bước hiệu chỉnh ngưỡng với năm điểm giả định để chúng ta có thể kiểm tra phép tính.

```python
import numpy as np
import mlflow

scores = [0.010, 0.020, 0.030, 0.040, 0.050]
quantile = 0.95

with mlflow.start_run(run_name="threshold-example"):
    mlflow.log_param("quantile", quantile)
    threshold = float(np.quantile(scores, quantile))
    mlflow.log_metric("threshold", threshold)
```

Theo cách nội suy mặc định của NumPy, phân vị 95% nằm ở vị trí 3,8 nếu đánh số năm điểm từ 0 đến 4. Ngưỡng tính được là `0.040 + 0.8 × (0.050 − 0.040) = 0.048`. Khi thay tập điểm, ngưỡng có thể đổi dù `quantile` vẫn bằng `0.95`.

Vì vậy, chúng ta ghi `quantile` dưới dạng tham số và `threshold` dưới dạng chỉ số. Trong một Run, mỗi tham số giữ nguyên giá trị đã ghi. Với một chỉ số, MLflow có thể lưu cả chuỗi giá trị theo thời gian, chẳng hạn giá trị hàm mất mát trên tập validation sau mỗi vòng huấn luyện.

Khi chương trình ra khỏi khối `with` bình thường, MLflow đánh dấu Run là `FINISHED`. Nếu phép tính phát sinh ngoại lệ và ngoại lệ thoát khỏi khối, Run chuyển sang `FAILED`. Trong trường hợp đó, chúng ta vẫn có thể tra cứu tham số đã ghi trước khi xảy ra lỗi.

| API | Ý nghĩa |
|---|---|
| `mlflow.log_param()`, `mlflow.log_params()` | Ghi một hoặc nhiều tham số |
| `mlflow.log_metric()`, `mlflow.log_metrics()` | Ghi một hoặc nhiều chỉ số |
| `mlflow.set_tag()`, `mlflow.set_tags()` | Gắn metadata mô tả Run |
| `mlflow.log_input()` | Liên kết thông tin dataset với Run |
| `mlflow.log_artifact()`, `mlflow.log_artifacts()` | Lưu tệp hoặc nội dung thư mục |
| `mlflow.log_dict()` | Lưu một đối tượng có thể tuần tự hóa dưới dạng JSON hoặc YAML |

**Ghi nhận tự động (autologging)** giúp giảm số lệnh cần viết khi thư viện huấn luyện có tích hợp với MLflow. Chẳng hạn, nếu sử dụng một bộ phân loại của scikit-learn, chúng ta có thể gọi `mlflow.sklearn.autolog()` trước khi huấn luyện. Khi chương trình gọi phương thức `fit()` của bộ phân loại, MLflow thu thập các tham số và kết quả mà [tích hợp này hỗ trợ](https://mlflow.org/docs/latest/ml/tracking/autolog/).

Trong bài DVC, `fit()` là hàm chúng ta tự viết bằng NumPy và Pillow. Việc đặt tên hàm là `fit` không giúp MLflow nhận ra đâu là ảnh tham chiếu hay cách detector tính ngưỡng. Vì thế, chúng ta chủ động ghi những thông tin này bằng các API trong bảng trên.

### Áp dụng vào bài toán phát hiện bất thường

Trở lại cấu hình 4-shot, detector lấy trung bình các vector đặc trưng của bốn ảnh bình thường để tạo prototype. Với mỗi ảnh validation, detector tính điểm bất thường bằng cách lấy trung bình các độ lệch tuyệt đối giữa từng phần tử của vector ảnh và phần tử tương ứng của prototype. Hàm `fit()` tính phân vị 95% trên 58 điểm thu được rồi trả về ngưỡng cùng các thống kê khác trong `metrics`.

```python
# selected contains the training paths used to build the prototype.
center, rows, metrics = fit(
    root / "data/raw", selected, validation, params["quantile"]
)

with mlflow.start_run(run_name="tracking-demo") as demo:
    mlflow.set_tags({"category": category, "purpose": "demo"})
    mlflow.log_params(params)
    mlflow.log_metrics(metrics)
    mlflow.log_dict(selected, "selected_images.json")
    log_split("training", selected, manifest)
    log_split("validation", validation, manifest)
```

Trong ví dụ này, `fit()` chạy trước khi mở Run để chúng ta có thể xem kết quả rồi mới ghi vào MLflow. Vì vậy, nếu huấn luyện thất bại, Run `tracking-demo` chưa được tạo. Khi tích hợp vào pipeline, chúng ta sẽ mở Run sớm hơn để ghi nhận cả trường hợp này.

Ngoài các giá trị trong `params` và `metrics`, chúng ta lưu danh sách ảnh thực sự dùng để tạo prototype vào `selected_images.json`. Hai lời gọi `log_split()` liên kết các ảnh tương ứng với vai trò huấn luyện và validation. Để kiểm tra MLflow đã lưu đúng cấu hình và ngưỡng vừa tính, chúng ta truy xuất Run theo ID.

```python
run = mlflow.get_run(demo.info.run_id)
print(run.data.params)
print(run.data.metrics)
```

Với cấu hình baseline, `run.data.params` cho biết `shots = 4` và `quantile = 0.95`, còn `run.data.metrics` chứa ngưỡng xấp xỉ `0.04116`. Muốn kiểm tra bốn ảnh nào đã tạo nên prototype, hãy mở `selected_images.json` trong tab **Artifacts** của Run `tracking-demo`.

### Tích hợp MLflow Tracking vào pipeline DVC

Trong `src/train.py`, khối `with mlflow.start_run()` bao quanh cả bước kiểm tra tham số và huấn luyện. Nếu đặt `shots` lớn hơn số ảnh sẵn có, chương trình đã kịp ghi giá trị đó vào Run trước khi báo lỗi. Nhờ vậy, khi xem lại một Run thất bại, chúng ta có thể xác định cấu hình nào đã gây ra lỗi.

Khi stage `fit` thành công, DVC quản lý các tệp đầu ra trong `outputs/`, còn MLflow lưu thông tin và bản sao các tệp cần thiết theo từng Run như minh họa ở hình 2.2. Để quan sát lúc nào một Run mới được tạo, thực hiện hai lần `dvc repro` trong terminal thứ hai tại `02-mlflow/` với Tracking URI đã cấu hình.

```powershell
dvc repro
dvc metrics show
dvc repro
```

Khi DVC thực thi `fit`, mở Run `4-shot` vừa tạo và đối chiếu `threshold` với kết quả của `dvc metrics show`. Cả hai giá trị đến từ cùng một lần huấn luyện. Riêng `fit_duration_sec` chỉ được ghi vào MLflow vì thời gian đo có thể thay đổi ngay cả khi dữ liệu và tham số giữ nguyên.

Nếu đầu vào không đổi, DVC có thể bỏ qua stage `fit` ngay từ lần gọi đầu tiên. Khi đó, `train.py` không chạy nên MLflow không tạo Run mới. Để buộc DVC thực thi lại stage và quan sát quá trình ghi nhận, dùng `dvc repro --force --no-run-cache fit`.

## 2.3. So sánh thực nghiệm và đánh giá mô hình

### Thực nghiệm với nhiều cấu hình

Để xem số ảnh tham chiếu ảnh hưởng thế nào đến điểm bất thường và thời gian huấn luyện, chúng ta lần lượt đặt `shots` bằng 1, 4 và 8. Cả ba cấu hình dùng chung phiên bản dữ liệu, cách tiền xử lý và `quantile = 0.95`.

Trước khi chạy các cấu hình, cần phân biệt vai trò của ba tập dữ liệu để kết quả trên test set không ảnh hưởng đến lựa chọn mô hình.

- **Training set** cung cấp các ảnh bình thường để xây dựng prototype.
- **Validation set** cung cấp các ảnh bình thường để tính ngưỡng và đo độ ổn định của điểm bất thường, phục vụ việc lựa chọn ứng viên.
- **Test set** chứa cả ảnh bình thường và bất thường để đánh giá mô hình đã chọn.

Một số tệp trong bộ dữ liệu tổng hợp có tên khác nhau nhưng nội dung giống hệt nhau. Nếu cùng một ảnh xuất hiện trong cả tập huấn luyện và tập đánh giá, kết quả sẽ khó diễn giải. Vì vậy, chương trình so sánh mã SHA-256 của từng tệp và chỉ giữ một bản trong danh sách sử dụng, theo thứ tự ưu tiên validation, training rồi test. Tệp `splits.json` lưu danh sách sau khi loại trùng. Dữ liệu gốc do DVC quản lý vẫn nguyên vẹn.

| Tập dữ liệu | Số ảnh duy nhất |
|---|---:|
| Train / good | 59 |
| Validation / good | 58 |
| Test / good | 45 |
| Test / bad | 60 |

**[Chưa vẽ hình 2.4]**

*Hình 2.4. Quy trình lựa chọn và đánh giá mô hình.*

<!-- Ghi chú thiết kế: Train tạo ba ứng viên 1/4/8-shot. Validation hiệu chỉnh ngưỡng và cung cấp metrics lựa chọn. Chỉ ứng viên được chọn mới đi vào test evaluation. Thể hiện rõ ranh giới giữa model selection và final evaluation. -->

Trong `src/compare.py`, hàm `sweep()` gọi chương trình huấn luyện ba lần, mỗi lần với một giá trị `shots`. Cả ba Run cùng mang một tag `sweep_id` để nhận diện lượt thử này. Mỗi lần gọi lại `sweep()`, chương trình tạo một mã mới.

### Tìm kiếm và so sánh các Run

Ở hình 2.3, nếu chỉ lọc `params.shots = '4'`, chúng ta sẽ tìm thấy cả Run baseline và Run 4-shot thuộc nhóm so sánh. Để giới hạn kết quả vào đúng một lượt thử, MLflow cho phép kết hợp nhiều điều kiện tìm kiếm trên giao diện hoặc qua API `mlflow.search_runs()`.

| Nhóm thuộc tính | Ví dụ điều kiện |
|---|---|
| Parameters | `params.shots = '4'` |
| Metrics | `metrics.val_score_std < 0.011` |
| Tags | `tags.final = 'true'` |
| Thuộc tính Run | `attributes.status = 'FINISHED'` |

Parameters và Tags được truy vấn theo chuỗi, trong khi Metrics được so sánh theo giá trị số. Để truy xuất đúng nhóm thử nghiệm, chúng ta kết hợp điều kiện `sweep_id` và trạng thái `FINISHED` bằng toán tử `AND`.

```python
runs = mlflow.search_runs(
    experiment_names=[f"mvtec-{category}"],
    filter_string=(
        f"tags.sweep_id = '{sweep_id}' "
        "AND attributes.status = 'FINISHED'"
    ),
)
```

Kết quả là một DataFrame chứa các Run thỏa mãn điều kiện. Chương trình kiểm tra đủ ba cấu hình và cùng `data_id` trước khi xếp hạng. Cách làm này hạn chế việc vô tình so sánh các Run thuộc phiên bản dữ liệu khác nhau.

Nếu chỉ quan tâm đến hai đại lượng, chúng ta có thể dùng Scatter Plot để xem quan hệ giữa chúng. Ở đây, chúng ta muốn biết cả thời gian fit và độ phân tán của điểm validation thay đổi thế nào theo số ảnh. Trên Tracking UI, lọc theo `sweep_id`, chọn ba Run rồi mở **Compare → Parallel Coordinates Plot**.

![Compare experiment runs](assets/screenshots/experiment-comparison.png)

*Hình 2.5. So sánh ba cấu hình bằng Parallel Coordinates Plot.*

Chọn `shots` trong Parameters (1) và hai chỉ số `fit_duration_sec`, `val_score_std` trong Metrics (2). Mỗi đường nối các giá trị của một Run trên ba trục có thang đo riêng. Đường màu xanh lá (4) của Run 1-shot (3) đi qua giá trị thấp nhất trên cả hai trục chỉ số. Nếu một cấu hình khác có điểm ít phân tán hơn nhưng mất nhiều thời gian huấn luyện hơn, chúng ta sẽ chọn thế nào?

### Lựa chọn mô hình ứng viên

Khi lựa chọn mô hình (Model Selection), chúng ta cần xác định trước tiêu chí nào được ưu tiên. Tập validation ở đây chỉ chứa ảnh bình thường nên chưa thể đo tỷ lệ phát hiện ảnh lỗi. Bài thực hành sử dụng hai tiêu chí sau.

- **Validation Score Stability** được đo bằng độ lệch chuẩn của điểm bất thường trên ảnh validation. Giá trị thấp thể hiện điểm ít phân tán hơn trên tập ảnh bình thường.
- **Fit Latency** là thời gian xây dựng prototype, bao gồm đọc ảnh và trích xuất đặc trưng. Chúng ta sử dụng trung vị của năm lần đo sau một lần warm-up để giảm ảnh hưởng của dao động thời gian.

Hàm `compare()` giữ các cấu hình có độ lệch chuẩn $s$ thỏa mãn $s \leq 1.05s_{\min}$, trong đó $s_{\min}$ là độ lệch chuẩn nhỏ nhất của ba Run. Trong nhóm này, cấu hình có thời gian fit thấp nhất được chọn. Nếu thời gian bằng nhau, chúng ta ưu tiên cấu hình dùng ít ảnh hơn.

*So sánh ba cấu hình trên cùng tập validation.*

| Shots | Validation score std | Fit latency (ms) | Đủ điều kiện |
|---:|---:|---:|---|
| **1** | **0.009870** | **0.319** | Có |
| 4 | 0.010342 | 1.174 | Có |
| 8 | 0.011706 | 2.239 | Không |

Độ lệch chuẩn nhỏ nhất là 0,009870. Khi cho phép chênh lệch tối đa 5%, giới hạn trên xấp xỉ 0,010364. Cấu hình 4-shot đạt 0,010342 nên vẫn được xét, còn 8-shot vượt giới hạn. Trong hai ứng viên còn lại, 1-shot được chọn vì chỉ mất 0,319 ms để xây dựng prototype, so với 1,174 ms của 4-shot. Các giá trị thời gian có thể thay đổi giữa các lần chạy.

### Đánh giá hiệu suất mô hình

Điểm trên ảnh bình thường ít phân tán cho biết detector phản ứng khá đồng đều với nhóm ảnh đó. Nhưng nếu ảnh lỗi cũng nhận điểm thấp, detector vẫn có thể bỏ sót lỗi. Để kiểm tra điều này, chúng ta giữ nguyên prototype và ngưỡng của Run 1-shot rồi đánh giá trên cả ảnh tốt và ảnh lỗi trong `test_public/`.

> **MLflow Model Evaluation**
>
> MLflow cung cấp API `mlflow.models.evaluate()` để đối chiếu dự đoán với nhãn thật, tính các chỉ số và lưu báo cáo đánh giá. Ba cách sử dụng API dưới đây khác nhau ở bước tạo dự đoán.

| Phương thức | Đầu vào | Ai tạo dự đoán? |
|---|---|---|
| Model Evaluation | MLflow Model và tập dữ liệu có nhãn | MLflow nạp và gọi mô hình đã đóng gói |
| Dataset Evaluation | Dataset chứa nhãn thật và dự đoán có sẵn | Chương trình của người dùng tạo trước dự đoán |
| Function Evaluation | Hàm Python dự đoán và tập dữ liệu có nhãn | MLflow gọi hàm được cung cấp |

Detector đã có hàm dự đoán từ bài DVC nên chúng ta có thể dùng Dataset Evaluation ngay cả khi chưa đóng gói MLflow Model. Hàm `evaluate_selected()` nạp `bundle/model.json` của ứng viên, tính điểm cho từng ảnh rồi gán `prediction = 1` nếu `score > threshold`, ngược lại gán `0`. Sau đó, chương trình mở lại Run của ứng viên và truyền hai cột nhãn thật, nhãn dự đoán cho MLflow.

```python
mlflow.models.evaluate(
    data=df[["label", "prediction"]],
    targets="label",
    predictions="prediction",
    model_type="classifier",
)
```

Trong ma trận nhầm lẫn, mỗi hàng ứng với nhãn thật và mỗi cột ứng với dự đoán. Nhãn `0` chỉ ảnh bình thường, nhãn `1` chỉ ảnh bất thường. Từ hai cột nhãn này, MLflow tính các chỉ số phân loại và lưu ma trận nhầm lẫn. Với đầu vào chỉ gồm nhãn, API không tự tính ROC AUC hay log loss.

*Ma trận nhầm lẫn trên test set.*

| Nhãn thực tế | Dự đoán bình thường | Dự đoán bất thường |
|---|---:|---:|
| Bình thường (0) | 37 | 8 |
| Bất thường (1) | 0 | 60 |

Đọc theo hàng thứ hai, cả 60 ảnh lỗi đều được phát hiện nên Recall đạt 100%. Ở hàng đầu tiên, 8 trong số 45 ảnh bình thường bị báo lỗi, tương ứng tỷ lệ báo nhầm (False Positive Rate, FPR) là 17,78%. Nếu xét riêng 68 cảnh báo mà detector phát ra, chỉ 60 cảnh báo đúng. Đây là lý do Precision đạt 88,24% dù Recall đạt 100%.

*Kết quả đánh giá ứng viên.*

| Chỉ số | Kết quả |
|---|---:|
| Recall (`bad_flag_rate`) | 100% |
| False Positive Rate (`good_flag_rate`) | 17.78% |
| Precision | 88.24% |
| F1-score | 0.9375 |
| Accuracy | 92.38% |

Trong kiểm tra chất lượng, mỗi cảnh báo nhầm có thể khiến một sản phẩm đạt yêu cầu phải qua bước kiểm tra bổ sung. Kết quả này chỉ phản ánh dữ liệu synthetic của bài thực hành. Một phần dữ liệu test đã từng được dùng để đánh giá baseline DVC nên chưa thể coi đây là phép đánh giá độc lập hoàn toàn. Trong lượt so sánh này, chúng ta chỉ dùng kết quả test để báo cáo hiệu suất sau khi chọn ứng viên.

![MLflow run details](assets/screenshots/tracking-run-details.png)

*Hình 2.6. Chi tiết Run 1-shot sau khi đánh giá.*

Để tìm đúng Run, đối chiếu `shots = 1` trong Parameters (2) với tag `final=true` trong Tags (4). Cấu hình 1-shot có thể xuất hiện nhiều lần, nhưng chỉ ứng viên được chọn trong nhóm này mới có thêm dữ liệu test ở Datasets (3) và kết quả đánh giá trong Metrics (1). Hai chỉ số `bad_flag_rate` và `good_flag_rate` cho phép đối chiếu trực tiếp với cách báo cáo ở bài DVC.

![MLflow run artifacts](assets/screenshots/tracking-run-artifacts.png)

*Hình 2.7. Các tệp đầu ra của mô hình được chọn.*

Trong tab **Artifacts**, mở `bundle/` (1) để xem prototype và ngưỡng trong `model.json` cùng các giá trị tham chiếu trong `reference.csv`. Khi chọn `confusion_matrix.png` (2), vùng xem trước (3) hiển thị tỷ lệ theo từng hàng. Chẳng hạn, ô `0.18` là giá trị làm tròn của 8/45 ảnh bình thường bị báo nhầm. Để xác định cụ thể tám ảnh đó, mở `test_predictions.csv` và lọc các dòng có `label = 0` và `prediction = 1`. Tệp `selection.csv` lưu bảng xếp hạng dùng để chọn ứng viên.

*Đọc thêm* · [Search Runs](https://mlflow.org/docs/latest/ml/search/search-runs/) và [Model Evaluation](https://mlflow.org/docs/latest/ml/evaluation/).

## 2.4. Tái lập thực nghiệm

### Truy vết mã nguồn và dữ liệu của từng Run

Giả sử một đồng nghiệp muốn kiểm tra lại kết quả của mô hình 1-shot. Nếu chỉ biết `shots = 1` và `quantile = 0.95`, người đó vẫn có thể chọn một ảnh khác để xây dựng prototype. Ngay cả khi dùng đúng ảnh, thay đổi trong cách tiền xử lý cũng có thể làm thay đổi ngưỡng phát hiện.

Để tái lập thực nghiệm (Experiment Reproducibility), chúng ta cần xác định điều kiện của lần chạy gốc và chọn những kết quả sẽ dùng để đối chiếu. Trong bài này, Git quản lý mã nguồn, DVC quản lý phiên bản dữ liệu, còn `src/train.py` ghi các mã định danh của cả hai vào Run.

```python
mlflow.set_tags({
    "git_sha": git_sha,
    "raw_dvc_hash": raw_hash,
    "data_id": data_id,
    "category": category,
})
mlflow.log_artifact(str(root / "data/raw.dvc"))
```

Tag `git_sha` xác định commit hiện tại. Nếu `source_dirty=true`, thư mục `src/` có thay đổi chưa commit nên cần đối chiếu thêm các tệp nguồn đã lưu cùng Run. Tương tự, `raw_dvc_hash` cho biết phiên bản dữ liệu mà `raw.dvc` trỏ tới, còn `data_id` được tính từ `manifest.json`, tệp liệt kê đường dẫn và mã SHA-256 của các tệp thực tế trên máy.

### Ghi nhận tập dữ liệu và môi trường huấn luyện

Cả ba Run trong hình 2.5 cùng dùng một phiên bản dữ liệu, nhưng chỉ một Run dùng cả tám ảnh để xây dựng prototype. Nếu chỉ nhìn vào `raw_dvc_hash`, làm sao phân biệt ảnh nào đã thực sự tham gia huấn luyện từng mô hình?

> **MLflow Dataset Tracking**
>
> MLflow Dataset Tracking liên kết một Run với dữ liệu đã sử dụng, bao gồm nguồn, mã nhận diện (digest) và vai trò của từng tập dữ liệu.

Trong MLflow, `Dataset` mô tả tập dữ liệu, còn `DatasetSource` ghi nhận nguồn gốc của tập đó. Khi gọi `mlflow.log_input()`, tham số `context` cho biết dữ liệu tham gia bước huấn luyện, hiệu chỉnh ngưỡng hay đánh giá.

Với dữ liệu ảnh đã được DVC quản lý, chúng ta dùng `MetaDataset` để ghi metadata thay vì tải toàn bộ ảnh lên MLflow. Hàm `log_split()` tính digest từ danh sách đường dẫn ảnh và hash của từng ảnh, sau đó liên kết dataset với Run.

```python
from mlflow.data.code_dataset_source import CodeDatasetSource
from mlflow.data.meta_dataset import MetaDataset

# source and digest describe the actual files used by this run.
source = CodeDatasetSource({
    "manifest": "manifest.json",
    "context": context,
})
dataset = MetaDataset(source, name=context, digest=digest[:32])
mlflow.log_input(dataset, context=context)
```

Quay lại cột Dataset trong hình 2.3, ta thấy mã của tập `training` thay đổi giữa các cấu hình 1-shot, 4-shot và 8-shot, còn mã của tập `validation` vẫn giống nhau. Điều này phù hợp với thiết kế thực nghiệm ở mục 2.3. Để kiểm tra cụ thể từng ảnh, đối chiếu danh sách trong `selected_images.json` với các tập đã chia trong `splits.json`. DVC cung cấp nội dung ảnh khi cần khôi phục dữ liệu.

Phiên bản thư viện cũng có thể ảnh hưởng đến cách đọc và xử lý ảnh. Vì vậy, chương trình ghi phiên bản Python và các thư viện chính vào Tags, đồng thời lưu `requirements.txt` để người khác có thể dựng lại môi trường.

*Thông tin cần sử dụng khi khôi phục thực nghiệm.*

| Thành phần | Thông tin cần kiểm tra | Cách khôi phục hoặc đối chiếu |
|---|---|---|
| Mã nguồn | `git_sha`, `source_dirty`, các file Python | Khôi phục Git revision, đối chiếu mã nguồn đã lưu nếu có thay đổi chưa commit |
| Snapshot dữ liệu | `raw_dvc_hash`, `raw.dvc`, `data_id`, `manifest.json` | Lấy snapshot qua DVC, kiểm tra hash và manifest |
| Ảnh sử dụng trong từng tập | Dataset digest, context, `splits.json`, `selected_images.json` | Kiểm tra danh sách ảnh của từng tập và ảnh xây dựng prototype |
| Cấu hình | `params.yaml` và Parameters | Dùng chính tham số của Run cần tái lập |
| Môi trường | Phiên bản Python, tags phiên bản thư viện, `requirements.txt` | Chuẩn bị môi trường Python và cài đặt dependencies tương ứng |

Với mô hình có yếu tố ngẫu nhiên, chúng ta còn cần xem xét giá trị khởi tạo bộ sinh số ngẫu nhiên (random seed). Tùy thuật toán, phần cứng và phiên bản các thư viện phụ thuộc cũng có thể ảnh hưởng đến kết quả.

*Đọc thêm* · [MLflow Dataset Tracking](https://mlflow.org/docs/latest/ml/dataset/).

### Đóng gói và thực thi dự án với MLflow Projects

Khi đã khôi phục dữ liệu và mã nguồn, người chạy vẫn cần biết phải gọi chương trình nào và truyền cấu hình ra sao. Với Run 1-shot, chúng ta có thể dùng chính Run ID để lấy lại cấu hình, kể cả khi `params.yaml` trong thư mục làm việc vẫn ghi `shots: 4`.

> **MLflow Projects**
>
> MLflow Projects quy định cách mô tả một dự án học máy để người khác có thể khởi chạy công việc với các tham số và môi trường đã khai báo.

Mỗi công việc được gọi qua một điểm vào (entry point). Khi đọc tệp `MLproject`, chúng ta có thể dựa vào các trường sau để xác định cách khởi chạy công việc.

| Thành phần | Vai trò |
|---|---|
| `name` | Tên dự án |
| `entry_points` | Các công việc có thể gọi, ví dụ train hoặc evaluate |
| `parameters` | Các tham số đầu vào, kiểu và giá trị mặc định nếu có |
| `command` | Lệnh thực thi khi gọi entry point |
| Cấu hình môi trường | Khai báo môi trường Python, Conda hoặc Docker tùy cách chạy |

Dự án `few-shot-detector` chỉ cần một điểm vào `main` để tái lập thực nghiệm.

```yaml
name: few-shot-detector
entry_points:
  main:
    parameters:
      replay: string
    command: "python -X utf8 -m src.train --replay {replay}"
```

Khi nhận `-P replay=<Run ID>`, MLflow thay `{replay}` trong `command` bằng ID được cung cấp. Chính `src.train` gọi `mlflow.get_run()` để lấy `shots` và `quantile` từ Run gốc. Dự án này dùng `--env-manager local`, nên người chạy chuẩn bị môi trường Python trước khi gọi lệnh.

Cả `dvc repro` và `mlflow run` đều có thể gọi `src.train`. Điểm khác biệt thể hiện rõ khi cấu hình trong thư mục làm việc chưa thay đổi. DVC có thể bỏ qua stage `fit`, còn điểm vào `main` ở trên thực hiện lại phép huấn luyện để tạo một Run mới cho việc đối chiếu.

| Tiêu chí | DVC Repro | MLflow Projects |
|---|---|---|
| Đơn vị thực thi | Stage trong pipeline | Entry point trong dự án |
| Đầu vào | Dependencies và Parameters của stage | Parameters của entry point |
| Phụ thuộc giữa các công việc | Theo đồ thị pipeline trong `dvc.yaml` | Được xử lý trong command hoặc công cụ điều phối bên ngoài |
| Tái sử dụng kết quả | Có cơ chế cache và bỏ qua stage phù hợp | Thực thi entry point được gọi |
| Môi trường | Cần được chuẩn bị trong bài thực hành | Có thể khai báo môi trường hoặc dùng môi trường local |
| Vai trò trong ví dụ | Chạy pipeline baseline | Chạy lại cấu hình của một Run từ MLflow |

Khi triển khai thực tế, cách khởi chạy còn phụ thuộc vào hệ thống lập lịch và điều phối công việc mà nhóm đang sử dụng. Có thể tham khảo [tài liệu MLflow Projects](https://mlflow.org/docs/latest/ml/projects/) và [ví dụ đóng gói với Docker của MLOps Community](https://medium.com/mlops-community/engineering-lab-1-team-1-a-mlops-tale-about-operationalising-mlflow-and-pytorch-62193b55dc19). Riêng trên Azure, Microsoft [khuyến nghị chuyển sang Azure ML Jobs](https://learn.microsoft.com/en-us/azure/machine-learning/how-to-train-mlflow-projects).

### Tái lập và kiểm chứng thực nghiệm

Nếu chuyển sang máy khác, hãy khôi phục mã nguồn, dữ liệu và môi trường theo bảng ở trên rồi kết nối đến Tracking Server chứa Run gốc. Trong nhóm Run vừa so sánh, sao chép ID của ứng viên có tag `final=true`. Chạy lệnh sau từ thư mục `02-mlflow/` và nhập ID khi được hỏi.

```powershell
$runId = Read-Host "Selected Run ID"
mlflow run . --env-manager local --experiment-name mvtec-demo -P replay=$runId
```

Chương trình lấy `shots` và `quantile` từ Run gốc, xây dựng lại prototype trên dữ liệu hiện có rồi so sánh `data_id`, tham số, ngưỡng phát hiện và các chỉ số validation. Thời gian fit có thể dao động giữa các lần chạy nên được loại khỏi phép so sánh. Bước này cũng không đánh giá lại trên tập test.

*Đối chiếu kết quả giữa Run gốc và Replay Run.*

| Thông tin kiểm chứng | Run gốc | Replay Run |
|---|---:|---:|
| Shots | 1 | 1 |
| Quantile | 0.95 | 0.95 |
| Threshold | 0.041368 | 0.041368 |
| Validation score std | 0.009870 | 0.009870 |

![Reproducing a run](assets/screenshots/experiment-reproducibility.png)

*Hình 2.8. Kết quả tái lập thực nghiệm.*

Run mới có ID riêng (1). Để xác định lần chạy nào được tái lập, đối chiếu tham số `replay` (3) với tag `replay_of` (4). Trong ví dụ này, `verified=true` cho biết dữ liệu theo `data_id`, tham số và các chỉ số được kiểm tra đều khớp. Nếu cần xác nhận cả phiên bản mã nguồn và thư viện, hãy đối chiếu thêm các tag ở vùng (2) vì script không tự kiểm tra các phiên bản này.

<!-- Ghi chú biên tập: Hình 2.7 chụp ở lần chạy lại sau khi dọn logging. Số liệu xếp hạng lấy từ selection.csv của nhóm Run ở hình 2.5. Hai lượt cho cùng kết quả validation và test, thời gian fit có dao động. -->

## Phụ lục – Tài liệu thực hành trên GitHub

- **Chuẩn bị môi trường** — [Cài đặt, khởi động Tracking Server và lấy dữ liệu DVC](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/01-tracking/README.md).
- **Mục 2.1–2.2** — [Notebook 01 – Experiment Tracking](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/01-tracking/01-experiment-tracking.ipynb), [huấn luyện và ghi nhận Run](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/src/train.py), [pipeline DVC](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/dvc.yaml).
- **Mục 2.3–2.4** — [Notebook 02 – Experiment Comparison](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/01-tracking/02-experiment-comparison.ipynb), [so sánh và đánh giá mô hình](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/src/compare.py), [cấu hình tái lập thực nghiệm](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/MLproject).

Để chạy cả bước so sánh và đánh giá bằng dòng lệnh, dùng `python -m src.compare --workspace .` tại thư mục `02-mlflow/`. Mỗi lần chạy lệnh này hoặc chạy lại toàn bộ Notebook 02 sẽ tạo một nhóm Run có `sweep_id` riêng.


<a name="mo-hinh"></a>

# 3. Quản lý mô hình

Ở mục 2.3, chúng ta đã chọn cấu hình 1-shot và lưu prototype cùng ngưỡng phát hiện trong tệp `bundle/model.json` (Hình 2.7). Giả sử một đồng nghiệp muốn dùng detector này để kiểm tra ảnh sản phẩm trên máy khác. Chỉ với tệp `model.json`, liệu họ có tính được điểm bất thường như chúng ta đã làm ở mục 2?

Trong phần này, chúng ta sẽ dùng MLflow Models để đóng gói detector và MLflow Model Registry để quản lý các phiên bản của mô hình. Khi điều kiện chụp ảnh thay đổi, chúng ta sẽ so sánh detector đang sử dụng với detector vừa huấn luyện lại để quyết định có nên thay thế hay không.

## 3.1. Đóng gói và sử dụng mô hình

Ngoài prototype và ngưỡng phát hiện, người dùng còn cần mã xử lý ảnh, các thư viện đi kèm và quy tắc gán nhãn. Khi đóng gói detector, chúng ta cần chỉ rõ cách nạp các thành phần này để người nhận có thể dự đoán trên ảnh mới.

### Định dạng mô hình và Model Flavors

> **MLflow Model**
>
> MLflow Model là định dạng đóng gói mô hình theo một cấu trúc thư mục thống nhất. Tệp `MLmodel` ở thư mục gốc mô tả cách nạp và sử dụng mô hình.

Một mô hình có thể được nạp theo nhiều cách. Mỗi cách nạp và sử dụng mô hình được gọi là một **Model Flavor**. Chẳng hạn, trong tệp `MLmodel` của một mô hình scikit-learn, mục `flavors` có thể gồm hai phần như sau.

```yaml
flavors:
  sklearn:
    pickled_model: model.pkl
  python_function:
    loader_module: mlflow.sklearn
```

Với `mlflow.sklearn.load_model()`, chúng ta có thể lấy lại đối tượng `Pipeline` của scikit-learn để xem từng bước xử lý. Nếu chỉ cần dự đoán, chúng ta có thể nạp cùng mô hình bằng `mlflow.pyfunc.load_model()` rồi gọi `predict()`.

Detector ở bài DVC dùng NumPy và Pillow. Để sử dụng giao diện dự đoán chung của MLflow, chúng ta cần hướng dẫn MLflow cách đọc `model.json` và gọi hàm dự đoán của detector.

### Xây dựng mô hình tùy chỉnh với MLflow PyFunc

Trước hết, chúng ta lấy ID của Run đã chọn ở mục 2.3 để tạo URI trỏ đến `model.json` trong Artifact Store. Dù lần huấn luyện tiếp theo ghi đè tệp trong thư mục `outputs/` trên máy, chúng ta vẫn có thể lấy lại đúng tệp của Run này.

```python
source_uri = f"runs:/{source_run_id}/bundle/model.json"
```

Nếu để trống `source_run_id` trong Notebook 03, chúng ta sẽ lấy Run hoàn thành gần nhất có tag `final=true`. Khi Experiment có nhiều nhóm thực nghiệm, nên điền ID của Run đã chọn và đối chiếu dữ liệu cùng mã nguồn theo mục 2.4.

Để gửi nhiều ảnh trong một lần gọi `predict()`, chúng ta mã hóa từng ảnh thành chuỗi Base64 rồi lưu mỗi chuỗi trên một dòng của cột `image_base64` trong DataFrame. Nhờ đó, máy chạy mô hình có thể đọc trực tiếp nội dung ảnh dù không truy cập được thư mục ảnh trên máy gửi.

Với Flavor `python_function` (PyFunc), chúng ta tạo lớp `AnomalyDetector` kế thừa `mlflow.pyfunc.PythonModel` và định nghĩa hai phương thức `load_context()` và `predict()`.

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

Khi nạp mô hình, MLflow truyền đường dẫn đến `model.json` qua `context.artifacts["model"]`. Phương thức `load_context()` chỉ cần đọc tệp một lần để lấy prototype và ngưỡng phát hiện cho các lần dự đoán tiếp theo.

Với mỗi dòng dữ liệu, `predict()` giải mã ảnh và gọi hàm trong `src.detector` để tính độ sáng trung bình (`brightness`) và điểm bất thường (`score`). Cột `is_anomaly` nhận giá trị `1` nếu điểm vượt ngưỡng và `0` trong các trường hợp còn lại.

### Model Signature và Input Example

Nếu chỉ nhận được gói mô hình, làm thế nào để biết `predict()` yêu cầu những cột nào và trả về kết quả dưới dạng gì?

> **Model Signature**
>
> Model Signature mô tả cấu trúc và kiểu dữ liệu của đầu vào, đầu ra cùng các tham số có thể truyền cho mô hình khi dự đoán.

Với detector vừa xây dựng, chúng ta có thể khai báo trực tiếp đầu vào và đầu ra bằng `ModelSignature`. Mỗi `ColSpec` tương ứng với một cột trong DataFrame.

```python
from mlflow.models import ModelSignature
from mlflow.types.schema import ColSpec, Schema

signature = ModelSignature(
    inputs=Schema([ColSpec("string", "image_base64")]),
    outputs=Schema([
        ColSpec("double", "brightness"),
        ColSpec("double", "score"),
        ColSpec("long", "is_anomaly"),
    ]),
)
```

Kiểu `string` chỉ cho biết `image_base64` nhận một chuỗi. Để người dùng biết cách tạo chuỗi hợp lệ, chúng ta lấy một ảnh trong tập validation, mã hóa ảnh và lưu DataFrame thu được làm mẫu đầu vào (**Input Example**).

```python
raw = root / "data/raw"
names = splits["validation/good"]

def encode_images(paths):
    values = [base64.b64encode((raw / path).read_bytes()).decode("ascii") for path in paths]
    return pd.DataFrame({"image_base64": values})

input_example = encode_images(names[:1])
print(names[0], input_example.shape)
```

Khi đã có cả dữ liệu đầu vào và kết quả dự đoán mẫu, chúng ta có thể dùng `infer_signature(input_example, output_example)` để suy ra Signature. Với detector này, chúng ta chỉ cần truyền `input_example` cho `log_model()`. MLflow sẽ thử dự đoán trên ảnh mẫu rồi suy ra Signature từ hai DataFrame đầu vào và đầu ra. Chúng ta sẽ đối chiếu kết quả với phần khai báo thủ công ở trên.

### Đóng gói và kiểm chứng mô hình

Máy dùng để dự đoán cần những thành phần nào trong môi trường huấn luyện? Với detector ở bài DVC, chúng ta có thể đưa trực tiếp trạng thái mô hình và mã xử lý ảnh vào gói, còn các thư viện Python được liệt kê trong `requirements.txt`.

| Thành phần | Cách đưa vào gói mô hình |
|---|---|
| Prototype và ngưỡng phát hiện | Đặt tên `model` cho tệp `model.json` trong `artifacts` để `load_context()` tìm đúng tệp. |
| Mã xử lý ảnh | Dùng `code_paths` để giữ cấu trúc `src/detector.py` cho câu lệnh `from src.detector import predict`. |
| Thư viện Python | Kiểm tra `requirements.txt` do MLflow tạo và bổ sung thư viện còn thiếu bằng `extra_pip_requirements`. |

Trong lần đóng gói đầu tiên, MLflow nhận diện được NumPy và pandas nhưng bỏ sót Pillow. Trên máy chưa cài Pillow, câu lệnh `from PIL import Image` sẽ báo lỗi. Để giữ lại danh sách thư viện do MLflow tạo và bổ sung đúng phiên bản Pillow đang dùng, chúng ta truyền `extra_pip_requirements` khi đóng gói. Nếu muốn tự khai báo toàn bộ danh sách, chúng ta có thể dùng `pip_requirements`.

Hàm `mlflow.pyfunc.save_model()` lưu gói mô hình vào một thư mục trên máy. Trong bài thực hành, chúng ta dùng `mlflow.pyfunc.log_model()` để những người có quyền truy cập Tracking Server có thể nạp cùng một gói qua Model URI.

Việc bổ sung Pillow không đòi hỏi huấn luyện lại detector. Vì vậy, chúng ta tạo Run `package-detector` riêng cho lần đóng gói và lưu ID của Run huấn luyện vào tag `source_run_id`.

```python
from importlib.metadata import version
from shutil import copy2

# Keep the src.detector import path without shipping training or evaluation code.
with TemporaryDirectory() as tmp:
    code = Path(tmp) / "src"
    code.mkdir()
    copy2(detector_path, code)
    local_state = mlflow.artifacts.download_artifacts(artifact_uri=source_uri, dst_path=tmp)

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
print("Model URI", model_uri)
```

Trong Experiment **mvtec-demo**, chọn **Models**, mở **anomaly-detector** rồi chọn tệp `MLmodel` trong tab **Artifacts**.

![Các tệp của detector và Model Signature trên MLflow UI](assets/screenshots/model-artifacts.png)

*Hình 3.1. Cấu trúc thư mục và đặc tả dữ liệu của mô hình phát hiện bất thường sau khi đóng gói.*

Trong cây thư mục ở Hình 3.1, `model.json` (1) chứa prototype và ngưỡng phát hiện, còn `detector.py` (2) chứa mã xử lý ảnh và tính điểm. Tệp `MLmodel` (3) mô tả cách nạp mô hình. Do chúng ta truyền trực tiếp đối tượng `AnomalyDetector()` cho `log_model()`, MLflow lưu đối tượng này trong `python_model.pkl` (4).

Mở `requirements.txt` (5), chúng ta có thể kiểm tra phiên bản Pillow vừa bổ sung cùng các thư viện mà MLflow đã nhận diện.

```text
mlflow==3.19.0
cloudpickle==3.1.3
numpy==1.26.4
pandas==2.3.3
pillow==11.3.0
```

Trong khung bên phải, `model_id` (6) là mã định danh của gói vừa tạo. Trường `run_id` ở đây trỏ đến Run đóng gói `package-detector`, còn kết quả đánh giá cấu hình 1-shot được lưu ở Run huấn luyện.

Mục `saved_input_example_info` (7) cho biết vị trí tệp chứa ảnh mẫu đã mã hóa. Đối chiếu `signature` (8) với khai báo thủ công, chúng ta thấy MLflow đã nhận diện đúng cột `image_base64` và ba cột kết quả. Trường `params` có giá trị `null` vì chúng ta không khai báo tham số nào để người dùng truyền vào khi dự đoán.

<!-- Ghi chú biên tập: Hình 3.1 và output Notebook 03 thuộc hai lần đóng gói cùng Run 1-shot. Model ID và Run ID đóng gói khác nhau. -->

Để nạp cả gói, chúng ta dùng `model_info.model_uri` do `log_model()` trả về. Trong MLflow 3, URI này có dạng `models:/<model_id>`.

```python
loaded = mlflow.pyfunc.load_model(model_uri)
batch = encode_images(names)
predictions = loaded.predict(batch)
display(predictions.head())
```

Với năm ảnh đầu tiên trong tập validation, chúng ta thu được kết quả sau.

| Ảnh theo thứ tự đầu vào | `brightness` | `score` | `is_anomaly` |
|---:|---:|---:|---:|
| 1 | 0.423146 | 0.024678 | 0 |
| 2 | 0.409835 | 0.015870 | 0 |
| 3 | 0.395726 | 0.015548 | 0 |
| 4 | 0.387883 | 0.018551 | 0 |
| 5 | 0.415502 | 0.015288 | 0 |

Ảnh đầu tiên có điểm bất thường là 0.024678, thấp hơn ngưỡng 0.041368 của cấu hình 1-shot nên detector trả về nhãn `0`. Điều gì xảy ra nếu vẫn gửi ảnh đó nhưng đổi tên cột thành `image`?

```python
loaded.predict(input_example.rename(columns={"image_base64": "image"}))
```

![Trình tự nạp mô hình và kiểm tra dữ liệu đầu vào trong PyFunc](assets/diagrams/pyfunc-inference-sequence-light.svg)

*Hình 3.2. Trình tự nạp mô hình và thực hiện dự đoán với MLflow PyFunc.*

Trong Hình 3.2, `load_model()` trả về một đối tượng `PyFuncModel`. Mỗi khi chúng ta gọi `loaded.predict()`, PyFunc kiểm tra dữ liệu theo Signature trước khi chuyển dữ liệu cho `AnomalyDetector.predict()`.

Ở lần gọi cuối, DataFrame thiếu cột `image_base64` nên MLflow báo `MlflowException` trước khi giải mã ảnh. Nếu chúng ta giữ đúng tên cột nhưng gửi một chuỗi Base64 bị hỏng, dữ liệu vẫn có thể vượt qua bước kiểm tra kiểu `string`. Lỗi khi đó chỉ xuất hiện lúc giải mã chuỗi hoặc mở ảnh bằng Pillow.

Trên máy huấn luyện, detector vẫn có thể dự đoán được dù `requirements.txt` thiếu Pillow vì thư viện này đã được cài sẵn. Để kiểm tra xem một máy khác có thể sử dụng gói vừa tạo hay không, chúng ta chạy lại phép dự đoán trong môi trường độc lập.

Trước hết, chúng ta dùng detector gốc và tệp `model.json` của Run đã chọn để tính kết quả trên 58 ảnh validation làm cơ sở đối chiếu.

```python
from src.detector import predict as score_image
from src.train import read_image

center = np.asarray(bundle["center"], dtype=float)
reference = pd.DataFrame([read_image(raw / name, score_image, center) for name in names])
reference["is_anomaly"] = (reference["score"] > bundle["threshold"]).astype(int)
print("Validation images", len(reference))
```

Tiếp theo, chúng ta sao chép gói mô hình sang thư mục tạm, lưu các ảnh đã mã hóa vào `images.json` rồi chạy lệnh sau từ thư mục này.

```powershell
uv run --isolated --no-project --python 3.12 --with-requirements model/requirements.txt python -I -m mlflow models predict -m model -i images.json -o predictions.json --env-manager local
```

Lệnh trên dùng `uv` để tạo môi trường riêng và cài các thư viện trong `model/requirements.txt`. Với tùy chọn `-I`, Python bỏ qua `PYTHONPATH` và các thư viện cài riêng cho người dùng. Tham số `--env-manager local` yêu cầu MLflow sử dụng môi trường vừa tạo.

Kết quả trong `predictions.json` được đối chiếu với dự đoán của detector gốc theo đúng thứ tự ảnh đầu vào.

| Môi trường chạy mô hình đã đóng gói | Số ảnh | Sai lệch độ sáng lớn nhất | Sai lệch điểm bất thường lớn nhất | Số nhãn trùng khớp |
|---|---:|---:|---:|---:|
| Notebook | 58 | 0.0 | 0.0 | 58/58 |
| Môi trường cô lập | 58 | 0.0 | 0.0 | 58/58 |

Trên cả 58 ảnh validation, hai cách chạy đều cho cùng độ sáng, điểm bất thường và nhãn dự đoán. Kết quả này cho thấy việc đóng gói giữ nguyên dự đoán của detector trên tập ảnh đã kiểm tra. Để đánh giá khả năng phát hiện sản phẩm lỗi, chúng ta vẫn cần đối chiếu dự đoán với nhãn thật như ở mục 2.3.

## 3.2. Đăng ký và quản lý phiên bản mô hình

Giả sử chúng ta huấn luyện lại detector trên một bộ ảnh khác rồi đóng gói dưới cùng tên `anomaly-detector`. Cả hai gói đều xuất hiện trong danh sách **Models** nhưng có `model_id` khác nhau. Làm thế nào để nạp lại bản đầu tiên mà không cần nhớ mã định danh của từng gói?

### Các khái niệm trong MLflow Model Registry

> **MLflow Model Registry**
>
> MLflow Model Registry quản lý các phiên bản mô hình theo tên đã đăng ký. Từ mỗi phiên bản, chúng ta có thể tìm lại gói mô hình nguồn và Run đã tạo ra gói đó.

![Đăng ký mô hình từ Run 3 và xem thông tin của phiên bản thứ ba](assets/diagrams/model-registry-overview.svg)

*Hình 3.3. Đăng ký một mô hình từ MLflow Tracking và xem thông tin phiên bản trong Model Registry.*

Trong Hình 3.3, mỗi Run ở bên trái lưu một gói mô hình (**Logged Model**). Chúng ta chọn gói của Run 3 để đăng ký. Trong Registry, các phiên bản cùng tên thuộc về một **Registered Model**. Vì tên này đã có hai phiên bản nên lần đăng ký tiếp theo tạo một **Model Version** mới là Version 3.

Số phiên bản được đánh theo thứ tự đăng ký. Nếu chọn chính gói của Run 3 để đăng ký lần đầu dưới tên `anomaly-detector`, chúng ta sẽ nhận được Version 1.

### Đăng ký và quản lý thông tin phiên bản

MLflow cho phép đăng ký mô hình ngay khi đóng gói bằng cách truyền `registered_model_name` cho `log_model()`. Với detector ở mục 3.1, chúng ta muốn kiểm tra gói trong môi trường độc lập trước khi đăng ký nên tách hai thao tác này.

Các gói đã qua bước kiểm tra ở mục 3.1 được gắn tag `packaging_validation = passed`. Để tìm đúng gói, chúng ta dùng `MlflowClient` lọc theo tên mô hình và tag này trong Experiment `mvtec-demo`.

```python
from mlflow import MlflowClient

client = MlflowClient()
name = "anomaly-detector"
experiment = mlflow.get_experiment_by_name(os.getenv("MLFLOW_EXPERIMENT_NAME", "mvtec-demo"))
candidate_id = ""
query = f"name = '{name}' AND tags.packaging_validation = 'passed'"
if candidate_id:
    query += f" AND model_id = '{candidate_id}'"
matches = client.search_logged_models(
    [experiment.experiment_id], filter_string=query, max_results=2
)
if len(matches) != 1:
    raise ValueError("Select exactly one verified package from Notebook 03.")
```

Nếu có nhiều gói thỏa điều kiện, hãy điền `model_id` của gói vừa kiểm chứng vào `candidate_id`. Chúng ta có thể tìm giá trị này ở vị trí (6) trong Hình 3.1.

Mỗi lần gọi `mlflow.register_model()` có thể tạo thêm một phiên bản. Để tránh đăng ký trùng khi chạy lại, chúng ta đối chiếu URI của gói đã chọn với trường `source` của các phiên bản hiện có.

```python
logged = matches[0]
model_uri = f"models:/{logged.model_id}"

def detector_versions():
    return client.search_model_versions(f"name = '{name}'")

existing = detector_versions()
version = next((v for v in existing if v.source == model_uri), None)
if version is None:
    if existing:
        raise ValueError("A different package is registered. Check its source before proceeding.")
    version = mlflow.register_model(model_uri, name)

number = version.version
version_uri = f"models:/{name}/{number}"
```

Trong lần đăng ký đầu tiên, MLflow tạo `anomaly-detector` trong Registry và trả về Version 1. Nếu chạy lại với cùng gói, chúng ta sẽ tìm thấy Version 1 và dùng lại phiên bản này. Điều kiện `if existing` giúp dừng bước đăng ký nếu tên `anomaly-detector` đã có phiên bản nhưng chưa có gói vừa chọn.

Thông tin nào nên lưu chung cho mô hình và thông tin nào cần ghi riêng cho từng phiên bản? Các phiên bản của `anomaly-detector` đều dùng để phát hiện bất thường trên ảnh sản phẩm nên chúng ta lưu mô tả nhiệm vụ và tag `task` ở cấp Registered Model. Định dạng ảnh đầu vào có thể thay đổi giữa các phiên bản. Với Version 1, chúng ta ghi `input_format = base64` ở cấp Model Version.

```python
registered = client.get_registered_model(name)
if not registered.description:
    client.update_registered_model(name, description="Detect anomalies in product images.")
if "task" not in registered.tags:
    client.set_registered_model_tag(name, "task", "anomaly-detection")

if not version.description:
    client.update_model_version(
        name, number,
        description="Scores each image against a prototype and flags scores above the fitted threshold.",
    )
if "input_format" not in version.tags:
    client.set_model_version_tag(name, number, "input_format", "base64")
```

Các điều kiện `if` giúp giữ lại mô tả và các tag đã có nếu chúng ta chạy lại đoạn mã trên.

![Tên, mô tả, Tags và danh sách phiên bản của anomaly-detector](assets/screenshots/registered-model.png)

*Hình 3.4. Thông tin chung và danh sách phiên bản của mô hình anomaly-detector trên MLflow UI.*

Trong **Model registry**, chọn `anomaly-detector` (1) để xem mô tả và tag `task` (2). Ở bảng **Versions** (3), `input_format` nằm trên dòng Version 1. Chọn **Version 1** để xem thông tin của riêng phiên bản này.

![Run đóng gói, mô hình nguồn, mô tả và Tags của Version 1](assets/screenshots/model-version.png)

*Hình 3.5. Nguồn gốc và thông tin riêng của Version 1.*

Ở trang **Version 1** (1) trong Hình 3.5, hai liên kết ở vị trí (2) dẫn đến gói mô hình (**Source Model**) và Run đóng gói (**Source Run**). Phần **Description** (3) mô tả cách detector xác định ảnh bất thường. Trong **Tags** (4), chúng ta có thể kiểm tra định dạng ảnh đầu vào qua `input_format`.

Sau khi đăng ký, chúng ta có thể nạp Version 1 bằng URI `models:/anomaly-detector/1`. Để kiểm tra phiên bản này có trỏ đúng gói đã chọn ở mục 3.1 hay không, trước hết chúng ta đối chiếu URI nguồn và trạng thái đăng ký.

```python
selected = client.get_model_version(name, number)
assert selected.source == model_uri and selected.status == "READY"
```

Tiếp theo, chúng ta lấy ảnh mẫu đã lưu trong gói và dự đoán hai lần, lần lượt dùng URI của Logged Model và URI của Version 1.

```python
package = mlflow.artifacts.download_artifacts(artifact_uri=model_uri)
example = mlflow.models.Model.load(package).load_input_example(package)
expected = mlflow.pyfunc.load_model(model_uri).predict(example)
detector = mlflow.pyfunc.load_model(version_uri)
actual = detector.predict(example)
pd.testing.assert_frame_equal(actual, expected, check_exact=True)
```

Trên cùng ảnh mẫu, hai cách nạp cho kết quả trùng khớp ở cả ba cột `brightness`, `score` và `is_anomaly`.

### Truy vết nguồn gốc mô hình

Version 1 đã dùng bao nhiêu ảnh để xây dựng prototype? Nếu chọn **Source Run** ở Hình 3.5, chúng ta sẽ mở Run `package-detector`. Tham số `shots` cần tìm lại nằm trong Run huấn luyện ở mục 2.3.

Để truy về Run huấn luyện, chúng ta cần phân biệt hai thông tin cùng tên `source_run_id`. Thuộc tính `source_run_id` của Logged Model chứa ID của Run đóng gói. Trong Run đóng gói, chúng ta đã lưu ID của Run huấn luyện vào tag `source_run_id` ở mục 3.1.

```python
origin = client.get_logged_model(selected.source.removeprefix("models:/"))
packaging = client.get_run(origin.source_run_id)
training = client.get_run(packaging.data.tags["source_run_id"])
assert selected.run_id == packaging.info.run_id
assert training.data.tags["final"] == "true"
```

Trong phần **Parameters** của Run huấn luyện, `shots = 1` cho biết chúng ta đã dùng một ảnh để xây dựng prototype. Giá trị `quantile = 0.95` cũng khớp với cấu hình đã chọn ở mục 2.3.

Tuy nhiên, tag `source_dirty = true` cho biết thư mục `src` còn thay đổi chưa được commit tại thời điểm huấn luyện. Chỉ dựa vào mã commit Git, chúng ta chưa thể biết liệu `detector.py` có nằm trong số các tệp đã thay đổi hay không. Để kiểm tra chính xác mã nguồn và trạng thái detector đi kèm Version 1, chúng ta đối chiếu từng tệp trong gói với bản lưu ở Run huấn luyện.

| Tệp trong Run huấn luyện | Tệp trong gói Version 1 | Kết quả |
|---|---|---|
| `detector.py` | `code/src/detector.py` | Trùng khớp |
| `bundle/model.json` | `artifacts/model.json` | Trùng khớp |

## 3.3. Quản lý vòng đời mô hình

### Quản lý phiên bản bằng Model Alias

URI `models:/anomaly-detector/1` thuận tiện khi cần kiểm tra lại Version 1. Nếu nhiều ứng dụng cùng dùng URI này, mỗi lần chuyển sang phiên bản mới chúng ta sẽ phải sửa số phiên bản ở từng nơi. Có cách nào thay đổi phiên bản mà các ứng dụng sẽ nạp nhưng vẫn giữ nguyên URI?

> **Model Alias**
>
> Model Alias là tên tham chiếu đến một phiên bản của mô hình đã đăng ký. Chúng ta có thể gán lại tên này cho một phiên bản khác của cùng mô hình.

Trong bài thực hành, chúng ta quy ước ba Alias sau.

| Alias | Vai trò của phiên bản |
|---|---|
| `champion` | Phiên bản đang được sử dụng |
| `challenger` | Phiên bản được đưa ra đánh giá để thay thế Champion |
| `previous` | Phiên bản được giữ lại để khôi phục khi cần |

Ban đầu, chúng ta gán `champion` cho Version 1 đã đăng ký ở mục 3.2. Trong URI, tên Alias đứng sau dấu `@`.

```python
name = "anomaly-detector"
baseline = client.get_model_version(name, "1")
client.set_registered_model_alias(name, "champion", baseline.version)

champion_uri = f"models:/{name}@champion"
champion = mlflow.pyfunc.load_model(champion_uri)
```

Sau khi đổi `champion`, chúng ta chỉ cần gọi lại `mlflow.pyfunc.load_model(champion_uri)` để nạp phiên bản mới. Đối tượng đã nạp trước đó vẫn dùng Version 1.

![So sánh Champion và Challenger trên cùng dữ liệu đánh giá](assets/diagrams/champion-challenger-lifecycle.svg)

*Hình 3.6. Lựa chọn phiên bản mô hình theo kết quả đánh giá Challenger.*

Trong Hình 3.6, Champion và Challenger cùng dự đoán trên một tập ảnh. Nếu Challenger đạt yêu cầu, chúng ta gán `previous` cho phiên bản đang sử dụng rồi chuyển `champion` sang phiên bản mới (Promotion). Khi cần khôi phục phiên bản cũ (Rollback), chúng ta có thể tìm lại phiên bản đó qua `previous`. Tiêu chí thay thế do chúng ta đặt ra và được kiểm tra trước khi gọi API của MLflow để đổi Alias.

### Huấn luyện lại và đánh giá mô hình ứng viên

Giả sử đèn tại vị trí kiểm tra sản phẩm yếu dần. Với cùng một sản phẩm bình thường, ảnh mới chụp sẽ tối hơn ảnh dùng để xây dựng prototype. Mức chênh lệch này có khiến detector đánh dấu nhầm sản phẩm là sản phẩm lỗi không?

Chúng ta giữ nguyên Version 1 và lần lượt nhân giá trị điểm ảnh với các hệ số từ 1,00 đến 0,80. Đọc theo từng hàng ở Hình 3.7, chúng ta có thể so sánh điểm bất thường của cùng một ảnh ở ba mức sáng.

![Ảnh bình thường và ảnh lỗi dưới ba mức sáng](assets/figures/lighting-examples.png)

*Hình 3.7. Dự đoán của Version 1 khi giảm độ sáng của ảnh.*

Khi mức sáng giảm từ 100% xuống 85%, độ sáng trung bình của nhóm ảnh bình thường giảm từ 0,4186 xuống 0,3541. Trong khi đó, điểm bất thường trung bình tăng từ 0,0269 lên 0,0461, vượt ngưỡng 0,04137 của Version 1.

![Phân phối độ sáng và điểm bất thường của ảnh bình thường](assets/figures/lighting-distributions.png)

*Hình 3.8. Phân phối độ sáng và điểm bất thường ở mức sáng 100% và 85%.*

Hình 3.8 minh họa sự thay đổi phân phối dữ liệu đầu vào theo thời gian (**Data Drift**) qua độ sáng của ảnh. Để biết detector bỏ sót bao nhiêu ảnh lỗi và đánh dấu nhầm bao nhiêu ảnh bình thường, chúng ta cần đối chiếu dự đoán trên từng ảnh với nhãn thật.

![Recall và FPR của Version 1 theo mức sáng](assets/figures/lighting-performance.png)

*Hình 3.9. Khả năng phát hiện ảnh lỗi và tỷ lệ cảnh báo nhầm của Version 1.*

Ở mức sáng 95%, tỷ lệ cảnh báo nhầm (FPR) giảm từ 18,75% xuống 3,12%. Khi mức sáng chỉ còn 85%, FPR tăng lên 59,38% và Recall giảm từ 100% xuống 90,62%. Nếu tình trạng thiếu sáng kéo dài, liệu huấn luyện lại detector trên ảnh tối hơn có giúp giảm số cảnh báo nhầm mà vẫn phát hiện được ảnh lỗi?

Để tạo **Dataset V2**, chúng ta giảm độ sáng của từng ảnh huấn luyện và validation theo hệ số từ 0,80 đến 0,90. Tập test ban đầu vẫn được giữ ở Dataset V1. Như ở mục 2.4, chúng ta dùng DVC để quản lý dữ liệu trong `data/raw` và lưu thay đổi của `data/raw.dvc` vào Git.

Ở lần huấn luyện lại đầu tiên, chúng ta giữ nguyên cấu hình `shots = 1` và `quantile = 0.95` của Version 1. Trong Run mới, chúng ta lưu hệ số điều chỉnh ánh sáng của từng ảnh vào `lighting.json` và kết quả khảo sát Version 1 vào `champion-probes.csv`. Từ hai Artifact này, người xem có thể tìm lại cách tạo Dataset V2 và lý do huấn luyện lại detector.

```python
with mlflow.start_run(run_id=run_id):
    mlflow.log_dict(dict(recipe, factors=factors), "lighting.json")
    mlflow.log_text(summary.to_csv(), "champion-probes.csv")
```

Sau khi đóng gói và kiểm tra dự đoán như ở mục 3.1, chúng ta đăng ký gói mới thành Version 2 và gán Alias `challenger`.

```python
candidate = client.get_model_version(name, "2")
client.set_registered_model_alias(name, "challenger", candidate.version)
```

Lúc này, chúng ta có thể nạp Version 2 qua `@challenger` để đánh giá riêng. Các ứng dụng dùng `@champion` vẫn nạp Version 1.

Ở mục 2.3, chúng ta so sánh các Run để chọn cấu hình huấn luyện. Bây giờ, câu hỏi cần trả lời là Version 2 có đủ tốt để thay Version 1 trên dây chuyền hay không. Chúng ta đánh giá mỗi phiên bản trên cả ảnh thiếu sáng và ảnh có độ sáng ban đầu để tính đến trường hợp nhà máy khôi phục hệ thống chiếu sáng.

Vì nhà máy dự kiến tiếp tục vận hành trong điều kiện thiếu sáng, chúng ta đặt bốn yêu cầu sau cho Challenger trên **ảnh thiếu sáng**.

| Chỉ số | Yêu cầu đối với Challenger | So với Champion |
|---|---|---|
| Recall | Từ 95% trở lên | Giảm tối đa 2 điểm phần trăm |
| FPR | Không quá 20% | Giảm ít nhất 5 điểm phần trăm |

Trong mỗi vòng đánh giá, hai phiên bản cùng dự đoán trên 64 ảnh bình thường và 64 ảnh lỗi ở từng mức sáng. Với 64 ảnh mỗi nhóm, một lần bỏ sót hoặc cảnh báo nhầm làm chỉ số tương ứng thay đổi khoảng 1,56 điểm phần trăm. Để có thể tra cứu lại kết quả sau khi đổi Alias, chúng ta lưu số phiên bản của cả hai mô hình.

![So sánh Version 1 và Version 2](assets/figures/comparison-v1-v2.png)

*Hình 3.10. Recall và FPR của Version 1 và Version 2 trên cùng tập đánh giá.*

Với ảnh thiếu sáng, Version 1 đánh dấu nhầm 35 ảnh bình thường, còn Version 2 không đánh dấu nhầm ảnh nào. Tuy nhiên, số ảnh lỗi bị bỏ sót tăng từ 6 lên 11. Recall của Version 2 chỉ đạt 82,81%, thấp hơn Version 1 đến 7,81 điểm phần trăm. Như vậy, Version 2 không đạt cả hai yêu cầu về Recall.

Gói của Version 2 có tag `packaging_validation = passed` vì detector vẫn cho cùng dự đoán sau khi đóng gói. Tuy nhiên, khả năng phát hiện ảnh lỗi chưa đáp ứng yêu cầu của dây chuyền. Chúng ta ghi kết quả đánh giá vào tag `lighting_validation` của Version 2 và giữ `champion` ở Version 1.

```python
first = client.get_model_version(name, "2")
client.set_model_version_tag(name, first.version, "lighting_validation", "failed")
```

Version 1 vẫn cảnh báo nhầm hơn một nửa số ảnh bình thường. Để tìm ứng viên khác, chúng ta dùng lại Run huấn luyện của Version 2 và thử thêm năm cấu hình trên Dataset V2. Cả sáu Run đều lưu `dev_recall` và `dev_fpr` trên một tập ảnh dành riêng cho việc lựa chọn cấu hình.

Hàm `training_run()` trong Notebook 06 giúp chúng ta tìm lại Run huấn luyện của Version 2 theo cách đã trình bày ở mục 3.2. Từ mã băm của Dataset V2, chúng ta tạo bộ lọc theo tag `lighting_search`.

```python
v2_run = training_run(first)
digest = v2_run.data.tags["raw_dvc_hash"]
experiment_id = v2_run.info.experiment_id
group = f"lighting-search-{digest}"
query = f"tags.lighting_search = '{group}' AND attributes.status = 'FINISHED'"
results = mlflow.search_runs(experiment_ids=[experiment_id], filter_string=query)
```

![Các Run huấn luyện trên Dataset V2](assets/screenshots/challenger-runs.png)

*Hình 3.11. So sánh các cấu hình huấn luyện trên MLflow Tracking.*

Trong Hình 3.11, bộ lọc (1) trả về sáu Run. Đối chiếu bốn cột thuộc **Parameters** và **Metrics** (2), chúng ta thấy hai cấu hình 8-shot và 1-shot với `quantile = 0.9` cùng đạt Recall 95,31%. Với 1-shot, detector chỉ cảnh báo nhầm 10 ảnh so với 12 ảnh ở cấu hình 8-shot. Chúng ta chọn Run 1-shot (3) để đóng gói, đăng ký thành Version 3 rồi chuyển `challenger` sang phiên bản này.

Cả Version 2 và Version 3 đều được huấn luyện trên Dataset V2 với một ảnh dùng để xây dựng prototype. Điểm khác nhau giữa hai cấu hình là phân vị dùng để xác định ngưỡng phát hiện.

| Phiên bản mô hình | Phiên bản dữ liệu | `shots` | `quantile` |
|---|---|---:|---:|
| Version 1 | V1 | 1 | 0.95 |
| Version 2 | V2 | 1 | 0.95 |
| Version 3 | V2 | 1 | 0.90 |

![So sánh Version 1 và Version 3](assets/figures/comparison-v1-v3.png)

*Hình 3.12. Đánh giá Version 3 theo các tiêu chí đã áp dụng cho Version 2.*

Để đánh giá Version 3, chúng ta dùng một bộ ảnh mới, tách riêng khỏi tập ảnh lựa chọn cấu hình và tập đánh giá Version 2. Đó là lý do kết quả của Version 1 ở Hình 3.12 khác Hình 3.10. Khi tính mức cải thiện, chúng ta đối chiếu hai phiên bản trong cùng một hình.

Trên ảnh thiếu sáng, Version 3 phát hiện đủ 64 ảnh lỗi, còn Version 1 bỏ sót 4 ảnh. Số cảnh báo nhầm giảm từ 32 xuống 9, tương ứng FPR giảm từ 50% xuống 14,06%. Version 3 đạt cả bốn yêu cầu. Chúng ta lưu kết quả kiểm tra từng điều kiện vào `decision.json` trong Run huấn luyện và gắn tag `lighting_validation = passed` cho Version 3.

### Chuyển đổi và khôi phục phiên bản mô hình

Để có thể quay lại phiên bản đang dùng, chúng ta tra cứu `champion` và gán `previous` cho phiên bản đó trước khi chuyển `champion` sang Challenger. Trong lần chuyển đầu tiên này, `baseline` là Version 1 và `candidate` là Version 3.

```python
baseline = client.get_model_version_by_alias(name, "champion")
candidate = client.get_model_version_by_alias(name, "challenger")
client.set_registered_model_alias(name, "previous", baseline.version)
prior = client.get_model_version_by_alias(name, "previous")
client.set_registered_model_alias(name, "champion", candidate.version)
```

Giả sử nhà máy vừa thay đèn và độ sáng trở lại như cũ. Theo Hình 3.12, trong 64 ảnh bình thường ở mức sáng ban đầu, Version 3 đánh dấu nhầm 57 ảnh, còn Version 1 chỉ đánh dấu nhầm 10 ảnh. Khi đó, chúng ta có thể khôi phục Version 1 bằng cách gán lại `champion` cho phiên bản đã lưu qua `previous` rồi nạp lại detector.

```python
client.set_registered_model_alias(name, "champion", prior.version)
detector = mlflow.pyfunc.load_model(f"models:/{name}@champion")
```

Sau khi thử khôi phục Version 1, chúng ta đưa Version 3 trở lại (Restore) để tiếp tục với điều kiện thiếu sáng. Version 3 đã là Champion nên chúng ta gỡ Alias `challenger` khỏi phiên bản này.

```python
client.set_registered_model_alias(name, "champion", candidate.version)
detector = mlflow.pyfunc.load_model(champion_uri)
client.delete_registered_model_alias(name, "challenger")
```

![Các phiên bản và Alias của anomaly-detector](assets/screenshots/model-aliases.png)

*Hình 3.13. Các Alias của mô hình anomaly-detector sau khi chọn Version 3.*

Trong cột **Aliases** ở Hình 3.13, `champion` trỏ đến Version 3 (1) và `previous` trỏ đến Version 1 (3). Version 2 (2) vẫn được lưu trong Registry dù không còn Alias.

Bảng **Versions** cho biết các Alias hiện trỏ đến phiên bản nào. Để xem lại từng lần chuyển, chúng ta mở **Artifacts** của Run 1-shot đã chọn ở Hình 3.11 rồi chọn `lifecycle/v1-vs-v3/alias-history.json`. Đây là tệp lịch sử chúng ta chủ động lưu trong Notebook 06.

![Lịch sử chuyển Alias champion trong Run được chọn](assets/screenshots/alias-history.png)

*Hình 3.14. Lịch sử thay đổi Alias do Notebook 06 lưu dưới dạng Artifact.*

Trong `alias-history.json` (1), **Promote** (2) chuyển `champion` sang Version 3, **Roll back** (3) đưa `champion` về Version 1 và **Restore** (4) chuyển lại sang Version 3. Sau mỗi lần chuyển, chúng ta nạp mô hình qua Alias và so sánh dự đoán với mô hình nạp theo số phiên bản. Giá trị `Matched` cho biết hai cách nạp cho cùng kết quả.

Sau khi chọn Version 3, chúng ta đánh giá lần cuối trên tập test riêng và lưu kết quả vào `final-test.csv` cùng thư mục với `decision.json`.

| Điều kiện ánh sáng | Recall | FPR |
|---|---:|---:|
| Ban đầu | 100% | 85,94% |
| Thiếu sáng | 95,31% | 6,25% |

Ở mức sáng thấp, Version 3 bỏ sót 3 ảnh lỗi và cảnh báo nhầm 4 ảnh bình thường. Khi độ sáng trở lại như cũ, FPR lên đến 85,94%. Nếu cả hai điều kiện ánh sáng cùng xuất hiện trên dây chuyền, chúng ta cần đánh giá lại việc dùng Version 3 cho toàn bộ ảnh.

Để chuẩn bị cho bài Monitoring, chúng ta cần lấy dữ liệu tham chiếu của đúng phiên bản đang sử dụng. Từ Alias `champion`, chúng ta tìm lại Run huấn luyện rồi truy cập thư mục `bundle` của Run này.

```python
selected = client.get_model_version_by_alias(name, "champion")
run = training_run(selected)
source = f"runs:/{run.info.run_id}/bundle/"
```

Trong thư mục `bundle`, `model.json` chứa prototype và ngưỡng phát hiện, còn `reference.csv` lưu độ sáng và điểm bất thường của các ảnh validation. Hai tệp cần lấy từ cùng một Run vì điểm bất thường của mỗi ảnh phụ thuộc vào prototype dùng để tính điểm.

Trước khi xuất hai tệp vào `outputs/deployment/bundle`, chúng ta đối chiếu trạng thái detector với gói trong Registry và kiểm tra xem phân vị của điểm bất thường trong `reference.csv` có khớp với ngưỡng trong `model.json` hay không.

Tệp `deployment.json` lưu số phiên bản, ID của Run huấn luyện và mã băm dữ liệu tại thời điểm xuất. Nếu sau đó chúng ta chuyển `champion` sang phiên bản khác, các tệp trên máy vẫn giữ nguyên cho đến lần xuất tiếp theo.

## Phụ lục – Tài liệu thực hành trên GitHub

- **Mục 3.1** — [Notebook 03 – MLflow Models](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/02-models/03-mlflow-models.ipynb), [mã nguồn detector](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/src/detector.py).
- **Mục 3.2** — [Notebook 04 – Model Registry](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/03-registry/04-model-registry.ipynb).
- **Mục 3.3** — [Notebook 05 – Data Drift and Retraining](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/04-lifecycle/05-data-drift-and-retraining.ipynb), [Notebook 06 – Model Promotion and Rollback](https://github.com/T-Sunm/FS-Continual-AD-MLOps/blob/main/02-mlflow/04-lifecycle/06-model-promotion-and-rollback.ipynb).


<a name="trien-khai"></a>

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
