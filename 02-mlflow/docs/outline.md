## **1. Giới thiệu**

*Giới thiệu MLflow, vai trò của công cụ trong hệ thống MLOps và bối cảnh xuyên suốt bài thực hành.*

- **Kế thừa bài thực hành DVC:** Ôn lại cách quản lý phiên bản dữ liệu và chạy pipeline bằng `dvc repro`. Từ kết quả baseline, đặt ra câu hỏi làm thế nào để so sánh nhiều lần huấn luyện và truy ngược mỗi mô hình về cấu hình và dữ liệu đã sử dụng.
- **MLflow và vai trò trong MLOps:** Xuất phát từ những khó khăn trong quản lý thực nghiệm và mô hình để giới thiệu MLflow, các thành phần chính và mối quan hệ với những công cụ khác trong hệ sinh thái MLOps.
    
    image.png
    
- **Bài toán và chuẩn bị thực hành:** Giới thiệu bài toán phát hiện bất thường, bộ dữ liệu MVTec AD 2, mô hình baseline và phương pháp đánh giá. Hướng dẫn clone repository và chuẩn bị môi trường thực hành.

## **2. Quản lý thực nghiệm**

*Tập trung vào việc ghi nhận, tổ chức, phân tích và tái lập các thực nghiệm trong quá trình phát triển mô hình.*

### **2.1. Theo dõi thực nghiệm**

- **Các khái niệm cơ bản trong MLflow Tracking:** Giới thiệu Experiment, Run, Parameters, Metrics, Tags, Datasets và Artifacts cùng mối quan hệ giữa các thành phần.
- **Backend Store và Artifact Store:** Phân biệt vai trò của hai thành phần lưu trữ và cách MLflow tổ chức metadata và artifacts.
- **Thiết lập MLflow trên local:** Thiết lập MLflow với SQLite và local filesystem, cấu hình Tracking URI và làm quen với giao diện quản lý thực nghiệm.

### **2.2. Ghi nhận thông tin thực nghiệm**

- **Logging thủ công và tự động:** Giới thiệu hai phương thức logging, cơ chế hoạt động, phạm vi hỗ trợ và cách lựa chọn phương thức phù hợp với mô hình đang sử dụng.
- **Tích hợp MLflow Tracking vào DVC Pipeline:** Bổ sung mã ghi nhận Parameters, Metrics, Tags, Datasets và Artifacts vào `src/train.py`. Chạy `dvc repro` và kiểm tra Run trên MLflow UI. Giải thích vì sao không có Run mới khi DVC bỏ qua stage `fit`.

### **2.3. So sánh thực nghiệm và đánh giá mô hình**

- **Thực nghiệm với nhiều cấu hình:** Thực hiện nhiều lần huấn luyện với các cấu hình khác nhau trên cùng một phiên bản dữ liệu.
- **Tìm kiếm và so sánh các Run:** Tìm kiếm, lọc, trực quan hóa và so sánh kết quả giữa các Run thông qua MLflow UI và API.
- **Lựa chọn mô hình ứng viên:** Lựa chọn mô hình dựa trên các tiêu chí đã xác định từ validation set.
- **Đánh giá hiệu suất mô hình:** Sử dụng MLflow Model Evaluation để đánh giá mô hình được lựa chọn trên test set, ghi nhận các chỉ số và phân tích kết quả.

### 2.4. Tái lập thực nghiệm

