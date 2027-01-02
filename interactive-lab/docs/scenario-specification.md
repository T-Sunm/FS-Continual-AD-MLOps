# Quiz 1 · Before

Nhóm QC cần chạy thử mô hình phát hiện lỗi trên bộ ảnh V2. Học viên đóng vai ML Engineer, so sánh kết quả validation mô phỏng của tám Run trong `outputs/` và gửi tên Run kèm `params.yaml` để trưởng nhóm ML chạy lại. Trong số các Run dùng V2 có FPR ≤ 10%, chọn Run có Recall cao nhất.

## Bàn giao và chuyển nhiệm vụ

Học viên có thể gỡ cấu hình mà vẫn giữ ứng viên. Bỏ chọn ứng viên sẽ gỡ cả cấu hình. **Xem lại bàn giao** mở hộp xác nhận ngay trên Workspace. Nhấn Escape để quay lại hai tệp đang xem. Nếu cần sửa, bấm vào bằng chứng trong phản hồi để xem đúng chỉ số hoặc đối chiếu tệp rồi gửi lại.

Sau khi được chấp nhận, **Nhận nhiệm vụ tiếp theo** mở thẳng Pipeline. **Chọn mô hình cho QC** đưa học viên về các tệp và kết quả đã khóa. **Tiếp tục nhiệm vụ** mở lại Pipeline. Trường `draft.view` lưu màn hình đang xem, còn `draft.mission` ghi nhận học viên đã nhận nhiệm vụ Pipeline.

## Lần đầu vào Quiz 1

- Với lượt mới, Intro Compact tự mở trong sidebar để giới thiệu vai trò ML Engineer, dự án Anomaly Detection và cách nhóm lưu kết quả. Nút “Xem tin nhắn mới” chuyển sang yêu cầu của trưởng nhóm.
- Sau khi đọc yêu cầu, một gợi ý ngắn trỏ vào hộp `outputs/` trên bàn 3D. Đây là đích mở Explorer duy nhất. Dòng `outputs/` không xuất hiện thêm dưới dạng nút trong sidebar.
- Gợi ý tiếp theo chỉ xuất hiện tại bước tương ứng trong Explorer. Thực hiện thao tác hoặc đóng gợi ý sẽ loại bỏ gợi ý đó.
- Animation con trỏ chỉ chạy một lần. Khi giảm chuyển động, vùng thao tác vẫn được nhấn bằng viền tĩnh. Hộp `outputs/` có thể được mở bằng Tab và Enter.
- Dấu hỏi ở thanh trên mở hướng dẫn xem lại. Trạng thái đã xem gợi ý được lưu trong trình duyệt theo phiên bản. Bản prototype chưa gắn trạng thái này với tài khoản học viên.

Backend tạo bản chụp từ records trong backend/before.py khi bắt đầu lượt. Mỗi lượt dùng một hàng trong before_attempts của Learning DB, tách khỏi dữ liệu thử MLflow. Prototype dùng một người học và một API worker. Tất cả endpoint sau dùng POST dưới /api/before.

| Đường dẫn | Hành vi |
|---|---|
| /session | Mở lượt gần nhất hoặc khởi tạo. Trả attempt_id, revision, scenario, runs, draft, result. |
| /progress | Lưu tối đa hai editor, ghim, ghi chú, ứng viên, tệp, màn hình và trạng thái nhiệm vụ. |
| /submit | Chấm bản nháp gửi kèm, đóng hộp xác nhận, giữ ngữ cảnh và trả result. |
| /reset | Tạo lượt mới từ dữ liệu mẫu, giữ bản ghi cũ. |

Ba thao tác ghi nhận cùng cấu trúc Update gồm attempt_id, revision và draft. Dùng revision mới nhất từ phản hồi. Lỗi 409 yêu cầu tải lại lượt hiện hành. Lỗi 422 báo dữ liệu chưa hợp lệ. Chỉ mở nhiệm vụ mới và sơ đồ pipeline sau khi được chấp nhận. Cấu hình logging và chạy pipeline thuộc Phase 3.

# Quiz 1 · Action → After

## Action · Tích hợp MLflow Tracking

