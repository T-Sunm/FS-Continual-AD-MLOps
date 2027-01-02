# Thiết kế giao diện với Codex cho người mới

Giả sử bạn đang code một ứng dụng quiz. Học viên cần đọc yêu cầu, xem dữ liệu rồi chọn một kết quả để nộp. Bạn mở bản demo lên và thấy giao diện khá đẹp, nhưng phải cuộn xuống mới tìm được yêu cầu của bài.

Đây là cách phân biệt **UI** và **UX** qua một ví dụ. UI là những gì bạn nhìn thấy và thao tác, như bảng dữ liệu, cỡ chữ và nút nộp bài. UX là trải nghiệm khi thực hiện nhiệm vụ. Nếu học viên phải cuộn lên xuống liên tục để đối chiếu dữ liệu với yêu cầu, bạn đã tìm được một vấn đề UX cụ thể để sửa.

## Khi nào nên gọi từng skill?

Ba skill có thể làm nhiều việc giống nhau. Khi mới bắt đầu, bạn có thể chia việc theo câu hỏi đang cần giải quyết.

| Bạn đang nghĩ gì? | Skill nên gọi | Kết quả cần xem |
|---|---|---|
| Chưa biết ứng dụng này hợp với phong cách nào. | UI/UX Pro Max | Vài phương án trực quan để so sánh màu sắc, kiểu chữ và lượng thông tin trên màn hình |
| Đã chọn phong cách nhưng bố cục vẫn chưa ưng. | Taste | Các cách sắp xếp khác nhau trên cùng một màn hình |
| Đã có bản chạy thử, muốn biết chỗ nào khó dùng. | Impeccable | Các vấn đề cụ thể, mức độ ảnh hưởng và cách sửa |

Bạn chọn phương án phù hợp với người dùng. Thư mục `design-system/` lưu những gì đã chốt để Codex có thể áp dụng lại khi bạn code màn hình tiếp theo.

## Thử trên một màn hình đầu tiên

Các prompt dưới đây giả định bạn đã cài ba skill trong Codex. Bạn có thể thay ví dụ quiz bằng sản phẩm của mình. Hãy giữ lại ba thông tin quan trọng nhất trong yêu cầu ban đầu gồm người dùng, việc họ cần làm và điều khiến họ gặp khó khăn.

### Bước 1. Xem vài hướng thiết kế

```text
$ui-ux-pro-max

Tôi đang làm ứng dụng quiz cho học viên Machine Learning.
Họ cần đối chiếu yêu cầu với bảng kết quả huấn luyện rồi chọn một lần chạy.

Tạo 3 bản xem trước cho cùng nhiệm vụ, dùng cùng dữ liệu.
Cho tôi thấy sự khác biệt về kiểu chữ, màu sắc và lượng thông tin
hiển thị cùng lúc. Giải thích ngắn ưu điểm và hạn chế của mỗi bản.
```

Khi xem, hãy thử tìm yêu cầu và đọc hai dòng dữ liệu liền nhau. Bạn có thể thích màu của bản A nhưng đọc bảng ở bản B dễ hơn. Đó đã là phản hồi đủ cụ thể để đi tiếp.

### Bước 2. Lưu quy tắc chung và code bản chạy thử

```text
$ui-ux-pro-max

Dùng màu của A và cách trình bày bảng của B.
Ghi các lựa chọn này vào design-system/README.md và lưu các giá trị
dùng chung trong design-system/foundations/tokens.css.

Dựng một màn hình chạy thử với dữ liệu mẫu. Cho phép chọn một dòng,
đổi lựa chọn và nộp kết quả. Chưa cần kết nối backend.
```

**Design token** là tên bạn đặt cho một giá trị thiết kế dùng lại nhiều lần. Ví dụ, nếu các nút chính cùng dùng biến CSS `--color-action`, sau này bạn có thể đổi màu của chúng ở một nơi. Nhớ yêu cầu Codex kiểm tra xem giao diện có thực sự dùng các biến vừa tạo hay chưa.

### Bước 3. Dùng Taste để thử bố cục

