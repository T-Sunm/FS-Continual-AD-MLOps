# MLOps Interactive Case Study — Triết lý thiết kế

> Experience the problem. Apply the knowledge. See the impact.

## 1. Tầm nhìn sản phẩm

Học viên tiếp quản một dự án Anomaly Detection, xử lý các yêu cầu công việc và từng bước hoàn thiện hệ thống MLOps. Mỗi tình huống giúp đánh giá khả năng vận dụng kiến thức và cho học viên thấy quyết định của mình ảnh hưởng thế nào đến công việc tiếp theo.

## 2. Vị trí trong hành trình học tập

| Thành phần | Vai trò |
|---|---|
| Tutorial | Giải thích khái niệm và mục đích sử dụng công cụ |
| Notebook | Hướng dẫn thực hành trên dự án |
| Interactive Quiz | Đánh giá khả năng tự giải quyết vấn đề và nhận biết hiệu quả của giải pháp |

**Học viên đã học công cụ, còn dự án mà họ tiếp quản có thể chưa tích hợp công cụ đó.** Quiz diễn ra sau khi học viên hoàn thành tutorial và notebook tương ứng. Học viên vào thẳng tình huống công việc, không cần đọc lại tutorial trong Quiz.

## 3. Sáu nguyên tắc thiết kế

### 3.1. Scenario-driven — Lấy tình huống làm trung tâm

Mở đầu bằng một yêu cầu công việc. Xác định vai trò của học viên, hiện trạng hệ thống, nhiệm vụ và các ràng buộc nghiệp vụ. Cung cấp đủ dữ liệu để học viên tự nhận diện vấn đề.

### 3.2. Continuity — Kế thừa giữa các tình huống

Duy trì cùng một dự án trong chuỗi bài MLOps. Kế thừa dữ liệu, pipeline, experiments, models và những công cụ đã tích hợp khi còn liên quan. Dùng kết quả của nhiệm vụ trước làm đầu vào cho nhiệm vụ sau.

### 3.3. Progressive Disclosure — Mở rộng theo tiến độ học

Duy trì những chức năng đã học còn cần thiết, mở chức năng thuộc phạm vi đang đánh giá và tạm ẩn phần chưa học. Mọi nhiệm vụ đều phải giải quyết được bằng kiến thức học viên đã có.

### 3.4. Before–After — Trải nghiệm giá trị của công cụ

| Thành phần | Câu hỏi khi thiết kế |
|---|---|
| Before · Pain Point | Với hệ thống hiện tại, công việc nào khó thực hiện và vì sao? |
| Action · Intervention | Học viên có thể áp dụng kiến thức nào để cải thiện hệ thống? |
| After · Impact | Nhiệm vụ tiếp theo cho thấy điều gì đã được cải thiện? |

Cho học viên trải nghiệm cả hai trạng thái trong cùng một Quiz. Họ có thể tự nhận ra sự khác biệt qua thời gian tìm kiếm, số lỗi, khả năng truy xuất thông tin hoặc mức độ tái lập kết quả. Không bắt buộc hiển thị bảng so sánh. Mô tả đúng khả năng của công cụ hiện có và tránh tạo trở ngại giả tạo.

### 3.5. Learning by Doing — Đánh giá qua hành động

Giao mục tiêu đủ rõ để đánh giá kết quả và dành cho học viên quyền lựa chọn cách làm. Chẳng hạn, yêu cầu họ giúp đồng nghiệp tìm lại cấu hình và kết quả của từng lần huấn luyện. Để học viên tự quyết định cần ghi nhận thông tin nào.

Tùy năng lực cần đánh giá, học viên có thể khám phá dữ liệu, so sánh Runs, cấu hình hệ thống, thao tác trên giao diện, viết code hoặc điều tra lỗi.

### 3.6. Decision & Consequences — Quyết định và hệ quả

Cho phép hành động của học viên thay đổi trạng thái hệ thống và ảnh hưởng đến nhiệm vụ sau. Phản hồi cần chỉ ra kết quả, nguyên nhân và cơ hội điều chỉnh. Chấp nhận nhiều phương án khi chúng cùng đáp ứng các yêu cầu nghiệp vụ và kỹ thuật.

## 4. Trải nghiệm trong một Quiz

```mermaid
flowchart TD
    A["Tiếp nhận nhiệm vụ"] --> B["Khám phá hiện trạng và trải nghiệm khó khăn"]
    B --> C["Nhận diện vấn đề"]
    C --> D["Áp dụng giải pháp"]
    D --> E["Thực hiện yêu cầu tiếp theo"]
    E --> F["Quan sát hệ quả và mức cải thiện"]
    F --> G["Đánh giá và phản hồi"]
    G --> H["Chuyển kết quả sang tình huống tiếp theo"]
```

