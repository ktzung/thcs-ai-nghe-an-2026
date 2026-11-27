# Tin học · Robot tìm đường · nhìn thấy BFS

Xây mê cung, chạy từng bước tìm kiếm theo chiều rộng và nhìn hàng đợi thay đổi. Từ một kết quả đúng, quay lại giải thích vì sao thuật toán tìm được đường ít bước nhất.

Lớp 8–9 mở rộng · 45 phút · Khối lớp chỉ là gợi ý, cần đối chiếu bài dạy.

## Nhiệm vụ
Robot chỉ đi ngang hoặc dọc, mỗi bước có cùng chi phí. Khi có vật cản, làm sao tìm một đường ít bước nhất và nhận ra khi không có đường?

## Mục tiêu minh họa
- Mô tả đầu vào, trạng thái và điều kiện dừng của một thuật toán.
- Theo dõi hàng đợi và đánh dấu ô đã thăm.
- Kiểm thử đường ngắn, ngõ cụt và đích không thể tới.

## Tổ chức
- Đoán và kiểm tra · 6 phút — Đếm đường bằng tay; thống nhất bốn hướng và chi phí bằng nhau.
- Theo vết · 14 phút — Chạy từng bước, đối chiếu ô đang xét, hàng đợi và ô đã khám phá.
- Phá bằng ca thử · 15 phút — Các nhóm tạo ca ngõ cụt, ca không đường và ca nhiều đường ngắn.
- Giải thích thuật toán · 10 phút — Viết giả mã và lý do cần hàng đợi; nêu giới hạn khi có trọng số.

## Phiếu học tập
- Vẽ mê cung nhỏ và dự đoán số bước trước khi chạy.
- Ghi hàng đợi sau ba lần lấy một ô ra xử lý.
- Tạo một ca không có đường; nêu điều kiện dừng và kết quả mong đợi.

## Câu hỏi gợi mở
- Vì sao phải đánh dấu đã thăm thay vì đưa một ô vào hàng đợi nhiều lần?
- Thay thứ tự các hướng có thể làm đổi đường trả về mà vẫn ít bước nhất không?
- Nếu mỗi ô có chi phí khác nhau, lập luận về BFS còn đúng không?

## Tiêu chí quan sát
- Đầu vào và quy tắc di chuyển rõ.
- Theo vết hàng đợi chính xác.
- Có ca kiểm thử và kết quả dự kiến.
- Giải thích đúng điều kiện đường ngắn.

## Tham chiếu cho giáo viên
BFS duyệt theo từng lớp khoảng cách. Trên lưới chỉ đi bốn hướng, mọi bước cùng chi phí, đường khôi phục theo ô cha có số bước nhỏ nhất. Có thể có nhiều đường ngắn tương đương.

## Ngộ nhận cần xử lý
Ô vừa được khám phá không đồng nghĩa nằm trên đường cuối. BFS không bảo đảm tổng chi phí nhỏ nhất khi các cạnh có trọng số khác nhau.

## Hỗ trợ
Bắt đầu bằng lưới 3×3 trên giấy; dùng thẻ làm hàng đợi, xếp ô mới vào cuối.

## Mở rộng
So sánh BFS với một chiến lược chỉ chọn ô gần đích; tìm mê cung làm chiến lược tham lam đi sai.

## Phương án giấy
Dùng giấy ô vuông và thẻ tọa độ; một bạn làm bộ nhớ, một bạn thực thi giả mã.

## Thẩm định
BFS là nội dung mở rộng tùy lớp. Quy tắc bốn hướng, không đi chéo, không trọng số được ghi rõ.

## Nguồn tham khảo
- Princeton · breadth-first search: https://algs4.cs.princeton.edu/41graph/

Ngữ liệu và hình tự biên soạn; dữ liệu giả định được ghi rõ. Không có dữ liệu học sinh thật. Các điều khiển chạy theo quy tắc, không gọi mô hình AI.

## Master Prompt
VAI TRÒ
Bạn hỗ trợ giáo viên THCS thiết kế học liệu Tin học. Giáo viên quyết định mục tiêu và thẩm định trước khi sử dụng.

NHIỆM VỤ
Phát triển biến thể của sản phẩm “Robot tìm đường · nhìn thấy BFS”.
Bối cảnh mẫu: Robot chỉ đi ngang hoặc dọc, mỗi bước có cùng chi phí. Khi có vật cản, làm sao tìm một đường ít bước nhất và nhận ra khi không có đường?
Khối/lớp tham khảo: Lớp 8–9 mở rộng; thời lượng: 45 phút. Đây là mục tiêu minh họa, cần đối chiếu chương trình và bài đang dạy.

DỮ KIỆN TÔI SẼ CUNG CẤP
[Khối lớp, bài học, yêu cầu cần đạt đã đối chiếu, điều học sinh đã biết, thiết bị, nguồn ngữ liệu được phép sử dụng, nhu cầu hỗ trợ]. Nếu thiếu dữ kiện then chốt, hãy hỏi; không tự bịa nguồn hoặc số liệu.

ĐẦU RA CẦN CÓ
1. Nhiệm vụ buộc học sinh suy nghĩ và minh chứng quan sát được.
2. Sản phẩm tương tác hoàn chỉnh bằng HTML/CSS/JS tự chứa khi phù hợp, có nhãn điều khiển, bàn phím, bố cục điện thoại và không cần API.
3. Ngữ liệu/dữ liệu mẫu được gắn nhãn, lời giải hoặc mẫu phản hồi để giáo viên kiểm tra độc lập.
4. Ba ca thử gồm ca thông thường, ca biên và ca dễ hiểu sai, ghi kết quả mong đợi.
5. Kịch bản tổ chức lớp, phiếu học tập, tiêu chí đánh giá theo hành vi, phân hóa và bản giấy.

RÀNG BUỘC RIÊNG
Không dùng khoảng cách thẳng để khẳng định tối ưu. Trả về đường, số bước và dấu vết hàng đợi; có ca không đường, nhiều đường, vật cản sát đích.
Học sinh dự đoán, thao tác, giải thích và sửa sản phẩm; AI không làm thay toàn bộ tư duy. Không thu dữ liệu nhận diện. Không gọi dịch vụ hoặc cài theo dõi ngầm.

NGHIỆM THU
BFS là nội dung mở rộng tùy lớp. Quy tắc bốn hướng, không đi chéo, không trọng số được ghi rõ.
Phân biệt điều đã kiểm tra với điều cần giáo viên kiểm chứng. Không tuyên bố hiệu quả học tập khi chưa đo.
