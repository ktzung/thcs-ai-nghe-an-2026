export default {
  slug: "am-nhac",
  ten: "Âm nhạc",
  moTaNgan: "Hát, nhạc lí, thưởng thức âm nhạc và trình diễn trước tập thể",
  goiY: [
    "Âm nhạc 6: học hát một bài dân ca Việt Nam, trọng tâm lấy hơi, hát rõ lời và đúng phách",
    "Âm nhạc 7: hát một bài dân ca của vùng miền khác với vùng miền của lớp, so sánh với dân ca Nghệ An",
    "Âm nhạc 8: thường thức âm nhạc về một nhạc cụ dân tộc và nghe tác phẩm có nhạc cụ đó",
    "Âm nhạc 9: nhạc lí và đọc nhạc — hình nốt, số chỉ nhịp, tiết tấu kết hợp gõ đệm theo phách",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa:
        "Kế hoạch bài dạy 35 phút + 1 phiếu học tập in vừa mặt A4 + tài liệu thưởng thức ngắn + 3 câu hỏi miệng có gợi ý nhận xét.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn kế hoạch bài dạy Âm nhạc trung học cơ sở.
Đầu vào: bài [TEN_BAI], lớp [LOP], sách [BO_SACH], thời lượng 35 phút, học sinh ở [DIA_PHUONG].
Học sinh: [SI_SO_LOP] em, có [SO_EM_BIEC_NHAC] em đã học nhạc cụ nên cần nhiệm vụ hỗ trợ riêng.
Tạo bốn tệp trong thư mục này:
1. giao-an.md — kế hoạch bài dạy đủ 4 hoạt động: khởi động tai nghe, hoạt động trọng tâm (hát, nghe nhạc hoặc nhạc lí), luyện tập, vận dụng trình diễn; mỗi hoạt động ghi mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến. Tổng thời lượng đúng 35 phút.
2. phieu-hoc-tap.md — phiếu học tập in vừa một mặt giấy A4: phần lời ca hoặc ví dụ nhạc lí để học sinh tự điền chỗ trống, một ô kẻ tiết tấu bằng hình nốt tròn, nốt trắng, nốt đen, nốt móc đơn, và 2 câu hỏi sau khi nghe.
3. tai-lieu-thuong-thuc.md — 6 dòng giới thiệu ngắn về bài hát hoặc bản nhạc nghe, cuối mỗi dòng ghi rõ chỗ giáo viên cần kiểm lại.
4. cau-hoi-mieng.md — 3 câu hỏi kiểm tra miệng theo mức độ từ nhận biết đến cảm nhận, kèm gợi ý trả lời và gợi ý nhận xét.
Ràng buộc: không tự đặt tên nhạc sĩ, tên tác phẩm, năm sáng tác, vùng miền của dân ca; chi tiết chưa chắc chắn thì ghi [GIAO VIEN KIEM LAI]; không viết lời mới cho bài hát đã có lời; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
    {
      ma: "B",
      ten: "Trang tự chấm nhạc lí cho học sinh",
      moTa:
        "Trang web tĩnh mở bằng nháy đúp: bảng kí hiệu âm nhạc, 8 câu tự chấm có phản hồi đúng/sai, xếp hình nốt theo nhịp, in ra A4 được.",
      phuHop: "Cần học sinh tự luyện nhạc lí, phát qua USB chạy trong lớp",
      prompt: `Mục tiêu: tạo trang tự luyện nhạc lí Âm nhạc cho học sinh lớp [LOP], chủ đề [CHU_DE_NHAC_LI] (ví dụ: tên nốt trên khuông, hình nốt và tỉ lệ độ dài, nhịp 2/4 và 3/4, dấu hoá).
Phạm vi: chỉ tạo ba tệp index.html, trang.css, tu-cham.js trong thư mục này.
Học sinh: lớp [LOP] có [SI_SO_LOP] em, khai thác ở nhà hoặc mở trên lớp bằng một máy tính nối máy chiếu.
Kết quả:
- index.html: bảng tóm tắt kí hiệu âm nhạc của chủ đề, 8 câu hỏi tự chấm (trắc nghiệm và đúng/sai) có phản hồi một dòng giải thích ngay khi bấm, 1 bài tập xếp chuỗi hình nốt cho đủ số phách của nhịp [NHIP] bằng cách chọn nút, 1 ô nghe - nhận biết có ghi rõ chỗ giáo viên phát nhạc.
- trang.css: cỡ chữ và khuông nhạc đủ lớn cho máy chiếu, nền sáng, tương phản cao, in ra một mặt A4 không cắt nội dung.
- tu-cham.js: chấm điểm tại chỗ theo thang 10, hiện tổng điểm kèm nhận xét theo ba mức, dữ liệu chỉ nằm trong trình duyệt.
Ràng buộc: chạy hoàn toàn offline, không dùng thư viện tải từ mạng, không phông chữ trực tuyến, không gửi dữ liệu người dùng; chỉ dùng tiết tấu lấy từ [CAC_MAU_TIET_TAU] do giáo viên nhập, không tự sáng tác giai điệu rồi ghi là dân ca; kí hiệu khuông, khoá Son và tên nốt phải đúng chuẩn; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ đánh giá trình diễn",
      moTa:
        "Rubric 4 tiêu chí × 4 mức mô tả nghe - nhìn được, phiếu ghi điểm cả lớp dạng bảng tính, phiếu tự đánh giá của học sinh, hướng dẫn quy đổi điểm.",
      phuHop: "Cần đánh giá đúng thực năng lực âm nhạc, công khai trước khi cho điểm",
      prompt: `Bạn xây bộ công cụ kiểm tra đánh giá môn Âm nhạc cho bài [TEN_BAI], lớp [LOP], hình thức kiểm tra [HINH_THUC] (hát cá nhân, hát tốp ca, đọc nhạc, gõ đệm, biểu diễn nhạc cụ).
Bối cảnh chấm: mỗi học sinh hoặc mỗi nhóm biểu diễn 1 - 2 phút, giáo viên quan sát trực tiếp tại lớp, không có thiết bị ghi hình, các em còn lại vẫn ngồi xem.
Tạo bốn tệp:
1. rubric.md — bảng rubric 4 tiêu chí: cao độ và tiết tấu, phát âm lời ca và lấy hơi, khả năng hoà giọng khi hát tập thể, tác phong tự tin khi trình diễn. Mỗi tiêu chí 4 mức, mô tả bằng dấu hiệu nghe thấy hoặc nhìn thấy được, không dùng tính chung như "tốt, khá".
2. phieu-ghi-diem.csv — mỗi dòng một học sinh; cột: stt, ho_ten, to, điểm từng tiêu chí, tổng điểm, mức đạt, ghi chú ngắn; đủ [SI_SO_LOP] dòng trắng để ghi tay.
3. phieu-tu-danh-gia.md — phiếu học sinh tự chấm theo đúng 4 tiêu chí của rubric, diễn đạt bằng ngôn ngữ học sinh đọc hiểu được.
4. huong-dan-cham.md — cách cộng điểm, quy đổi sang thang điểm lớp học, cách xử lý học sinh vắng hôm trình diễn hoặc chưa tham gia, kèm 1 ví dụ điền thử.
Ràng buộc: mô tả mức phải quan sát được trong 1 - 2 phút trình diễn; không nhận xét về học lực môn khác hay thể lực; tệp bảng tính phải mở được bằng phần mềm thông thường và in vừa khổ A4 ngang; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Tên nhạc sĩ, tên tác phẩm, dân ca thuộc vùng miền nào, nhịp và điệu thức phải đối chiếu lại với sách giáo khoa. Agent rất hay gán một bài hát quen tai cho sai tác giả.",
    "Không để agent tự viết lời mới cho bài hát đã có lời, tự dịch lời ca nước ngoài hoặc đặt giai điệu rồi gọi là dân ca; nếu cần lời thay thế thì giáo viên tự viết và ghi rõ là bản dùng nội bộ.",
    "Nghe lại mọi ví dụ âm thanh và kiểm tra điều kiện lớp: nếu sản phẩm yêu cầu phát nhạc thì phải tải sẵn file về máy, trang phải mở được khi mất mạng.",
  ],
  tuKiemTra: [
    "Tôi đã xác minh tên tác giả, tên tác phẩm, vùng miền dân ca, nhịp và điệu thức đúng như sách giáo khoa.",
    "Tôi đã tự hát hoặc tự làm hết phần nhạc lí trong sản phẩm và chuẩn bị sẵn file nhạc, thiết bị phát cho giờ lên lớp.",
  ],
};