Có thể gộp hoặc rút gọn các bước theo mục tiêu đánh giá.

### Ví dụ với MLflow Tracking

**Before.** Nhóm dùng DVC để quản lý dữ liệu và pipeline, còn kết quả thí nghiệm được lưu thủ công trong nhiều thư mục. Học viên cần tìm lần huấn luyện có Recall cao nhất trên dataset-v2 với FPR không quá 10% và truy xuất cấu hình tương ứng.

**Action.** Học viên tổ chức việc ghi nhận các lần huấn luyện mới để đồng nghiệp có thể tra cứu và so sánh kết quả. Họ tự chọn thông tin cần lưu và cách liên kết mỗi Run với phiên bản dữ liệu.

**After.** Trưởng nhóm giao lại nhiệm vụ trên một nhóm Runs mới có quy mô tương đương. Nếu đã ghi nhận đầy đủ thông tin, học viên có thể lọc, so sánh và truy xuất cấu hình. Nếu thiếu phiên bản dữ liệu, họ cần tìm thêm bằng chứng trước khi kết luận các kết quả có thể so sánh được.

Khó khăn ban đầu xuất phát từ cách nhóm lưu kết quả thủ công. Tình huống này giả định nhóm chưa dùng DVC Experiments.

## 5. Sự phát triển của dự án

**Trạng thái sau khi hoàn thành một tình huống là điểm xuất phát của tình huống tiếp theo.**

```mermaid
flowchart TD
    A["Pipeline huấn luyện ban đầu"] --> B["DVC · Quản lý phiên bản dữ liệu"]
    B --> C["MLflow Tracking · Quản lý thí nghiệm"]
    C --> D["MLflow Models · Đóng gói model"]
    D --> E["Model Registry · Quản lý phiên bản model"]
    E --> F["Model Lifecycle · Alias và rollback"]
    F --> G["Tracking Server · Cộng tác nhóm"]
    G --> H["Monitoring · Theo dõi hiệu suất"]
```

Sơ đồ thể hiện trình tự học dự kiến. Khi học viên đã chọn được một Run, yêu cầu bàn giao model cho nhóm backend có thể mở ra tình huống về đóng gói. Khi nhóm đã có nhiều model được đóng gói, nhu cầu truy xuất phiên bản và Run gốc dẫn sang Model Registry.

## 6. Năng lực cần đánh giá

| Năng lực | Bằng chứng có thể quan sát |
|---|---|
| Nhận diện vấn đề | Chỉ ra thông tin còn thiếu để tái lập kết quả |
| Phân tích dữ liệu | Kiểm tra điều kiện so sánh giữa các Runs |
| Lựa chọn công cụ | Chọn chức năng phù hợp với yêu cầu |
| Thực hiện giải pháp | Tạo ra kết quả có thể kiểm tra và sử dụng lại |
| Ra quyết định | Chọn phương án đáp ứng các ràng buộc nghiệp vụ |
| Đánh giá tác động | Xác định điều đã cải thiện và rủi ro còn lại |

## 7. Phạm vi ban đầu

Tập trung vào tính năng Interactive Quiz độc lập. Triển khai nội dung MLflow trước, kế thừa bối cảnh DVC của dự án Anomaly Detection và giữ khả năng mở rộng sang các chủ đề MLOps khác.

Chưa xây dựng toàn bộ LMS. Các quyết định về giao diện, logic phân nhánh, cách chấm điểm, công nghệ và mức độ sử dụng công cụ thật vẫn để mở.

## 8. Checklist thiết kế từng Case Study

- [ ] Tình huống có vai trò, mục tiêu và ràng buộc công việc rõ ràng không?
- [ ] Nhiệm vụ kế thừa kết quả nào từ tình huống trước?
- [ ] Học viên có thể hoàn thành nhiệm vụ bằng kiến thức đã học không?
- [ ] Học viên trực tiếp gặp khó khăn gì khi hệ thống chưa tích hợp công cụ?
- [ ] Học viên phải tự đưa ra quyết định hoặc thực hiện thao tác nào?
- [ ] Nhiệm vụ nào giúp học viên nhận ra giá trị sau khi áp dụng công cụ?
- [ ] Hành động của học viên ảnh hưởng thế nào đến kết quả hoặc nhiệm vụ sau?
- [ ] Có bằng chứng cụ thể để đánh giá năng lực mục tiêu không?

## 9. Thứ tự thiết kế tiếp theo

1. **UI/UX** — Bố cục, không gian làm việc và cách khám phá dữ liệu.
2. **Interaction Logic** — Trạng thái, điều kiện chuyển bước và phân nhánh.
3. **Assessment Logic** — Kiểm tra kết quả, chấm điểm, gợi ý và thử lại.
4. **Case Study Design** — Biên soạn tình huống và nhiệm vụ cụ thể cho MLflow.
