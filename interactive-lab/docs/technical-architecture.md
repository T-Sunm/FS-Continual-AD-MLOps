# Kiến trúc kỹ thuật của MLOps Interactive Lab

**Trạng thái** · [Phase 0 đã được kiểm chứng local](tool-integration.md). Các mục dưới đây mô tả kiến trúc đích của Quiz 1. Xem [kế hoạch triển khai và nghiệm thu](implementation-plan.md).

Học viên tiếp quản dự án Anomaly Detection sau khi đã học tutorial và notebook. Lab mô phỏng yêu cầu công việc, không gian làm việc và phản hồi của trưởng nhóm. Học viên thao tác trực tiếp trên **MLflow UI thật**. Backend xác minh kết quả qua API của MLflow.

## 1. Quyết định kiến trúc

| Quyết định | Lý do và giới hạn |
|---|---|
| Hybrid Simulation | Chủ động thiết kế tình huống và dùng đúng công cụ học viên đã học. Cần kiểm thử tích hợp UI theo từng phiên bản. |
| Local trước, hosting sau | Prototype chạy cho một người trên máy phát triển bằng Docker Compose. Team Web có thể thay môi trường qua cấu hình và API. |
| Modular monolith | Một frontend và một backend chia theo chức năng. MLflow là dịch vụ riêng. Tách runner thành worker khi cần giới hạn tài nguyên hoặc phục vụ nhiều phiên đồng thời. |
| Tool Window và Adapter | Cách mở UI độc lập với cách xác minh kết quả. Công cụ chỉ có CLI vẫn dùng được qua runner. |
| Outcome + Evidence | Chấm kết quả và bằng chứng. Học viên có thể dùng nhiều cách hợp lệ. API không chứng minh được từng thao tác trong UI. |

```mermaid
flowchart TB
    UI["Phòng lab · Workspace · Mission Panel"] --> API["FastAPI · Session và Scenario"]
    UI --> Window["Tool Window hoặc tab riêng"]
    Window --> Tool["MLflow UI và Tracking Server"]
    API --> DB["Learning DB"]
    API --> Runner["Execution Manager và Python Runner"]
    API --> Assess["Assessment và Feedback"]
    Runner --> Tool
    Assess --> Adapter["MLflow Adapter"]
    Adapter --> Tool
    Tool --> Store["MLflow metadata và artifacts"]
```

## 2. Ranh giới source code

Đặt `interactive-lab/` tại root repository để team Web có thể tách ứng dụng ra sau này. Bảng dưới mô tả cấu trúc dự kiến. Tạo từng thư mục khi có nội dung sử dụng.

| Thư mục | Trách nhiệm |
|---|---|
| `frontend/` | React, TypeScript, Vite, Zustand. Tailwind CSS, design tokens, Radix UI và Motion. Phòng lab 2.5D, pipeline SVG, CodeMirror 6 và Tool Window. |
| `backend/` | FastAPI, Pydantic, OpenAPI. Quản lý phiên, điều phối tình huống, thực thi, đánh giá và tích hợp công cụ. |
| `content/mlflow/quiz-01/` | Phiên bản tình huống, lời thoại, dữ liệu mẫu, quy tắc và bằng chứng chuẩn. Backend chỉ trả nội dung được phép xem tại bước hiện tại. |
| `infrastructure/` | Gateway, cấu hình môi trường và lưu trữ. Đặt `docker-compose.yml`, `.env.example` và README khởi động tại root ứng dụng. |
| `docs/` | Kiến trúc, kế hoạch, design system, đặc tả tình huống, hướng dẫn tích hợp và bàn giao. |
| `tests/e2e/` | Playwright kiểm tra xuyên suốt ứng dụng và công cụ. Unit test Vitest và Pytest nằm cạnh phần triển khai tương ứng. |

Team MLOps quản lý nội dung và hợp đồng dữ liệu. Team Web phụ trách ứng dụng, hạ tầng và tích hợp danh tính khi tiếp nhận. Hai bên cùng duyệt thay đổi schema, tiêu chí chấm và phiên bản công cụ.

