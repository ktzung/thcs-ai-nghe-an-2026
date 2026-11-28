export default {
  slug: "giao-duc-the-chat",
  ten: "Giáo dục thể chất",
  moTaNgan: "Vận động, kĩ thuật thể thao và thói quen rèn luyện sức khoẻ",
  goiY: [
    "Giáo dục thể chất 6: đội hình đội ngũ kết hợp bài tập phát triển sức nhanh, xuất phát chạy ngắn",
    "Giáo dục thể chất 7: một động tác kĩ thuật cơ bản của môn thể thao tự chọn như bóng đá, đá cầu, bóng chuyền",
    "Giáo dục thể chất 8: bài tập phát triển sức bền, chạy bền trên địa hình đơn giản",
    "Giáo dục thể chất 9: hoàn thiện kĩ thuật nhảy xa hoặc ném bóng và ôn tập kiểm tra rèn luyện thân thể",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa:
        "Kế hoạch bài dạy theo thời lượng giáo viên xác nhận có sơ đồ sân tập và tải lượng + phiếu quan sát kĩ thuật + 3 trò chơi khởi động, mỗi mục ghi rõ mức an toàn.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn kế hoạch bài dạy Giáo dục thể chất trung học cơ sở.
Đầu vào: bài [TEN_BAI], lớp [LOP], sách [BO_SACH], thời lượng [THOI_LUONG] phút, địa điểm [DIA_DIEM_SAN], [SI_SO_LOP] học sinh chia thành [SO_NHOM] nhóm.
Học sinh: [DAC_DIEM_LOP] mô tả ngắn về thể lực chung; phương án cho nhóm cần điều chỉnh tải lượng ghi ở [PHUONG_AN_DIEU_CHINH], không ghi tên hay tình trạng sức khoẻ cá nhân.
Tạo bốn tệp trong thư mục này:
1. giao-an.md — kế hoạch bài dạy 3 phần: mở đầu gồm khởi động chung và khởi động chuyên môn, cơ bản gồm ôn và học động tác mới theo nhóm xoay vòng, kết thúc gồm hồi tĩnh và nhận xét. Mỗi hoạt động ghi mục tiêu, thời lượng, số lần lặp, cự li, cường độ dự kiến, việc của giáo viên, việc của học sinh. Tổng đúng [THOI_LUONG] phút; giáo viên xác nhận tải lượng, quãng nghỉ và phương án điều chỉnh trước khi dùng.
2. so-do-san-tap.md — sơ đồ sân tập vẽ bằng ký tự văn bản: vị trí giáo viên quan sát, vạch xuất phát, hướng di chuyển, điểm đặt dụng cụ, khoảng cách an toàn tối thiểu giữa các nhóm.
3. phieu-quan-sat.md — phiếu quan sát kĩ thuật cho động tác [DONG_TAC]: tách theo giai đoạn, mỗi giai đoạn ghi dấu hiệu đúng và lỗi thường gặp để học sinh nhìn bạn rồi nhận xét.
4. tro-choi-khoi-dong.md — 3 trò chơi vận động 3 - 5 phút, dụng cụ đơn giản, nêu cách chơi, luật, số người, mục tiêu thể lực và lưu ý an toàn.
Ràng buộc: không tự đặt nhịp tim, tốc độ, thành tích hay ngưỡng thể lực chuẩn; không bịa điều luật thi đấu và tên giải; chỗ cần số liệu của lớp thì ghi [GIAO_VIEN_DO]; hoạt động nào không có phương án cho học sinh giảm cường độ thì viết thêm phương án; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
    {
      ma: "B",
      ten: "Công cụ theo dõi vận động đo được",
      moTa:
        "Trang tĩnh mở bằng nháy đúp: nhập chỉ số tự đo theo buổi, tự cộng thời gian và số buổi, vẽ biểu đồ tuần, in phiếu mang về nhà.",
      phuHop: "Cần theo dõi học sinh tự rèn ngoài giờ lên lớp, báo cáo phụ huynh",
      prompt: `Mục tiêu: tạo công cụ theo dõi vận động cho học sinh lớp [LOP] dùng trong tiết [TEN_BAI] và khi tự rèn ở nhà.
Phạm vi: chỉ tạo bốn tệp index.html, theluc.css, theo-doi.js, huong-dan.md trong thư mục này, mở bằng nháy đúp không cần mạng.
Kết quả:
- index.html: bảng nhập theo buổi gồm ngày, nội dung tập, thời lượng và số lượt thực hiện; dùng dữ liệu giả để minh hoạ, không nhập chỉ số sức khoẻ hay thông tin định danh; có nút lưu, nút xoá buổi vừa nhập, nút in phiếu ra A4.
- theluc.css: ô nhập và nút bấm đủ to để chạm bằng ngón tay trên điện thoại ngoài sân, nền sáng chống loá, tương phản cao, in không cắt bảng.
- theo-doi.js: tự tính tổng thời gian tập trong tuần, số buổi đã tập, tổng số lượt thực hiện (không suy ra tình trạng sức khoẻ hoặc thời gian phục hồi); vẽ biểu đồ cột bằng mã tự viết, không dùng thư viện.
- huong-dan.md: giải thích từng ô, công thức, và cách sử dụng theo hướng dẫn an toàn của giáo viên.
Ràng buộc: không tự đặt ngưỡng nhịp tim theo tuổi, không ghi khuyến nghị y khoa, mọi chỗ cần số chuẩn thì để [GIAO_VIEN_DIEN]; không gửi dữ liệu đi đâu, không cookie, không thư viện tải từ mạng; không thu họ tên hoặc chỉ số sức khoẻ; không suy luận thể lực, bệnh lý hoặc đề xuất tải lượng tự động; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ đánh giá vận động",
      moTa:
        "Rubric 4 tiêu chí × 4 mức theo từng giai đoạn động tác + bảng chấm cả lớp + phiếu thành tích để trống cho giáo viên đo + hướng dẫn tổng hợp phản hồi.",
      phuHop: "Cần đánh giá cả kĩ thuật lẫn rèn luyện, minh bạch trước khi cho điểm",
      prompt: `Bạn xây bộ công cụ kiểm tra đánh giá Giáo dục thể chất cho [TEN_BAI], lớp [LOP], nội dung đánh giá [NOI_DUNG_DANH_GIA] (kĩ thuật động tác, thành tích đo được, ý thức rèn luyện).
Bối cảnh: kiểm tra ngoài sân trong [THOI_LUONG] phút với [SI_SO_LOP] học sinh, giáo viên vừa điều hành vừa quan sát, mỗi học sinh thực hiện [SO_LAN_LAP] lượt.
Tạo bốn tệp:
1. rubric-ky-thuat.md — rubric 4 tiêu chí cho động tác [DONG_TAC]: giai đoạn chuẩn bị, giai đoạn thực hiện chính, phối hợp nhịp thở và động tác nối tiếp, tuân thủ hiệu lệnh và giữ khoảng cách an toàn. Mỗi tiêu chí 4 mức, mô tả bằng tư thế nhìn thấy được kèm lỗi thường gặp ở mức dưới.
2. phieu-thanh-tich.csv — mỗi dòng một học sinh; cột: stt, ho_ten, to, lượt 1, lượt 2, lượt tốt nhất, điểm kĩ thuật, nhận xét; để trắng toàn bộ cột thành tích, không điền số mẫu.
3. phieu-tu-danh-gia.md — phiếu học sinh tự nhận xét mức độ mệt, số buổi tự tập trong tuần, kĩ thuật muốn luyện tập thêm và mục tiêu tuần sau theo 3 dòng có sẵn.
4. huong-dan-cham.md — cách tổng hợp rubric và phản hồi theo tiêu chí giáo viên xác nhận; không tự quy đổi thành điểm hoặc mức đánh giá chính thức, cách xử lý học sinh vắng vì ốm hoặc có giấy miễn tập, hướng dẫn an toàn đã được giáo viên xác nhận.
Ràng buộc: nếu [NGUON_CHUAN] không được cung cấp thì không nêu bất kì thành tích đối chiếu nào; không tự chẩn đoán hoặc đặt chống chỉ định; mục an toàn và điều chỉnh hoạt động chỉ dùng hướng dẫn đã được giáo viên/nhà trường xác nhận; không nhận xét về cân nặng hay thể hình học sinh; bảng tính in vừa A4 ngang; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Cường độ, thời lượng, số lần lặp và quãng nghỉ phải vừa sức học sinh THCS trong thời lượng tiết học được xác nhận. Agent hay chép giáo án của vận động viên thành tích cao rồi nhét vào lớp phổ thông, hãy tự cộng lại thời gian vận động thực tế của một em.",
    "Không tự đặt chỉ số thể lực. Sản phẩm minh hoạ chỉ dùng dữ liệu giả; mọi chuẩn đối chiếu và tải lượng phải được giáo viên xác nhận từ tài liệu phù hợp, không lấy hồ sơ sức khoẻ học sinh đưa vào agent.",
    "Mỗi bài tập có hướng dẫn an toàn được giáo viên xác nhận và phương án dự phòng cho sân trơn, nắng gắt, thiếu dụng cụ, học sinh được miễn giảm; sơ đồ đội hình phải bảo đảm không va chạm khi tập.",
  ],
  tuKiemTra: [
    "Tôi đã thử nghiệm bài tập trên sân và chỉnh lại thời lượng, cự li, số lần lặp cho khớp với học sinh lớp mình.",
    "Tôi đã chuẩn bị phương án điều chỉnh tải lượng, phương án khi sân không bảo đảm và kiểm tra không có tên hoặc dữ liệu sức khoẻ học sinh trong tệp nộp.",
  ],
};
