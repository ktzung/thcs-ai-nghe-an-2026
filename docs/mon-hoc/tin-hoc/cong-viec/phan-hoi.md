# Ca phản hồi và phân hóa · Tin học
## Bài làm hư cấu để luyện phản hồi
“Mỗi bước chọn ô nhìn gần đích nhất. Vì thế luôn có đường ít bước nhất, kể cả khi có trọng số.”
Đây là câu trả lời tự biên soạn, không phải dữ liệu học sinh thật.
## Đọc minh chứng trước khi phản hồi
Điều quan sát được: bài đã chọn một kết luận nhưng có bước nhảy hoặc giả định chưa được kiểm tra. Giáo viên đối chiếu ngộ nhận cụ thể: Ô vừa được khám phá không đồng nghĩa nằm trên đường cuối. BFS không bảo đảm tổng chi phí nhỏ nhất khi các cạnh có trọng số khác nhau.
## Phản hồi theo ba nhịp
1. Nêu điểm đã có: “Em đã đưa ra một lựa chọn để chúng ta cùng kiểm tra.” Không khen điều kiến thức sai.
2. Chỉ chỗ cần xem lại: “Hãy đối chiếu nhận định của em với câu hỏi này: Vì sao phải đánh dấu đã thăm thay vì đưa một ô vào hàng đợi nhiều lần?”. Yêu cầu chỉ phép tính, câu nguồn, vị trí hoặc dữ liệu phù hợp môn.
3. Giao việc sửa: “Làm lại phần sau và viết một câu giải thích điều em đã đổi: Ghi hàng đợi sau ba lần lấy một ô ra xử lý.”. Chưa viết thay toàn bộ bài.
## Hai mức giàn đỡ cùng mục tiêu
- Cần hỗ trợ: Bắt đầu bằng lưới 3×3 trên giấy; dùng thẻ làm hàng đợi, xếp ô mới vào cuối.
- Đã làm được: So sánh BFS với một chiến lược chỉ chọn ô gần đích; tìm mê cung làm chiến lược tham lam đi sai.
## Mẫu tham chiếu sau khi học sinh đã sửa
BFS duyệt theo từng lớp khoảng cách. Trên lưới chỉ đi bốn hướng, mọi bước cùng chi phí, đường khôi phục theo ô cha có số bước nhỏ nhất. Có thể có nhiều đường ngắn tương đương.
## Kiểm tra lần sửa
- Đầu vào và quy tắc di chuyển rõ.
- Theo vết hàng đợi chính xác.
- Có ca kiểm thử và kết quả dự kiến.
- Giải thích đúng điều kiện đường ngắn.
Ghi minh chứng trước và sau của từng tiêu chí. Không suy đoán động cơ, danh tính tác giả hay kết luận gian lận từ cách viết; giáo viên quyết định phản hồi cuối cùng.