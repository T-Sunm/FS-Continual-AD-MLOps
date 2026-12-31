# Mã dùng chung

[Phần 01](../01-dvc/README.md) chuẩn bị ảnh, [phần 02](../02-mlflow/README.md) huấn luyện và [phần 03](../03-monitoring/README.md) phục vụ dự đoán. Ba phần cùng dùng detector để tránh sai lệch tiền xử lý và công thức tính điểm.

Cài môi trường như [hướng dẫn ở root](../README.md#installation). Không cần cài shared thành package độc lập. Chạy lệnh từ root.

| File | Vai trò |
| --- | --- |
| detector.py | Hàm features và predict. MLflow sao chép chính file này vào gói PyFunc. |
| prepare.py | Tạo ảnh demo hoặc nhập một category từ thư mục ảnh. |
| baseline.py | Huấn luyện và xuất bundle riêng cho các bài DVC 03–05. |
| metrics_api.py | FastAPI dùng ở bài metrics và dashboard. |
| demo.py | Tạo bundle giả lập trong thư mục hiện hành cho bài API độc lập. |
| send.py | Gửi ảnh qua HTTP và điều chỉnh độ sáng để mô phỏng drift. |

Các file cùng tên trong thư mục bài là điểm vào tương thích với lệnh cũ. Sửa thuật toán ở đây rồi chạy `python pipeline.py all`. Với một API đã mở, thử `python shared/send.py --count 2`. Khi dùng Docker Compose, BuildKit đọc shared từ build context tên common. Không cần copy file thủ công.
