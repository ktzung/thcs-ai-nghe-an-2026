# Xưởng sản phẩm mẫu theo môn · Nghệ An 2026

[Mở danh mục 13 môn](../../mon-hoc/index.html) · [Tải bộ ngoại tuyến](Bo_san_pham_13_mon.zip)

Mỗi môn có một trang riêng, một sản phẩm tương tác đặc trưng và bộ dạy học đi kèm. Đây là ví dụ đã biên soạn để thực hành thiết kế, không phải một chương trình môn học đầy đủ hoặc công cụ đánh giá chuẩn hóa.

| Môn / phân môn | Sản phẩm tương tác | Minh chứng học sinh tạo |
|---|---|---|
| [Toán](../../mon-hoc/toan/index.html) | Đồ thị động hai phương án chi phí | Công thức, điểm giao, quyết định theo miền và đơn vị |
| [Ngữ văn](../../mon-hoc/ngu-van/index.html) | Bàn đọc chọn câu và ghi chứng cứ | Nhận định – bằng chứng – giải thích; cách đọc khác |
| [Tiếng Anh](../../mon-hoc/tieng-anh/index.html) | Hội thoại phân nhánh, hỏi lại và đổi địa điểm | Lịch hẹn đủ nơi/giờ và lượt nói giải quyết thông tin thiếu |
| [Khoa học tự nhiên](../../mon-hoc/khoa-hoc-tu-nhien/index.html) | Mạch DC lý tưởng nối tiếp/song song | Giả thuyết, biến kiểm soát và nhật ký U–R–I |
| [Lịch sử](../../mon-hoc/lich-su/index.html) | Sắp trình tự sự kiện và thẩm định khẳng định | Mốc thời gian có nguồn; kết luận không vượt chứng cứ |
| [Địa lí](../../mon-hoc/dia-li/index.html) | Cân bằng nước của lưu vực giả lập | So sánh kịch bản cùng điều kiện và giới hạn mô hình |
| [Tin học](../../mon-hoc/tin-hoc/index.html) | Robot tìm đường BFS từng bước | Hàng đợi, đường ít bước, ca không có đường |
| [Công nghệ](../../mon-hoc/cong-nghe/index.html) | Chọn cấu hình cầu giấy trong ngân sách | So sánh phương án, dữ liệu thử, kế hoạch kiểm chứng |
| [GDCD](../../mon-hoc/giao-duc-cong-dan/index.html) | Ba tình huống công dân số | Bên liên quan, quyết định có lý do và bước khắc phục |
| [Âm nhạc](../../mon-hoc/am-nhac/index.html) | Bàn tiết tấu 16 bước, ba âm sắc | Mẫu gốc, biến tấu một phách và giải thích bằng tai |
| [Mĩ thuật](../../mon-hoc/mi-thuat/index.html) | Ba bố cục poster, xuất SVG chỉnh sửa | Hai phương án và một lần sửa từ phản hồi người xem |
| [GDTC](../../mon-hoc/giao-duc-the-chat/index.html) | Ba tình huống bóng rổ 2 đấu 1 | Đọc vị trí, lựa chọn phối hợp và dấu hiệu quan sát |
| [HĐTN – Hướng nghiệp](../../mon-hoc/hoat-dong-trai-nghiem/index.html) | Dự án Góc xanh với hai giới hạn nguồn lực | Phân vai, phụ thuộc, dự phòng và phản tư có minh chứng |

## Tổ chức một lượt tập huấn theo nhóm bộ môn

1. Mở trang môn; tự làm nhiệm vụ xuất phát trước khi xem phần tham chiếu.
2. Thay một điều kiện và ghi lại sự thay đổi. Các môn dựa vào đối thoại hoặc chứng cứ cần nói rõ lý do lựa chọn.
3. Điền phiếu thực hành; tự kiểm từng tiêu chí, trao đổi với đồng nghiệp.
4. Tải bài làm JSON/TXT hoặc in phiếu, dùng hộp thoại trình duyệt để lưu PDF.
5. Điền bối cảnh thực tế vào Master Prompt; sao chép sang công cụ AI do giáo viên chọn.
6. Thẩm định bản mới bằng phép tính, nguồn, ca biên, ngộ nhận và tiêu chí của môn; sửa trước khi đưa vào lớp.

Các tệp `bo-day-hoc.md`, `phieu-hoc-tap.md`, `master-prompt.txt` trên từng trang là tài liệu văn bản có thể chỉnh sửa. Để lấy mã nguồn chỉnh sửa, tải ZIP và mở các tệp HTML/CSS/JavaScript bằng trình soạn thảo mã. Nội dung môn nằm trong `mon-hoc/assets/data.js`; hình SVG riêng theo môn; tương tác nằm trong `studio.js`.

## Ngoại tuyến và lưu bài làm

Giải nén toàn bộ ZIP, mở `BAT_DAU.html`. Không cần cài đặt hoặc API. Các đường dẫn nguồn bên ngoài và website khóa học cần mạng. Âm thanh tổng hợp chỉ phát sau thao tác chủ động. Trình duyệt có thể hạn chế lưu trên `file://`; hãy tải bài làm trước khi đóng trang. Để triển khai trong mạng nội bộ, có thể phục vụ cả thư mục bằng một HTTP server tĩnh.

Phiếu của mỗi môn có bản nháp riêng trên trình duyệt. Sản phẩm tương tác mở lại ở trạng thái mẫu; bài tải JSON chứa cả trạng thái tương tác tại thời điểm tải. Không có cơ chế nộp bài, chấm điểm hay đồng bộ lên máy chủ trong các trang sản phẩm này. Học sinh chủ động gửi tệp nếu giáo viên yêu cầu. Không nhập thông tin nhận diện học sinh.

## Thẩm định và nguồn

Khối lớp, mục tiêu và thời lượng là đề xuất, cần đối chiếu bài học và chương trình thực tế. Dữ liệu chi phí, thử tải, dự án và hệ số phân chia nước là hư cấu hoặc giả định, được ghi trên trang; không dùng cho dự báo hoặc thiết kế thực tế. Các thẻ lịch sử là diễn giải từ bài tổng thuật của Bảo tàng Lịch sử Quốc gia, không phải trích sử liệu đương thời. Ngữ liệu Văn và hội thoại Anh do bộ học liệu tự viết.

Nguồn chuyên môn được dẫn trực tiếp tại từng trang: Khan Academy, PhET/University of Colorado, British Council, Bảo tàng Lịch sử Quốc gia, USGS, Princeton Algorithms, UNESCO và National Gallery. Nguồn hỗ trợ nguyên lý hoặc đối chiếu; không chứng thực sản phẩm. Ảnh vector do bộ học liệu tự dựng. Font Be Vietnam Pro kèm giấy phép OFL trong gói.

Định hướng kế thừa [SHD-AI](https://diavn.github.io/research/shd-ai/?lang=vi#content): giữ hoạt động nhận thức, quyền phán đoán của giáo viên và minh chứng học tập trong trung tâm thiết kế. Không có đo lường tác động học tập của bộ mẫu này.
