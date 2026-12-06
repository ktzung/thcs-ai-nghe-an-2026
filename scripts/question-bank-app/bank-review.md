# Rà soát ngân hàng minh họa đa môn · 06/12/2026

## Phạm vi

`docs/ngan-hang-cau-hoi/bank.json` là bộ **180 câu tự biên soạn** để thực hành ứng dụng ngân hàng câu hỏi. Có sáu profile, mỗi profile hai chủ đề và đúng 30 câu. Nội dung không được gán cho một bộ SGK, tác giả văn học, văn bản pháp luật hoặc nghiên cứu có thật.

| Profile ID | Hiển thị | Chủ đề 1 | Chủ đề 2 | TN | TL |
| --- | --- | --- | --- | ---: | ---: |
| `toan-th-5` | Toán · Tiểu học · 5 | Phân số và số thập phân | Đo lường và hình học | 20 | 10 |
| `ngu-van-thcs-8` | Ngữ văn · THCS · 8 | Đọc hiểu ngữ liệu tự biên soạn | Tiếng Việt và viết đoạn | 20 | 10 |
| `khtn-thcs-6` | Khoa học tự nhiên · THCS · 6 | Chất, hỗn hợp và chuyển thể | Tế bào và thế giới sống | 20 | 10 |
| `tieng-anh-thpt-10` | Tiếng Anh · THPT · 10 | Everyday life and community | Learning and clear communication | 20 | 10 |
| `tin-hoc-thpt-10` | Tin học · THPT · 10 | Thông tin, dữ liệu và an toàn số | Thuật toán và kiểm thử | 20 | 10 |
| `gv-mam-non` | Nghiệp vụ Mầm non · Mầm non · Giáo viên | Quan sát và hỗ trợ trẻ qua chơi | Tổ chức hoạt động và phối hợp gia đình | 20 | 10 |

Profile Mầm non đánh giá **cách phân tích và quyết định chuyên môn của giáo viên**. Không chuyển các câu hỏi, đáp án hoặc rubric này thành bài thi viết tính điểm, xếp hạng hay chẩn đoán trẻ.

## Kiểm tra ma trận và schema

Mỗi chủ đề có đúng cấu hình sau, không bù trừ số lượng giữa hai chủ đề:

| Loại | NB | TH | VD | Tổng/chủ đề |
| --- | ---: | ---: | ---: | ---: |
| TN | 4 | 3 | 3 | 10 |
| TL | 1 | 2 | 2 | 5 |
| Tổng | 5 | 5 | 5 | 15 |

Kết quả kiểm cấu trúc:

- `schemaVersion = 1`; sáu profile, 12 chủ đề, **180 ID và 180 câu dẫn khác nhau**.
- Tổng **120 TN + 60 TL**, gồm **60 NB + 60 TH + 60 VD**; đủ 72 ô loại × mức độ của 12 chủ đề.
- Mỗi TN có bốn phương án khác nhau, một `correctIndex` hợp lệ; `answer` khớp chính xác phương án ở chỉ số đó. Vị trí đúng 0/1/2/3 có **30 câu mỗi vị trí**.
- Mỗi TL có `options: []`, `correctIndex: null`, đáp án hướng dẫn, giải thích và ba tiêu chí riêng; mỗi tiêu chí `weight: 1`. Tổng **180 tiêu chí**, không dùng một rubric chung cho mọi nhiệm vụ.
- Mọi câu dùng đúng nguồn: “Tự biên soạn để thực hành; giáo viên đối chiếu mục tiêu trước khi dùng.”
- `reviewStatus: reviewed`, `archived: false`, `revision: 1`, `updatedAt: 2026-12-06T00:00:00Z` nhất quán.
- `profile.id`, `subjectKey` và các ID dùng ASCII; `topicId` có tiền tố profile tương ứng. `subject`, `level` là nhãn hiển thị tiếng Việt; `grade` là chuỗi, riêng Mầm non dùng “Giáo viên”.

## Rà đáp án và nội dung