- **Truy vết mã nguồn và dữ liệu của từng Run:** Liên kết Git commit và phiên bản dữ liệu do DVC quản lý với Run. Dùng MLflow Dataset Tracking để ghi nhận nguồn, digest và vai trò của từng tập dữ liệu. Lưu danh sách ảnh đã dùng để xây dựng prototype.
- **Ghi nhận môi trường huấn luyện:** Lưu phiên bản Python, phiên bản các thư viện và tệp cấu hình môi trường cùng Run để thành viên khác có thể dựng lại môi trường huấn luyện.
- **Đóng gói và thực thi dự án với MLflow Projects:** Khai báo môi trường thực thi, điểm vào (entry point) và tham số trong tệp `MLproject`. Dùng `mlflow run` để chạy lại cùng một cấu hình huấn luyện. So sánh với `dvc repro` về cách quản lý môi trường, quan hệ phụ thuộc giữa các stage và khả năng tái sử dụng kết quả. Thảo luận khi nào nên dùng MLflow Projects qua ví dụ đóng gói với Docker và khuyến nghị chuyển sang Azure ML Jobs ([MLflow Documentation](https://mlflow.org/docs/latest/ml/projects/), [MLOps Community](https://medium.com/mlops-community/engineering-lab-1-team-1-a-mlops-tale-about-operationalising-mlflow-and-pytorch-62193b55dc19), [Microsoft Azure](https://learn.microsoft.com/en-us/azure/machine-learning/how-to-train-mlflow-projects)).
- **Tái lập và kiểm chứng thực nghiệm:** Chọn một Run cũ, khôi phục mã nguồn, dữ liệu, môi trường và tham số rồi huấn luyện lại. Đối chiếu ngưỡng phát hiện và các chỉ số trên cùng tập validation với kết quả đã ghi nhận.

> **Kết quả đạt được:** Có thể tổ chức, phân tích, lựa chọn mô hình và tái lập thực nghiệm dựa trên những thông tin đã được ghi nhận trong MLflow.
> 

## **3. Quản lý mô hình**

*Tập trung vào việc đóng gói, quản lý phiên bản, truy vết nguồn gốc và quản lý vòng đời mô hình.*

### **3.1. Đóng gói và sử dụng mô hình**

- **Định dạng mô hình và Model Flavors:** Tìm hiểu cấu trúc thư mục của một MLflow Model và các Flavor được khai báo trong tệp `MLmodel`. Phân biệt API riêng của framework với giao diện PyFunc.
- **Xây dựng mô hình tùy chỉnh với MLflow PyFunc:** Dùng `load_context()` để khôi phục prototype và ngưỡng phát hiện từ `bundle/model.json` của Run đã chọn ở mục 2.3. Trong `predict()`, gọi lại hàm dự đoán của detector và trả về nhãn cho từng ảnh.
- **Đóng gói và ghi nhận mô hình:** Phân biệt `save_model()` và `log_model()`. Khi ghi nhận mô hình, lưu ID của Run nguồn, kèm mã dự đoán qua `code_paths` và cung cấp Input Example để MLflow suy luận Model Signature. Kiểm tra các thư viện MLflow nhận diện và bổ sung thư viện còn thiếu.
- **Nạp mô hình và thực hiện dự đoán:** Nạp mô hình bằng Model URI, gọi `predict()` trên ảnh mới và quan sát cách MLflow kiểm tra dữ liệu đầu vào theo Model Signature khi thiếu cột bắt buộc.
- **Kiểm chứng mô hình trong môi trường cô lập:** Chạy mô hình bằng mã nguồn và thư viện đi kèm gói mô hình, không cần truy cập repository gốc. Đối chiếu điểm bất thường và nhãn dự đoán với detector gốc trên cùng một bộ ảnh.

### **3.2. Đăng ký và quản lý phiên bản mô hình**

- **MLflow Model Registry và các khái niệm cơ bản:** Giới thiệu vai trò của Model Registry, phân biệt Logged Model, Registered Model và Model Version.
- **Đăng ký mô hình và quản lý metadata:** So sánh các cách đăng ký mô hình và áp dụng cho detector đã kiểm chứng ở mục 3.1. Dùng `MlflowClient` để thêm Tags, cập nhật mô tả, tìm kiếm và truy xuất từng phiên bản.
- **Truy vết nguồn gốc mô hình:** Từ Model Version, tìm lại Logged Model, Run đóng gói và Run huấn luyện để xác định mã nguồn, phiên bản dữ liệu, cấu hình và kết quả đánh giá tương ứng.

### 3.3. Quản lý vòng đời mô hình

- **Quản lý và truy xuất mô hình bằng Alias:** Gán Alias `champion` cho phiên bản đã đăng ký ở mục 3.2, nạp mô hình theo Alias và phân biệt vai trò của `champion` và `challenger`.
- **Huấn luyện lại mô hình khi dữ liệu thay đổi:** Mô phỏng ảnh chụp trong điều kiện thiếu sáng, khảo sát sự thay đổi của độ sáng, điểm bất thường, Recall và FPR. Quản lý Dataset V2 bằng DVC, huấn luyện lại với cấu hình của phiên bản đầu tiên, ghi nhận thực nghiệm bằng MLflow, đóng gói và kiểm chứng phiên bản ứng viên trước khi gán Alias `challenger`.
- **Kiểm tra và thay thế phiên bản mô hình:** So sánh Recall và FPR của hai phiên bản trên cùng tập đánh giá độc lập ở cả hai điều kiện ánh sáng. Nếu ứng viên đạt tiêu chí, lưu phiên bản cũ bằng Alias `previous`, chuyển `champion` và nạp lại để kiểm tra. Thực hành rollback khi ánh sáng trở về như cũ và đánh giá phiên bản được chọn trên tập test riêng.
- **Chuẩn bị mô hình cho triển khai:** Truy vết phiên bản được chọn đến Run huấn luyện, xuất `model.json` và `reference.csv` từ cùng Run và kiểm tra tính tương thích với bài Monitoring tiếp theo.

> **Kết quả đạt được:** Có thể đóng gói, đăng ký, truy vết, kiểm tra, thay thế và khôi phục các phiên bản mô hình, đồng thời chuẩn bị mô hình cho quá trình triển khai.
> 

## **4. Triển khai MLflow tập trung**

*Chuyển từ môi trường phát triển cá nhân sang hạ tầng MLflow tập trung phục vụ quá trình làm việc nhóm.*

### **4.1. Kiến trúc và triển khai MLflow Tracking Server**

- **Kiến trúc MLflow Tracking Server:** Phân tích những hạn chế của môi trường local khi làm việc nhóm, giới thiệu kiến trúc MLflow tập trung, vai trò của các thành phần, luồng truy xuất metadata, artifacts và cơ chế Artifact Proxy.
- **Triển khai hệ thống với Docker Compose:** Tìm hiểu cấu hình có sẵn trong repository, triển khai MLflow Tracking Server cùng PostgreSQL và RustFS, kết nối Client và kiểm tra khả năng lưu trữ, truy xuất dữ liệu sau khi khởi động lại hệ thống.

### **4.2. Làm việc nhóm với MLflow**

- **Theo dõi và so sánh thực nghiệm trong nhóm:** Thống nhất cách tổ chức Experiment, đặt tên Run và sử dụng Tags, thực hiện huấn luyện từ nhiều Client, sau đó chia sẻ và so sánh kết quả trên cùng một Tracking Server.
- **Quản lý mô hình dùng chung:** Phối hợp đăng ký, kiểm tra, lựa chọn và sử dụng các phiên bản mô hình thông qua Model Registry dùng chung.

> **Kết quả đạt được:** Triển khai được hạ tầng MLflow tập trung và sử dụng hạ tầng này để phối hợp phát triển, đánh giá và quản lý mô hình giữa nhiều thành viên.
