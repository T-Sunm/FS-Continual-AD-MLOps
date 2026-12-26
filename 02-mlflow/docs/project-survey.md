# Giai đoạn 1. Khảo sát project trước khi triển khai MLflow

## 1. Bối cảnh và phạm vi

Project `FS-Continual-AD-MLOps` xây dựng hệ thống phát hiện bất thường trên ảnh theo ba module:

```text
01-dvc/05-s3          Data & Pipeline Versioning
        ↓
02-mlflow            Experiment Tracking, Model Registry & Export
        ↓
03-monitoring/05-drift   Model Serving & Monitoring
```

- Kế thừa pipeline hoàn chỉnh ở `01-dvc/05-s3`.
- Sử dụng synthetic dataset có sẵn trong code DVC để thực hành, không cần tải MVTec AD 2.
- Đọc Monitoring ở mức interface để bảo đảm mô hình do MLflow quản lý tương thích với bài học tiếp theo.
- Tài liệu `02-mlflow/README.md` là nguồn yêu cầu tích hợp chính.

## 2. Phân tích mã nguồn DVC

### 2.1. `prepare.py` — Chuẩn bị dữ liệu

File hỗ trợ tạo synthetic dataset hoặc nhập một category MVTec AD 2 đã tải và giải nén. Tutorial sử dụng chế độ `demo`.

```powershell
python prepare.py demo --limit 64
```

Mỗi ảnh được tạo bằng Pillow với các đặc điểm:

- Ảnh grayscale kích thước 96 × 96 pixel.
- Nền có mức sáng ngẫu nhiên từ 75 đến 100, hình ellipse ở trung tâm từ 135 đến 155.
- Ảnh bất thường có thêm hình chữ nhật trắng (mức sáng 255) ở trung tâm.
- `random.Random(7)` giúp tái lập dữ liệu khi chạy với cùng cấu hình và môi trường.

Cấu trúc dữ liệu mặc định:

```text
raw/
├── category.txt         # demo
├── train/
│   └── good/            # 64 ảnh bình thường
├── validation/
│   └── good/            # 64 ảnh bình thường
└── test_public/
    ├── good/            # 64 ảnh bình thường
    └── bad/             # 64 ảnh bất thường
```

| Tập dữ liệu | Vai trò |
| --- | --- |
| `train/good` | Xây dựng prototype từ ảnh bình thường |
| `validation/good` | Tính threshold và phân phối tham chiếu |
| `test_public/good` | Đánh giá tỷ lệ cảnh báo nhầm |
| `test_public/bad` | Đánh giá khả năng phát hiện bất thường |

`--limit` mặc định là 64 và phải từ 50 trở lên để đáp ứng kích thước reference set. Chương trình từ chối chạy nếu `raw/` đã tồn tại, tránh trộn các dataset snapshot.

**Liên quan đến MLflow:** giữ nguyên cơ chế tạo dữ liệu, ghi nhận số lượng mẫu, category, phiên bản dữ liệu và nguồn gốc dataset. Chỉ DVC quản lý nội dung tập ảnh, MLflow ghi nhận thông tin tham chiếu và các metadata cần thiết.

### 2.2. `detector.py` — Feature extraction và anomaly scoring

Đây là phần logic inference dùng chung giữa DVC và Monitoring. Hai module hiện có `detector.py` giống nhau.

Hàm `features(image)`:

```python
gray = image.convert("L").resize((16, 16), Image.Resampling.BILINEAR)
return np.asarray(gray, dtype=float).flatten() / 255
```

1. Chuyển ảnh sang grayscale.
2. Resize về 16 × 16 bằng bilinear resampling.
3. Flatten thành vector 256 phần tử.
4. Chuẩn hóa giá trị pixel về [0, 1].

Hàm `predict(image, center)` trả về hai đại lượng:

```python
x = features(image)
return {
    "brightness": float(x.mean()),
    "score": float(np.mean(np.abs(x - center)))
}
```

- `brightness`: độ sáng trung bình của ảnh sau preprocessing.
- `score`: mean absolute deviation giữa feature vector của ảnh và vector prototype `center`.

Score càng lớn, ảnh càng khác với mẫu bình thường. `predict()` hiện chỉ trả score và brightness. Quyết định bất thường được thực hiện bằng điều kiện `score > threshold` ở training evaluation và serving API.

