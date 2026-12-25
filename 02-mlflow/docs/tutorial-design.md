# Thiết kế tutorial MLflow

Học viên đã hoàn thành bài DVC và có thể chạy pipeline phát hiện bất thường bằng `dvc repro`. Bài MLflow tiếp tục từ baseline đó. Học viên nhận được code hoàn chỉnh, có thể chạy từng bước để quan sát kết quả hoặc chạy cả quy trình bằng lệnh có sẵn.

Tài liệu này hướng dẫn cách triển khai [outline](outline.md). Khi viết code, đối chiếu các yêu cầu về dữ liệu, huấn luyện và đầu ra cho bài Monitoring trong [README của module](../README.md).

## 1. Khi nào hướng dẫn từng bước?

Chia nhỏ một thao tác khi học viên cần quan sát kết quả trung gian để hiểu khái niệm mới. Ví dụ, sau khi tạo Experiment, cho học viên kiểm tra trên Tracking UI trước khi ghi nhận Run đầu tiên.

Khi các thao tác đã quen thuộc, cung cấp sẵn chương trình hoàn chỉnh. Bài viết giải thích cách chương trình hoạt động, chỉ ra đoạn code quan trọng, đưa lệnh chạy và hướng dẫn đọc kết quả. Học viên có thể chạy lại ví dụ mà không cần tự viết hàm, ghép các đoạn code hay hoàn thành bài tập trước khi đi tiếp.

## 2. Phân chia nội dung

| Thành phần | Nội dung |
|---|---|
| Bài viết | Đặt vấn đề từ kết quả bước trước, giải thích lựa chọn kỹ thuật, minh họa bằng đoạn code ngắn và phân tích kết quả thực tế. |
| Jupyter Notebook | Cung cấp các cell chạy theo thứ tự. Dùng Markdown ngắn để nêu mục đích và chỉ rõ cần quan sát gì sau khi chạy. |
| Python trong `src/` | Chứa logic dùng chung và các lệnh thực thi quy trình hoàn chỉnh. Notebook và DVC Pipeline cùng sử dụng các hàm này. |
| README | Hướng dẫn chuẩn bị môi trường, lấy dữ liệu, khởi động dịch vụ, chọn kernel, chạy Notebook hoặc CLI và kiểm tra đầu ra. |

Giữ một bản triển khai cho các bước đọc ảnh, trích xuất đặc trưng, xây dựng prototype, tính điểm và đánh giá. Notebook có thể lặp lại vài dòng gọi API MLflow để minh họa. Không sao chép toàn bộ pipeline vào từng Notebook hoặc tạo thêm thư mục chỉ vì bài viết có mục con.

## 3. Hình thức thực hành theo từng mục

| Mục | Hình thức | Học viên chạy và quan sát gì? |
|---|---|---|
| 2.1. Theo dõi thực nghiệm | CLI và Notebook từng bước | Khởi động Tracking Server với SQLite và thư mục artifact local. Kết nối qua `MLFLOW_TRACKING_URI`, tạo Experiment theo danh mục sản phẩm và mở UI. |
| 2.2. Ghi nhận thông tin thực nghiệm | Notebook và DVC Pipeline | Quan sát cách ghi Parameters, Metrics, Tags, Datasets và Artifacts. Chạy `dvc repro` với `src/train.py` đã tích hợp Tracking. Giải thích vì sao không có Run mới khi DVC bỏ qua stage `fit`. |
| 2.3. So sánh và đánh giá | Script chạy nhiều cấu hình và Notebook phân tích | Chạy các cấu hình đã chuẩn bị, lọc Run trên UI và bằng `mlflow.search_runs()`, xem lý do chọn ứng viên và báo cáo đánh giá cuối cùng. |
| 2.4. Tái lập thực nghiệm | CLI và `MLproject` có sẵn | Xem thông tin Git, DVC, ảnh tham chiếu và môi trường của Run. Chạy ví dụ đã cấu hình và đối chiếu kết quả. Giải thích sự khác nhau giữa `mlflow run` và `dvc repro`. |
| 3.1. Đóng gói và sử dụng mô hình | Notebook từng bước | Đóng gói Custom PyFunc, kiểm tra dependencies, nạp mô hình và so sánh dự đoán với detector gốc trên cùng bộ ảnh. |
| 3.2. Đăng ký mô hình | Notebook từng bước | Đăng ký phiên bản, xem metadata và truy ngược về Run đã tạo ra mô hình. |
| 3.3. Quản lý vòng đời | Script theo kịch bản | Chạy mô phỏng thay đổi dữ liệu, huấn luyện lại, so sánh phiên bản, cập nhật alias, rollback và kiểm tra bundle cho Monitoring. |
| 4.1. Triển khai tập trung | Docker Compose và CLI có sẵn | Khởi động Tracking Server, PostgreSQL và RustFS. Kiểm tra khả năng truy xuất metadata và artifacts sau khi khởi động lại. |
| 4.2. Làm việc nhóm | Script cho nhiều client | Gửi Run từ nhiều client, so sánh trên cùng giao diện và truy xuất phiên bản mô hình dùng chung. |

