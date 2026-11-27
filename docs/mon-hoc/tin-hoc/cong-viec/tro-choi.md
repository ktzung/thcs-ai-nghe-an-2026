# Trò chơi · Ba thẻ thử thách Tin học
## Mục đích
Làm rõ một quyết định và giải thích ngộ nhận trong chủ đề “Robot tìm đường · nhìn thấy BFS”.
## Tổ chức
Nhóm 3–4 người; một người đọc, một người chọn, một người yêu cầu bằng chứng, đổi vai mỗi thẻ. Thời lượng gợi ý 10–12 phút. Có thể bấm ba thẻ ngay trong chuyên trang hoặc dùng giấy.
## Luật
Mỗi lượt: đọc câu → thống nhất lựa chọn → giải thích trước khi mở phản hồi → sửa lời giải. Ghi 1 điểm lựa chọn và 1 điểm giải thích có căn cứ cho mỗi thẻ; điểm trò chơi không quy đổi thành điểm kiểm tra. Chấp nhận cách diễn đạt khác nếu đúng kiến thức.
## Ba thẻ và phản hồi cho người điều phối
### Thẻ 1
BFS lấy ô nào ra xử lý tiếp?
A. Ô vào hàng đợi sớm nhất
B. Ô gần đích nhất theo mắt nhìn
C. Ô được chọn ngẫu nhiên
Đáp án tham chiếu: A.
Vì sao: Hàng đợi FIFO là cơ chế duyệt theo lớp khoảng cách.

### Thẻ 2
Vì sao đánh dấu ô đã khám phá?
A. Để ô đó không xuất hiện trong đường cuối
B. Để tránh thêm lại cùng một ô nhiều lần
C. Để tăng chi phí đi qua ô
Đáp án tham chiếu: B.
Vì sao: Dấu đã khám phá tránh lặp và giúp lưu ô cha một cách nhất quán.

### Thẻ 3
BFS bảo đảm đường có số bước ít nhất trong điều kiện nào của mẫu?
A. Bốn hướng, mọi bước cùng chi phí
B. Mọi mạng có trọng số bất kỳ
C. Chỉ khi đi được theo đường thẳng
Đáp án tham chiếu: A.
Vì sao: Tính tối ưu số bước dựa trên các cạnh có cùng chi phí; không suy rộng sang trọng số khác nhau.
## Lượt chuyển giao
Nhóm tự tạo thẻ thứ tư dựa trên câu hỏi “Nếu mỗi ô có chi phí khác nhau, lập luận về BFS còn đúng không?”. Nhóm khác thử và tìm một cách hiểu sai có thể xảy ra.
## Nghiệm thu
Mọi phương án sai có lý do; lời giải được kiểm tra độc lập; không dùng mẹo chữ thay kiến thức; thử với một nhóm trước khi triển khai cả lớp.