**Liên quan đến MLflow:** tái sử dụng cùng preprocessing và scoring trong custom MLflow PyFunc. Không thay đổi thuật toán hoặc quy tắc so sánh threshold để giữ inference parity với Monitoring.

### 2.3. `params.yaml` — Hyperparameters

```yaml
shots: 4
quantile: 0.95
```

| Parameter | Ý nghĩa | Cách sử dụng trong MLflow |
| --- | --- | --- |
| `shots` | Số ảnh train bình thường dùng để tính prototype | Log parameter và thử nghiệm 1, 4, 8 shots |
| `quantile` | Phân vị của validation scores dùng để xác định threshold | Log parameter, giữ cố định 0.95 trong đợt so sánh shots |

#### `shots` là gì?

Dataset demo có 64 ảnh bình thường trong `train/good`, nhưng mô hình chỉ sử dụng một số ít ảnh để học đặc trưng của ảnh bình thường. Với `shots: 4`, code lấy 4 ảnh đầu tiên theo thứ tự tên file, chuyển từng ảnh thành vector 256 chiều rồi tính trung bình theo từng vị trí. Vector trung bình này là prototype (`center`).

60 ảnh train còn lại không được sử dụng trong lần chạy 4-shot. Chúng vẫn thuộc training set và có thể được sử dụng trong những thí nghiệm với nhiều shots hơn. Code hiện tại không chọn ảnh ngẫu nhiên.

| Thí nghiệm | Số ảnh dùng để xây dựng prototype | Số ảnh train chưa sử dụng |
| --- | ---: | ---: |
| 1-shot | 1 | 63 |
| 4-shot | 4 | 60 |
| 8-shot | 8 | 56 |

64 là kích thước của training set, không phải batch size. Thuật toán hiện tại không huấn luyện theo batch hoặc epoch. Các thí nghiệm few-shot giúp khảo sát ảnh hưởng của số lượng ảnh bình thường đến hiệu suất mô hình. Nhiều ảnh có thể giúp prototype đại diện tốt hơn cho ảnh bình thường, nhưng không đảm bảo hiệu suất luôn tăng.

#### `quantile` là gì?

Sau khi xây dựng prototype, mô hình đã có một mẫu đại diện cho ảnh bình thường, nhưng chưa biết một ảnh được phép khác prototype bao nhiêu trước khi bị xem là bất thường. `quantile` được dùng để xác định giới hạn này.

Mô hình tính anomaly score của tất cả 64 ảnh bình thường trong validation set. Với `quantile: 0.95`, nó lấy phân vị 95% của những score này làm threshold. Hiểu đơn giản, ngưỡng được đặt gần mức sai khác mà phần lớn ảnh bình thường trong validation set vẫn nằm bên dưới hoặc bằng nó.

Ví dụ với năm score đã sắp xếp là `0.01, 0.02, 0.03, 0.04, 0.05`, `np.quantile(scores, 0.95)` trả về `0.048` theo nội suy mặc định. Một ảnh có score `0.06` bị đánh dấu bất thường, còn ảnh có score `0.03` thì không.

| Thay đổi quantile | Ảnh hưởng khi giữ nguyên center và validation set |
| --- | --- |
| Giảm quantile | Threshold giảm hoặc giữ nguyên, mô hình có xu hướng cảnh báo nhiều hơn |
| Tăng quantile | Threshold tăng hoặc giữ nguyên, mô hình có xu hướng cảnh báo ít hơn |

Quantile 0.95 không có nghĩa mô hình đạt accuracy 95%. Đây là cách hiệu chỉnh độ nhạy từ phân phối score của ảnh bình thường. Số cảnh báo thực tế trên dữ liệu mới còn phụ thuộc vào phân phối ảnh.

`threshold` được tính từ validation scores, vì vậy đây là đại lượng đầu ra của quá trình fit/calibration, không phải hyperparameter do người dùng nhập trực tiếp.

### 2.4. `train.py` — Training, calibration, evaluation và export

Pipeline hiện tại sử dụng một mô hình học từ vài ảnh bình thường và hiệu chỉnh ngưỡng từ nhiều ảnh bình thường khác. Training, validation và testing có nhiệm vụ riêng:

| Giai đoạn | Dữ liệu sử dụng (demo, 4-shot) | Kết quả |
| --- | --- | --- |
| Training | 4 trong 64 ảnh `train/good` | `center` đại diện cho ảnh bình thường |
| Validation | 64 ảnh `validation/good` | `threshold` quyết định mức sai khác cho phép |
| Testing | 64 ảnh `test_public/good` và 64 ảnh `test_public/bad` | False Positive Rate và Recall |

Luồng training và validation diễn ra một lượt theo trình tự. Sau khi có `center`, code chuyển sang validation để tính threshold. Chỉ sau khi có cả hai giá trị, mô hình mới đủ thông tin để phân loại và được đưa qua test set. Trong source code, bundle được xuất trước khi tính test metrics.

#### Bước 1. Đọc và kiểm tra cấu hình

- `yaml.safe_load()` đọc `shots` và `quantile` từ `params.yaml`.
- `list_files()` lấy danh sách file đã sắp xếp theo tên.
- Kiểm tra `shots` là số nguyên dương không vượt quá số ảnh train và `0 < quantile < 1`.

Ở lần chạy mặc định, chương trình nhận `shots = 4`, `quantile = 0.95`, tìm 64 ảnh trong `raw/train/good` và tạo thư mục `bundle/` nếu chưa tồn tại. Việc sắp xếp tên file giúp lần chạy sau chọn đúng cùng nhóm ảnh khi dataset và `shots` không đổi. Nếu tham số không hợp lệ, chương trình dừng trước khi tính prototype. Đầu ra của bước này là danh sách ảnh train và hai tham số hợp lệ, chưa có mô hình.

#### Bước 2. Xây dựng prototype

```python
center = np.mean([read_image(p, features) for p in train_files[:shots]], axis=0)
```

Mỗi ảnh train được chuyển thành vector 256 chiều. `center` là trung bình theo từng chiều của `shots` ảnh đầu tiên trong danh sách đã sắp xếp. Với 4-shot, code chỉ tính một lần trung bình của bốn vector. Đây chính là quá trình huấn luyện của mô hình baseline (prototype fitting), không có optimizer, epochs hay vòng lặp gradient descent. `center` mô tả hình ảnh bình thường điển hình và sẽ được giữ nguyên khi chuyển sang validation.

Ví dụ thu gọn mỗi ảnh thành vector có ba phần tử để dễ hình dung:

```text
Ảnh 1: [0.2, 0.4, 0.6]
Ảnh 2: [0.3, 0.5, 0.7]
Ảnh 3: [0.1, 0.3, 0.5]
Ảnh 4: [0.2, 0.4, 0.6]
Center: [0.2, 0.4, 0.6]
```

Với ảnh mới `x = [0.3, 0.4, 0.8]`, độ lệch tuyệt đối tại ba vị trí lần lượt là `0.1`, `0.0` và `0.2`. Anomaly score bằng trung bình các độ lệch, tức `0.1`. Trong project thực tế, phép tính tương tự được thực hiện trên 256 vị trí. Đầu ra của bước này là `center`, chưa có threshold để phân loại ảnh bất thường.

#### Bước 3. Hiệu chỉnh threshold

```python
ref = [read_image(p, predict, center) for p in val_files]
threshold = float(np.quantile([r["score"] for r in ref], quantile))
```

Ngay cả hai ảnh bình thường cũng có thể khác nhau một chút, chẳng hạn về độ sáng của nền hoặc hình ellipse. Nếu cứ thấy ảnh khác prototype là kết luận bất thường, mô hình sẽ cảnh báo nhầm nhiều ảnh tốt. Validation giúp xác định mức sai khác có thể chấp nhận được.

Đầu tiên, lấy lần lượt tất cả 64 ảnh bình thường trong `validation/good` (code yêu cầu tối thiểu 50 ảnh). Mỗi ảnh được chuyển thành feature vector rồi tính độ lệch tuyệt đối trung bình so với `center` đã xây dựng từ training.

Giả sử prototype rút gọn còn ba phần tử là `[0.2, 0.4, 0.6]`. Ví dụ các ảnh validation cho kết quả:

| Ảnh validation | Feature vector | Anomaly score |
| --- | --- | ---: |
| Ảnh 1 | `[0.2, 0.4, 0.6]` | 0.00 |
| Ảnh 2 | `[0.2, 0.4, 0.63]` | 0.01 |
| Ảnh 3 | `[0.23, 0.4, 0.63]` | 0.02 |
| ... | ... | ... |
| Ảnh 64 | `[0.23, 0.43, 0.63]` | 0.03 |

Ta thu được 64 anomaly scores của các ảnh bình thường. Sau đó, `np.quantile()` tính phân vị 95% của toàn bộ các score này. Giả sử kết quả là `threshold = 0.028`. Khi có ảnh mới, score `0.02` được xem là bình thường, còn score `0.04` được xem là bất thường. Nếu score đúng bằng `0.028`, ảnh vẫn được xem là bình thường vì code sử dụng điều kiện `score > threshold`.

Giá trị 0.028 chỉ là ngưỡng minh họa, không phải kết quả training thực tế. Khoảng 95% score của mẫu calibration ở dưới hoặc bằng ngưỡng theo ý nghĩa phân vị, nhưng tỷ lệ thực tế không nhất thiết đúng 95% do kích thước mẫu, nội suy và các score trùng nhau. Tỷ lệ này cũng không phải accuracy trên test set.

Đây là quá trình threshold calibration. `center` không được cập nhật trong bước này. Code cũng lưu toàn bộ cặp `brightness,score` vào `bundle/reference.csv` để Monitoring so sánh phân phối của các ảnh mới với phân phối tham chiếu.

Quy trình trên dataset demo mặc định:

```text
4 ảnh train → center
64 ảnh validation + center → 64 cặp brightness, score
64 score + quantile 0.95 → threshold
64 cặp brightness, score → reference.csv
```

Tập validation không làm thay đổi `center`. Nó giúp xác định mức sai khác nào vẫn được xem là bình thường. Ví dụ khi threshold là `0.048`, score `0.048` vẫn được xem là bình thường vì code chỉ gắn cờ khi `score > threshold`. Giá trị `0.048` ở đây là ví dụ, chưa phải kết quả training của dataset demo.

#### Bước 4. Xác định phiên bản dữ liệu

`manifest.json` chứa ánh xạ từ đường dẫn tương đối của từng file trong `raw/` đến SHA-256 của file, bao gồm `category.txt`.

`data_id` là SHA-256 của chính nội dung byte của `manifest.json`. Đây là định danh dataset ở cấp ứng dụng, dùng để liên kết mô hình, Run và dữ liệu phục vụ suy luận.

Code thực hiện hai lần băm ở hai cấp khác nhau:

1. Duyệt tất cả file trong `raw/`, đọc nội dung từng file và tính SHA-256. Lưu đường dẫn tương đối cùng hash của file vào `manifest.json`.
2. Sau khi ghi manifest, đọc nội dung byte của toàn bộ file manifest và tính SHA-256 một lần nữa. Giá trị thu được là `data_id`.

Ví dụ nếu độ sáng của một ảnh thay đổi, ảnh đó có nội dung byte mới, hash của ảnh đổi, manifest đổi và `data_id` đổi theo. Nếu chỉ thay `shots` hoặc `quantile` trên cùng snapshot, `data_id` giữ nguyên vì nội dung `raw/` không đổi. Ngược lại, prototype hoặc threshold có thể thay đổi. Nhờ vậy khi xem hai MLflow Runs, ta có thể phân biệt sự thay đổi do dataset với sự thay đổi do cấu hình huấn luyện.

- Git commit xác định phiên bản mã nguồn và metadata đã commit.
- `raw.dvc` xác định snapshot nội dung được DVC theo dõi.
- `data_id` xác định dataset theo manifest của ứng dụng.

Ba định danh này bổ sung cho nhau và cần được ghi nhận riêng.

#### Bước 5. Xuất model bundle

`bundle/model.json` lưu `schema`, `category`, `data_id`, `run_id`, `center`, `threshold`, `shots`, `quantile`. DVC hiện đặt `run_id` là `local`.

`center` và `threshold` là trạng thái cần thiết để thực hiện inference. `reference.csv` là dữ liệu tham chiếu của chính mô hình đã hiệu chỉnh.

#### Bước 6. Đánh giá trên test set

```python
metrics[f"{label}_flag_rate"] = sum(s > threshold for s in scores) / len(scores)
```

