# Kế hoạch triển khai prototype Quiz 1

**Trạng thái** · Phase 0 đã qua kiểm chứng local trực tiếp. Còn chờ chạy Compose trên Docker Engine. Xem [biên bản thử nghiệm](tool-integration.md). Xem [kiến trúc kỹ thuật](technical-architecture.md) để hiểu trách nhiệm của mỗi module.

**Mục tiêu bàn giao** là một bản chạy local mà thành viên team Web có thể tự khởi động từ bản checkout sạch, hoàn thành Quiz 1 bằng MLflow UI thật, kiểm tra kết quả và reset mà không ảnh hưởng tới tutorial. Việc hosting nhiều người dùng thuộc mốc riêng sau khi tiếp nhận.

## 1. Thứ tự triển khai

Kiểm chứng tích hợp công cụ trước. Sau đó phát triển từng luồng có thể dùng từ đầu đến cuối, bao gồm giao diện, dữ liệu, thao tác, đánh giá và phản hồi. Mỗi phase kết thúc bằng một bài thử có thể lặp lại.

| Phase | Thành quả cần trình diễn | Phụ thuộc |
|---|---|---|
| 0 · Kiểm chứng tích hợp | UI thật mở được, backend xác minh được Run và thay đổi Alias | Môi trường Lab riêng |
| 1 · Nền tảng | Chuyển Phòng lab, Workspace và công cụ mà vẫn giữ phiên | Kết luận về cách mở UI ở Phase 0 |
| 2 · Before | Tự tìm, bàn giao, nhận phản hồi và sửa ứng viên | Phiên và hợp đồng dữ liệu |
| 3 · Action → After tối thiểu | Hai cách logging tạo ra hai trải nghiệm tìm kiếm khác nhau | MLflow Adapter và nhiệm vụ mới sau Before |
| 4 · Quiz 1 hoàn chỉnh | Chạy đủ ba giai đoạn và chuyển được ứng viên cho Quiz 2 | Luồng tối thiểu đã được kiểm chứng |
| 5 · Kiểm thử và bàn giao | Team Web tự tái lập bản local và xác định phần còn thiếu cho hosting | Bản tích hợp đầy đủ |

## 2. Công việc và điều kiện nghiệm thu

### Phase 0 · Kiểm chứng MLflow thật

- [ ] Chuẩn bị Compose local với MLflow 3.19.0, metadata và artifacts riêng. Ghi rõ phiên bản, biến môi trường, port và volumes. Không dùng tài nguyên của notebook.
- [x] Từ backend thử nghiệm, tạo một Experiment, một Run, Params, Metrics và một Artifact. Mở UI của đúng Experiment. Đọc ngược bằng API và đối chiếu từng giá trị.
- [x] Thử gateway cùng origin với Caddy hoặc Nginx. Kiểm tra trang con, refresh, tìm kiếm, so sánh, tải Artifact và quay lại Lab. Thử cả chế độ mở tab riêng.
- [x] Dùng model mẫu để đổi Alias trong Registry UI. Backend đọc lại đúng Version. Bài thử này kiểm chứng khả năng dùng lại Adapter cho Quiz 2.
- [x] Reset phiên thử nghiệm, kiểm tra dữ liệu ngoài phiên vẫn nguyên vẹn. Thử ngắt kết nối MLflow và khôi phục.

**Qua phase khi** thao tác thật trên UI được xác minh bằng API và có ít nhất một cách mở UI hoạt động ổn định. Nếu iframe gặp lỗi, ghi lại điều kiện tái hiện trong `tool-integration.md` và tiếp tục bằng tab riêng. Không tắt bảo vệ toàn cục để vượt bài thử.

### Phase 1 · Nền tảng ứng dụng

