# Design Foundations · Interactive Lab

[Quy chuẩn chung](README.md) · [Màu A + D](colors.md) · [Nguồn giá trị CSS](../../frontend/src/styles/tokens.css)

Bảng dưới ghi giá trị mặc định của Lab. Component dùng biến theo vai trò. Khi đổi token, cập nhật bảng cùng lần sửa CSS. Các giá trị trong iframe do công cụ gốc quản lý.

## Typography

Dùng nhóm `type-*` cho thuộc tính `font` đầy đủ. Cỡ chữ và chiều cao dòng dùng rem, cột cuối quy đổi ở cỡ gốc 16px. Khi tích hợp font, nạp Be Vietnam Pro có dấu tiếng Việt ở 400, 500, 600, 700 và JetBrains Mono 400. CSS chỉ khai báo font dự phòng và tên font. Dùng chữ số đều chiều rộng cho cột số. Giữ `0.133` trong JSON và trình bày 13,3% trong phản hồi.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-font-ui` | `"Be Vietnam Pro", system-ui, sans-serif` | Giao diện và hội thoại tiếng Việt |
| `--lab-font-mono` | `"JetBrains Mono", Consolas, monospace` | Mã nguồn, Run ID và đường dẫn |
| `--lab-type-display` | `700 1.75rem/2.25rem var(--lab-font-ui)` | Tổng kết Quiz · 28/36px |
| `--lab-type-h1` | `700 1.5rem/2rem var(--lab-font-ui)` | Tiêu đề nội dung · 24/32px |
| `--lab-type-h2` | `600 1.25rem/1.75rem var(--lab-font-ui)` | Tiêu đề nhiệm vụ · 20/28px |
| `--lab-type-h3` | `600 1rem/1.5rem var(--lab-font-ui)` | Tiêu đề nhóm · 16/24px |
| `--lab-type-body` | `400 1rem/1.625rem var(--lab-font-ui)` | Tin nhắn · 16/26px |
| `--lab-type-body-small` | `400 0.875rem/1.375rem var(--lab-font-ui)` | Mô tả · 14/22px |
| `--lab-type-label` | `500 0.875rem/1.25rem var(--lab-font-ui)` | Toolbar và tab · 14/20px |
| `--lab-type-button` | `600 0.9375rem/1.375rem var(--lab-font-ui)` | Nút chính · 15/22px |
| `--lab-type-table` | `400 0.875rem/1.25rem var(--lab-font-ui)` | Bảng và Explorer · 14/20px |
| `--lab-type-caption` | `400 0.8125rem/1.125rem var(--lab-font-ui)` | Thời gian, metadata · 13/18px |
| `--lab-type-code` | `400 0.9375rem/1.5rem var(--lab-font-mono)` | Editor · 15/24px |
| `--lab-type-terminal` | `400 0.875rem/1.375rem var(--lab-font-mono)` | Log thực thi · 14/22px |

## Khoảng cách

Thang 4px. Dùng khoảng cách lớn cho cảnh, khoảng cách nhỏ cho các điều khiển liên quan.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-space-1` | `4px` | Chi tiết nhỏ |
| `--lab-space-2` | `8px` | Icon và nhãn |
| `--lab-space-3` | `12px` | Nhóm điều khiển |
| `--lab-space-4` | `16px` | Padding component |
| `--lab-space-5` | `20px` | Padding sidebar |
| `--lab-space-6` | `24px` | Giữa các mục |
| `--lab-space-8` | `32px` | Giữa nhóm lớn |
| `--lab-space-10` | `40px` | Vùng nội dung |
| `--lab-space-12` | `48px` | Canvas |
| `--lab-space-16` | `64px` | Cảnh miniature |

## Mật độ