| Metric | Ý nghĩa | Hướng mong muốn |
| --- | --- | --- |
| `good_flag_rate` | Tỷ lệ ảnh bình thường bị gắn cờ (False Positive Rate) | Thấp |
| `bad_flag_rate` | Tỷ lệ ảnh bất thường được gắn cờ (Recall/True Positive Rate) | Cao |

Kết quả được lưu vào `metrics.json`. Model hiện đánh giá trên `test_public/` trong mỗi lần chạy `train.py`.

**Liên quan đến MLflow:** tách logic fit/calibration khỏi final test evaluation trong phần triển khai MLflow. So sánh candidates bằng độ ổn định của validation scores và thời gian fit theo yêu cầu hiện tại, rồi mới đánh giá mô hình đã chọn trên test set. Cần quy định rõ tiêu chí lựa chọn trước khi thực nghiệm. Vì validation chỉ có mẫu bình thường và còn được dùng để calibration, kết quả này không đủ để khẳng định khả năng phát hiện bất thường hoặc chất lượng tổng quát hóa. Không dùng `test_public/` để điều chỉnh hyperparameters hoặc quyết định candidate.

### 2.5. `dvc.yaml` — Định nghĩa pipeline

```yaml
stages:
  fit:
    cmd: python train.py
    deps:
      - raw
      - train.py
      - detector.py
    params:
      - shots
      - quantile
    outs:
      - bundle
      - manifest.json
    metrics:
      - metrics.json:
          cache: false
```

- `deps`: dữ liệu và code mà stage phụ thuộc.
- `params`: giá trị cấu hình ảnh hưởng đến kết quả.
- `outs`: outputs của stage được DVC theo dõi và lưu cache mặc định.
- `metrics`: file kết quả đánh giá. `cache: false` tắt DVC cache cho file này, phù hợp với việc theo dõi metric bằng Git.
- `dvc.lock`: ghi lại dependency, parameter và output hashes sau khi pipeline chạy.

`dvc.yaml` là cấu hình để DVC biết cần chạy command nào, những đầu vào nào quyết định kết quả và những file nào được tạo ra. Trong project có một stage tên `fit`. Bản thân file YAML không thực thi Python. Khi gọi `dvc repro`, DVC đọc cấu hình này, kiểm tra trạng thái stage theo dữ liệu và metadata đã lưu, rồi thực thi `python train.py` nếu cần.

| Tình huống | Hành vi dự kiến khi gọi `dvc repro` |
| --- | --- |
| Lần đầu, chưa có kết quả | Thực hiện stage `fit` |
| Dữ liệu, code, tham số và outputs còn nguyên | Stage có thể được bỏ qua vì kết quả vẫn cập nhật |
| Thay `shots` từ 4 thành 8 | DVC nhận ra parameter thay đổi và tái tạo kết quả phù hợp |
| Sửa `detector.py` hoặc nội dung `raw/` | DVC nhận ra dependency thay đổi và tái tạo kết quả phù hợp |

Nếu có kết quả đã cache cho cấu hình tương ứng, DVC có thể tái sử dụng thay vì tính lại. Người dùng vẫn có thể gọi trực tiếp `python train.py` để thực thi code. Khi đó Python không đọc `dvc.yaml` và việc chạy trực tiếp không tự cập nhật `dvc.lock` như `dvc repro`. Vì vậy, dùng DVC cho baseline giúp ghi nhận chính xác phiên bản đầu vào và outputs của pipeline, còn MLflow ghi nhận riêng từng thí nghiệm được thực thi.