Đã đọc lại các câu dẫn–đáp án, đối chiếu phương án nhiễu và rubric. Các phép tính số học, đổi đơn vị, thể tích, dung lượng và lần theo giả mã được tính lại độc lập. Kiểm phân số phát hiện hai cặp nhiễu có giá trị tương đương; đã thay để bốn phương án phân biệt cả về giá trị trong những câu này.

| Mảng kiểm | Điểm đã xử lý |
| --- | --- |
| Toán | Phân biệt phần đã dùng/phần còn lại; quy đồng trước khi trừ; đổi diện tích theo hai chiều; chiều cao cột nước khác chiều cao bể; chu vi khác diện tích. Các giả định bỏ hao hụt hoặc dùng kích thước trong lòng hộp được ghi ngay câu. |
| Ngữ văn | Ngữ liệu cần đọc có trong chính câu, đều tự viết. TN yêu cầu bám chi tiết; TL mở chấp nhận cách diễn đạt/nhận xét khác khi có bằng chứng. Không ép đoán động cơ nhân vật thành sự thật đã kể. |
| KHTN | Phân biệt hòa tan với mất chất, thể khí với làn trắng nhìn thấy, màng với thành tế bào; không khẳng định mọi tế bào thực vật có lục lạp. Thử nghiệm phân biệt dự đoán, quan sát, biến kiểm soát và giới hạn kết luận. |
| Tiếng Anh | Giữ phạm vi câu đọc; không biến sở thích thành hiệu quả học tập. Câu so sánh chiều cao cho phép đồng hạng. Bài viết có ràng buộc thời gian/từ và rubric đánh giá nội dung, ngôn ngữ, sự phù hợp. |
| Tin học | Kiến thức nền không phụ thuộc giao diện/phiên bản công cụ. Giả mã định nghĩa phép gán; kiểm ranh giới `>`/`≥`, dữ liệu âm, 0, danh sách không rỗng, khởi tạo biến và giá trị sau gán. Phân biệt bit/byte, dữ liệu với ngữ cảnh, bản sao với nơi sao lưu độc lập. |
| Nghiệp vụ Mầm non | Quan sát hành vi thay gán nhãn; xem nhiều bối cảnh; hỗ trợ vừa đủ; đa dạng cách biểu đạt; phối hợp gia đình, an toàn vật liệu và tối thiểu hóa dữ liệu. Rubric chấm lập luận/kế hoạch của giáo viên, không chấm trẻ. |

Câu KHTN về tách hỗn hợp là tình huống chọn nguyên tắc; nếu tổ chức thực nghiệm phải theo điều kiện và hướng dẫn an toàn của giáo viên. Không khuyến khích nếm/ngửi sát mẫu nấm không rõ. Phần nước sau lọc cát không được mô tả thành nước uống đã an toàn.

## Giới hạn sử dụng

Đây là ngân hàng mẫu phục vụ thử quy trình lưu, lọc, lập ma trận, tạo đề và rà chất lượng. Không tuyên bố đã chuẩn hóa, được thẩm định độc lập bởi giáo viên từng môn, khớp một bộ SGK cụ thể hoặc đo được hiệu quả học tập. Nhãn NB/TH/VD là phân loại thiết kế; cần đối chiếu mục tiêu và điều kiện học sinh trước khi dùng chính thức.

Rubric TL là hướng dẫn chấm có ba trọng số bằng nhau, không tự động biến thành điểm cuối cùng của đề. Các câu mở cần người chấm đọc bài, chấp nhận phương án tương đương hợp lý và hiệu chỉnh mô tả mức theo kế hoạch đánh giá.

JSON có đáp án và rubric để minh họa ứng dụng phía trình duyệt; không phải cơ chế phân phối đề thi bí mật. Không có dữ liệu học sinh thật, số hiệu luật, tính năng AI mới hoặc nguồn SGK giả. Không thực hiện Git, xuất bản hay thay runtime trong phạm vi biên soạn này.
