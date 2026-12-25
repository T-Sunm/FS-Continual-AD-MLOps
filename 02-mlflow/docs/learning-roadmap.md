# MLflow Learning Roadmap

Lộ trình học theo outline của tutorial FS-Continual-AD-MLOps. Học từng mục, triển khai code, kiểm chứng kết quả rồi viết tutorial. Không cần hoàn thành toàn bộ một khóa học trước khi thực hành.

## Nguồn học chính

| ID | Khóa học | Nền tảng |
|---|---|---|
| C1 | [MLOps Tools: MLflow and Hugging Face](https://www.linkedin.com/learning/mlops-tools-mlflow-and-hugging-face) | LinkedIn Learning |
| C2 | [Full-Stack Deep Learning with Python](https://www.linkedin.com/learning/full-stack-deep-learning-with-python-34351133) | LinkedIn Learning |
| C3 | [MLOps Zoomcamp](https://datatalks.club/courses/mlops-zoomcamp) · Module 2 · [Mã nguồn và bài tập](https://github.com/DataTalksClub/mlops-zoomcamp/tree/main/02-experiment-tracking) | DataTalks.Club |
| C4 | [MLOps Tools: MLflow and Hugging Face](https://www.coursera.org/learn/mlops-mlflow-huggingface-duke) | Coursera, thay thế C1 |
| D1 | [MLflow Documentation](https://mlflow.org/docs/latest/) | Official Docs |

Ưu tiên C2 và C3 cho video thực hành, C1 cho kiến thức nền tảng và D1 cho API hiện hành. Tên bài học và đường dẫn chưa được xác minh lại trong phiên xuất file này.

## 1. Giới thiệu

### Video

- [ ] C1: Overview of MLflow
- [ ] C2: Managing the ML lifecycle with MLflow
- [ ] C3: Experiment Tracking Introduction

### Tài liệu

- [ ] [MLflow Overview](https://mlflow.org/docs/latest/)
- [ ] Source code DVC folder 05

**Kết quả cần đạt:** Hiểu vai trò của Git, DVC, MLflow và Monitoring, nắm bài toán Visual Anomaly Detection và chuẩn bị môi trường thực hành.

## 2. Quản lý thực nghiệm

### 2.1. Theo dõi thực nghiệm

**Video**

- [ ] C3: Experiment Tracking with MLflow
- [ ] C3: MLflow in Practice (kiến trúc lưu trữ)
- [ ] C1: Installing and using MLflow
- [ ] C2: Running MLflow (bỏ qua ngrok nếu chạy local)

**Documentation**

- [ ] [MLflow Tracking](https://mlflow.org/docs/latest/ml/tracking/)
- [ ] [Backend Stores](https://mlflow.org/docs/latest/self-hosting/architecture/backend-store/)
- [ ] [Artifact Stores](https://mlflow.org/docs/latest/self-hosting/architecture/artifact-store/)

**Kết quả cần đạt:** Hiểu Experiment, Run, metadata, Backend Store và Artifact Store. Khởi chạy MLflow local với SQLite, local filesystem và kiểm tra UI.

### 2.2. Ghi nhận thông tin thực nghiệm

**Video**

- [ ] C2: Logging metrics, parameters and artifacts in MLflow
- [ ] C2: Training a model within an MLflow run
- [ ] C3: Experiment Tracking with MLflow (autologging)

**Documentation**

- [ ] [MLflow Python API](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.html)
- [ ] [Automatic Logging](https://mlflow.org/docs/latest/ml/tracking/autolog/)
- [ ] [MLflow Dataset Tracking](https://mlflow.org/docs/latest/ml/dataset/)

**Kết quả cần đạt:** Tích hợp logging parameters, metrics, tags, datasets và artifacts vào training pipeline kế thừa từ DVC. Ưu tiên Manual Logging cho custom NumPy anomaly detector.

### 2.3. So sánh thực nghiệm và đánh giá mô hình

**Video**

- [ ] C3: Experiment Tracking and Hyperparameter Optimization
- [ ] C2: Exploring parameters and metrics in MLflow
- [ ] C2: Visualizing charts, metrics and parameters on MLflow

**Documentation**

- [ ] [Search Runs](https://mlflow.org/docs/latest/ml/search/search-runs/)
- [ ] [MLflow Model Evaluation](https://mlflow.org/docs/latest/model-evaluation/)
- [ ] [Cross-validation and estimator evaluation](https://scikit-learn.org/stable/modules/cross_validation.html)
- [ ] [Classification Metrics](https://scikit-learn.org/stable/modules/model_evaluation.html)

**Kết quả cần đạt:** Thực nghiệm với nhiều cấu hình, tìm kiếm và so sánh Run, lựa chọn candidate dựa trên validation và đánh giá cuối cùng trên test set. Không cần học sâu Optuna hoặc Hyperopt.

### 2.4. Tái lập thực nghiệm

**Documentation**

- [ ] [MLflow Dataset Tracking](https://mlflow.org/docs/latest/ml/dataset/)
- [ ] [MLflow Python API](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.html)
- [ ] [DVC Data Versioning](https://dvc.org/doc/start/data-management/data-versioning)
- [ ] [DVC Pipelines](https://dvc.org/doc/start/data-pipelines)
- [ ] [Git Documentation](https://git-scm.com/docs)

**Kết quả cần đạt:** Truy vết và khôi phục mã nguồn, dữ liệu, cấu hình và môi trường tương ứng với một Run để tái lập và kiểm chứng kết quả. Tái sử dụng thông tin đã log ở mục 2.2.

## 3. Quản lý mô hình

### 3.1. Đóng gói và sử dụng mô hình

**Video**

- [ ] C1: Components of the MLflow package
- [ ] C1: Saving and serving MLflow models
- [ ] C3: Model Management
- [ ] C2: Making predictions using MLflow artifacts

**Documentation**

- [ ] [MLflow Models](https://mlflow.org/docs/latest/ml/model/)
- [ ] [MLflow PyFunc](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.pyfunc.html)
- [ ] [Model Signatures](https://mlflow.org/docs/latest/ml/model/signatures/)

**Kết quả cần đạt:** Hiểu MLflow Model Format và Model Flavors, đóng gói custom anomaly detector bằng PyFunc, khai báo signature và input example, nạp mô hình và kiểm chứng kết quả suy luận với detector gốc.

### 3.2. Đăng ký và quản lý phiên bản mô hình

**Video**

- [ ] C3: Model Registry
- [ ] C2: Registering a model with the MLflow registry
- [ ] C1: Use a registry with an MLflow model

**Documentation**

- [ ] [MLflow Model Registry](https://mlflow.org/docs/latest/ml/model-registry/)
- [ ] [MLflow Client API](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.client.html)

**Kết quả cần đạt:** Đăng ký mô hình, quản lý Model Version và metadata, truy vết về Run, mã nguồn và phiên bản dữ liệu tương ứng.

### 3.3. Quản lý vòng đời mô hình

**Video**

- [ ] C3: Model Registry (lifecycle và versioning)

**Documentation và Blogs**

- [ ] [MLflow Model Registry](https://mlflow.org/docs/latest/ml/model-registry/) (Aliases, Tags, Model URI)
- [ ] [DVC Data Versioning](https://dvc.org/doc/start/data-management/data-versioning)
- [ ] [What is Data Drift? – Evidently AI](https://www.evidentlyai.com/ml-in-production/data-drift)
- [ ] [Rules of Machine Learning – Google](https://developers.google.com/machine-learning/guides/rules-of-ml) (tham khảo)

**Kết quả cần đạt:** Mô phỏng data drift, quản lý Dataset V2 bằng DVC, tái sử dụng training pipeline từ chương 2 để retrain, đăng ký Model Version mới, so sánh trên cùng tập đánh giá phù hợp, cập nhật Alias và rollback. Chuẩn bị bundle tương thích với bài Monitoring tiếp theo.

Chỉ học khái niệm và cách mô phỏng data drift. Chưa cần học thuật toán phát hiện drift hoặc hạ tầng Monitoring. Ưu tiên Aliases theo documentation hiện hành thay vì Model Stages trong video cũ.

## 4. Triển khai MLflow tập trung

### 4.1. Kiến trúc và triển khai MLflow Tracking Server

**Video**

- [ ] C3: MLflow in Practice
- [ ] C3: MLflow on AWS (tham khảo kiến trúc, không cần triển khai AWS)

**Documentation**

- [ ] [MLflow Tracking Server](https://mlflow.org/docs/latest/self-hosting/architecture/tracking-server/)
- [ ] [Backend Stores](https://mlflow.org/docs/latest/self-hosting/architecture/backend-store/)
- [ ] [Artifact Stores](https://mlflow.org/docs/latest/self-hosting/architecture/artifact-store/)
- [ ] [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [ ] [RustFS Documentation](https://docs.rustfs.com/)
- [ ] [Docker Compose](https://docs.docker.com/compose/)

**Kết quả cần đạt:** Hiểu Client–Server Architecture và Artifact Proxy. Triển khai Tracking Server với PostgreSQL và RustFS bằng Docker Compose, kiểm tra kết nối và khả năng lưu trữ dữ liệu.

### 4.2. Làm việc nhóm với MLflow

**Video**

- [ ] C3: MLflow in Practice (shared tracking server)
- [ ] C3: Model Registry (shared model management)

**Documentation**

- [ ] [MLflow Tracking](https://mlflow.org/docs/latest/ml/tracking/)
- [ ] [MLflow Tracking Server](https://mlflow.org/docs/latest/self-hosting/architecture/tracking-server/)
- [ ] [MLflow Model Registry](https://mlflow.org/docs/latest/ml/model-registry/)

**Kết quả cần đạt:** Mô phỏng nhiều client cùng ghi nhận và so sánh thực nghiệm, đăng ký và quản lý mô hình trên một hệ thống tập trung. Tái sử dụng pipeline đã xây dựng ở các chương trước.

## Ưu tiên học

| Mục | Mức độ |
|---|---|
| 1 | Cơ bản |
| 2.1 | Học kỹ |
| 2.2–2.4 | Chuyên sâu |
| 3.1 | Chuyên sâu |
| 3.2 | Học kỹ |
| 3.3 | Chuyên sâu |
| 4.1 | Chuyên sâu |
| 4.2 | Học kỹ |

## Ngoài phạm vi

Hugging Face, MLflow Projects, Databricks, kiến trúc Deep Learning, tối ưu siêu tham số nâng cao, Kubernetes, cloud deployment, GenAI Tracking và hạ tầng Monitoring.
