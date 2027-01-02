# Quiz 1 · Bàn giao thủ công

Backend dùng dữ liệu đã lưu của lượt hiện tại. Thiếu ứng viên hoặc cấu hình trả 422. Khi có đủ bằng chứng, phản hồi theo điều kiện đầu tiên thỏa bảng dưới đây.

| Điều kiện | result | Bằng chứng |
|---|---|---|
| Dataset khác V2 | dataset | Dòng dataset |
| FPR vượt 0.10 | fpr | Dòng fpr |
| Có Run V2 với FPR ≤ 0.10 và Recall cao hơn | recall | Dòng recall của ứng viên |
| Tệp đính kèm thuộc Run khác | attachment | Hai tệp và tên thư mục nguồn |
| Đủ điều kiện | accepted | Giữ ứng viên và cấu hình để xem lại |

So sánh số gốc trước khi định dạng phần trăm. Chấp nhận đồng hạng. Số lần thử và thứ tự mở tệp không ảnh hưởng kết quả. Lượt đã được chấp nhận khóa nội dung bàn giao.

Với dữ liệu mẫu ban đầu, run_015 vượt ngưỡng dù Recall cao. run_014 nằm đúng biên FPR nhưng Recall thấp hơn run_017. Thay đổi records có hiệu lực ở lượt mới. Không dùng ID cố định để chấm.

Khi chấm, lấy dataset và ngưỡng FPR từ scenario của lượt. Chỉ so Recall giữa các Run thỏa cả hai điều kiện. Học viên gửi tên Run và cấu hình qua hộp xác nhận. Ghi chú cá nhân không tham gia chấm điểm. Xem [ca hồi quy đổi ứng viên tối ưu](phase-2-acceptance.md).

# Quiz 1 · Action và After

## Nguồn chấm

Backend đánh giá trên dữ liệu nguồn gắn với attempt và Batch, đồng thời phân biệt dữ liệu chuẩn với bằng chứng ghi trong MLflow. Một giá trị có trong source truth không tự trở thành bằng chứng người học đã logging giá trị đó.

| Kiểm tra | Điều kiện |
|---|---|
| Attempt | Run và Batch thuộc attempt đang hoạt động |
| Run status | Run ở trạng thái FINISHED |
| Batch | Batch được tạo trong lượt hiện hành và có snapshot logging config |
| Dataset | Có bằng chứng searchable metadata hoặc manifest Artifact hợp lệ cho V2 |
| FPR | Giá trị nguồn của Run không vượt 0.10 |
| Recall | Cao nhất trong các Run V2 có FPR ≤ 0.10 thuộc nhóm được phép chấm |
| Integrity | Metric và evidence trong MLflow khớp source record của Run |

So sánh giá trị số chưa làm tròn. Chấp nhận các Run đồng hạng cao nhất nếu cùng thỏa điều kiện. Ghi chú, thứ tự node và số lần chạy không thay đổi kết quả chấm.

## Ảnh hưởng của logging

| Trường hợp | Hệ thống đánh giá |
|---|---|
| Dataset version được log thành searchable metadata | Có thể xác định trực tiếp dataset trong Runs |
| Dataset version chỉ có trong manifest Artifact hợp lệ | Có thể xác minh khi học viên mở hoặc nộp bằng chứng Artifact; ghi nhận rằng truy xuất cần mở tệp |
| Không có dataset metadata hoặc manifest | Chưa đủ bằng chứng, yêu cầu kiểm tra logging |
| Recall/FPR là Metrics | Có thể lọc, sắp xếp và so sánh trực tiếp |
| Chỉ có `metrics.json` Artifact | Có thể đọc nội dung file nhưng không coi đó là metric trong bảng Runs |
| Run sai Batch hoặc attempt | Từ chối, không tiết lộ thông tin của lượt khác |
| Chưa có Run hoàn thành | Báo chưa có Run hợp lệ để bàn giao |

Phản hồi chỉ nêu điều kiện chưa đạt và tham chiếu đến bằng chứng người học có thể xem. Không nêu ID Run đúng, Recall tối ưu hoặc Dataset chuẩn chưa được logging. Giữ draft khi trả lỗi để người học có thể nộp Run khác. Sửa logging yêu cầu chạy Batch mới. Không sửa dữ liệu Run cũ.

## Tiêu chí học tập

Hoàn thành After khi học viên nộp Run có đủ bằng chứng và đáp ứng yêu cầu QC. Đánh giá riêng khả năng truy xuất trực tiếp. Một Run có thể được chấp nhận dựa trên Artifact hợp lệ dù việc tìm kiếm thủ công khó hơn. Debrief Phase 4 giải thích chi phí của lựa chọn đó.
