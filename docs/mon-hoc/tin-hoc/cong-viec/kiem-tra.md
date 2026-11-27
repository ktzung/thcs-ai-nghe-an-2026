# Phiếu kiểm tra minh họa · Tin học
## Phạm vi và cách dùng
Chủ đề: Robot tìm đường · nhìn thấy BFS. Phiếu nhỏ minh họa thang 10 điểm, không phải đề thi chuẩn hóa hoặc đề kiểm tra định kỳ đã thẩm định. Giáo viên chốt mục tiêu, thời lượng và yêu cầu riêng của đơn vị trước khi dùng.
## Ngữ liệu và dữ kiện được cung cấp
Lưới 6 hàng × 8 cột, tọa độ (hàng,cột) tính từ 1. S = (1,1), đích = (6,8). Tường: (1,3),(2,3),(3,3),(4,3),(4,5),(5,5),(6,2). Robot đi phải–xuống–trái–lên nếu ô hợp lệ; không đi chéo; mỗi bước cùng chi phí. Dùng lab hoặc vẽ giấy. Có thể tạo một ca thử mới theo câu hỏi, cần ghi rõ dữ kiện của ca đó.
## Ma trận thiết kế nhỏ
- Câu 1–3: ba câu lựa chọn, tổng 3 điểm; kiểm tra khái niệm và tình huống ngắn.
- Câu 4: nhiệm vụ đầu của phiếu thực hành, 2 điểm; yêu cầu minh chứng.
- Câu 5: nhiệm vụ thứ hai, 2 điểm; yêu cầu kiểm tra hoặc giải thích.
- Câu 6: nhiệm vụ chuyển giao, 3 điểm; kết luận có lý do và giới hạn.
Các dòng này mô tả thiết kế mẫu, không gán tỷ lệ bắt buộc hay mã chỉ báo chính thức.
## Bản câu hỏi
### Câu 1 · 1 điểm
BFS lấy ô nào ra xử lý tiếp?
A. Ô vào hàng đợi sớm nhất
B. Ô gần đích nhất theo mắt nhìn
C. Ô được chọn ngẫu nhiên

### Câu 2 · 1 điểm
Vì sao đánh dấu ô đã khám phá?
A. Để ô đó không xuất hiện trong đường cuối
B. Để tránh thêm lại cùng một ô nhiều lần
C. Để tăng chi phí đi qua ô

### Câu 3 · 1 điểm
BFS bảo đảm đường có số bước ít nhất trong điều kiện nào của mẫu?
A. Bốn hướng, mọi bước cùng chi phí
B. Mọi mạng có trọng số bất kỳ
C. Chỉ khi đi được theo đường thẳng

## Phần tự luận / thực hành · 7 điểm

### Câu 4 · 2 điểm
Vẽ mê cung nhỏ và dự đoán số bước trước khi chạy.

### Câu 5 · 2 điểm
Ghi hàng đợi sau ba lần lấy một ô ra xử lý.

### Câu 6 · 3 điểm
Tạo một ca không có đường; nêu điều kiện dừng và kết quả mong đợi.

## Đáp án và hướng dẫn chấm (tách khỏi bản phát học sinh)

- Câu 1: A. Hàng đợi FIFO là cơ chế duyệt theo lớp khoảng cách.

- Câu 2: B. Dấu đã khám phá tránh lặp và giúp lưu ô cha một cách nhất quán.

- Câu 3: A. Tính tối ưu số bước dựa trên các cạnh có cùng chi phí; không suy rộng sang trọng số khác nhau.

- Câu 4: 1 điểm cho minh chứng phù hợp nhiệm vụ; 1 điểm cho giải thích có căn cứ. Đối chiếu: Đầu vào và quy tắc di chuyển rõ.

- Câu 5: 1 điểm cho thao tác/lập luận đúng; 1 điểm cho bước kiểm tra. Đối chiếu: Theo vết hàng đợi chính xác.

- Câu 6: 1 điểm cho đề xuất hoặc kết luận; 1 điểm cho lý do; 1 điểm cho điều kiện/giới hạn hoặc cách tự sửa. Đối chiếu: Có ca kiểm thử và kết quả dự kiến.


## Tham chiếu nội dung cho giáo viên
BFS duyệt theo từng lớp khoảng cách. Trên lưới chỉ đi bốn hướng, mọi bước cùng chi phí, đường khôi phục theo ô cha có số bước nhỏ nhất. Có thể có nhiều đường ngắn tương đương.


## Lưu ý thẩm định
BFS là nội dung mở rộng tùy lớp. Quy tắc bốn hướng, không đi chéo, không trọng số được ghi rõ.