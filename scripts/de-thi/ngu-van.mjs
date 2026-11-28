export default {
  slug: "ngu-van",
  ten: "Ngữ văn",
  moTaNgan: "Đọc hiểu văn bản, tạo lập văn bản và năng lực thẩm mĩ",
  goiY: [
    "Đọc một truyện ngắn trong bộ sách đang dạy; cung cấp văn bản và yêu cầu cần đạt",
    "Đọc một bài thơ trữ tình trong bộ sách đang dạy; xác nhận đúng tác giả và văn bản",
    "Văn bản nghị luận lớp 8: một vấn đề xã hội mà lớp thầy cô quan tâm",
    "Thực hành tiếng Việt lớp 6: biện pháp tu từ trong một đoạn văn cụ thể",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút + 1 phiếu học tập in ra A4 + 3 câu hỏi kiểm tra miệng có đáp án.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn giáo án Ngữ văn trung học.
Ngữ liệu: văn bản [TEN_VAN_BAN], tác giả [TAC_GIA], sách [BO_SACH], lớp [LOP].
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án một tiết 45 phút, đủ 4 hoạt động: mở đầu, hình thành kiến thức, luyện tập, vận dụng; mỗi hoạt động ghi rõ mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến. Tổng đúng 45 phút.
2. phieu-hoc-tap.md — 1 phiếu học tập in ra A4, gồm 3 câu hỏi đọc hiểu tăng dần mức độ và 1 câu yêu cầu học sinh viết 5-7 dòng.
3. cau-hoi-mieng.md — 3 câu hỏi kiểm tra miệng kèm đáp án và gợi ý nhận xét.
Ràng buộc: bám sát đúng văn bản đã nêu; không bịa câu văn, câu thơ, năm sáng tác, bối cảnh lịch sử; chỗ nào cần sách giáo khoa mới biết thì ghi "[GIÁO VIÊN BỔ SUNG]". Toàn bộ tiếng Việt có dấu. Không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Trang học liệu chạy offline cho học sinh",
      moTa: "Một trang web tĩnh mở bằng nháy đúp: phần đọc 400-600 từ, 5 câu hỏi tự chấm điểm có phản hồi đúng/sai, 1 ô tự luận hiện gợi ý, in ra A4 được.",
      phuHop: "Muốn học sinh tự học ở nhà, phát qua USB",
      prompt: `Mục tiêu: tạo trang học liệu Ngữ văn tĩnh cho học sinh lớp [LOP], bài [TEN_BAI].
Phạm vi: chỉ tạo ba tệp index.html, hoc-lieu.css, bai-tap.js trong thư mục này.
Kết quả:
- index.html: ngữ liệu giáo viên cung cấp (ghi nguồn), kèm hướng dẫn đọc ngắn; nếu cần đoạn giới thiệu 400-600 từ thì ghi rõ đó là lời biên soạn, không phải nguyên tác, 5 câu hỏi trắc nghiệm có phản hồi đúng/sai ngay trên trang kèm giải thích một dòng, 1 ô tự luận ngắn hiện gợi ý khi bấm nút.
- hoc-lieu.css: chữ đủ lớn cho máy chiếu, nền sáng, tương phản cao, in ra A4 không bị cắt nội dung.
- bai-tap.js: chấm điểm tại chỗ, hiện tổng điểm, không gửi dữ liệu đi đâu.
Ràng buộc: chạy hoàn toàn offline, không CDN, không phông chữ tải từ mạng, không phân tích người dùng; tên tác giả và năm sáng tác theo đúng sách giáo khoa; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Ngân hàng câu hỏi theo ma trận",
      moTa: "20 câu trắc nghiệm cho một chủ đề Ngữ văn + ma trận mức độ + bảng đáp án có giải thích từng câu + biểu điểm.",
      phuHop: "Cần công cụ kiểm tra cuối tuần, cuối chủ đề",
      prompt: `Dựa trên văn bản [TEN_VAN_BAN] trong sách [BO_SACH], lớp [LOP], tạo bộ tệp theo cấu hình minh hoạ sau (giáo viên xác nhận ma trận trước khi tạo):
A. ma-tran.md — Ma trận đề: bảng 4 cột (mức độ, số câu, tỉ lệ %, mô tả năng lực) theo tỉ lệ 40% nhận biết, 30% thông hiểu, 20% vận dụng, 10% vận dụng cao.
B. de-20-cau.md — Bản học sinh, không chứa đáp án: 20 câu trắc nghiệm bốn lựa chọn A, B, C, D. Mỗi câu có ngữ cảnh ngắn tối đa 40 từ, bốn phương án cùng độ dài, ghi rõ mức độ.
C. dap-an-giao-vien.md — Bản riêng cho giáo viên: bảng 20 dòng gồm câu, đáp án, giải thích một câu và nêu lỗi học sinh hay mắc ở ba phương án còn lại.
D. Biểu điểm trong dap-an-giao-vien.md: mỗi câu 0,5 điểm, nêu cách làm tròn.
Ràng buộc: không trùng ý; không dùng phủ định kép; mỗi phương án sai phải là một lỗi sai phổ biến thật; mọi dẫn chứng lấy từ văn bản đã nêu, không bịa.`,
    },
  ],
  dacThu: [
    "Tên tác giả, năm sáng tác, thể loại và mọi câu trích dẫn phải khớp với sách giáo khoa. Agent hay bịa chi tiết văn học rất giống thật — đây là lỗi phổ biến nhất của môn Ngữ văn.",
    "Chép lại nguyên văn câu văn, câu thơ định trích dẫn và tự đối chiếu với sách trước khi đưa vào học liệu.",
    "Nếu chọn nhóm A, kiểm tra tổng thời lượng các hoạt động trong giáo án đúng bằng 45 phút; hoạt động nào không có sản phẩm dự kiến thì cắt bỏ.",
  ],
  tuKiemTra: [
    "Tôi đã đối chiếu tên tác giả, năm sáng tác, thể loại và mọi câu trích dẫn với sách giáo khoa.",
    "Tôi đã tự làm toàn bộ câu hỏi trong nhóm sản phẩm đã chọn; với câu hỏi mở, đã kiểm tra khả năng chấp nhận các cách hiểu có căn cứ.",
  ],
};
