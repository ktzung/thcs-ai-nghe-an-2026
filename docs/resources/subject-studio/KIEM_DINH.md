# Kiểm định xưởng sản phẩm theo môn

Ngày kiểm tra: 27/11/2026. Phạm vi: 13 trang môn, một trang danh mục và phần tích hợp vào website học liệu.

## Bổ sung tệp Office và PDF · 28/11/2026

- 78 Word, 13 PowerPoint, 91 PDF; 325 trang/slide được dựng và rà soát trực quan. Sửa nguồn bị đẩy sang trang lẻ, giữ phần chấm với câu trả lời, chỉnh đồ thị Toán và ký hiệu ampe kế.
- 839 phép kiểm tệp đạt: gói Office nguyên vẹn, chữ/bảng chỉnh sửa được, công thức Toán OMML; 12 slide và ghi chú mỗi bài, bảng PowerPoint gốc ở slide 6; PDF đủ trang, không trang trắng, không placeholder chưa giải quyết; đề học sinh không có đáp án; đề cương sáng kiến nêu rõ chưa triển khai.
- 759 phép kiểm trình xem đạt trên 13 môn: sáu nhóm công việc, hai bản đề/đáp án, chuyển tới trang cuối/quay lại, liên kết Office/PDF đúng dung lượng, nút tải thực và năm chiều rộng 360/390/768/1024/1440 px. Không lỗi JavaScript, tài nguyên thiếu hoặc tràn ngang trong phạm vi kiểm tra.
- Chạy lại 823 phép kiểm kho công việc và 145 phép kiểm lab: đạt. Các prompt chỉnh sửa, tiến độ và sản phẩm tương tác cũ được giữ.
- 287 phép kiểm ngoại tuyến đạt: chặn mạng, mở trực tiếp 13 chuyên trang đã giải nén bằng `file://`, chuyển tới trang cuối của 91 tài liệu và kiểm tra tệp Office/PDF đủ dung lượng; kiểm tra tên ZIP tải thực.
- Gói ngoại tuyến có đủ 182 tệp Office/PDF, 325 ảnh xem trước và 13 ZIP từng môn. Hai gói cũ v1/v2 giữ nguyên; gói v2 lưu trước khi thêm Office.

Mã kiểm tra: `scripts/qa_office_samples.py`, `scripts/qa_office_viewer.mjs`. Đây là kiểm định tệp và chức năng, không phải dữ liệu về hiệu quả học tập.

## Bổ sung: công việc hằng ngày của giáo viên

- 78 bộ công việc trên 13 môn, mỗi bộ có Master Prompt, bản mẫu HTML/MD, hướng dẫn sáu bước và phép kiểm.
- 823 phép kiểm Playwright đã đạt: chọn đủ 6 nhóm mỗi môn; xem mẫu đã điền; prompt đúng nhóm việc; bước hướng dẫn; liên kết 312 tệp mẫu/prompt/hướng dẫn; ba thẻ trò chơi; storyboard đủ 8 trang; lưu tiến độ; ẩn/hiện đáp án giảng viên.
- Kiểm tra đổi chủ đề: gỡ mục tiêu và dữ liệu bài cũ khỏi đầu vào; prompt mới không trộn bảng giá Toán cũ vào bài Pythagore. Tệp tải trùng nội dung prompt đã chỉnh; khôi phục đúng sau khi tải lại; dữ liệu các môn tách riêng.
- Xưởng công thức Toán hiển thị bốn mẫu bằng KaTeX, chặn xuất khi lỗi cú pháp, xuất MathML kèm LaTeX và không cho URL hành động không được tin cậy.
- Các phần của kho công việc không tràn ngang toàn trang ở 360, 390, 768, 1024, 1440 px. Đã xem ảnh dựng của cả 13 kho và các mẫu điện thoại.
- Bản đề riêng kèm dữ kiện/ngữ liệu phù hợp môn. In thử đề Toán học sinh thành PDF: đủ sáu câu và không lộ phần đáp án giảng viên. Đề cương sáng kiến được kiểm tra có trạng thái chưa triển khai, không tự tạo kết quả.