- [x] Dựng App Shell, Mission Panel, Workspace và Tool Window. Chuẩn hóa token màu, chữ, khoảng cách, focus và nhãn **Quiz 1/3** theo [bộ ảnh tham chiếu](../../02-mlflow/docs/questions/ui/quiz-01/).
- [x] Xây dựng schema tình huống có phiên bản. Tách nội dung gửi tới học viên khỏi dữ liệu nguồn và quy tắc chấm. Tạo migration đầu tiên cho Learning DB.
- [x] Mô tả qua OpenAPI các thao tác tạo phiên, tiếp tục, chạy, mở công cụ, bàn giao và reset. Phân biệt lỗi hệ thống, dữ liệu chưa đủ và kết quả chưa đạt.
- [x] Lưu nhiệm vụ, lựa chọn, bản nháp và ghi chú. Khi mở lại ứng dụng, khôi phục đúng lần làm hiện tại.

**Qua phase khi** có thể mở công cụ, thu gọn sidebar, quay lại, tải lại trang mà vẫn giữ bản nháp. Reset tạo lần làm mới. Không có đáp án chuẩn trong tài nguyên frontend.

Đã kiểm tra local bằng Chrome, Caddy, SQLite và MLflow 3.19.0. Hai nhánh bàn giao, tải lại khi mở công cụ, ghi chú, ghim, reset và từ chối ghi từ lượt cũ đều đạt. Bundle ứng dụng không chứa ID ứng viên mẫu hay quy tắc chọn Run. API pipeline mới có hợp đồng. Docker Engine chưa kiểm chứng.

### Phase 2 · Before có thể trải nghiệm độc lập

**Đã nghiệm thu ngày 02/01/2027.** Xem [kết quả hồi quy và phạm vi kiểm tra](phase-2-acceptance.md).

- [x] Bắt đầu với 8 Run gồm V1, V2, Run vượt FPR và ứng viên hợp lệ. Số thư mục hiển thị và lời giao việc khớp với dữ liệu.
- [x] Từ [Phòng lab](../../02-mlflow/docs/questions/ui/quiz-01/00-miniature-lab.png), mở `outputs/`, đọc `metrics.json` và `params.yaml`, mở lại Explorer và so sánh hai Run bất kỳ.
- [x] Cho phép chọn hoặc bỏ chọn Run ứng viên, đính kèm hoặc gỡ cấu hình, xem hộp xác nhận trước khi gửi và gửi lại sau phản hồi. Đóng hộp xác nhận giữ nguyên cặp editor đang mở.
- [x] Kiểm tra các nhánh trong bảng dưới. Sau khi được chấp nhận, học viên nhận nhiệm vụ tiếp theo và mở thẳng pipeline cùng yêu cầu của trưởng nhóm ML.

| Ca thử theo bộ ảnh | Kết quả mong đợi |
|---|---|
| `run_015` có FPR 13,3% | Yêu cầu sửa. Khi bấm vào bằng chứng, mở đúng dòng FPR. Giữ bản nháp và không tiết lộ đáp án. |
| Run hợp lệ nhưng đính kèm cấu hình Run khác | Chỉ ra sự không khớp và cho phép thay tệp. |
| `run_017` đáp ứng tiêu chí và có cấu hình đúng | Hiển thị một nhãn **Đã bàn giao**. Khi mở pipeline, ẩn editor và thanh công cụ chọn Run. Khi quay lại, khôi phục các tệp đang mở, phản hồi và nút **Tiếp tục nhiệm vụ**. |
| Thay đổi dữ liệu để một Run khác tối ưu | Chấp nhận theo tiêu chí mới. Các ID trong ảnh chỉ là ví dụ kiểm thử. |

**Qua phase khi** người chưa biết đáp án có thể tự hoàn thành Before, sửa sai và chuyển sang [Pipeline Overview](../../02-mlflow/docs/questions/ui/quiz-01/05a-pipeline-overview.png).

### Phase 3 · Kiểm chứng hệ quả của logging

