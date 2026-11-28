export default {
  slug: "giao-duc-cong-dan",
  ten: "Giáo dục công dân",
  moTaNgan: "Chuẩn mực đạo đức, quy định pháp luật và kĩ năng ứng xử",
  goiY: [
    "Giáo dục công dân 9: Sống có trách nhiệm",
    "Giáo dục công dân 8: Phòng, chống bạo lực gia đình",
    "Giáo dục công dân 7: Ứng phó với tình huống nguy hiểm",
    "Giáo dục công dân 6: Quyền trẻ em theo Công ước Liên hợp quốc",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút theo hướng hình thành hành vi + phiếu xử lí tình huống in A4 + 3 câu hỏi miệng có đáp án.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là giáo viên Giáo dục công dân trung học cơ sở soạn một tiết dạy theo Chương trình GDPT 2018, theo hướng hình thành hành vi chứ không học thuộc khái niệm.
Đầu vào: bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], thời lượng 45 phút.
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án đủ 4 hoạt động: khởi động bằng một tình huống gần gũi với lớp, khám phá chuẩn mực qua thảo luận nhóm, luyện tập bằng xử lí tình huống, vận dụng bằng việc học sinh cam kết làm một việc cụ thể trong tuần.
   Mỗi hoạt động ghi mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến; tổng thời lượng đúng 45 phút.
2. phieu-tinh-huong.md — phiếu học tập in ra A4 gồm 2 tình huống. Mỗi tình huống có 4 gợi ý cách ứng xử để học sinh chọn và giải thích vì sao chọn, kèm dòng "Nếu là em, em sẽ làm thế nào?" và ô ghi một việc cụ thể em sẽ làm trong tuần này.
3. cau-hoi-mieng.md — 3 câu hỏi kiểm tra miệng kèm đáp án và gợi ý nhận xét, câu cuối hỏi về một biểu hiện chưa đúng thường thấy trong lớp.
Ràng buộc: ghi rõ mỗi chuẩn mực xuất hiện trong bài thuộc phạm trù đạo đức, kỉ luật hay pháp luật; dẫn văn bản luật phải ghi đúng tên luật, chỉ ghi số điều khi chắc chắn, chỗ chưa chắc ghi [GIAO_VIEN_KIEM_TRA_DIEU_KHOAN]; tình huống không dùng tên thật, không mô tả chi tiết hành vi bạo lực, không buộc học sinh kể chuyện riêng của gia đình; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Trang xử lí tình huống có nhánh",
      moTa: "Trang web tĩnh mở bằng nháy đúp: chuỗi tình huống chọn cách ứng xử, mỗi lựa chọn đưa câu chuyện đi một hướng và hiện hậu quả ngay.",
      phuHop: "Cần học sinh tự luyện ứng xử ở nhà, lớp thiếu thời lượng thảo luận",
      prompt: `Mục tiêu: tạo trang "Phòng xử lí tình huống" chạy hoàn toàn offline cho lớp [LOP], chủ đề [CHU_DE]. Học sinh mở bằng cách nháy đúp tệp index.html, không cần mạng, không cần cài phần mềm.
Phạm vi: chỉ tạo ba tệp index.html, tinh-huong.css, tinh-huong.js trong thư mục này.
Kết quả:
- index.html: học sinh lần lượt đọc 4 tình huống, mỗi tình huống có 3 lựa chọn ứng xử.
- Sau khi chọn, trang hiện ngay hậu quả của lựa chọn đó kèm một dòng giải thích; có lựa chọn dẫn sang nhánh kế tiếp để học sinh thấy mỗi cách ứng xử đưa câu chuyện đi một hướng khác nhau.
- Kết thúc hiện bảng tổng hợp: số tình huống đã xử lí, kiểu ứng xử em chọn nhiều nhất, một dòng tự nhận xét và ô ghi "Việc em sẽ làm trong tuần này".
- tinh-huong.css: nền sáng, chữ đủ lớn cho máy chiếu, nút bấm rõ ràng, có @media print để in phiếu kết quả.
- tinh-huong.js: chứa toàn bộ tình huống, nhánh lựa chọn, phản hồi và thông điệp rút ra dưới dạng mảng để giáo viên tự thay tình huống mà không phải sửa index.html.
Ràng buộc: chạy offline tuyệt đối, không CDN, không tải phông chữ hay ảnh từ mạng, không gửi dữ liệu đi đâu và không yêu cầu học sinh nhập họ tên; tình huống phù hợp lứa tuổi, không dùng tên thật, không tái hiện vụ việc có thật ở địa phương, không đẩy học sinh phải bộc lộ chuyện riêng tư của gia đình; thông điệp rút ra phải khớp chuẩn mực trong sách [BO_SACH]; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ kiểm tra, đánh giá",
      moTa: "Ma trận 4 mức độ + đề 15 câu trắc nghiệm và 2 câu tình huống tự luận + đáp án chỉ rõ chuẩn mực bị vi phạm + rubric 4 mức.",
      phuHop: "Cần kiểm tra giữa học kì, cuối chủ đề và đánh giá hành vi",
      prompt: `Dựa trên bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], tạo bộ công cụ kiểm tra đánh giá Giáo dục công dân gồm 4 tệp trong thư mục này:
1. ma-tran.md — ma trận 4 mức độ: nhận biết 40%, thông hiểu 30%, vận dụng 20%, vận dụng cao 10%; tách rõ ba mạch kiến thức là chuẩn mực đạo đức, quy định pháp luật và kĩ năng ứng xử.
2. de-kiem-tra.md — đề gồm hai phần, mỗi câu ghi rõ mức độ và điểm.
   Phần I: 15 câu trắc nghiệm bốn lựa chọn A, B, C, D, có câu dạng "việc nào nên làm, việc nào không nên làm" và câu nhận diện hành vi trái chuẩn mực.
   Phần II: 2 câu tự luận dạng xử lí tình huống, mỗi câu nêu tình huống ngắn và yêu cầu học sinh đề xuất cách giải quyết kèm lí do.
3. dap-an.md — bảng đáp án trắc nghiệm kèm giải thích một dòng cho mỗi phương án sai, chỉ rõ phương án đó vướng chuẩn mực đạo đức, kỉ luật hay quy định pháp luật; tự luận chấm theo ý.
4. rubric.md — rubric 4 mức cho câu tự luận tình huống với tiêu chí: xác định đúng vấn đề, chọn cách ứng xử phù hợp chuẩn mực và pháp luật, giải thích được lí do, biết đặt mình vào vị trí người khác.
Ràng buộc: câu nào dẫn chiếu pháp luật phải ghi đúng tên văn bản, ví dụ Luật Trẻ em 2016 hoặc Luật Giáo dục 2019, chỉ ghi số điều khi chắc chắn, nếu không thì ghi [GIAO_VIEN_KIEM_TRA_DIEU_KHOAN]; một phương án sai không được vừa bị gọi là trái đạo đức vừa bị gọi là trái luật nếu thực tế chỉ thuộc một loại; tình huống không dùng tên thật; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
  ],
  dacThu: [
    "Tách bạch chuẩn mực đạo đức với quy định pháp luật. Có hành vi bị dư luận phê phán nhưng không vi phạm pháp luật, và có hành vi chưa chắc ai phê phán nhưng lại vi phạm pháp luật. Agent lẫn hai loại này rất thường xuyên, hãy soát từng câu và từng đáp án.",
    "Khi nhắc đến văn bản luật phải ghi đúng tên luật, đúng năm ban hành và đúng nội dung điều khoản đang có hiệu lực. Agent hay dẫn điều luật không tồn tại hoặc áp dụng sai độ tuổi, ví dụ gán trách nhiệm pháp lí của người trưởng thành cho học sinh lớp 6.",
    "Học liệu GDCD chạm trực tiếp đến gia đình và bạn bè của học sinh. Kiểm tra từng tình huống xem có em nào trong lớp có thể bị chạm nỗi đau hoặc bị nhận ra chính mình, và loại bỏ chi tiết đời tư, tên thật, vụ việc có thật ở địa phương.",
  ],
  tuKiemTra: [
    "Tôi đã đối chiếu từng câu có dẫn luật với đúng tên văn bản và quy định đang có hiệu lực, đồng thời ghi rõ mỗi chuẩn mực trong đáp án thuộc đạo đức, kỉ luật hay pháp luật.",
    "Tôi đã đọc lại toàn bộ tình huống và câu hỏi để chắc chắn không chi tiết nào khiến học sinh bị lộ chuyện riêng của bản thân hoặc bị chạm tới hoàn cảnh gia đình các em.",
  ],
};
