export default {
  slug: "hoat-dong-trai-nghiem",
  ten: "Hoạt động trải nghiệm, hướng nghiệp",
  moTaNgan: "Trải nghiệm, sinh hoạt tập thể và định hướng nghề nghiệp",
  goiY: [
    "Hoạt động trải nghiệm 6: sinh hoạt dưới cờ chào năm học và xây dựng nội quy lớp em",
    "Hoạt động trải nghiệm 7: hoạt động giáo dục theo chủ đề gia đình, nhà trường, chia sẻ điểm mạnh bản thân",
    "Hoạt động trải nghiệm 8: hướng nghiệp tìm hiểu nghề truyền thống ở địa phương và sở thích nghề nghiệp của em",
    "Hoạt động trải nghiệm 9: trải nghiệm cộng đồng, dự án nhỏ phục vụ địa phương và báo cáo kết quả",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một hoạt động",
      moTa:
        "Kế hoạch tổ chức theo 4 bước + phiếu học sinh in A4 + kịch bản điều hành từng phút + 3 cách đánh giá nhanh cuối hoạt động.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý thiết kế kế hoạch tổ chức Hoạt động trải nghiệm, hướng nghiệp cho học sinh trung học cơ sở.
Đầu vào: tên hoạt động [TEN_HOAT_DONG], mạch [MACH_HOAT_DONG] (sinh hoạt dưới cờ, hoạt động giáo dục theo chủ đề, hướng nghiệp, trải nghiệm cộng đồng), lớp [LOP], thời lượng [THOI_LUONG] phút, [SI_SO_LOP] học sinh, địa điểm [DIA_DIEM].
Yêu cầu nền: học sinh làm là chính, giáo viên chỉ hướng dẫn; mỗi học sinh phải có một vai và một sản phẩm dự kiến.
Tạo bốn tệp trong thư mục này:
1. ke-hoach.md — kế hoạch theo 4 bước: tham gia trải nghiệm, phân tích và chia sẻ, rút ra bài học, vận dụng; mỗi bước ghi mục tiêu, thời lượng, cách tiến hành, việc của giáo viên, việc của học sinh, sản phẩm dự kiến. Tổng đúng [THOI_LUONG] phút.
2. phieu-hoc-sinh.md — phiếu in vừa một mặt giấy A4: 3 câu hỏi suy ngẫm tăng dần, 1 tình huống thảo luận nhóm, 1 ô cam kết hành động của cá nhân cho tuần sau.
3. kich-ban-dieu-hanh.md — kịch bản điều hành theo từng phút cho giáo viên hoặc nhóm dẫn chương trình, kèm câu chuyển ý và cách xử lý khi lớp ồn hoặc hết thời gian.
4. danh-gia-nhanh.md — 3 cách kiểm tra ngắn cuối hoạt động: khăn trải bàn, phiếu ba mức, vòng tròn chia sẻ, mỗi cách nêu tiêu chí cụ thể và thời gian tối đa.
Ràng buộc: tình huống phải dùng nhân vật giả định, không lấy tên thật, lớp thật hay hoàn cảnh gia đình thật của học sinh; không tự đặt số liệu thống kê về nghề nghiệp, tai nạn, sức khoẻ tinh thần; cần số liệu thì ghi [GIAO_VIEN_BO_SUNG] kèm chỗ ghi nguồn; nội dung phù hợp lứa tuổi 11 - 15 tuổi, không bạo lực, không vụ việc nhạy cảm; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
    {
      ma: "B",
      ten: "Bảng tự đánh giá năng lực nghề nghiệp",
      moTa:
        "Trang tĩnh mở bằng nháy đúp: học sinh tự chấm theo các nhóm tiêu chí, có biểu đồ kết quả và gợi ý tìm hiểu thêm, in được phiếu ra A4.",
      phuHop: "Cần tiết hướng nghiệp có sản phẩm học sinh mang về",
      prompt: `Mục tiêu: tạo trang tự đánh giá năng lực và sở thích nghề nghiệp cho học sinh lớp [LOP] trong hoạt động [TEN_HOAT_DONG].
Phạm vi: chỉ tạo bốn tệp index.html, huong-nghiep.css, tu-danh-gia.js, luu-y.md trong thư mục này, mở bằng nháy đúp không cần mạng.
Kết quả:
- index.html: phần dẫn nhập 5 dòng, bảng tự chấm theo [SO_NHOM_TIEU_CHI] nhóm tiêu chí lấy từ [DANH_SACH_TIEU_CHI] với 4 mức độ, một ô chọn ba việc em thích làm nhất, nút xem kết quả, nút in phiếu.
- tu-danh-gia.js: cộng điểm từng nhóm tiêu chí, vẽ biểu đồ thanh bằng mã tự viết, hiện ba câu hỏi gợi ý để học sinh tự tìm hiểu thêm, không xếp hạng học sinh với nhau.
- huong-nghiep.css: chữ đủ lớn cho máy chiếu, ô bấm đủ to trên điện thoại, nền sáng, in phiếu ra một mặt A4 không cắt nội dung.
- luu-y.md: hướng dẫn giáo viên dùng kết quả, nhắc rõ đây là tự đánh giá chứ không phải kết luận chọn nghề, và cách tổ chức trao đổi sau khi làm phiếu.
Ràng buộc: chạy hoàn toàn offline, không cookie, không gửi dữ liệu người dùng đi đâu; không tự đặt danh mục nghề, mã nghề, mức lương hay tỉ lệ tuyển sinh rồi trình bày như số liệu chính thức; không khẳng định nghề nào phù hợp với học sinh, chỉ gợi ý hướng tìm hiểu; không dùng tên thật học sinh làm dữ liệu mẫu; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ đánh giá hoạt động trải nghiệm",
      moTa:
        "Rubric 4 tiêu chí × 4 mức theo hành vi quan sát được + phiếu quan sát viết tay trong tiết + phiếu tự đánh giá và đánh giá bạn + bảng tổng hợp cả lớp.",
      phuHop: "Cần đánh giá thường xuyên công bằng, ghi được thành hồ sơ sổ sách",
      prompt: `Bạn xây bộ công cụ đánh giá Hoạt động trải nghiệm, hướng nghiệp cho [TEN_HOAT_DONG], lớp [LOP], mạch [MACH_HOAT_DONG], hình thức [HINH_THUC_DANH_GIA] (thảo luận nhóm, tiểu phẩm, dự án cộng đồng, nhật ký hoạt động).
Bối cảnh: đánh giá thường xuyên trong [SO_TIET] tiết, giáo viên quan sát và thu phiếu ngay tại lớp, không cho học sinh làm bài viết tính điểm môn khác.
Tạo năm tệp:
1. rubric.md — rubric 4 tiêu chí: tham gia và hợp tác trong nhóm, trách nhiệm với nhiệm vụ được giao, khả năng chia sẻ và phản hồi bạn, vận dụng vào tình huống thật của bản thân. Mỗi tiêu chí 4 mức, mô tả bằng hành vi nhìn thấy được trong tiết hoạt động.
2. phieu-quan-sat.md — phiếu giáo viên ghi nhanh: bảng [SI_SO_LOP] dòng, mỗi dòng ba ô quan sát và một ô ghi chú, trình bày để viết tay khi đi quanh lớp.
3. phieu-tu-danh-gia.md — phiếu học sinh tự chấm theo đúng 4 tiêu chí của rubric bằng lời học sinh dễ hiểu, thêm một dòng em muốn thay đổi ở tiết sau.
4. phieu-danh-gia-ban.md — phiếu đánh giá trong nhóm: hai lời khen cụ thể và một góp ý xây dựng, có ô để giáo viên duyệt trước khi phát.
5. bang-tong-hop.csv — mỗi học sinh một dòng: stt, ho_ten, to, điểm từng tiêu chí, mức đạt, ghi chú; đủ [SI_SO_LOP] dòng trắng.
Ràng buộc: chỉ đánh giá hành vi và thái độ quan sát được, không đánh giá hoàn cảnh gia đình, tính cách hay học lực môn khác; không dùng từ gắn nhãn học sinh; lời góp ý trong phiếu phải an toàn và phù hợp lứa tuổi; không tự đặt chuẩn so sánh giữa các lớp; tệp bảng tính in vừa A4 ngang; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Mọi tình huống, tiểu phẩm, câu chuyện do agent viết ra phải dùng nhân vật giả định. Đọc kỹ để xoá tên thật, lớp thật, kết quả học tập và hoàn cảnh gia đình thật của học sinh nếu chúng lọt vào học liệu.",
    "Hoạt động trải nghiệm lấy học sinh làm trung tâm: kiểm tra từng hoạt động có vai và sản phẩm dự kiến cho mỗi em hay không; nếu chỉ thấy giáo viên nói thì thiết kế lại, và dành đủ thời gian cho học sinh trình bày.",
    "Số liệu về nghề nghiệp, an toàn, sức khoẻ tinh thần hay đặc điểm địa phương phải có nguồn chính thức; nội dung cho học sinh ra ngoài trường cần kế hoạch rõ, sự đồng ý của nhà trường và phụ huynh, kèm phương án cho em không tham gia được.",
  ],
  tuKiemTra: [
    "Tôi đã rà mọi tình huống trong phiếu và thay hết tên thật, chi tiết thật của học sinh lớp mình bằng nhân vật giả định.",
    "Tôi đã chạy thử hoạt động theo kịch bản và xác nhận mỗi học sinh đều có một vai, một sản phẩm dự kiến.",
  ],
};
