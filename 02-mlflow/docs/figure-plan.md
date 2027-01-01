# Hình minh họa cho tutorial MLflow

[Tutorial](tutorial.md) sử dụng 10 sơ đồ. Số thứ tự chỉ áp dụng cho sơ đồ, không tính ảnh chụp giao diện và biểu đồ thực nghiệm. Chọn tên hình để mở PDF, chọn PNG để xem ảnh dùng trong bài hoặc chọn tên tab để mở tệp draw.io nguồn. Cột phiên bản ghi bản thiết kế đã chọn trước khi tinh chỉnh bố cục và cỡ chữ.

| Hình | Mục | PDF | PNG | Phiên bản | Tab trong tệp nguồn | Nội dung |
|---:|---|---|---|---|---|---|
| 1 | 1 | [MLflow in MLOps](assets/figures/01-mlflow-in-mlops.pdf) | [PNG](assets/figures/01-mlflow-in-mlops.png) | V8.4 | [MLflow overview](assets/diagrams/MLflow-overview-v8.4.drawio) | Git quản lý mã nguồn, DVC quản lý dữ liệu, MLflow theo dõi các Run và phiên bản mô hình. |
| 2 | 2 | [Experiment Management](assets/figures/02-experiment-management.pdf) | [PNG](assets/figures/02-experiment-management.png) | V4 | [Experiment Management](assets/diagrams/02-experiment-management.drawio) | Ba cấu hình huấn luyện tạo ra ba Run với Parameters, Metrics, Tags, Datasets và Artifacts riêng. |
| 3 | 2.1 | [MLflow Tracking Architecture](assets/figures/03-tracking-architecture.pdf) | [PNG](assets/figures/03-tracking-architecture.png) | V5 | [2.1 Tracking Architecture](assets/diagrams/02-experiment-management.drawio) | SDK và trình duyệt truy cập Tracking Server qua HTTP để đọc và ghi metadata cùng Artifact. |
| 4 | 2.3 | [Model Selection & Evaluation](assets/figures/04-model-selection-evaluation.pdf) | [PNG](assets/figures/04-model-selection-evaluation.png) | V4 | [2.3 Model Selection and Evaluation](assets/diagrams/02-experiment-management.drawio) | Ba ứng viên được hiệu chỉnh ngưỡng trên tập validation, chỉ mô hình đã chọn được đánh giá trên tập test. |
| 5 | 2.4 | [Experiment Reproducibility](assets/figures/05-reproducibility.pdf) | [PNG](assets/figures/05-reproducibility.png) | V3 | [2.4 Reproducibility](assets/diagrams/02-experiment-management.drawio) | MLflow Projects chạy lại thực nghiệm để đối chiếu dữ liệu, tham số và Metrics với Run gốc. |
| 6 | 3 | [Model Management & Lineage](assets/figures/06-model-management.pdf) | [PNG](assets/figures/06-model-management.png) | V4 | [Model Management](assets/diagrams/03-model-management.drawio) | Từ Version 3 có thể truy về Logged Model, Run đóng gói và Run huấn luyện. |
| 7 | 3.1 | [MLflow Model & PyFunc](assets/figures/07-mlflow-model-pyfunc.pdf) | [PNG](assets/figures/07-mlflow-model-pyfunc.png) | V4 | [3.1 MLflow Model and PyFunc](assets/diagrams/03-model-management.drawio) | PyFunc khởi tạo mô hình khi nạp và kiểm tra từng batch trước khi dự đoán. |
| 8 | 3.3 | [Champion–Challenger Lifecycle](assets/figures/08-champion-challenger.pdf) | [PNG](assets/figures/08-champion-challenger.png) | V6 | [3.3 Model Lifecycle](assets/diagrams/03-model-management.drawio) | Sau khi B được chọn, `previous` trỏ đến A. Khi cần khôi phục, nhóm gán lại `champion` cho A. |
| 9 | 4.1 | [Centralized MLflow Architecture](assets/figures/09-centralized-mlflow.pdf) | [PNG](assets/figures/09-centralized-mlflow.png) | V2 | [MLflow Tracking Architecture](assets/diagrams/mlflow-tracking-architecture.drawio) | Client A và B dùng chung Tracking Server, metadata lưu trong PostgreSQL và Artifact lưu trong RustFS. |
| 10 | 4.2 | [Collaborative Model Review & Sharing](assets/figures/10-collaborative-model-review.pdf) | [PNG](assets/figures/10-collaborative-model-review.png) | V5 | [4.2 Collaborative Model Review & Sharing](assets/diagrams/mlflow-tracking-architecture.drawio) | Client A đăng ký Version 1, Client B đối chiếu dự đoán với kết quả tham chiếu và cả hai nạp cùng phiên bản qua champion. |

## Khi cập nhật hình

- Chỉnh đúng tab trong tệp nguồn, xuất riêng trang đó thành PDF rồi tạo lại PNG cùng tên trong [assets/figures](assets/figures/). Trong tutorial, mỗi ảnh PNG liên kết đến bản PDF tương ứng.
- Giữ tiêu đề ở chú thích dưới hình. Dùng nhân vật khi cần phân biệt vai trò, thống nhất cách bo góc đường nối và kiểu chữ giữa các hình.
- Khi thay đổi kiến trúc, đối chiếu hình 3 với hình 9. Khi thay đổi quy trình quản lý phiên bản, rà lại hình 6, 8 và 10 cùng các đoạn dẫn liên quan.
