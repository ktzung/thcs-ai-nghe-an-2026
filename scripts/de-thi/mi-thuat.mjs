export default {
  slug: "mi-thuat",
  ten: "Mĩ thuật",
  moTaNgan: "Sáng tạo sản phẩm mĩ thuật và phân tích tác phẩm theo chủ đề",
  goiY: [
    "Mĩ thuật 6: vẽ trang trí — tạo hoạ tiết và ứng dụng trang trí một đồ vật gần gũi",
    "Mĩ thuật 7: vẽ theo mẫu đồ vật, trọng tâm là tỉ lệ và mảng đậm nhạt",
    "Mĩ thuật 8: vẽ tranh đề tài trường học hoặc an toàn giao thông, trọng tâm bố cục và màu sắc",
    "Mĩ thuật 9: thường thức mĩ thuật về một tác giả, tác phẩm trong sách và tập phân tích tranh",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa:
        "Kế hoạch bài dạy 35 phút theo 5 hoạt động + phiếu học tập có khung vẽ in A4 + danh sách vật liệu và phương án thay thế.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn kế hoạch bài dạy Mĩ thuật trung học cơ sở.
Đầu vào: bài [TEN_BAI], lớp [LOP], sách [BO_SACH], thời lượng 35 phút, loại bài [LOAI_BAI] (vẽ theo mẫu, vẽ trang trí, vẽ tranh đề tài, nặn và tạo dáng, thủ công, thường thức mĩ thuật).
Học sinh: [SI_SO_LOP] em, lớp có [THIET_BI_DAY], thiếu [VAT_LIEU_THIEU].
Tạo bốn tệp trong thư mục này:
1. giao-an.md — kế hoạch bài dạy đủ 5 hoạt động: quan sát nhận thức, hướng dẫn cách làm, thực hành, trưng bày và chia sẻ, vận dụng; mỗi hoạt động ghi mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến. Tổng đúng 35 phút, phần học sinh thực hành tối thiểu 15 phút.
2. phieu-hoc-tap.md — phiếu học tập in vừa một mặt giấy A4: khung vẽ có ghi kích thước bằng xăng-ti-mét, 3 gợi ý quan sát, 2 câu học sinh tự nhận xét về sản phẩm của mình.
3. dan-sach-vat-lieu.md — dụng cụ và vật liệu cho mỗi học sinh, cho giáo viên, kèm phương án thay thế bằng vật liệu tìm được ở [DIA_PHUONG].
4. cau-hoi-xem-tranh.md — 3 câu hỏi xem tranh hoặc vật mẫu kèm gợi ý trả lời theo hướng nói về đường nét, hình khối, màu sắc, bố cục.
Ràng buộc: không mô tả sai hoạ tiết, dụng cụ hay quy trình làm sản phẩm; không chép tranh ảnh trên mạng rồi ghi là tài liệu dùng chung; dẫn tác phẩm phải ghi tên tác phẩm, tác giả và để [GIAO VIEN KIEM LAI] ở phần nguồn; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
    {
      ma: "B",
      ten: "Trang trưng bày sản phẩm mĩ thuật số",
      moTa:
        "Trang web tĩnh mở bằng nháy đúp: lưới ảnh sản phẩm kèm thuyết minh chất liệu, kích thước, bộ lọc theo tổ, xem ảnh to, chú thích bản quyền.",
      phuHop: "Cần tổng kết chủ đề, mở triển lãm lớp, gửi phụ huynh xem",
      prompt: `Mục tiêu: tạo trang trưng bày sản phẩm mĩ thuật của lớp [LOP] theo chủ đề [CHU_DE], dùng trên lớp và gửi phụ huynh xem.
Phạm vi: chỉ tạo bốn tệp index.html, gallery.css, gallery.js, huong-dan.md và thư mục anh/ đặt ảnh sản phẩm; không dùng dịch vụ lưu trữ trực tuyến.
Kết quả:
- index.html: lưới ảnh sản phẩm, mỗi ảnh có tên hoặc mã số học sinh, tên sản phẩm, chất liệu, kích thước thật, một dòng ghi chú ý tưởng; bộ lọc theo tổ và theo loại bài; bấm vào ảnh thì xem to.
- gallery.css: ảnh giữ đúng tỉ lệ, nền trung tính để không át màu tranh, cỡ chữ đủ lớn cho máy chiếu, in bảng thuyết minh ra A4 không bị cắt.
- gallery.js: đọc danh sách sản phẩm từ một mảng dữ liệu nằm trong tệp, giáo viên thêm ảnh bằng cách sửa mảng đó; không gọi thư viện từ mạng.
- huong-dan.md: cách đổi tên ảnh, cách ghi nguồn ảnh lấy từ sách giáo khoa, cách gỡ sản phẩm khi học sinh không đồng ý công bố.
Ràng buộc: chạy hoàn toàn offline, không phông chữ tải từ mạng, không gửi dữ liệu đi đâu; mỗi ảnh phải có trường nguồn và bản quyền, ảnh không rõ nguồn thì ghi [CAN_NGUON] và để trống; không hiển thị họ tên đầy đủ, ảnh khuôn mặt hay thông tin liên hệ của học sinh khi chưa được đồng ý; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ đánh giá sản phẩm mĩ thuật",
      moTa:
        "Rubric 4 tiêu chí × 4 mức mô tả nhìn thấy được trên sản phẩm + phiếu chấm tiết trưng bày + bảng tổng hợp cả lớp + phiếu tự nhận xét.",
      phuHop: "Cần đánh giá đúng sản phẩm, giải trình được với phụ huynh",
      prompt: `Bạn xây bộ công cụ kiểm tra đánh giá môn Mĩ thuật cho bài [TEN_BAI], lớp [LOP], loại sản phẩm [LOAI_SAN_PHAM] (tranh vẽ, sản phẩm nặn, sản phẩm thủ công, tranh nhóm).
Bối cảnh chấm: học sinh trưng bày sản phẩm tại lớp trong [THOI_LUONG] tiết, giáo viên đi chấm từng nhóm, có phần bạn nhận xét lẫn nhau.
Tạo bốn tệp:
1. rubric.md — rubric 4 tiêu chí: ý tưởng và nội dung thể hiện, bố cục và hình ảnh, đường nét màu sắc hoặc cách xử lí chất liệu, mức độ hoàn thiện và thời gian nộp. Mỗi tiêu chí 4 mức, mô tả bằng đặc điểm nhìn thấy được trên sản phẩm, không chấm bằng sở thích của người lớn.
2. phieu-cham-nhom.md — phiếu dùng khi nhóm trưng bày: câu hỏi cho nhóm trình bày ý tưởng, 2 câu bạn nhận xét cố định, phần giáo viên ghi điểm kèm lý do.
3. bang-tong-hop.csv — mỗi dòng một học sinh; cột: stt, ho_ten, to, điểm từng tiêu chí, tổng điểm, mức đạt, ghi chú; đủ [SI_SO_LOP] dòng trắng.
4. huong-dan-cham.md — cách cộng và quy đổi điểm, xử lý sản phẩm chưa nộp, sản phẩm có người làm hộ, cách cho nộp lại và điểm tối đa khi nộp lại.
Ràng buộc: mỗi mức rubric phải quan sát được trong 1 phút nhìn sản phẩm; không dùng từ "đẹp, xấu, sáng tạo" mà thiếu mô tả kèm theo; không xếp hạng học sinh so với nhau trong phần ghi chú; tệp bảng tính in vừa khổ A4 ngang; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Không để agent mô tả sai sản phẩm và vật thật trong lớp: tên hoạ tiết, chất liệu, dụng cụ vẽ, quy trình nặn hay cắt dán phải khớp với thứ thầy cô đang có. Đọc lại từng dòng mô tả trước khi in.",
    "Mọi tranh, ảnh đưa cho học sinh phải rõ nguồn và được phép dùng: ảnh trong sách giáo khoa, ảnh thầy cô tự chụp, ảnh có giấy phép mở. Ghi nguồn ngay dưới ảnh, không lấy ảnh trên mạng rồi bỏ trống.",
    "Mĩ thuật đánh giá bằng sản phẩm thật, nên phiếu và rubric phải chiếu lên bảng hoặc in ra dùng được ngay; vật liệu ghi trong kế hoạch bài dạy phải mua hoặc tìm được ở địa phương.",
  ],
  tuKiemTra: [
    "Tôi đã đối chiếu từng mô tả hoạ tiết, chất liệu, quy trình trong học liệu với vật thật và dụng cụ của lớp.",
    "Tôi đã kiểm nguồn và quyền dùng của mọi ảnh, đồng thời thử mở trang trưng bày trên máy không có mạng.",
  ],
};