Comfortable cho cảnh và hội thoại, Standard cho Mission Panel, Compact cho dữ liệu. Chọn mật độ theo vùng. Chuyển trạng thái ở sidebar giữ nguyên vị trí đọc của Editor.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-density-comfortable-section` | `var(--lab-space-8)` | Khoảng giữa các mục |
| `--lab-density-comfortable-gap` | `var(--lab-space-4)` | Giữa phần tử |
| `--lab-density-comfortable-padding` | `var(--lab-space-6)` | Đệm |
| `--lab-density-comfortable-row` | `var(--lab-space-12)` | Chiều cao hàng tối thiểu |
| `--lab-density-standard-section` | `var(--lab-space-6)` | Khoảng giữa các mục |
| `--lab-density-standard-gap` | `var(--lab-space-3)` | Giữa phần tử |
| `--lab-density-standard-padding` | `var(--lab-space-5)` | Đệm |
| `--lab-density-standard-row` | `var(--lab-space-10)` | Chiều cao hàng tối thiểu |
| `--lab-density-compact-section` | `var(--lab-space-4)` | Khoảng giữa các mục |
| `--lab-density-compact-gap` | `var(--lab-space-2)` | Giữa phần tử |
| `--lab-density-compact-padding` | `var(--lab-space-3)` | Đệm |
| `--lab-density-compact-row` | `var(--lab-space-8)` | Chiều cao hàng tối thiểu |

## Bố cục

Các chiều rộng áp dụng khi panel nằm cạnh nội dung. Khi thiếu chỗ, chuyển sang drawer hoặc thanh thu gọn. Cho phép chiều cao tăng khi phóng to chữ. Sidebar cuộn riêng và để vùng soạn tin sử dụng chiều cao còn lại.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-header-height` | `56px` | Header toàn cục |
| `--lab-brief-width` | `380px` | Sidebar Phòng lab |
| `--lab-brief-min` | `340px` | Phòng lab tối thiểu |
| `--lab-brief-max` | `420px` | Phòng lab tối đa |
| `--lab-mission-width` | `328px` | Sidebar Workspace |
| `--lab-mission-min` | `300px` | Nhiệm vụ tối thiểu |
| `--lab-mission-max` | `380px` | Nhiệm vụ tối đa |
| `--lab-mission-rail` | `48px` | Sidebar thu gọn |
| `--lab-explorer-width` | `256px` | Tệp dự án |
| `--lab-explorer-min` | `220px` | Explorer tối thiểu |
| `--lab-explorer-max` | `320px` | Explorer tối đa |
| `--lab-toolbar-height` | `52px` | Toolbar chung |
| `--lab-resource-height` | `48px` | Header theo tài nguyên |
| `--lab-tab-height` | `40px` | Tab Editor |
| `--lab-dock-height` | `44px` | Dock đóng |
| `--lab-terminal-height` | `220px` | Terminal mở ban đầu |

## Viền, góc và bóng

Dùng `border-control` cho input, `divider` cho đường phân cách. Ghép `focus` với `focus-gap` để vòng focus hiện rõ trên nút xanh. Chỉ dùng bóng cho thành phần nổi.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-radius-panel` | `0px` | Panel và Editor |
| `--lab-radius-sm` | `6px` | Bảng, toolbar và dòng chọn |
| `--lab-radius-md` | `8px` | Nút, input và tệp đính kèm |
| `--lab-radius-popover` | `12px` | Menu nổi |
| `--lab-radius-dialog` | `16px` | Hộp thoại |
| `--lab-border-width` | `1px` | Đường chia, viền panel và input |
| `--lab-indicator-width` | `3px` | Tab và vạch chọn |
| `--lab-focus-width` | `2px` | Vòng focus |
| `--lab-focus-offset` | `2px` | Khoảng trắng quanh focus |
| `--lab-radius-avatar` | `50%` | Ảnh đại diện vuông |
| `--lab-shadow-flat` | `none` | Header, sidebar và Editor |
| `--lab-shadow-popover` | `0 4px 12px rgb(25 44 35 / 8%)` | Dropdown và tooltip |
| `--lab-shadow-dialog` | `0 12px 32px rgb(25 44 35 / 14%)` | Drawer và dialog |

## Biểu tượng

Dùng Lucide outline. Số nét là đơn vị SVG. Tách kích thước hình khỏi vùng bấm. Nút chỉ có icon cần tên truy cập, icon cạnh nhãn tương đương có thể ẩn khỏi trình đọc màn hình.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-icon-xs` | `14px` | Chevron |
| `--lab-icon-sm` | `16px` | Loại tệp và metadata |
| `--lab-icon-md` | `18px` | Nút có nhãn |
| `--lab-icon-lg` | `20px` | Toolbar và điều hướng |
| `--lab-icon-xl` | `24px` | Phản hồi |
| `--lab-icon-empty` | `32px` | Trạng thái trống |
| `--lab-touch-target` | `44px` | Cạnh tối thiểu của vùng chạm |
| `--lab-icon-stroke` | `1.75` | Nét Lucide mặc định |
| `--lab-icon-stroke-strong` | `2` | Nét nhấn |

## Chuyển động

Chuyển động mô tả thay đổi thực. Khi người dùng bật giảm chuyển động, cả sáu biến chuyển về `0ms`. Vẫn cập nhật trạng thái bằng chữ, icon và viền. Không phụ thuộc sự kiện kết thúc animation để chuyển bước.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-duration-instant` | `80ms` | Nhấn nút |
| `--lab-duration-fast` | `120ms` | Hover và icon |
| `--lab-duration-standard` | `180ms` | Tab, chọn và menu |
| `--lab-duration-moderate` | `240ms` | Sidebar và Explorer |
| `--lab-duration-slow` | `320ms` | Đổi nhiệm vụ |
| `--lab-duration-scene` | `480ms` | Đổi cảnh |

### Giới thiệu và gợi ý thao tác

Mở Intro Compact tự động trong lần đầu vào một Quiz. Đặt dấu hỏi cho việc xem lại, không dùng nó làm cách duy nhất để phát hiện hướng dẫn.

Mỗi bước chỉ có một đích thao tác rõ ràng. Gợi ý xuất hiện sát đích và nói đúng hành động tiếp theo. Nếu hướng dẫn qua một miniature, con trỏ di chuyển tới chính vật thể đó. Không lặp animation liên tục.

Thực hiện hoặc đóng gợi ý sẽ ẩn nó. Hỗ trợ bàn phím và giữ dấu viền khi người học bật giảm chuyển động. Không tạo thêm nút mở cùng một đích ở vị trí khác.

## Vật liệu miniature

Các màu này dành cho asset. Nhãn và nút trên canvas dùng token giao diện. Giữ ánh sáng mềm và bóng tiếp xúc nhất quán.

| Token | Giá trị CSS | Phạm vi |
|---|---|---|
| `--lab-material-maple` | `#EAC79F` | Bàn, kệ và đế |
| `--lab-material-ivory` | `#F5EDDE` | Vỏ máy |
| `--lab-material-forest` | `#237955` | Thiết bị chính |
| `--lab-material-mint` | `#A9DFC3` | Chi tiết phụ |
| `--lab-material-berry` | `var(--lab-illustration-pink)` | Model |
| `--lab-material-blush` | `var(--lab-pink-300)` | Phụ kiện |
| `--lab-material-sage` | `#A8BAB0` | Kim loại |
| `--lab-material-honey` | `#E9AC4B` | Điểm tương phản |