**Tính độc lập của ứng dụng.** Dùng [pipeline DVC](../../02-mlflow/dvc.yaml), [mã huấn luyện](../../02-mlflow/src/train.py) và [Compose cộng tác](../../02-mlflow/05-collaboration/docker-compose.yml) làm tham chiếu. Khai báo nguồn, phiên bản và cách cấp detector, dataset, model bundle cho runner. Tránh đường dẫn tuyệt đối, import ngầm từ thư mục cha và phụ thuộc vào môi trường notebook. Lab có database, volumes, thư mục làm việc và endpoint riêng.

## 3. Quiz 1 từ Before đến After

| Giai đoạn | Học viên thao tác | Hệ thống chịu trách nhiệm |
|---|---|---|
| Before | Đọc yêu cầu, mở `outputs/`, đối chiếu file, chọn Run và gửi cấu hình cho Minh | Cung cấp kho kết quả thủ công. Giữ bản nháp khi đổi file. Làm nổi bật bằng chứng khi học viên yêu cầu xem lỗi. |
| Action | Mở Pipeline, chọn thông tin logging, tạo Batch và kiểm tra Run | Học viên cấu hình qua node Inspector. Backend snapshot cấu hình theo Batch và ghi kết quả đánh giá đã chuẩn bị bằng MLflow API thật. Terminal phản ánh trạng thái backend. |
| After | Dùng MLflow UI thật để truy vấn Batch và bàn giao Run ID hoặc liên kết | Mở Experiment/Batch hiện hành. Adapter đọc Run và artifacts, Assessment đối chiếu evidence với source record. Lưu ứng viên cho Phase 4/Quiz 2. |

### Dữ liệu và thực thi

- **Before** mô phỏng cách nhóm lưu từng thư mục `outputs/run_.../`. Pipeline hiện có đã tích hợp MLflow và ghi output vào đường dẫn cố định. Giữ nguyên dự án thực hành gốc.
- **Đánh giá** dùng Recall và FPR trên tập chọn cấu hình có nhãn, tách khỏi tập test cuối cùng. Bước `fit` hiện tại ghi thống kê điểm validation. Bộ dữ liệu quiz phải bổ sung kết quả đánh giá và nguồn gốc của chúng.
- **Phase 3 Action** cho phép chọn Parameters từ `params.yaml`, Metrics hoặc Artifact từ `metrics.json`, searchable dataset metadata và Artifact files từ `outputs/`. Mỗi lần chạy tạo Batch với snapshot cấu hình. Backend ghi kết quả đánh giá đã chuẩn bị qua MLflow API. Không thực thi detector, shell hoặc Python tùy ý.
- **Phase 4 Action** bổ sung Code Editor và chạy detector thật với tập dữ liệu nhỏ. Giữ cùng hợp đồng cấu hình và Batch. Giới hạn vùng code và lệnh hỗ trợ.
- **After** mở MLflow UI thật. Batch ID và attempt ID opaque được lưu dưới dạng metadata truy xuất được. Không tự điền filter đáp án. Backend kiểm tra evidence logging cùng source record. Thay đổi cấu hình chỉ tác động tới Batch mới.

**Ví dụ xuyên suốt.** Học viên ghi Recall và FPR nhưng bỏ qua dataset version. MLflow vẫn hiển thị hai Metric. Học viên có thể xác minh dataset qua manifest Artifact hợp lệ hoặc quay lại Pipeline, cấu hình searchable metadata và chạy Batch mới. Backend giữ source truth riêng và không hiển thị dataset chưa được logging như dữ liệu của Run. Nếu chỉ có Artifact, assessment có thể chấp nhận bằng chứng hợp lệ nhưng ghi nhận khả năng truy xuất thủ công.

### Hợp đồng Batch cho Phase 3

Batch là một lần learner bấm chạy Pipeline trong attempt. Batch ghi nhận ID opaque, attempt ID, phiên bản logging config, ID của các MLflow Runs, trạng thái tạo và thời gian. Mỗi Run gắn với đúng một Batch. Batch không được cập nhật sau khi bắt đầu. Chạy lại tạo Batch mới. Reset tạo attempt mới theo quy tắc storage hiện hành.