### Gợi ý nhóm Notebook

| Notebook dự kiến | Phạm vi |
|---|---|
| `01-experiment-tracking.ipynb` | 2.1 và 2.2 |
| `02-experiment-comparison.ipynb` | 2.3 |
| `03-mlflow-models.ipynb` | 3.1 |
| `04-model-registry.ipynb` | 3.2 |

Tên và vị trí Notebook có thể điều chỉnh khi triển khai. Mỗi Notebook nên giải quyết một công việc trọn vẹn. Chỉ tách thêm khi người học có thể chạy phần đó độc lập và thu được kết quả có ý nghĩa.

## 4. Ví dụ chuyển từ Notebook sang pipeline ở mục 2.2

1. Đọc `params.yaml` và hiển thị `shots`, `quantile` của baseline.
2. Gọi các hàm có sẵn để xây dựng prototype và xác định ngưỡng. Giải thích vì sao `quantile` là cấu hình đầu vào còn `threshold` là kết quả tính từ dữ liệu.
3. Minh họa cách ghi thông tin trong một khối `with mlflow.start_run()` hoàn chỉnh. Giữ khối này trong cùng một cell để chạy lại không để sót Run đang mở.
4. Hiển thị Run ID, mở Tracking UI và đối chiếu tham số, ngưỡng và tệp đầu ra.
5. Chỉ ra vị trí tích hợp tương ứng trong `src/train.py`. Chạy pipeline đã chuẩn bị và đối chiếu kết quả với ví dụ trong Notebook.

Khi sang mục 2.3, dùng lại chức năng logging. Tập trung giải thích cách so sánh và lựa chọn ứng viên. Theo yêu cầu hiện tại trong README, thử `shots` bằng 1, 4 và 8 với `quantile = 0.95`. Chọn ứng viên dựa trên độ ổn định của điểm trên ảnh validation bình thường và thời gian fit trước khi đánh giá trên `test_public/`. Không sử dụng kết quả test để xếp hạng các Run.

## 5. Quy trình viết và kiểm chứng

1. Xác định kiến thức mới, code kế thừa và kết quả học viên cần quan sát.
2. Phác thảo phần dẫn nhập và thứ tự thực hành. Chuẩn bị Notebook, script hoặc cấu hình cần thiết cho mục đó.
3. Kiểm tra Notebook từ kernel mới bằng Run All. Chạy lại theo hướng dẫn để phát hiện biến còn sót, đường dẫn sai hoặc thao tác tạo trùng dữ liệu.
4. Kiểm tra CLI từ đúng thư mục ghi trong README. Nêu rõ đầu vào cần có, nơi lưu kết quả và hành vi khi chạy lại.
5. Dùng kết quả đã kiểm chứng để hoàn thiện bản nháp, hình minh họa và hướng dẫn đọc kết quả. Gắn nhãn rõ cho số liệu giả định.
6. Đối chiếu đầu ra với bước tiếp theo. Học viên phải có thể tiếp tục bằng code được cung cấp sẵn.