**Phạm vi đã brainstorm, chờ duyệt trước triển khai.** Đặc tả tương tác ở [interaction-specification.md](interaction-specification.md), scenario ở [scenario-specification.md](scenario-specification.md), tiêu chí ở [assessment-specification.md](assessment-specification.md). Phase 3 dùng MLflow API và UI thật, nhưng kết quả huấn luyện lấy từ dữ liệu đánh giá đã chuẩn bị. Chạy detector thật và Code Editor đồng bộ thuộc Phase 4.

| Mốc | Thành quả cần review | Điều kiện hoàn thành |
|---|---|---|
| 3A · Pipeline Visual & Interaction | Sáu node 2.5D, quan hệ rõ, hover, chọn, focus bàn phím, Inspector và responsive | Pipeline giữ chiều sâu và liên kết như Phòng lab. Chỉ node được chọn mở Inspector. Không có panel chồng lấn ở kích thước laptop. |
| 3B · Logging Configuration | Lựa chọn Parameters, Metrics, Dataset metadata và Artifacts; Inspector tổng hợp tại MLflow | Lựa chọn đã áp dụng được lưu qua reload, quay lại nhiệm vụ và mở tool. Không báo checklist thiếu hoặc tự điền đáp án. |
| 3C · MLflow Execution | Tạo Batch Run thật qua MLflow API, terminal phản ánh trạng thái backend | Mỗi Run ghi đúng cấu hình của Batch. Chạy lại tạo Batch mới. Run cũ không bị sửa metadata. Chống gửi lệnh lặp. |
| 3D · MLflow Workspace | Nhúng MLflow UI thật, mở experiment và Batch hiện hành, giữ điều hướng | Tìm thấy đúng Run trong UI. Quay lại Pipeline giữ logging, Batch và ghi chú. |
| 3E · Assessment & Feedback | Gửi Run ID/link, kiểm tra bằng chứng và phản hồi để sửa | Kiểm tra attempt, batch, trạng thái, dataset, metrics và nguồn. Cho gửi lại sau khi cấu hình và chạy Batch mới. |

**Qua Phase 3 khi** người học tạo được các Run trong MLflow, quan sát được hệ quả của logging, truy xuất và bàn giao một Run có đủ bằng chứng. Backend xác minh đúng dữ liệu và không cập nhật ngược Run cũ.

### Phase 4 · Hoàn thành Quiz 1

- [ ] Đồng bộ Pipeline và Code Editor qua một cấu hình thực thi. Chạy detector thật với dữ liệu nhỏ, hiển thị log, cho sửa cấu hình và thử lại khi lỗi.
- [ ] Chuẩn bị 20 Run Before và 20 Run mới After với độ khó tương đương. Lưu nguồn của kết quả tính trước và tách tập chọn cấu hình khỏi tập test cuối.
- [ ] Áp dụng bộ kiểm tra chung cho hai lần bàn giao. Đánh giá thêm khả năng truy xuất và tìm kiếm ở After. Phần tổng kết dùng ví dụ từ chính lần làm của học viên.
- [ ] Lưu ứng viên cho Quiz 2 theo [hợp đồng chuyển tiếp](technical-architecture.md). Kiểm tra có thể khôi phục model bundle và truy về đúng Run. Nếu cần chạy lại, giữ cả tham chiếu gốc và kết quả xác minh.

**Qua phase khi** hoàn thành được cả nhánh logging đầy đủ lẫn nhánh thiếu thông tin rồi khắc phục. Một phiên mới đọc lại được ứng viên đã xác minh để bắt đầu Quiz 2.

### Phase 5 · Kiểm thử và bàn giao local

