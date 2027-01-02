# Interactive Lab · Design System Phase 1

Đọc [Design Foundations](foundations.md) để chọn kiểu chữ, mật độ, kích thước panel, viền, bóng, biểu tượng, chuyển động và vật liệu miniature cho từng màn hình.

**A + D** dùng xanh rừng cho hành động, hồng raspberry cho ứng viên và màu tươi hơn cho vật thể miniature. Bảng màu áp dụng cho giao diện Lab ở chế độ sáng.

- [tokens.css](../../frontend/src/styles/tokens.css) là nguồn giá trị cho frontend. Khi dựng App Shell, nạp một lần ở đầu ứng dụng.
- [Bảng token và kết quả tương phản](colors.md) ghi mã màu sau khi giải tham chiếu và các cặp nền được kiểm tra.
- [Tích hợp công cụ thật](../tool-integration.md) mô tả phạm vi Workspace. Chỉ áp dụng token cho khung Lab, thanh điều khiển và phản hồi bên ngoài iframe. Giữ màu gốc của MLflow.

## Cách chọn token

Các tên ngắn dưới đây có tiền tố `--lab-`. “Cặp” gồm màu chữ và nền cùng tên có hậu tố `-bg`.

| Ý nghĩa | Cách biểu diễn |
|---|---|
| Điều hướng | Tab hiện tại dùng gạch chân `active`. Liên kết trong văn bản dùng `link` và gạch chân. |
| Hành động | Chữ `on-action` trên nền `action-primary`, đổi nền sang `action-hover` khi trỏ và `action-pressed` khi nhấn. |
| Lựa chọn | Nhãn hồng kèm tên đối tượng. Cùng kiểu cho mọi ứng viên, kể cả khi chưa đạt tiêu chí. |
| Bàn giao | Nhãn xanh xám ghi nhận việc đã gửi. Kết quả đánh giá hiển thị ở sidebar với biểu tượng và lời phản hồi riêng. |
| Sự cố | Lỗi kết nối dùng cặp `danger` kèm “Thử lại”. Giữ bản nháp. Sai tiêu chí chuyên môn dùng cặp `warning`. |

Khi so sánh, học viên có thể đang đọc một tệp của Run A trong lúc chọn Run B. Tab xanh chỉ vị trí đang đọc, nhãn hồng chỉ đối tượng sắp gửi. Dùng cùng quy tắc cho Model Version ở Quiz 2 và tài nguyên chia sẻ ở Quiz 3. Khi API đang xác minh, hiển thị “Đang xác minh” và chặn gửi trùng. Chỉ hiện kết quả sau khi backend trả lời.

## 11 màn hình Quiz 1

Ảnh gốc hướng dẫn bố cục và hành vi. Bảng dưới quy định màu thay cho cobalt trong ảnh. Thống nhất nhãn tiến độ “Quiz 1/3” trên toàn bộ luồng.

| Màn hình | Áp dụng |
|---|---|
| [00-miniature-lab](../../../02-mlflow/docs/questions/ui/quiz-01/00-miniature-lab.png) | Giữ nền `surface-lab`, gỗ sáng, máy màu `illustration-green` và chi tiết `illustration-pink`. Nút mở outputs dùng `action-primary`. Không làm nổi bật Run đúng trước khi người học chọn. |
| [01-outputs-browser](../../../02-mlflow/docs/questions/ui/quiz-01/01-outputs-browser.png) | Dùng `surface` cho bảng, `surface-subtle` cho tiêu đề cột. Sao đặc `pin` kèm tên “Bỏ ghim”. Nút chưa dùng được có lý do bên cạnh. |
| [02-file-inspection](../../../02-mlflow/docs/questions/ui/quiz-01/02-file-inspection.png) | Tệp đang mở dùng `active-bg`, vạch `active` và chữ đậm. Tab có gạch chân. Editor nền `surface`, dữ liệu dùng `text`. |
| [03-run-comparison](../../../02-mlflow/docs/questions/ui/quiz-01/03-run-comparison.png) | Hai Run dùng chung toolbar. Đặt gạch chân `active` ở tab đang thao tác. Giữ nền hai Run trung tính trước khi chọn ứng viên. |
| [04a-candidate-selection](../../../02-mlflow/docs/questions/ui/quiz-01/04a-candidate-selection.png) | Đặt nhãn “Đang chọn” với `resource-selected` trên `resource-selected-bg` tại Run được chọn. Nút xem lại dùng cặp `disabled` khi còn thiếu cấu hình. |
| [04b-attach-configuration](../../../02-mlflow/docs/questions/ui/quiz-01/04b-attach-configuration.png) | Hai tệp cùng Run dùng một nhãn ứng viên. Kẹp giấy `attachment` đi cùng tên tệp. Tab hiện hành vẫn dùng `active`. Nút xem lại dùng `action-primary`. |
| [04c-handover-review](../../../02-mlflow/docs/questions/ui/quiz-01/04c-handover-review.png) | Giữ hai editor. Ô soạn dùng `border-control`, nhãn `text` và vòng `focus`. Nút gửi dùng `on-action` trên `action-primary`. |
| [04d-a-accepted](../../../02-mlflow/docs/questions/ui/quiz-01/04d-a-accepted.png) | Header ghi “Đã bàn giao” với cặp `submitted`. Sidebar dùng dấu kiểm trong vòng tròn và “Đã chấp nhận” với cặp `success`. |
| [04d-b-needs-revision](../../../02-mlflow/docs/questions/ui/quiz-01/04d-b-needs-revision.png) | Header vẫn ghi “Đã bàn giao”. Sidebar dùng tam giác và “Cần điều chỉnh” với cặp `warning`. Khi mở bằng chứng, tô nền `warning-bg` và nhấn số FPR bằng `warning`. |
| [04d-c-new-mission](../../../02-mlflow/docs/questions/ui/quiz-01/04d-c-new-mission.png) | Giữ trạng thái `submitted` của Run trước. Chấm `unread` đi cùng nhãn tin mới. Dùng `action-primary` cho “Xem pipeline huấn luyện”. |
| [05a-pipeline-overview](../../../02-mlflow/docs/questions/ui/quiz-01/05a-pipeline-overview.png) | Nền `surface-lab`, Training dùng `illustration-green`, Model dùng `illustration-pink`. Mũi tên `text-secondary`, nhãn `text`. Node mặc định có chevron. Dùng `focus` khi điều hướng bằng bàn phím. |

## Khi bàn giao cho team Web

Đổi giá trị trong CSS trước, cập nhật bảng HEX và tính lại mọi cặp liên quan trong cùng thay đổi. Nếu thêm trạng thái mới, mô tả biểu tượng, nhãn và cách nhận biết khi không phân biệt được màu. Khi có App Shell, rà focus, hover, disabled, lỗi mạng và hai nhánh phản hồi ở 1366 × 768 và 1440 × 900.
