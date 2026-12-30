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
