export default {
  slug: "tin-hoc",
  ten: "Tin học",
  moTaNgan: "Giải quyết vấn đề bằng máy tính, thao tác phần mềm và công dân số",
  goiY: [
    "Tin học 7: Làm quen với bảng tính điện tử",
    "Bài thực hành bảng tính: sắp xếp, lọc dữ liệu và biểu đồ theo chương trình lớp đang dạy",
    "Bài thực hành cấu trúc rẽ nhánh bằng ngôn ngữ lập trình đang dùng tại trường",
    "Chủ đề ứng dụng trí tuệ nhân tạo phù hợp kế hoạch giáo dục của trường",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án thực hành 45 phút chia 3 mức nhiệm vụ + phiếu học tập in A4 + 3 câu hỏi miệng về lỗi thường gặp.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là giáo viên Tin học trung học cơ sở soạn một tiết thực hành theo Chương trình GDPT 2018.
Đầu vào: bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], phòng máy có [SO_MAY] máy, phần mềm [PHIEN_BAN_PHAN_MEM].
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án 45 phút đủ 4 hoạt động: mở đầu, giáo viên thao tác mẫu, học sinh thực hành, báo cáo và tổng kết.
   Mỗi hoạt động ghi mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến.
   Phần thực hành chia 3 mức nhiệm vụ cho học sinh làm nhanh, học sinh làm vừa và học sinh cần hỗ trợ.
2. phieu-hoc-tap.md — phiếu học tập in ra A4 gồm: bảng ghi lại từng thao tác theo đúng thứ tự, hai chỗ để vẽ hoặc dán ảnh chụp màn hình, ba câu hỏi tự kiểm tra kết quả sau khi làm xong.
3. cau-hoi-mieng.md — 3 câu hỏi kiểm tra miệng kèm đáp án, ưu tiên hỏi về lỗi học sinh hay mắc khi thao tác.
Ràng buộc: tên lệnh, tên nút, đường dẫn menu phải khớp đúng [PHIEN_BAN_PHAN_MEM] trong phòng máy; không chắc thì ghi [GIAO_VIEN_KIEM_TRA_TEN_NUT]; ví dụ và dữ liệu minh hoạ phải là dữ liệu giả, không dùng họ tên, ngày sinh, số điện thoại hay số căn cước của người thật; tổng thời lượng đúng 45 phút; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Bài luyện thao tác có tự chấm",
      moTa: "Ứng dụng web tĩnh mở bằng nháy đúp: 8 nhiệm vụ tăng dần độ khó, máy chấm và giải thích ngay, lưu tiến độ trên máy, in được ra A4.",
      phuHop: "Muốn học sinh tự luyện ở nhà trên máy, không cần mạng",
      prompt: `Mục tiêu: tạo ứng dụng "Luyện tập Tin học" chạy hoàn toàn offline cho lớp [LOP], bài [TEN_BAI_DAY]. Học sinh mở bằng cách nháy đúp tệp index.html, không cần mạng và không cần cài thêm phần mềm.
Phạm vi: chỉ tạo bốn tệp index.html, luyen-tap.css, luyen-tap.js, du-lieu-mau.csv trong thư mục này.
Kết quả:
- index.html: 8 nhiệm vụ luyện tập tăng dần độ khó, mỗi nhiệm vụ có mô tả 2-3 dòng, ô nhập đáp án (công thức, tên lệnh, kết quả hoặc thứ tự thao tác), nút Kiểm tra, nút Xem gợi ý chỉ hiện sau hai lần sai, bảng tổng điểm và thanh tiến độ ở cuối trang.
- luyen-tap.js: bộ chấm tự động, chấp nhận biến thể viết hoa viết thường, dấu bằng có hay không có ở đầu, dấu cách thừa; hiện phản hồi đúng hoặc sai kèm một dòng chỉ rõ chỗ sai; lưu điểm vào bộ nhớ máy để hôm sau làm tiếp.
- du-lieu-mau.csv: bảng dữ liệu giả 20 dòng, có cột ngày, cột số và cột văn bản để học sinh dùng khi luyện trên phần mềm bảng tính.
- luyen-tap.css: nền sáng, chữ đủ lớn, có @media print để in phiếu luyện ra A4.
Ràng buộc: chạy offline tuyệt đối, không CDN, không tải phông chữ hay ảnh từ mạng, không gửi dữ liệu của học sinh đi bất cứ đâu; mọi đáp án trong bộ chấm phải kiểm chứng được bằng tay; dữ liệu mẫu là dữ liệu giả; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Đề kiểm tra kèm ma trận, đáp án và rubric",
      moTa: "Ma trận 4 mức độ tách lí thuyết và thực hành + đề 15 câu trắc nghiệm và 3 bài thực hành trên máy + đáp án theo điểm chấm + rubric.",
      phuHop: "Cần bộ công cụ kiểm tra giữa học kì, cuối chủ đề",
      prompt: `Dựa trên bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], phần mềm [PHIEN_BAN_PHAN_MEM], tạo bộ công cụ kiểm tra đánh giá gồm 4 tệp trong thư mục này:
