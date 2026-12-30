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