Sau khi bàn giao mô hình cho QC, học viên nhận nhiệm vụ từ Trưởng nhóm ML.

> Đợt tới nhóm sẽ thử thêm nhiều cấu hình trên cả hai bộ ảnh V1 và V2. Cứ mở từng thư mục như vừa rồi thì mất thời gian quá. Em tích hợp MLflow vào pipeline giúp anh nhé. Anh muốn cả nhóm tra lại cấu hình và so sánh kết quả từng lần chạy.

Pipeline có sáu thành phần tương tác. Dataset, `params.yaml`, `metrics.json` và `outputs/` là nguồn thông tin. `train.py` thực thi quy trình. MLflow Tracking là đích ghi nhận do mã huấn luyện gọi qua API. Node có hành vi vật thể riêng, nhưng cách thao tác nhất quán là chọn node, chọn thông tin, áp dụng rồi xem thay đổi trên Pipeline.

Ở State 5A chưa chọn node và chưa áp dụng cấu hình. Học viên mở Inspector của node nguồn để chọn trường. `params.yaml` ghi các giá trị cấu hình thành Parameters. `metrics.json` ghi số đo thành Metrics hoặc lưu tệp như Artifact. Dataset version được ghi dưới dạng thông tin tìm kiếm phù hợp với hợp đồng tracking của phiên. `outputs/` gom lựa chọn artifact. Inspector MLflow chỉ tổng hợp các nhóm đã cấu hình, không liệt kê nhóm còn thiếu.

Học viên có thể chạy Pipeline ở mọi cấu hình. Mỗi lần chạy tạo Batch mới, giữ snapshot logging config và các Run của Batch. Run tạo bằng MLflow API thật, còn kết quả huấn luyện lấy từ dữ liệu đánh giá đã chuẩn bị. Terminal phản ánh trạng thái backend. Lỗi dịch vụ giữ cấu hình và cho thử lại, không giả lập thành công.

## After · Tìm và bàn giao Run

QC chốt dùng V2. Trưởng nhóm yêu cầu tìm Run có Recall cao nhất trong các Run V2 với FPR không quá 10%. Workspace mở MLflow UI thật của experiment hiện hành, giữ nhiệm vụ trong sidebar. Không áp sẵn filter hay chọn Run hộ học viên.

Học viên có thể quay lại Pipeline để xem hoặc sửa logging rồi chạy Batch mới. MLflow UI giữ các Batch trước, mỗi Run lưu cấu hình của Batch tại thời điểm chạy. Không bổ sung metadata hồi tố cho Run cũ.

Khi gửi Run ID hoặc link, backend đọc trạng thái, dữ liệu logging thực tế và nguồn của Run. Phản hồi chỉ nêu bằng chứng học viên có thể quan sát. Nếu thiếu dataset metadata nhưng có Artifact manifest hợp lệ, backend có thể xác minh từ Artifact và nói rõ đã dùng bằng chứng đó. Backend không đưa dataset chuẩn chưa được ghi nhận vào popup.

| Trường hợp | Trải nghiệm |
|---|---|
| Có Parameters, Metrics và dataset version | Lọc và so sánh trực tiếp trong Runs. |
| Metrics được lưu trong Artifact | Mở tệp để đọc. Không thể lọc hoặc sắp xếp như metric đã log. |
| Thiếu dataset version nhưng Artifact có manifest hợp lệ | Học viên mở manifest để xác nhận nguồn. Backend đối chiếu manifest. |
| Không có bằng chứng dataset | Trưởng nhóm yêu cầu bổ sung bằng chứng. Học viên quay lại Pipeline và tạo Batch mới. |
| Đúng dataset nhưng FPR vượt ngưỡng hoặc Recall chưa cao nhất | Phản hồi theo chỉ số liên quan và cho phép chọn Run khác. |
| Đủ bằng chứng và đạt tiêu chí | Popup xác nhận, lưu Run được bàn giao và kết thúc After. |

Phase 3 kết thúc sau khi bàn giao Run được chấp nhận. Debrief Before và After, chạy detector thật và Code Editor đồng bộ thuộc Phase 4.