Không lưu canonical expected Run IDs hoặc quy tắc chấm trong frontend. Giá trị metric tính trước, manifest nguồn, allowed Run group và mapping evidence nằm trong content/backend theo phiên bản scenario. API chỉ trả dữ liệu cho phép hiển thị ở bước hiện tại.

### Quy tắc logging tối thiểu

| Nguồn | Mapping Phase 3 |
|---|---|
| `params.yaml` | `shots`, `quantile` là Parameters |
| `metrics.json` | `recall`, `fpr` là Metrics. Có thể chọn thêm cả file làm Artifact. |
| Dataset | Ghi `dataset_version` bằng một contract searchable thống nhất, ưu tiên Tag ở Phase 3. |
| `outputs/` | Các file được chọn ghi thành Artifacts. Không coi Artifact là Metric hay Parameter. |

Không preselect logging. Cho phép chạy cấu hình rỗng hoặc từng phần để biểu lộ hệ quả trong MLflow. Chỉ metadata hệ thống tối thiểu phục vụ attempt/Batch có thể được thêm tự động, tách biệt khỏi lựa chọn học tập.

### Điều kiện bàn giao

Backend kiểm tra đúng phiên và nhóm Run, Dataset V2, FPR ≤ 10%, sau đó chọn Recall cao nhất trong toàn bộ nhóm hợp lệ. So sánh số liệu gốc trước khi làm tròn. Chấp nhận các Run đồng hạng nếu cùng đáp ứng yêu cầu. Cấu hình và bằng chứng phải thuộc ứng viên đã nộp. Đánh giá chất lượng logging riêng với kết quả chọn Run.

Nếu trưởng nhóm yêu cầu sửa, giữ nguyên ngữ cảnh và trả nguyên nhân kèm tham chiếu tới bằng chứng. Nếu công cụ mất kết nối, giữ bản nháp và cho thử lại mà không tính lỗi học viên. Thời gian và số thao tác chỉ phục vụ quan sát trải nghiệm ở prototype.

## 4. Tích hợp UI thật

**Tool Window** mở đúng tài nguyên của phiên, hỗ trợ thu gọn sidebar, phóng to và mở tab riêng. Khi quay lại, học viên vẫn thấy nhiệm vụ, ghi chú và bản nháp. UI gốc có thể hiển thị chức năng ngoài phạm vi quiz. Lab chỉ giới thiệu công cụ đúng lúc và giới hạn tài nguyên bằng quyền truy cập.

MLflow 3.19.0 là phiên bản tham chiếu trong [requirements](../../02-mlflow/requirements.txt). Cấu hình mặc định `X-Frame-Options: SAMEORIGIN` yêu cầu cùng giao thức, host và port khi nhúng. Phase 0 thử gateway cùng origin với các đường dẫn dự kiến sau.

| Đường dẫn | Đích |
|---|---|
| `/` | Frontend |
| `/api/` | Backend của Lab |
| `/tools/mlflow/` | MLflow UI qua reverse proxy |

Kiểm chứng riêng static assets, API, điều hướng trực tiếp, tải Artifact, refresh và phiên đăng nhập. Nếu nhúng thất bại, dùng tab riêng và giữ nguyên luồng nộp bài. Tránh tắt bảo vệ iframe toàn cục. Nếu LMS nhúng cả Lab, thử lại toàn bộ chuỗi iframe và chính sách của từng trang cha.

**Tool Adapter** quản lý cách mở tài nguyên, kiểm tra kết nối, chuẩn bị môi trường, đọc bằng chứng và reset đúng phạm vi. Assessment Engine áp dụng quy tắc chấm. Với MLflow, dùng `get_run`, `search_runs`, `download_artifacts` và `get_model_version_by_alias`. Với DVC, runner có thể cung cấp trạng thái qua CLI. Adapter không phụ thuộc vào DOM hay vị trí nút bấm.

## 5. API, dữ liệu và phiên làm việc

Các hợp đồng dưới đây định hướng OpenAPI cho team Web. Tên endpoint và định dạng cuối cùng sẽ được xác nhận trong Phase 0–1.

