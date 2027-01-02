# Quiz 1 · Nghiệm thu Phase 2

Ngày 02/01/2027, phần Before đạt tiêu chí chuyển sang Pipeline Overview. Chủ dự án xác nhận đã thực hiện phần trải nghiệm người mới. Không có kết quả quan sát độc lập từ học viên khác.

## Môi trường

Chrome 1440 × 900 chạy bản frontend đã build với router FastAPI trong `backend/before.py`. Uvicorn dùng cổng loopback ngẫu nhiên và SQLite trong bộ nhớ. Lượt thử độc lập với Docker đang chạy trên cổng 15350. Không gọi API của lượt học hiện tại.

## Kết quả trên trình duyệt

Các ca dưới đây đều đạt trong cùng một lượt. Sau mỗi lần gửi sai, bản nháp được giữ lại và hộp xác nhận đóng.

| Thao tác | Kết quả quan sát |
|---|---|
| Từ Intro vào Phòng lab, mở outputs và so sánh | Explorer có 8 thư mục. Mở được hai Run và chuyển sang cấu hình. |
| Bỏ chọn, chọn lại, gỡ và đính kèm lại | Các trường ứng viên và cấu hình cập nhật đúng. Escape đóng hộp xác nhận và khôi phục nguyên bản nháp. |
| Gửi run_012 | Trả dataset. Bấm bằng chứng làm nổi bật dòng dataset. |
| Gửi run_015 | Trả fpr với FPR 13,3%. Bấm bằng chứng làm nổi bật dòng fpr. |
| Gửi run_014 | FPR đúng 10% được qua kiểm tra ngưỡng. Phản hồi và dòng được đánh dấu là recall. |
| Gửi run_017 với params.yaml của run_015 | Trả attachment. Mở bằng chứng thấy cấu hình run_015 ở bên phải. |
| Thay bằng cấu hình run_017 rồi gửi lại | Trả accepted và chỉ hiện một nhãn Đã bàn giao. |
| Nhận nhiệm vụ, reload, quay lại, reload và tiếp tục | Pipeline ẩn editor và nút đổi Run. Khi quay lại có hai editor, kết quả đã bàn giao và mission vẫn bật. Mở lại được Pipeline. |

## Đổi dữ liệu chấm

Trong tiến trình thử, tăng Recall của run_013 lên 0,999, giữ V2 và FPR 0,062. Tạo bản chụp mới bằng `create()` rồi gọi trực tiếp `assess()` với cấu hình đúng của từng Run. Backend trả `accepted` cho run_013 và `recall` cho run_017. Ca này kiểm tra riêng hàm chấm. Dữ liệu mẫu trong mã nguồn được giữ nguyên.

Phase 3 sẽ kiểm tra logging và truy vấn trên MLflow thật. Phase 2 kết thúc ở màn hình tổng quan Pipeline.
