export default {
  slug: "khoa-hoc-tu-nhien",
  ten: "Khoa học tự nhiên",
  moTaNgan: "Tìm hiểu tự nhiên qua quan sát, thí nghiệm và chứng cứ",
  goiY: [
    "Chủ đề Chất và sự biến đổi của chất — KHTN 8, học kì 2: phản ứng hoá học và định luật bảo toàn khối lượng",
    "Chủ đề Lực và chuyển động — KHTN 8, học kì 1: áp suất trong chất lỏng",
    "Chủ đề Con người và sức khoẻ — KHTN 8, học kì 1: dinh dưỡng và tiêu hoá ở người",
    "Chủ đề Thế giới sống — KHTN 6, học kì 1: tế bào và sự lớn lên, phân chia của tế bào",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút theo tiến trình tìm tòi khám phá + phiếu quan sát thí nghiệm + 3 câu hỏi kiểm tra miệng có đáp án.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn bài Khoa học tự nhiên trung học cơ sở theo Chương trình GDPT 2018 (mạch Vật lí, Hoá học hoặc Sinh học).
Dữ liệu: chủ đề [TEN_CHU_DE], bài [TEN_BAI_DAY], sách [BO_SACH], lớp [LOP], thời lượng [SO_TIET] tiết 45 phút.
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án một tiết theo tiến trình 5 bước: xuất phát vấn đề, xây dựng giả thuyết, thiết kế và tiến hành kiểm chứng, rút kết luận, vận dụng.
- Mỗi hoạt động ghi: mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến, dụng cụ và hoá chất hoặc mẫu vật cần dùng.
- Có mục An toàn riêng: rủi ro có thể gặp và cách xử lí.
- Tổng thời lượng đúng 45 phút.
2. phieu-hoc-tap.md — phiếu học tập in ra A4: cột dự đoán hiện tượng trước khi làm, cột quan sát và ghi số liệu kèm đơn vị, cột giải thích, cuối phiếu có 2 câu hỏi mở.
3. cau-hoi-mieng.md — 3 câu hỏi miệng kèm đáp án, mỗi câu có gợi ý cho học sinh chưa trả lời được.
Ràng buộc:
- Không tự đặt số liệu thí nghiệm; nếu phiếu cần số liệu mẫu thì ghi rõ đây là số liệu minh hoạ và đánh dấu "[GIAO_VIEN_TU_DO]".
- Chỉ dùng dụng cụ, hoá chất và kiến thức có trong chương trình lớp [LOP]; tên dụng cụ ghi theo đúng cách gọi trong sách.
- Không bịa tên thí nghiệm, hình vẽ hay số trang trong sách giáo khoa; chỗ cần đối chiếu sách thì ghi "[GIAO_VIEN_BO_SUNG]". Toàn bộ tiếng Việt có dấu. Không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Mô phỏng thí nghiệm chạy offline",
      moTa: "Một trang web tĩnh mở bằng nháy đúp: thay đổi đại lượng, quan sát hiện tượng, bảng số liệu tự điền, đồ thị, chế độ dự đoán trước khi chạy.",
      phuHop: "Thiếu dụng cụ, lớp đông, cần minh hoạ hiện tượng khó quan sát",
      prompt: `Mục tiêu: tạo mô phỏng thí nghiệm KHTN chạy offline cho lớp [LOP], bài [TEN_BAI_DAY], hiện tượng [TEN_HIEN_TUONG].
Phạm vi: chỉ tạo ba tệp index.html, mo-phong.css, mo-phong.js trong thư mục này; mô hình đơn giản, không cần thư viện ngoài.
Kết quả:
- index.html: bảng điều khiển chọn giá trị các đại lượng [DAI_LUONG_1], [DAI_LUONG_2]; vùng quan sát vẽ bằng canvas hoặc SVG; nút Chạy, nút Dừng, nút Đặt lại.
- Chế độ Dự đoán: học sinh điền kết quả dự đoán trước khi bấm Chạy, sau đó hiển thị so sánh dự đoán với kết quả mô hình.
- Bảng số liệu ít nhất 5 dòng tự cập nhật kèm đơn vị đo chuẩn và một đồ thị minh hoạ quan hệ giữa hai đại lượng.
- mo-phong.js: mọi công thức dùng trong mô hình ghi rõ ở phần chú thích cuối tệp kèm phạm vi áp dụng và giới hạn của mô hình.
- mo-phong.css: nền sáng, nhãn to rõ, phần chú thích in được ra A4.
Ràng buộc:
- Chạy hoàn toàn offline: không CDN, không phông chữ tải từ mạng, không gửi dữ liệu người học.
- Công thức và đơn vị phải đúng với kiến thức lớp [LOP]; hiện tượng mô phỏng phải ghi rõ là mô hình minh hoạ, không phải số liệu đo thật, và nêu độ sai khác thường gặp khi làm thí nghiệm thật.
- Không mô tả thí nghiệm dùng hoá chất độc hay thao tác có nguy cơ cháy nổ ngoài danh mục thiết bị trường trung học; nếu có rủi ro thì hiện cảnh báo an toàn trên màn hình.
- Không tạo tệp README; toàn bộ nhãn và giải thích tiếng Việt có dấu.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ kiểm tra, đánh giá",
      moTa: "Đề kiểm tra theo ma trận + đáp án giải thích hiện tượng + rubric chấm tiết thực hành + bảng tự đánh giá của học sinh.",
      phuHop: "Cần công cụ kiểm tra giữa kì, cuối kì và đánh giá tiết thực hành",
      prompt: `Bạn là giáo viên KHTN trung học cơ sở soạn bộ kiểm tra theo Chương trình GDPT 2018.
Dữ liệu: chủ đề [TEN_CHU_DE], lớp [LOP], sách [BO_SACH], thời lượng làm bài 45 phút.
Tạo bốn tệp trong thư mục này:
1. ma-tran.md — bảng ma trận 3 mức độ (nhận biết, thông hiểu, vận dụng), mỗi dòng nêu số câu trắc nghiệm nhiều lựa chọn, số ý trắc nghiệm đúng/sai, số câu tự luận, điểm và yêu cầu cần đạt tương ứng.
2. de-kiem-tra.md — đề 45 phút: 12 câu trắc nghiệm nhiều lựa chọn A, B, C, D; 2 câu trắc nghiệm đúng/sai mỗi câu 4 ý; 3 câu tự luận trong đó có 1 câu giải thích hiện tượng thực tế và 1 câu thiết kế phương án thí nghiệm đơn giản.
- Mỗi câu phải có bối cảnh quan sát được, các phương án cùng độ dài và cùng dạng, cuối câu ghi số điểm.
3. dap-an.md — bảng đáp án kèm một dòng giải thích cho mỗi câu; tự luận có lời giải chuẩn và biểu điểm đến 0,25 điểm, nêu cả cách chấp nhận đáp án diễn đạt khác.
4. rubric-thuc-hanh.md — rubric 4 tiêu chí cho tiết thực hành: lắp dựng dụng cụ, tiến hành và đo, ghi và xử lí số liệu, an toàn và báo cáo; mỗi tiêu chí 4 mức mô tả quan sát được.
Ràng buộc:
- Số liệu trong đề là số liệu mẫu phục vụ tính toán, phải ghi rõ "số liệu mẫu" ở đầu đề; không được trình bày như kết quả đo thật.
- Đơn vị đo và kí hiệu phải chuẩn (N, Pa, mol, gam, mL, độ C); không dùng khái niệm vượt quá lớp [LOP].
- Phương án sai phải tương ứng sai lầm khái niệm phổ biến của học sinh, không phải số ngẫu nhiên.
- Toàn bộ tiếng Việt có dấu; không bịa hình vẽ, số trang hay tên thiết bị trong sách; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Số liệu, đơn vị và tên dụng cụ phải đúng: không chấp nhận kết quả đo hay hiện tượng do agent tự đặt. Nếu sản phẩm có số liệu thì phải tự đo thật hoặc ghi rõ là số liệu mẫu.",
    "Kiểm tra xem giải thích có vô tình dùng kiến thức phổ thông trung học chưa học ở lớp đó không; hiện tượng phải được giải thích bằng đúng khái niệm của chủ đề trong chương trình.",
    "Rà mục an toàn và danh mục hoá chất, thiết bị so với thực tế phòng thí nghiệm của trường; dụng cụ nào trường không có thì thay thế hoặc bỏ hoạt động.",
  ],
  tuKiemTra: [
    "Tôi đã tiến hành hoặc đối chiếu lại thí nghiệm với bộ thiết bị của trường để chắc hiện tượng, thời gian và số liệu trong sản phẩm là khả thi.",
    "Tôi đã soát đơn vị đo, kí hiệu hoá học, tên dụng cụ và mục an toàn; mọi số liệu chưa tự đo đều được đánh dấu là số liệu mẫu.",
  ],
};