| Nhóm kiểm thử | Bằng chứng cần lưu |
|---|---|
| Logic | Kết quả kiểm tra FPR đúng 10%, vượt ngưỡng trước khi làm tròn, sai dataset, Recall đồng hạng, thiếu bằng chứng và cấu hình sai Run. |
| Tích hợp | Log hoặc báo cáo cho trường hợp MLflow mất kết nối, Run không thuộc đợt hiện tại, tải Artifact lỗi, gửi lặp và reset. |
| Giao diện | Kết quả thử bằng bàn phím, màn hình laptop, chuyển công cụ, refresh, thu gọn sidebar và khôi phục bản nháp. |
| Trải nghiệm | Ghi nhận điểm học viên bị kẹt, cách họ sửa và khả năng giải thích lợi ích của Tracking. Chưa dùng thời gian hay số click để chấm điểm. |

**Qua phase khi** một thành viên team Web làm lại được quy trình từ checkout sạch với bộ tài liệu dưới đây. Ghi phiên bản đã thử, kết quả và giới hạn còn tồn tại.

## 3. Hồ sơ bàn giao cho team Web

Các tài liệu và tệp dưới đây là đầu ra dự kiến trong quá trình phát triển. Cập nhật cùng thay đổi liên quan để team tiếp nhận có thể đối chiếu với bản chạy.

| Đầu ra | Bổ sung từ | Nội dung tối thiểu |
|---|---|---|
| `README.md`, `.env.example` và Compose | Phase 0 | Điều kiện máy, cấu hình mẫu không có bí mật, cách cấp dataset và detector, khởi động, kiểm tra dịch vụ, dừng và reset. |
| `docs/tool-integration.md` | Phase 0 | Phiên bản MLflow, gateway, URL công khai và nội bộ, ma trận iframe/tab riêng, lỗi đã gặp và cách tái hiện. |
| OpenAPI và migrations | Phase 1 | Schema, ví dụ request/response, trạng thái job, mã lỗi, cách nâng cấp và khôi phục dữ liệu. |
| `docs/design-system/` | Phase 1 | Token, component, trạng thái, điều hướng và tham chiếu ảnh. |
| `docs/scenario-specification.md` và `docs/assessment-specification.md` | Phase 2–4 | Điều kiện chuyển bước, nguồn dữ liệu, tiêu chí chấm, phản hồi và hợp đồng đầu ra cho Quiz 2. |
| `docs/deployment-guide.md` và `docs/handover.md` | Phase 5 | Sơ đồ dịch vụ, cách tái lập, báo cáo kiểm thử, giới hạn, quyết định còn mở, người phụ trách và backlog hosting. |

## 4. Mốc riêng trước khi hosting

Team Web quyết định môi trường đích dựa trên số học viên đồng thời, nhu cầu cách ly và chi phí. Ưu tiên đánh giá server tập trung có phân quyền. Thử môi trường riêng theo phiên nếu quyền truy cập hoặc việc reset trên server chung chưa đáp ứng yêu cầu.

- [ ] Tích hợp danh tính nền tảng. Dùng hai tài khoản kiểm tra truy cập chéo qua Lab, MLflow UI, API trực tiếp, đường dẫn Artifact và reset. Thử cả trường hợp cộng tác được cấp quyền.
- [ ] Cấu hình TLS, secrets, đường dẫn công khai và chính sách nhúng trên domain đích. Kiểm tra lại khi LMS là trang cha.
- [ ] Chọn nơi lưu metadata và artifacts. Diễn tập migration, backup, restore và rollback với dữ liệu mẫu. Xác minh Run, model và liên kết sau khi khôi phục.
- [ ] Đo tải đồng thời, thời gian khởi động và chạy pipeline. Đặt giới hạn tài nguyên, timeout, cơ chế dọn phiên và cảnh báo lỗi theo kết quả đo.
- [ ] Ghi kết quả thử trên staging, phiên bản triển khai, người phụ trách vận hành và cách quay về bản trước.

**Phạm vi hiện tại kết thúc ở bàn giao local.** Team Web quyết định mở pilot sau khi xác minh các điều kiện trên. Việc xây dựng toàn bộ LMS, chạy Python tùy ý, 3D thời gian thực và triển khai đầy đủ Quiz 2–3 nằm ngoài prototype Quiz 1.
