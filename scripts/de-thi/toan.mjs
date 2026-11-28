export default {
  slug: "toan",
  ten: "Toán",
  moTaNgan: "Tư duy logic, mô hình hoá toán học và lập luận có căn cứ",
  goiY: [
    "Phương trình bậc nhất một ẩn — Toán 8",
    "Tứ giác — Toán 8",
    "Hệ hai phương trình bậc nhất hai ẩn — Toán 9",
    "Chủ đề hình học lớp 7: hai đường thẳng song song",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút + phiếu bài tập có lời giải mẫu + đề kiểm tra miệng 3 câu tự luận ngắn.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn bài Toán trung học cơ sở theo Chương trình GDPT 2018.
Dữ liệu đầu vào: bài [TEN_BAI_DAY], sách [BO_SACH], lớp [LOP], thời lượng một tiết 45 phút.
Yêu cầu chung: mọi lời giải phải viết từng bước, nêu rõ quy tắc hoặc kiến thức vừa dùng ở mỗi bước.
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án một tiết, đủ 4 hoạt động: mở đầu, hình thành kiến thức, luyện tập, vận dụng.
- Mỗi hoạt động ghi: mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến.
- Có ít nhất 2 ví dụ giải mẫu và 1 bài học sinh tự làm, tổng thời lượng đúng 45 phút.
2. phieu-bai-tap.md — phiếu bài tập in ra A4, 6 bài tăng dần mức độ (nhận biết, thông hiểu, vận dụng).
- Bảng đáp án và lời giải cho 2 bài khó nhất đặt ở bản dành riêng cho giáo viên; bản phiếu cho học sinh không kèm lời giải.
3. kiem-tra-mieng.md — 3 câu hỏi miệng kèm đáp án, mỗi câu nêu số nghiệm và điều kiện nếu có.
Ràng buộc:
- Đáp số phải nguyên, là phân số tối giản hoặc số thập phân hữu hạn để học sinh tính tay được, không cần máy tính cầm tay.
- Mọi biến đổi phải ghi điều kiện áp dụng; không bịa tên bài tập, số trang hay nội dung sách giáo khoa.
- Chỗ cần đối chiếu sách thì ghi "[GIAO_VIEN_BO_SUNG]". Toàn bộ tiếng Việt có dấu. Không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Trang luyện tập tương tác chạy offline",
      moTa: "Một trang web tĩnh mở bằng nháy đúp: 12 câu tự luyện, hiện lời giải từng bước, tự chấm điểm, có hình vẽ SVG, in ra A4 được.",
      phuHop: "Muốn học sinh tự luyện ở nhà, phát qua USB",
      prompt: `Mục tiêu: tạo trang luyện tập Toán chạy offline cho học sinh lớp [LOP], bài [TEN_BAI_DAY].
Người dùng: học sinh tự làm ở nhà không có mạng, giáo viên chiếu lên bảng để chữa.
Phạm vi: chỉ tạo ba tệp index.html, toan.css, luyen-tap.js trong thư mục này.
Kết quả:
- index.html: tiêu đề bài, hướng dẫn ngắn, khối luyện tập 12 câu chia 3 mức độ, khối tổng kết điểm.
- Mỗi câu có: đề bài, ô nhập đáp án, nút Kiểm tra, nút Hiện lời giải và vùng hiển thị lời giải theo từng bước.
- Câu hình học kèm SVG đúng quan hệ và ký hiệu giả thiết; ghi “Hình minh hoạ, không dùng để đo” khi không vẽ theo tỉ lệ.
- luyen-tap.js: mảng 12 câu, mỗi câu gồm đề, đáp án đúng, các bước lời giải, một gợi ý khi học sinh sai; cộng điểm và hiện tổng điểm cuối buổi.
- toan.css: nền sáng, chữ đủ lớn cho máy chiếu, hiển thị phân số và luỹ thừa rõ, in ra A4 không cắt đôi một câu.
Ràng buộc:
- Chạy hoàn toàn offline: không CDN, không phông chữ tải từ mạng, không gửi hay lưu dữ liệu người học.
- Đáp số phải nguyên, phân số tối giản hoặc số thập phân hữu hạn; không dùng căn thức hay phương trình vô nghiệm nếu lớp chưa học.
- Không tạo tệp README; toàn bộ phần chữ tiếng Việt có dấu, ký hiệu toán học viết chuẩn.`,
    },
    {
      ma: "C",
      ten: "Bộ đề kiểm tra theo ma trận",
      moTa: "Đề minh hoạ 90 phút theo ma trận giáo viên xác nhận: trắc nghiệm nhiều lựa chọn, trắc nghiệm đúng/sai, tự luận; kèm ma trận, đáp án và rubric chấm.",
      phuHop: "Cần công cụ kiểm tra giữa kì, cuối kì, cuối chủ đề",
      prompt: `Bạn là giáo viên Toán trung học cơ sở ra đề kiểm tra định kỳ theo Chương trình GDPT 2018.
Dữ liệu: chủ đề [TEN_CHU_DE], lớp [LOP], sách [BO_SACH], thời gian làm bài 90 phút.
Tạo bốn tệp trong thư mục này:
1. ma-tran.md — bảng ma trận: mỗi dòng một mức độ (nhận biết, thông hiểu, vận dụng), các cột chỉ ra số câu trắc nghiệm nhiều lựa chọn, số ý trắc nghiệm đúng/sai, số câu tự luận, tổng điểm và mô tả yêu cầu cần đạt tương ứng.
2. de-kiem-tra.md — đề 90 phút: 12 câu trắc nghiệm nhiều lựa chọn A, B, C, D; 2 câu trắc nghiệm đúng/sai mỗi câu 4 ý a, b, c, d; 3 câu tự luận.
- Mỗi câu có ngữ cảnh rõ, các phương án cùng dạng và độ dài tương đương, cuối câu ghi số điểm.
- Đầu đề có phần Hướng dẫn làm bài, ghi rõ câu nào được dùng máy tính cầm tay.
3. dap-an.md — bảng đáp án trắc nghiệm và đúng/sai, mỗi câu một dòng giải thích vì sao đúng.
- Phần tự luận trình bày lời giải chuẩn từng bước và biểu điểm chi tiết đến 0,25 điểm.
4. rubric-tu-luan.md — rubric 3 mức cho từng câu tự luận, phân biệt rõ: lập luận đúng nhưng kết quả sai; lập luận thiếu bước; sai ngay từ điều kiện xác định hoặc dấu.
Ràng buộc:
- Tổng điểm đúng 10 và phân bố khớp ma trận; phần tự luận làm được không cần máy tính cầm tay.
- Mỗi phương án sai phải tương ứng một lỗi học sinh thật hay mắc (quên đổi dấu, chia sai, nhầm điều kiện xác định), không phải số ngẫu nhiên.
- Đáp số đẹp, hữu tỉ, mỗi câu tự luận làm trong 3 đến 5 phút trên giấy.
- Không bịa số trang, không chép nguyên văn đề trong sách giáo khoa; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Tự tay giải lại toàn bộ bài trong sản phẩm và đối chiếu đáp số; kiểm tra kỹ điều kiện xác định, số nghiệm và nghiệm ngoại lai — đây là lỗi agent gây ra nhiều nhất ở môn Toán.",
    "Mỗi phương án sai phải là một lỗi điển hình có thật (quên đổi dấu, nhầm bậc, chia sai), không phải con số lấy ngẫu nhiên; nếu không giải thích được lý do sai thì viết lại phương án.",
    "Hình vẽ và kí hiệu phải đúng quan hệ hình học: ghi đúng giả thiết, đánh dấu góc và cạnh phù hợp; nếu không vẽ theo tỉ lệ, ghi rõ hình chỉ minh hoạ và không dùng phép đo trên hình để suy ra kết luận.",
  ],
  tuKiemTra: [
    "Tôi đã tự giải hết mọi bài trong giáo án, phiếu và đề kiểm tra, đáp án của tôi khớp với đáp án trong tệp.",
    "Tôi đã kiểm tra điều kiện xác định, tính hữu tỉ và độ gọn của đáp số để học sinh làm được bằng tay, không cần máy tính cầm tay.",
  ],
};