1. ma-tran.md — ma trận đề 4 mức độ: nhận biết 40%, thông hiểu 30%, vận dụng 20%, vận dụng cao 10%; tách riêng mạch lí thuyết và mạch thực hành, mỗi ô ghi số câu và điểm.
2. de-kiem-tra.md — đề gồm hai phần, mỗi câu và mỗi ý đều ghi rõ mức độ và điểm.
   Phần I: 15 câu trắc nghiệm bốn lựa chọn A, B, C, D về khái niệm, thành phần máy, thao tác phần mềm, an toàn số và bản quyền.
   Phần II: 3 bài thực hành trên máy, mỗi bài nêu tệp dữ liệu cho sẵn, yêu cầu tách theo từng ý nhỏ và kết quả cuối cùng nhìn thấy được trên màn hình.
3. dap-an.md — bảng đáp án trắc nghiệm kèm giải thích một dòng cho mỗi phương án sai; phần thực hành viết theo danh sách điểm kiểm: mỗi thao tác đúng được bao nhiêu điểm và giáo viên nhìn gì để xác nhận thao tác đó đã làm.
4. rubric.md — rubric 4 mức cho phần thực hành: tạo ra sản phẩm chạy được, thao tác đúng thứ tự và an toàn dữ liệu, biết tự phát hiện và sửa lỗi, trình bày cùng thời gian hoàn thành.
Ràng buộc: mọi công thức, đoạn mã và tên lệnh trong đề phải đúng cú pháp của [PHIEN_BAN_PHAN_MEM] và giáo viên gõ lại chạy được thật; ba phương án sai phải là lỗi người mới hay mắc; dữ liệu trong bài thực hành là dữ liệu giả; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
  ],
  dacThu: [
    "Mọi đoạn mã, công thức và tên lệnh trong sản phẩm phải chạy được thật. Giáo viên phải tự gõ lại từng dòng trên đúng máy và đúng phiên bản phần mềm của phòng thực hành, vì agent hay viết cú pháp đúng của phiên bản khác hoặc của ngôn ngữ khác.",
    "Hướng dẫn thao tác phải khớp giao diện phần mềm nhà trường đang dùng: tên nút, vị trí menu, số cột và tên dải lệnh. Agent thường mô tả theo giao diện trực tuyến hoặc theo hệ điều hành khác với máy trong phòng.",
    "Học sinh nộp bài trên máy nên sản phẩm phải nêu rõ cách chống sao chép kết quả, cách lưu tệp đúng thư mục và đúng định dạng được chấm. Kiểm tra kỹ dữ liệu mẫu không chứa thông tin cá nhân thật.",
  ],
  tuKiemTra: [
    "Tôi đã gõ lại và chạy thật toàn bộ công thức, đoạn mã và hướng dẫn thao tác trong sản phẩm trên đúng máy, đúng phiên bản phần mềm của phòng thực hành.",
    "Tôi đã tự làm hết 8 nhiệm vụ hoặc toàn bộ bài thực hành từ đầu đến cuối, đồng thời xoá dữ liệu mẫu và các trường hợp đặc biệt mà agent để sót.",
  ],
};