Tài liệu tham khảo: [DVC repro](https://doc.dvc.org/command-reference/repro).

Khi dependencies hoặc parameters thay đổi, `dvc repro` có thể chạy lại stage hoặc khôi phục từ run cache nếu phù hợp. DVC quản lý pipeline versioning và khả năng tái lập. MLflow sẽ quản lý lịch sử từng lần thực nghiệm và metadata của những mô hình được tạo ra.

### 2.6. `run.ps1` — Pipeline automation

Script nhận ba tham số `Source` (mặc định `demo`), `Limit` (64) và `PushTo` (tên remote tùy chọn). Hàm `Invoke-Step` thực thi từng lệnh và dừng nếu exit code khác 0.

Luồng thực thi:

```text
git init / dvc init (nếu chưa có)
        ↓
python prepare.py (nếu chưa có raw/)
        ↓
dvc add raw
        ↓
dvc repro
        ↓
dvc metrics show
        ↓
dvc push (nếu chỉ định -PushTo)
```

Chạy trong workspace độc lập theo README của DVC. Script không tự thay dataset nếu `raw/` đã tồn tại, không tự commit Git và không tự cấu hình remote. Không cần chạy lại bước chuẩn bị dữ liệu cho từng MLflow Run trên cùng dataset snapshot.

**DVC push lưu dữ liệu ở đâu?** `PushTo` là tên DVC remote đã được cấu hình trước. Nếu để trống, script dừng sau khi hiển thị metrics và không thực hiện upload. Nếu truyền tên remote, script chạy `dvc push -r <tên-remote>` để chuyển các đối tượng cache được DVC theo dõi sang nơi lưu trữ tương ứng. README của stage 05 có hai lựa chọn:

| Remote | Nơi lưu trữ |
| --- | --- |
| `disk` | Một thư mục filesystem, ví dụ `$workspace-store`, cấu hình làm DVC remote |
| `cloud` | Amazon S3, ví dụ `s3://<your-bucket-name>/mvtec/<category>` |

Các dữ liệu được push trong pipeline này gồm nội dung `raw/`, `bundle/` và `manifest.json` do DVC quản lý. Git commit giữ các file code, `raw.dvc`, `dvc.yaml`, `dvc.lock`, `params.yaml` và `metrics.json` khi chúng được đưa vào Git. `metrics.json` có `cache: false` nên không nằm trong các đối tượng được chuyển bằng DVC push. Người khác có thể lấy metadata qua Git, sau đó dùng `dvc pull` để khôi phục dataset và artifacts từ remote tương ứng.

Với giai đoạn khảo sát, chỉ cần chạy `./run.ps1 -Source demo`, không cần cấu hình S3 và không cần `-PushTo`. Khi kiểm chứng tái lập hoặc chia sẻ snapshot giữa các client, có thể dùng local filesystem remote trước. DVC Remote bảo quản dữ liệu được DVC versioning, còn MLflow Artifact Store lưu artifacts của từng MLflow Run. Hai vai trò vẫn khác nhau nếu cùng sử dụng một hệ thống object storage.

Tài liệu tham khảo: [DVC pull và remote storage](https://doc.dvc.org/command-reference/pull).

## 3. Phân tích Monitoring ở mức tích hợp

### 3.1. `app.py` — Nạp model bundle và inference

`load_bundle()` đọc hai file từ thư mục được chỉ định bởi biến môi trường `BUNDLE` (mặc định `bundle/`).

| File | Contract chính |
| --- | --- |
| `model.json` | Schema 1, center có 256 phần tử hữu hạn trong [0, 1], threshold hữu hạn trong [0, 1], các trường category, data_id, run_id, shots và quantile theo specification |
| `reference.csv` | Có header `brightness,score`, ít nhất 50 dòng dữ liệu hữu hạn từ validation của chính mô hình đó |

Specification MLflow yêu cầu schema đầy đủ và `data_id` là SHA-256 dạng hex có 64 ký tự. Loader hiện tại kiểm tra center, threshold, schema, reference và lấy identity, nhưng không kiểm tra đầy đủ mọi ràng buộc của specification. Exporter MLflow cần tự kiểm tra contract đầy đủ.

Luồng sử dụng bundle:

- `/health` trả `category`, `run_id`, `data_id` để xác định mô hình đang phục vụ.
- `/predict` nhận byte ảnh, gọi `predict()` và trả brightness, score, flagged cùng identity.
- `/report` tạo báo cáo khi đã thu thập đủ 50 dự đoán hợp lệ so với reference data.

Monitoring nạp bundle khi ứng dụng khởi động. Sau khi thay phiên bản cần triển khai lại hoặc khởi động lại dịch vụ để nạp bundle mới. Serving không cần gọi MLflow Tracking Server khi dự đoán.

### 3.2. `send.py` — Mô phỏng dữ liệu thay đổi

Script nhận `--source` (thư mục ảnh tùy chọn), `--factor` (hệ số độ sáng mặc định 1.0), `--count` (60) và `--url`.

```python
ImageEnhance.Brightness(image).enhance(args.factor).save(buf, "PNG")
```

Ảnh sau biến đổi được gửi qua HTTP POST đến `/predict`. Khi không có `--source`, script tự sinh ảnh grayscale đồng nhất về pixel, khác cấu trúc ellipse của dataset DVC. Khi mô phỏng brightness shift trong bài MLflow, nên dùng ảnh cùng cấu trúc với dataset DVC và biến đổi có kiểm soát để cô lập thay đổi độ sáng.

`send.py` là script độc lập ở phía client. Nó không được `train.py`, `run.ps1` hay `app.py` gọi tự động. Tuy nhiên, nó phải có dịch vụ FastAPI đang chạy để gửi ảnh và nhận kết quả inference. Khi script được người dùng chạy, luồng dữ liệu là:

```text
send.py (đọc hoặc tự tạo ảnh)
        ↓ thay đổi độ sáng nếu factor khác 1.0
        ↓ HTTP POST /predict
app.py (nạp bundle và tính score)
        ↓
Monitoring (cập nhật cửa sổ dự đoán và drift metrics)
```

Ví dụ `python send.py --count 60 --factor 1.8` gửi 60 ảnh đã tăng độ sáng với hệ số 1.8. Script hiện chỉ mã hóa các ảnh thành PNG trong bộ nhớ để gửi đi, không lưu ảnh biến đổi thành một dataset trên đĩa.

Do đó, module MLflow cần một script mô phỏng data drift riêng nếu muốn tạo snapshot V2 cho DVC và retraining. Script mới có thể dùng cùng phép biến đổi brightness nhưng cần tạo file ảnh, giữ đúng cấu trúc train/validation/test, ghi cấu hình biến đổi và bảo toàn snapshot V1. Chưa cần chạy Monitoring hoặc xây dựng cơ chế phát hiện drift để thực hiện bài học này.

**Liên quan đến MLflow:** tham khảo phép biến đổi độ sáng để xây dựng script tạo dataset snapshot V2 có thể lưu bằng DVC. `send.py` hiện chỉ gửi request phục vụ quan sát, không tạo snapshot mới hoặc kích hoạt retraining.

### 3.3. Phạm vi kiểm chứng tích hợp

`test_service.py` kiểm tra health, lỗi ảnh đầu vào, quy tắc threshold, run_id, metrics và báo cáo drift. Khi hoàn thiện bài MLflow cần kiểm chứng bundle xuất ra có thể được Monitoring sử dụng và dự đoán nhất quán với MLflow PyFunc. Đây là việc kiểm chứng tích hợp của người triển khai, không cần dạy trước toàn bộ Prometheus, Grafana, Loki hoặc Evidently trong bài MLflow.

## 4. Các yêu cầu triển khai MLflow

| Thành phần | Nội dung thực hành |
| --- | --- |
| Experiment Tracking | Log shots, quantile, threshold, số mẫu, fit duration và thống kê validation scores |
| Dataset Tracking | Ghi category, Git SHA, DVC hash, data_id, thông tin dataset và môi trường thực thi |
| Artifacts | Log manifest.json, dvc.lock, params.yaml, detector.py và candidate bundle |
| Experiment Comparison | Chạy các cấu hình shots 1, 4 và 8 trên cùng snapshot, so sánh trước khi đánh giá test |
| Model Evaluation | Tính good_flag_rate và bad_flag_rate cho candidate đã chọn, lưu lý do lựa chọn, gắn final=true |
| MLflow Models | Custom PyFunc nhận DataFrame có cột image chứa PNG base64, trả brightness, score, flagged |
| Model Registry | Một registered model cho mỗi category, quản lý version và alias candidate/champion |
| Model Export | Resolve alias thành version và run_id, xuất bundle vào thư mục mới, ghi run_id thực và export provenance |
| Reproducibility | Tái lập Run dựa trên phiên bản code, dataset, tham số và dependencies |
| Collaboration | Local SQLite/filesystem trước, sau đó Tracking Server tập trung theo outline |

Training bằng NumPy/Pillow sẽ ưu tiên manual logging. Các Run thất bại không được đăng ký làm model candidate. Không log raw dataset hoặc credentials vào MLflow tracking metadata.

### Quy trình retraining khi dữ liệu thay đổi

1. Hoàn thành thí nghiệm và lựa chọn model V1 từ dataset V1 do DVC quản lý.
2. Tạo dataset snapshot V2 bằng cách thay đổi độ sáng có kiểm soát. Giữ nguyên snapshot V1 và phân tách train, validation, test độc lập.
3. Đưa dataset V2 vào DVC và trace phiên bản mới trong MLflow.
4. Huấn luyện lại, ghi nhận Run mới và đánh giá mô hình. Khi so sánh với champion, dùng tiêu chí và tập kiểm tra tương ứng đã xác định trước, không dùng kết quả test để tuning.
5. Đăng ký version mới, kiểm chứng serving bundle và quyết định promotion hoặc rollback.

Đây là bài thực hành data versioning và model lifecycle. Việc xuất hiện data drift không tự động đồng nghĩa cần thay mô hình. Bài MLflow giả định dữ liệu mới đã được cung cấp, không cần học cơ chế drift detection trước.

## 5. Kết luận khảo sát và bước tiếp theo

- [x] Đọc DVC `05-s3` và hiểu pipeline từ dataset đến model bundle.
- [x] Đọc interface Monitoring `05-drift` ở mức cần thiết.
- [x] Đối chiếu yêu cầu tích hợp trong MLflow README.
- [x] Chọn synthetic dataset làm dữ liệu thực hành xuyên suốt.
- [x] Thiết lập môi trường DVC và chạy baseline trên 256 ảnh synthetic.
- [x] Tích hợp Tracking vào pipeline và kiểm chứng Run qua API. Xem [hướng dẫn phần 2](../01-tracking/README.md).

Baseline DVC với 4 shots và quantile 0,95 đạt `good_flag_rate = 0.21875` và `bad_flag_rate = 1.0`. Giữ hai giá trị này làm mốc đối chiếu với bài DVC. Chưa kiểm thử tích hợp với Monitoring.

## 6. Quyết định triển khai phần 2

### Dữ liệu và đánh giá

- Giữ nguyên snapshot DVC. Lọc theo SHA-256 trong danh sách ảnh và ghi `splits.json` vào từng Run huấn luyện. Với bản demo, 222 ảnh duy nhất gồm 58 ảnh validation, 59 ảnh train, 45 ảnh test bình thường và 60 ảnh test lỗi. Ưu tiên validation để giữ ít nhất 50 mẫu tham chiếu. Không đối chiếu trực tiếp tỷ lệ test mới với baseline trên 128 ảnh.
- Dùng ảnh `train/good` theo thứ tự cố định để xây dựng prototype. Ghi danh sách ảnh đã chọn cho từng Run. Thử 1, 4 và 8 shots với `quantile = 0.95` trên cùng snapshot.
- Dùng `validation/good` để hiệu chỉnh ngưỡng và so sánh độ ổn định của điểm trên ảnh bình thường. Ưu tiên độ ổn định, dùng thời gian fit làm tiêu chí phụ. Ghi rõ quy tắc so sánh trước khi chạy. Điểm ít phân tán chưa chứng minh mô hình phát hiện tốt ảnh lỗi.
- Tách đánh giá trên `test_public/` khỏi bước fit. Chốt ứng viên và ghi lý do trước khi tính FPR và Recall. Ghi `good_flag_rate`, `bad_flag_rate` và tag `final=true` vào Run đã chọn. Tập test cũ đã được dùng để báo cáo baseline.

### Môi trường và cách thực hành

- Tạo `.venv-mlflow` riêng tại gốc repo, cài từ `02-mlflow/requirements.txt` và chọn Python của môi trường này làm kernel trong VS Code.
- Dùng Tracking Server local trên cổng 5000, SQLite cho metadata và thư mục local cho artifacts. Notebook và CLI cùng đọc `MLFLOW_TRACKING_URI`. Tổ chức Experiment theo danh mục sản phẩm.
- Thực hành Manual Logging trên Notebook với các hàm dùng chung trong `src/`, sau đó chạy pipeline bằng `dvc repro`. Khi DVC bỏ qua stage fit, chương trình huấn luyện không tạo Run mới.
- Liên kết Run với Git, DVC và MLflow Dataset Tracking. Giới thiệu `MLproject` ở mục 2.4 để minh họa cách chạy lại cùng cấu hình. Xem [thiết kế tutorial](tutorial-design.md) để biết cách phân chia Notebook và script.
