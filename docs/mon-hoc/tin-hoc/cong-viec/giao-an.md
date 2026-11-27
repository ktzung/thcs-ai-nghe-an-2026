# Kế hoạch bài dạy minh họa · Tin học
## Chủ đề: Robot tìm đường · nhìn thấy BFS
Lớp 8–9 mở rộng · 45 phút. Mục tiêu cần được giáo viên đối chiếu bài và chương trình đang dạy.
## Mục tiêu và minh chứng
- Mô tả đầu vào, trạng thái và điều kiện dừng của một thuật toán.
- Theo dõi hàng đợi và đánh dấu ô đã thăm.
- Kiểm thử đường ngắn, ngõ cụt và đích không thể tới.
Minh chứng nộp: phiếu ba nhiệm vụ, kết quả thao tác hoặc bản vẽ, một ghi chú đã sửa gì và vì sao.
## Chuẩn bị
Giáo viên thử sản phẩm, kiểm tra nguồn và tham chiếu. Mỗi cặp có một thiết bị hoặc bộ giấy. Chuẩn bị: Dùng giấy ô vuông và thẻ tọa độ; một bạn làm bộ nhớ, một bạn thực thi giả mã.
## Chuỗi hoạt động
### Đoán và kiểm tra · 6 phút
Giáo viên: Đếm đường bằng tay; thống nhất bốn hướng và chi phí bằng nhau.
Học sinh: ghi dự đoán, thực hiện phần việc và để lại minh chứng. Giáo viên thu một mẫu để hỏi lại lý do.

### Theo vết · 14 phút
Giáo viên: Chạy từng bước, đối chiếu ô đang xét, hàng đợi và ô đã khám phá.
Học sinh: ghi dự đoán, thực hiện phần việc và để lại minh chứng. Giáo viên thu một mẫu để hỏi lại lý do.

### Phá bằng ca thử · 15 phút
Giáo viên: Các nhóm tạo ca ngõ cụt, ca không đường và ca nhiều đường ngắn.
Học sinh: ghi dự đoán, thực hiện phần việc và để lại minh chứng. Giáo viên thu một mẫu để hỏi lại lý do.

### Giải thích thuật toán · 10 phút
Giáo viên: Viết giả mã và lý do cần hàng đợi; nêu giới hạn khi có trọng số.
Học sinh: ghi dự đoán, thực hiện phần việc và để lại minh chứng. Giáo viên thu một mẫu để hỏi lại lý do.
## Phiếu thực hành
1. Vẽ mê cung nhỏ và dự đoán số bước trước khi chạy.
2. Ghi hàng đợi sau ba lần lấy một ô ra xử lý.
3. Tạo một ca không có đường; nêu điều kiện dừng và kết quả mong đợi.
## Điểm dừng đánh giá
- Đầu vào và quy tắc di chuyển rõ.
- Theo vết hàng đợi chính xác.
- Có ca kiểm thử và kết quả dự kiến.
- Giải thích đúng điều kiện đường ngắn.
Nếu chưa đạt, chỉ rõ minh chứng thiếu và cho sửa một bước trước khi tiếp tục. Phân biệt thao tác đúng với giải thích có căn cứ.
## Phân hóa
Hỗ trợ: Bắt đầu bằng lưới 3×3 trên giấy; dùng thẻ làm hàng đợi, xếp ô mới vào cuối.
Mở rộng: So sánh BFS với một chiến lược chỉ chọn ô gần đích; tìm mê cung làm chiến lược tham lam đi sai.
## Dự kiến ngộ nhận và cách xử lý
Ô vừa được khám phá không đồng nghĩa nằm trên đường cuối. BFS không bảo đảm tổng chi phí nhỏ nhất khi các cạnh có trọng số khác nhau.
Giáo viên yêu cầu chỉ lại chứng cứ hoặc thử một ca thay đổi điều kiện; không chỉ đọc đáp án.
## Ghi nhận sau tiết dạy
Ghi nhiệm vụ nào tạo được minh chứng, lỗi nào còn lặp lại và một điều sẽ điều chỉnh. Chưa có dữ liệu thực nghiệm ở bản mẫu này.