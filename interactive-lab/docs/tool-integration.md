# Phase 0 · Biên bản tích hợp MLflow

Ngày 02/01/2027. Kiểm chứng local trên Windows bằng Python 3.12, MLflow 3.19.0, FastAPI, Caddy 2.10.2 và Chrome headless. Xem [hướng dẫn chạy](../README.md) và [bài thử Playwright](../tests/e2e/phase0.mjs).

| Bài thử | Kết quả quan sát |
|---|---|
| Nhúng cùng origin | Workspace cổng 15350 tải MLflow từ /tools/mlflow/ qua Caddy đến 15351. Giữ SAMEORIGIN. Reload và tab riêng đều hiện Runs. |
| Deep link | Đường dẫn Experiment mặc định mở GenAI. Dùng phần đuôi /runs?workflowType=machine_learning để vào danh sách Run. |
| Thao tác UI | Lọc metrics.fpr <= 0.10 loại run_015. Xóa bộ lọc, chọn hai Run và mở Compare, thấy Comparing 2 Runs. |
| Xác minh qua FastAPI cổng 15352 | Backend đọc Experiment, trạng thái, Dataset, Params, Metrics và tải params.yaml qua SDK. run_015 bị từ chối với FPR 13,3%. run_017 đạt Recall 96,7% và FPR 8,9%. |
| Registry thật | Playwright đổi champion từ Version 1 sang Version 2 trong iframe. Backend đọc lại alias, xác nhận cùng Run với run_017. Kết quả chọn Run độc lập với bài thử alias. |
| Reset | Phiên mới có Experiment và registered model riêng. API từ chối Run của phiên cũ với HTTP 404. Run gốc vẫn đọc được từ MLflow. |
| Mất kết nối | Thử riêng một tiến trình API với Tracking URI trỏ vào cổng không có dịch vụ. API trả 503. API dùng URI đúng tiếp tục xác minh thành công. |
| Compose | docker compose config --quiet trả mã 0. Docker Engine không khả dụng, chưa kiểm chứng build và chạy containers. |

## Giới hạn và việc chuyển tiếp

- Phiên hiện hành lưu trong một tệp JSON dùng chung, API chạy một worker. Reset tạo tài nguyên mới, chưa dọn dữ liệu cũ. MLflow UI nhìn thấy các phiên cũ. Chỉ dùng local trên loopback.
- Backend xác minh qua API. Tải Artifact đã thử qua SDK, chưa kiểm tra nút tải tệp của UI. Lỗi tài nguyên MLflow bị thiếu và lỗi kết nối hiện cùng trả 503.
- Trước khi hosting cần kiểm tra quyền trực tiếp ở UI/API/Artifact, đăng nhập, TLS, chính sách nhúng của LMS và bảo vệ thao tác thay đổi phiên. Kiểm tra lại deep link và selector Playwright khi nâng cấp MLflow.
- Trước bàn giao Compose, chạy lại cùng E2E sau build sạch, kiểm tra volumes sau khi tạo lại container và ghi kết quả. Không dùng dữ liệu notebook để thử reset.