Mã kiểm tra bổ sung: `scripts/qa_teacher_workspaces.mjs`. Các con số trên là số phép kiểm phần mềm, không phải số học viên hoặc minh chứng hiệu quả dạy học.

## Kiểm tra đã thực hiện

- 142 phép kiểm tự động bằng Chromium/Playwright: chức năng, ảnh tải và giải mã được, liên kết, tải bài làm, khôi phục phiếu theo môn, bố cục và chế độ in.
- 14 trang ở chiều rộng 360, 390, 768, 1024 và 1440 px: không phát hiện cuộn ngang toàn trang. Lưới nhạc và mê cung có vùng cuộn riêng để giữ kích thước thao tác.
- Mở trực tiếp gói đã giải nén bằng `file://`: cả 13 sản phẩm chạy, hình SVG hiện đúng, bài làm JSON tải được.
- In thử phiếu Toán thành PDF, kiểm tra văn bản tiếng Việt và nội dung bài làm trong PDF.
- Xem ảnh dựng của 13 giao diện sản phẩm và 14 phần đầu trang. Sửa lỗi ký tự XML của hình minh họa Âm nhạc, rồi kiểm tra lại việc giải mã ảnh.
- Kiểm tra toàn bộ liên kết nội bộ của các trang môn và cú pháp XML của 13 hình SVG; không phát hiện liên kết thiếu trong phạm vi này.

## Một số ca có kết quả đối chiếu độc lập

| Sản phẩm | Ca kiểm tra | Kết quả mong đợi đã đối chiếu |
|---|---|---|
| Toán | A = 12 + 5x, B = 24 + 3x | Giao tại 6 km; ở 8 km, A = 52 và B = 48 nghìn đồng |
| Toán | Cùng hệ số góc; cùng cả hai hệ số | Phân biệt song song và trùng nhau |
| KHTN | U = 6 V, hai điện trở 20 Ω | Dòng tổng nối tiếp 0,15 A, song song 0,60 A |
| Địa lí | 60 mm trên 1000 m², xây dựng 40% | Tổng 60 m³; chảy tràn 25,2 m³ theo hệ số giả định |
| Địa lí | Toàn bộ bề mặt xây dựng | Tổng chảy tràn + thấm + giữ lại bằng đầu vào |
| Tin học | Mê cung có đường | Số bước bằng thuật toán tham chiếu độc lập; đường không xuyên vật cản |
| Tin học | Chặn cả hai lối từ ô xuất phát | Dừng và thông báo không có đường |
| Công nghệ | Khung tam giác, 3 lớp, gia cường | 62 điểm chi phí, vượt ngân sách 22; mức thử hư cấu 23 điểm |
| Tiếng Anh | Hỏi lại giờ, rồi đổi địa điểm | Kết thúc với thứ Bảy, 10 giờ, thư viện; giữ các lượt chọn |
| Lịch sử | Trùng thẻ và thứ tự đúng | Báo trùng thẻ; đối chiếu đủ bốn mốc đúng nguồn |
| Âm nhạc | Thay một bước, đổi BPM, phát/dừng | Giữ đúng lưới 3×16, xuất trạng thái; âm thanh chỉ khởi động sau thao tác |
| Mĩ thuật | Ba bố cục, chữ chứa ký tự XML | Xuất SVG chỉnh sửa được; ký tự nhập được escape |
| HĐTN | Chọn phương án chậu thay thế và vượt giờ | Nhắc phương án thay thế; tính riêng chi phí và phút công việc |

## Giới hạn

Đây là kiểm định chức năng và trình bày trên môi trường Chromium của người biên soạn, chưa phải thử nghiệm hiệu quả học tập, chứng nhận tiếp cận đầy đủ hoặc kiểm tra mọi thiết bị/trình duyệt. Giáo viên cần thẩm định tính phù hợp với bài học, đặc biệt mục tiêu, khối lớp, ngữ liệu và điều kiện tổ chức. Công thức hoặc dữ liệu giả định được nêu trong từng sản phẩm; không dùng thay dữ liệu đo hay phần mềm chuyên ngành.

Mã kiểm tra tái sử dụng: `scripts/qa_subject_studios.mjs` trong repository. Các ảnh QA, dữ liệu thử và tệp sinh tạm không được đưa vào website công khai.