## Áp dụng cho 11 màn hình

Đối chiếu ảnh theo mã trong [bảng màu từng màn hình](README.md). Giữ nhãn Quiz 1/3 khi chuyển nhiệm vụ.

| Màn hình | Cách bố trí và tương tác |
|---|---|
| 00 · Phòng lab | Explore, sidebar Brief, Comfortable. Dùng Body cho lời giao việc. Cho mở outputs từ tin nhắn hoặc vật thể. |
| 01 · Outputs | Standard ở sidebar, Compact và Table bên phải. Folder mở thư mục, Star đặc đánh dấu ghim. |
| 02 · Inspection | Inspect, Explorer cạnh Editor, tab gạch chân xanh. Tên Run dùng mono. |
| 03 · Comparison | Compare, chia đều phần còn lại. Thu Explorer, giữ nút Folder để mở lại và Columns2 để chuyển chế độ. Một toolbar chung. |
| 04A · Chọn | Standard, Check và nhãn hồng cho ứng viên. Giữ nguyên tab xanh khi chuyển ứng viên. |
| 04B · Đính kèm | Một Resource Header khi hai file thuộc cùng Run. Paperclip cạnh tên tệp. |
| 04C · Xem lại | Body cho ô soạn, Send cho nút gửi. Cho mở rộng ô soạn và cuộn để phần đang nhập luôn thấy được. |
| 04D-A · Chấp nhận | Comfortable trong sidebar, CircleCheck và kết quả trước lời phản hồi. |
| 04D-B · Điều chỉnh | Standard, TriangleAlert. Mở bằng chứng mới cuộn tới dòng FPR và tô amber. Giữ dấu nhấn khi đọc. |
| 04D-C · Yêu cầu mới | Comfortable cho tin nhắn. Chuyển nội dung bên trái, giữ các file và bản nháp bên phải. |
| 05A · Pipeline | Canvas Comfortable, toolbar Standard. Play để chạy. Hiện tiến độ theo log. NotebookPen và Terminal ở dock. |

### Co giãn và thao tác

- Từ 1440px, hiển thị các panel khi đủ chỗ. Ở 1280–1439px, thu Explorer khi so sánh. Ở 1024–1279px, mở Explorer dạng drawer. Từ 768–1023px, dùng sidebar phủ và chuyển qua lại giữa Editor. Dưới 768px, ưu tiên một vùng nội dung mỗi lần.
- Ở 1366px với sidebar 328px, Compare còn khoảng 519px mỗi bên trước khi trừ đường chia. Trong Tool, thu sidebar về 48px khi cần, giữ nút khôi phục và ExternalLink để mở riêng. Dùng lại cho Registry và các công cụ ở Quiz sau.
- Hỗ trợ bàn phím, tooltip khi focus và hover, trả focus sau khi đóng drawer. Giữ focus ngoài vùng bị footer che. Dùng nhãn kèm icon cho mọi trạng thái. Cho phép zoom. Với thiết bị cảm ứng, mở rộng vùng chạm và chiều cao hàng nếu cần.
- Mục tiêu WCAG 2.2 AA. Khi có App Shell, rà ở 1366 × 768 và 1440 × 900, kiểm tra dấu tiếng Việt, tên tệp dài, zoom, giảm chuyển động, focus khi vào và rời iframe. Ghi riêng giới hạn của UI thật.

### Hướng dẫn dựng cảnh

Góc nhìn 3/4, nâng 25–35°, phối cảnh nhẹ, dành khoảng 20–30% canvas cho khoảng trống. Lấy đầu vào làm mốc 1,0. Training khoảng 1,2, đầu ra 0,9–1,0 và chi tiết phụ 0,3–0,5. Đây là tỷ lệ tham khảo cho người dựng asset. Dùng cùng camera và vật liệu cho Registry, Model Version và Shared Server.

Đặt nhãn HTML tách khỏi hình, hiển thị chevron từ trạng thái mặc định. Khi trỏ có thể nâng nhẹ vật thể. Tránh chuyển động lặp lúc đọc dữ liệu. Cho phép mở cùng tài nguyên bằng điều khiển văn bản.
