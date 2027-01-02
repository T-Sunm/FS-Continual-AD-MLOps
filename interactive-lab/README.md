# Interactive Lab · Phase 2

Từ thư mục này, dùng Node 24 và chạy `npm ci`, sau đó `npm run build` trước khi khởi động gateway bằng một trong hai cách bên dưới. Caddy phục vụ `frontend/index.html` cùng bundle trong `frontend/dist/`. Dùng `npm run dev` để tự build lại khi sửa frontend, sau đó tải lại trang.

Mở [Phòng lab](http://127.0.0.1:15350), chọn khay outputs hoặc tab Workspace để duyệt 8 Run mô phỏng. Bấm tên Run trong editor để đổi tệp hoặc chọn So sánh để mở editor thứ hai. Xem [kịch bản](docs/scenario-specification.md), [quy tắc chấm](docs/assessment-specification.md) và [OpenAPI](http://127.0.0.1:15350/api/docs).

Khi nâng cấp từ Phase 1, chạy lại `npm run build` và `docker compose up --build -d`. Frontend được mount trực tiếp, còn API cần image mới có before.py. Tải lại tab sau khi API khởi động.

## Phiên thử tích hợp MLflow của Phase 1

Chạy một API worker cho một học viên. POST /api/session tạo hoặc tiếp tục lượt hiện tại. PUT /api/progress nhận attempt_id, revision và toàn bộ draft gồm candidate (MLflow Run ID), pins (tên thư mục), view, tool_run, notes và message. Dùng revision trong phản hồi cho lần ghi kế tiếp. GET /api/tool trả URL theo attempt_id và tên thư mục tùy chọn.

POST /api/submit nhận attempt_id, revision và run_id đã lưu. accepted=false là kết quả cần sửa. Lỗi 422 báo dữ liệu chưa hợp lệ, 409 báo lượt hoặc phiên bản cũ, 503 báo lỗi MLflow. POST /api/reset nhận attempt_id và tạo lượt mới, giữ lịch sử lượt trước. POST /api/pipeline chỉ khai báo trước hợp đồng và trả 501 đến Phase 3. Các thao tác verify và session?reset=true phục vụ demo Phase 0.

Khi khởi động, backend chạy 001.sql trên SQLite mới (user_version 1). Đường dẫn lấy từ LAB_STATE bằng cách thay đuôi .json bằng .sqlite3, mặc định .runtime/current.sqlite3. Khi chưa có lượt, API nhập tham chiếu MLflow từ current.json nếu có. Dừng API trước khi sao lưu hoặc khôi phục file SQLite cùng kho MLflow tương ứng. Trình duyệt chỉ chuyển lựa chọn và ghi chú cũ vào lượt chưa chỉnh sửa. Cần gửi lại nếu kết quả trước đây chỉ có trên trình duyệt.

## Môi trường tích hợp

Bản kiểm chứng local một người dùng. Workspace HTML tối thiểu, Caddy 2.10.2, FastAPI và MLflow 3.19.0. Hai Run dùng số liệu mẫu và model Identity để thử Registry. Chưa chạy detector hay triển khai giao diện Quiz 1 đầy đủ.

## Chạy bằng Docker Compose

Từ `interactive-lab/` chạy `docker compose up --build -d` và mở [Workspace](http://127.0.0.1:15350). Có thể đổi port ngoài bằng `LAB_PORT` trong `.env` theo `.env.example`. Dừng bằng `docker compose down` để giữ volumes. Cấu hình Compose đã qua kiểm tra cú pháp, còn chờ chạy trên Docker Engine.

## Chạy trực tiếp trên Windows

Cần Python 3.12 có mlflow==3.19.0, fastapi, uvicorn và Caddy 2.10.2. Kích hoạt môi trường Python trong từng cửa sổ PowerShell. Mở ba cửa sổ tại `interactive-lab/`. Dùng các cổng mặc định dưới đây hoặc chỉnh đồng bộ các biến upstream trong [Caddyfile](infrastructure/Caddyfile). Dừng từng dịch vụ bằng Ctrl+C.

1. MLflow với kho dữ liệu riêng

```powershell
New-Item -ItemType Directory -Force .runtime
Set-Location .runtime
python -m mlflow server --host 127.0.0.1 --port 15351 --workers 1 --backend-store-uri sqlite:///tracking.db --artifacts-destination ./artifacts --static-prefix /tools/mlflow
```

2. Backend

```powershell
$env:PYTHONUTF8='1'
$env:MLFLOW_TRACKING_URI='http://127.0.0.1:15351/tools/mlflow'
$env:MLFLOW_HTTP_REQUEST_MAX_RETRIES='0'
python -m uvicorn backend.app:app --port 15352
```

3. Gateway

```powershell
caddy run --config infrastructure/Caddyfile
```

## Thử lại

Mở [Workspace Phase 0](http://127.0.0.1:15350/phase0.html). Thử cả hai Run bằng nút xác minh. Trong Registry, thêm alias `champion` cho Version 2, lưu rồi xác minh `run_017`. Chọn **Tạo phiên mới** để trở về alias Version 1. Phiên mới áp dụng cho mọi tab trên máy, tài nguyên cũ vẫn còn trong MLflow.

Để chạy E2E, dùng Node 24 và Chrome, chạy `npm ci` rồi `node tests/e2e/phase0.mjs`. Nếu đổi port, đặt `LAB_URL` bằng URL đầy đủ của gateway. Bài thử tạo phiên mới và thay đổi alias thật trong Lab. Chỉ chạy trên môi trường thử nghiệm riêng.

Xem [biên bản kiểm chứng](docs/tool-integration.md) và [kế hoạch](docs/implementation-plan.md).