```text
$design-taste-frontend

Mở bản chạy thử trên trình duyệt. Khi xem các dòng cuối bảng,
tôi hay quên điều kiện của bài vì phải cuộn lên mới thấy lại.

Thử hai cách bố trí. Bản A giữ yêu cầu ở đầu vùng làm việc khi cuộn.
Bản B đặt yêu cầu cạnh bảng. Giữ nguyên màu, font và dữ liệu.
Cho tôi xem cả hai bản trên laptop và điện thoại.
```

Bạn có thể phản hồi bằng ngôn ngữ thường ngày. Chẳng hạn, “Tôi thích bản B trên laptop vì nhìn được cả yêu cầu lẫn số liệu. Trên điện thoại, phần yêu cầu chiếm nửa màn hình. Thử thu gọn nó còn một dòng và cho phép mở lại.”

### Bước 4. Dùng Impeccable để kiểm tra và sửa

```text
$impeccable critique

Kiểm tra luồng đọc yêu cầu, chọn một dòng, đổi ý và nộp kết quả.
Chỉ ra 3 vấn đề ảnh hưởng nhiều nhất đến học viên.
Nêu rõ vấn đề xuất hiện ở đâu và vì sao. Chưa sửa code.
```

Sau khi xem nhận xét, hãy chọn vấn đề cần sửa. Ví dụ, nếu học viên khó nhận ra mình đã chọn dòng nào, bạn có thể dùng prompt sau.

```text
$impeccable polish

Làm rõ dòng đang được chọn bằng dấu chọn và màu nền.
Giữ nguyên bố cục. Kiểm tra lại khi đổi lựa chọn bằng bàn phím.
```

Nếu bố cục vẫn chưa hợp ý, quay lại Taste. Khi luồng thao tác đã ổn, dùng `$impeccable audit` để kiểm tra thêm khả năng sử dụng trên màn hình nhỏ, độ tương phản và thao tác bằng bàn phím.

### Bước 5. Lưu những gì đã duyệt

```text
Cập nhật design-system/ theo phiên bản tôi vừa chọn.
Ghi rõ quy tắc nào dùng chung và chi tiết nào chỉ dành cho màn hình này.
Đối chiếu với code hiện tại và bỏ các phương án thử khỏi tài liệu chính.
```

## Trong design-system/ cần có gì?

Đây là một cách tổ chức gợi ý. Bạn có thể bắt đầu với README.md và foundations/, rồi thêm các thư mục khác khi có quyết định cần lưu.

| Đường dẫn | Nội dung cần lưu | Ví dụ |
|---|---|---|
| `README.md` | Hướng dẫn Codex đọc tài liệu và tìm code liên quan | Màn hình nào đã duyệt, file nào chứa token |
| `foundations/` | Quy tắc về màu, chữ và khoảng cách | Màu nút chính, cỡ chữ trong bảng |
| `components/` | Từng thành phần giao diện và các trạng thái | Một dòng trong bảng khi chưa chọn, đã chọn hoặc đang được focus |
| `patterns/` | Cách các thành phần phối hợp khi người dùng thao tác | Chọn dòng, xem chi tiết rồi quay lại mà vẫn giữ lựa chọn |
| `screens/` | Bố cục và yêu cầu riêng của từng màn hình | Vị trí đề bài trên laptop và điện thoại |
| `accessibility/` | Cách kiểm tra để nhiều người có thể sử dụng giao diện | Có thể nhận biết dòng đã chọn ngay cả khi khó phân biệt màu |

## Khi code màn hình tiếp theo

Trong phiên Codex mới, bạn có thể bắt đầu bằng một prompt ngắn.

```text
Đọc design-system/README.md và các tài liệu liên quan.
Dùng màn hình quiz đã duyệt làm mẫu để code trang xem lại kết quả.
Tái sử dụng bảng, nút và token hiện có. Kiểm tra trên trình duyệt.
```

Nếu màn hình mới đã đáp ứng yêu cầu, bạn có thể dùng luôn. Chỉ cần quay lại Pro Max khi muốn xem lại hướng thiết kế chung, gọi Taste khi cần thử cách thể hiện khác và dùng Impeccable khi cần đánh giá hoặc sửa một vấn đề cụ thể.

## Repo tham khảo

- [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- [Taste Skill](https://github.com/Leonxlnx/taste-skill)
- [Impeccable](https://github.com/pbakaus/impeccable)
