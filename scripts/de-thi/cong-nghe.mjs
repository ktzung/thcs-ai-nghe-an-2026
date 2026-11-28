export default {
  slug: "cong-nghe",
  ten: "Công nghệ",
  moTaNgan: "Thiết kế, chế tạo và vận hành an toàn đồ dùng, hệ thống kỹ thuật",
  goiY: [
    "Công nghệ 6: Nhu cầu trong gia đình",
    "Công nghệ 7: Quy trình trồng trọt và chăm sóc cây rau",
    "Công nghệ 8: Bản vẽ các hình chiếu và đọc bản vẽ chi tiết đơn giản",
    "Công nghệ 9: Lắp đặt mạch điện trong nhà và an toàn điện",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút có bước kiểm tra an toàn + phiếu lắp ráp thực hành theo nhóm + 3 câu hỏi miệng có đáp án.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là giáo viên Công nghệ trung học cơ sở soạn một tiết lý thuyết gắn thực hành theo Chương trình GDPT 2018.
Đầu vào: bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], điều kiện thiết bị và vật tư thật của trường ghi ở [DANH_SACH_THIET_BI].
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án 45 phút đủ 4 hoạt động: mở đầu, hình thành kiến thức, luyện tập, vận dụng.
   Mỗi hoạt động ghi mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến.
   Trong hoạt động thực hành phải có riêng một bước kiểm tra an toàn trước khi học sinh bắt tay vào làm và một bước thu dọn, vệ sinh sau khi làm.
2. phieu-thuc-hanh.md — phiếu thực hành in ra A4 cho nhóm 4 học sinh: danh mục vật tư và dụng cụ, bảng các bước theo đúng thứ tự kèm cột "yêu cầu đạt được của bước" và cột "kiểm tra an toàn", ô ghi tên nhóm trưởng và người giám sát.
3. cau-hoi-mieng.md — 3 câu hỏi kiểm tra miệng kèm đáp án, trong đó ít nhất một câu hỏi về tình huống mất an toàn.
Ràng buộc: không được đổi thứ tự các bước trong quy trình so với sách giáo khoa, nếu không chắc bước nào thì ghi [GIAO_VIEN_KIEM_TRA_SACH]; không đưa vào dụng cụ, hoá chất, thiết bị mà nhà trường không có; tổng thời lượng đúng 45 phút; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Mô phỏng quy trình kèm an toàn sử dụng",
      moTa: "Trang web tĩnh mở bằng nháy đúp: mô phỏng từng bước lắp ráp hoặc vận hành, bấm sai bước là báo lỗi mất an toàn, có bài kiểm tra tự chấm.",
      phuHop: "Thiếu thiết bị cho cả lớp cùng làm, cần học sinh luyện quy trình ở nhà",
      prompt: `Mục tiêu: tạo một trang mô phỏng quy trình Công nghệ chạy hoàn toàn offline cho lớp [LOP], chủ đề [CHU_DE]. Học sinh mở bằng cách nháy đúp tệp index.html, không cần mạng, không cần cài phần mềm.
Phạm vi: chỉ tạo ba tệp index.html, mo-phong.css, mo-phong.js trong thư mục này.
Kết quả:
- index.html mô phỏng quy trình [TEN_QUY_TRINH] với các bước xếp theo đúng thứ tự. Học sinh bấm chọn hoặc kéo thả từng bước, mỗi bước hiện sơ đồ vẽ bằng SVG hoặc canvas kèm chú thích một dòng.
- Có nút "Kiểm tra an toàn" hỏi ba tình huống trước khi bắt đầu. Nếu học sinh chọn sai bước hoặc bỏ qua bước an toàn thì trang dừng lại, nêu rõ nguy cơ và hậu quả có thể xảy ra, không cho làm tiếp.
- Cuối trang có 5 câu hỏi tự chấm và bảng ghi thời gian hoàn thành của mỗi lượt làm.
- mo-phong.css: nền sáng, nút bấm đủ lớn cho màn hình cảm ứng và máy chiếu, có @media print để in phiếu quy trình.
- mo-phong.js: lưu danh sách bước, điều kiện đúng của từng bước và cảnh báo an toàn dưới dạng mảng để giáo viên sửa mà không đụng tới index.html.
Ràng buộc: thứ tự bước phải khớp quy trình trong sách [BO_SACH], không chắc bước nào thì để trống và ghi [GIAO_VIEN_BO_SUNG]; không mô phỏng thí nghiệm nguy hiểm bằng cách cho học sinh bấm thử, chỉ mô tả hậu quả bằng chữ; chạy offline tuyệt đối, không CDN, không tải phông chữ hay ảnh từ mạng, không thu thập dữ liệu người dùng; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ kiểm tra, đánh giá",
      moTa: "Ma trận 4 mức độ + đề lí thuyết và đề thực hành có thời lượng + đáp án theo từng bước + rubric chấm sản phẩm và chấm an toàn.",
      phuHop: "Cần kiểm tra cuối chủ đề, hội thi tay nghề, đánh giá sản phẩm của học sinh",
      prompt: `Dựa trên bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], tạo bộ công cụ kiểm tra đánh giá Công nghệ gồm 4 tệp trong thư mục này:
1. ma-tran.md — ma trận đề theo 4 mức độ: nhận biết 40%, thông hiểu 30%, vận dụng 20%, vận dụng cao 10%; tách mạch lí thuyết và mạch thực hành, mỗi ô ghi số câu, số điểm và mạch kiến thức tương ứng.
2. de-kiem-tra.md — đề gồm hai phần, mỗi câu và mỗi ý đều ghi rõ mức độ và điểm.
   Phần I: 12 câu trắc nghiệm bốn lựa chọn A, B, C, D, trong đó có ít nhất 2 câu về an toàn lao động và một câu cho bản vẽ hoặc sơ đồ để đọc.
   Phần II: 1 bài thực hành nêu rõ đề bài, vật tư và dụng cụ được phép dùng, thời lượng tối đa, kết quả phải đo được và tiêu chí đạt.
3. dap-an.md — bảng đáp án trắc nghiệm kèm giải thích một dòng cho từng phương án sai; phần thực hành trình bày theo danh sách các bước, mỗi bước ghi điểm và cách giáo viên kiểm chứng bằng mắt hoặc bằng dụng cụ đo.
4. rubric.md — rubric 4 mức cho sản phẩm Công nghệ của học sinh với các tiêu chí: đúng kích thước và yêu cầu kỹ thuật, thao tác đúng thứ tự, tuân thủ an toàn lao động, biết giải thích lí do chọn cách làm, thời gian hoàn thành.
Ràng buộc: bài thực hành chỉ dùng vật tư và dụng cụ đã nêu ở [DANH_SACH_THIET_BI]; mọi hướng dẫn phải nêu rõ giới hạn an toàn; không dùng phủ định kép; không trùng ý; không tự đặt số liệu kỹ thuật, chỉ tiêu chưa chắc thì ghi [GIAO_VIEN_DIEN_SO_LIEU]; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Thứ tự các bước trong quy trình công nghệ là kiến thức bắt buộc, đảo bước có thể gây hỏng thiết bị hoặc mất an toàn. Đối chiếu từng bước với sách giáo khoa và với hướng dẫn sử dụng của thiết bị thật, không tin danh sách bước mà agent đưa ra.",
    "Mọi nội dung liên quan đến điện, dao, nhiệt, hoá chất phải kèm điều kiện an toàn cụ thể: cắt nguồn điện trước khi đấu nối, đeo kính bảo hộ, khoảng cách an toàn với bàn điện hạ thế. Agent thường viết mô tả chung chung hoặc bỏ hẳn bước kiểm tra an toàn.",
    "Kích thước, dung sai, công suất, điện áp và số liệu kỹ thuật phải lấy từ sách giáo khoa hoặc nhãn thiết bị của trường. Không chấp nhận con số agent tự đưa ra mà không có nguồn, vì học sinh sẽ làm theo trên thiết bị thật.",
  ],
  tuKiemTra: [
    "Tôi đã tự tay làm thử bài thực hành từ bước đầu đến bước cuối, đối chiếu thứ tự các bước với sách giáo khoa và xác nhận thiết bị thật của trường làm được như hướng dẫn.",
    "Tôi đã rà mọi chỗ liên quan đến điện, dao, nhiệt và hoá chất để bảo đảm mỗi bước đều có cảnh báo an toàn cụ thể, và đã xoá những dụng cụ, vật tư mà nhà trường không có.",
  ],
};