| Nhóm thao tác | Dữ liệu và hành vi cần giữ ổn định |
|---|---|
| Tạo hoặc khôi phục phiên | `session_id`, `quiz_id`, `attempt_id`, phiên bản nội dung, nhiệm vụ hiện tại và công cụ được phép mở. Backend gắn người dùng từ danh tính đã xác minh khi hosting. |
| Chạy pipeline | Nhận cấu hình hợp lệ, trả mã công việc và trạng thái. Liên kết lần chạy với đợt dữ liệu, nguồn kết quả và Run ID. Chống tạo Run trùng khi gửi lại cùng yêu cầu. |
| Mở công cụ | Trả chế độ hiển thị và liên kết do backend tạo theo phiên. Phân biệt URL trình duyệt với URI nội bộ của runner. |
| Nộp và xác minh | Nhận ứng viên, cấu hình, bằng chứng và tin nhắn. Nếu nhận URL, chỉ trích ID hợp lệ rồi truy vấn server đã cấu hình. Trả trạng thái, lý do, bằng chứng và bước tiếp theo. |
| Thử lại hoặc reset | Sửa bài trong lần làm hiện tại hoặc tạo `attempt_id` mới khi reset. Giữ dữ liệu của phiên khác, notebook và kết quả bàn giao đã lưu. |

**Learning DB** lưu tiến trình, các lần nộp, phản hồi, tham chiếu tài nguyên và bản ghi kết quả tại thời điểm chấm. **MLflow** quản lý Runs, Artifacts, Model Versions và Aliases hiện hành. Frontend quản lý trạng thái hiển thị. Backend quyết định quyền, tiến độ và kết quả. Dùng migration có phiên bản từ lần tạo schema đầu tiên.

## 6. Kế thừa giữa các Quiz

| Chuyển tiếp | Dữ liệu cần bảo toàn |
|---|---|
| Quiz 1 → Quiz 2 | Tham chiếu môi trường, Experiment ID, Run ID, dataset, params, metrics, model bundle có thể khôi phục và bằng chứng bàn giao. Nếu dùng kết quả tính trước, xác minh bundle tương ứng hoặc chạy lại trước khi chuyển. |
| Quiz 2 → Quiz 3 | Model name, version, alias, Run nguồn và quyết định phê duyệt. Nếu chuyển server, ghi ánh xạ ID nguồn và đích, xác minh lại artifact và quyền truy cập của thành viên nhận. |

## 7. Ranh giới giữa local và hosting

| Prototype một người | Team Web chuẩn bị cho môi trường nhiều người |
|---|---|
| Compose local, gateway thử nghiệm | Gateway có TLS, xác thực, cấu hình public URL và quyền truy cập cả Lab lẫn UI/API trực tiếp của công cụ. |
| SQLite riêng cho Lab và MLflow, artifacts local | Đánh giá PostgreSQL và S3/RustFS. Kiểm thử migration, sao lưu, khôi phục và chính sách lưu giữ. |
| Phiên thử nghiệm local | Ánh xạ tài khoản nền tảng với phiên và nhóm. Kiểm thử truy cập chéo qua URL, API và Artifact. Tên Experiment chỉ phục vụ tổ chức dữ liệu. |
| Runner giới hạn, chạy tuần tự | Đo tải, giới hạn thời gian và tài nguyên, thu hồi job bị treo. Cân nhắc worker hoặc môi trường riêng theo phiên nếu cần chạy code tự do. |

Hướng mặc định cho pilot là hạ tầng tập trung có phân quyền. Chọn môi trường tách riêng theo phiên khi yêu cầu cách ly hoặc reset vượt khả năng của server chung. Team Web xác nhận phương án trước khi mở truy cập ngoài máy phát triển.

## Tài liệu đối chiếu

- [Triết lý thiết kế tình huống](../../02-mlflow/docs/questions/MLOps-Interactive-Case-Study-Design-Philosophy.md) và [bộ giao diện Quiz 1](../../02-mlflow/docs/questions/ui/quiz-01/).
- [MLflow network security](https://mlflow.org/docs/latest/self-hosting/security/network/), [MLflow Client](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.client.html) và [Workspaces](https://mlflow.org/docs/latest/self-hosting/workspaces/). Đối chiếu với phiên bản thực tế khi triển khai.
