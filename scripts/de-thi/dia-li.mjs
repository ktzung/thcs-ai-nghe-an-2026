export default {
  slug: "dia-li",
  ten: "Địa lí",
  moTaNgan: "Đọc Atlat, khai thác số liệu và giải thích hiện tượng địa lí",
  goiY: [
    "Địa lí 8: Đặc điểm khí hậu Việt Nam",
    "Địa lí 9: Khai thác thế mạnh ở Tây Nguyên",
    "Địa lí 6: Tỉ lệ bản đồ và tính khoảng cách thực tế",
    "Địa lí 7: Đặc điểm môi trường đới nóng và hoạt động nông nghiệp",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút có hoạt động khai thác Atlat + phiếu học tập in A4 kèm bảng số liệu + 3 câu hỏi miệng có đáp án.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là giáo viên Địa lí trung học cơ sở đang soạn một tiết dạy theo Chương trình GDPT 2018.
Đầu vào: bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], học sinh nông thôn Nghệ An.
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án một tiết 45 phút, đủ 4 hoạt động: mở đầu, hình thành kiến thức, luyện tập, vận dụng; mỗi hoạt động ghi mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến; tổng thời lượng đúng 45 phút.
2. Trong giáo án phải có ít nhất một hoạt động khai thác Atlat Địa lí Việt Nam và một hoạt động khai thác bảng số liệu hoặc lược đồ; chỗ cần số trang Atlat thì để trống cho giáo viên điền theo đúng bản Atlat nhà trường đang dùng.
3. phieu-hoc-tap.md — phiếu học tập in ra A4 gồm: 1 bảng số liệu hoặc 1 lược đồ để học sinh đọc, 3 câu hỏi tăng dần mức độ (nhận biết, thông hiểu, vận dụng) và 1 câu hỏi giải thích nguyên nhân.
4. cau-hoi-mieng.md — 3 câu hỏi kiểm tra miệng kèm đáp án và gợi ý nhận xét.
Ràng buộc: không tự đặt số liệu dân số, diện tích, sản lượng, khí hậu; chỗ chưa chắc chắn thì ghi [SO_LIEU_GIAO_VIEN_DAI] kèm dòng "nguồn phải tra: Niên giám thống kê hoặc Atlat Địa lí Việt Nam"; ghi rõ năm của mọi số liệu; không nêu số hiệu văn bản chính sách; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Atlat số và biểu đồ tương tác chạy offline",
      moTa: "Trang web tĩnh mở bằng nháy đúp: lược đồ SVG bấm được, biểu đồ vẽ từ bảng số liệu, 5 câu hỏi đọc biểu đồ tự chấm, in ra A4.",
      phuHop: "Cần học sinh tự khai thác Atlat và biểu đồ ở nhà, phát qua USB",
      prompt: `Mục tiêu: tạo trang "Phòng Địa lí số" cho lớp [LOP], chủ đề [CHU_DE], học sinh mở bằng cách nháy đúp tệp index.html, không cần mạng.
Phạm vi: chỉ tạo ba tệp index.html, dia-li.css, du-lieu.js trong thư mục này.
Kết quả:
- index.html gồm 4 phần: lược đồ, biểu đồ, bộ câu hỏi, nút in.
- Lược đồ Việt Nam vẽ bằng SVG với tối thiểu 8 đối tượng bấm được (dãy núi, con sông, mỏ khoáng sản, đô thị, vùng kinh tế trọng điểm); bấm vào hiện hộp thông tin ngắn.
- Biểu đồ cột hoặc đường vẽ bằng SVG hay canvas lấy từ bảng số liệu trong du-lieu.js, có nút chuyển qua lại giữa bảng số liệu và biểu đồ.
- 5 câu hỏi tự chấm về kĩ năng đọc biểu đồ và đọc lược đồ, có phản hồi đúng hoặc sai kèm giải thích một dòng.
- dia-li.css: nền sáng, chữ đủ lớn cho máy chiếu, tương phản cao, có @media print để in không cắt nội dung.
- du-lieu.js: chứa toàn bộ số liệu dưới dạng mảng, mỗi tập số liệu có trường "nguon" ghi tên nguồn và năm lấy số liệu.
Ràng buộc: chạy hoàn toàn offline, không dùng CDN, không tải phông chữ hay ảnh từ mạng, không thu thập dữ liệu người dùng; số liệu phải lấy từ nguồn công khai và ghi rõ năm, tuyệt đối không tự đặt số liệu; tên địa danh và vị trí đối tượng phải khớp Atlat Địa lí Việt Nam; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Đề kiểm tra kèm ma trận, đáp án và rubric",
      moTa: "Ma trận 4 mức độ + đề 12 câu trắc nghiệm và 4 câu tự luận khai thác Atlat, biểu đồ + đáp án có giải thích + rubric chấm tự luận.",
      phuHop: "Cần công cụ kiểm tra giữa học kì, cuối chủ đề",
      prompt: `Dựa trên bài [TEN_BAI_DAY], lớp [LOP], sách [BO_SACH], tạo bộ công cụ kiểm tra đánh giá gồm 4 tệp trong thư mục này:
1. ma-tran.md — ma trận đề bảng 4 mức độ theo tỉ lệ nhận biết 40%, thông hiểu 30%, vận dụng 20%, vận dụng cao 10%; mỗi ô ghi rõ mạch kiến thức, số câu và điểm.
2. de-kiem-tra.md — đề gồm hai phần, mỗi câu ghi rõ mức độ và điểm.
   Phần I: 12 câu trắc nghiệm bốn lựa chọn A, B, C, D dùng chung một nhóm lược đồ và bảng số liệu có ghi nguồn và năm.
   Phần II: 4 câu tự luận ngắn theo đúng dạng của môn: đọc Atlat rồi mô tả, nhận xét biểu đồ, giải thích nguyên nhân, liên hệ địa phương Nghệ An.
3. dap-an.md — bảng đáp án trắc nghiệm kèm giải thích một dòng cho từng phương án sai, kèm đáp án và biểu điểm tự luận theo ý.
4. rubric.md — rubric 4 mức cho câu tự luận với tiêu chí: đúng kiến thức, biết dẫn số liệu kèm năm, lập luận nguyên nhân hợp lí, diễn đạt mạch lạc.
Ràng buộc: mỗi câu phải khớp một ô trong ma trận; không trùng ý; không dùng phủ định kép; ba phương án sai phải là lỗi học sinh hay mắc thật (nhầm vùng với miền, nhầm năm, đọc sai đơn vị); mọi số liệu phải kèm nguồn, chưa có nguồn thì ghi [SO_LIEU_GIAO_VIEN_DAI]; không tạo tệp README; toàn bộ tiếng Việt có dấu.`,
    },
  ],
  dacThu: [
    "Mọi số liệu dân số, diện tích, sản lượng, nhiệt độ, mưa và năm lấy số liệu phải có nguồn rõ ràng (Niên giám thống kê, Atlat Địa lí Việt Nam, Tổng cục Thống kê). Agent rất hay đưa số liệu trông hợp lí nhưng không tồn tại.",
    "Số trang và ký hiệu trong Atlat Địa lí Việt Nam khác nhau giữa các lần tái bản và giữa các nhà xuất bản. Hãy mở đúng cuốn Atlat nhà trường đang dùng để đối chiếu số trang, ký hiệu khoáng sản và ước lượng độ cao trước khi đưa vào học liệu.",
    "Tên và vị trí đơn vị hành chính đã thay đổi sau sáp nhập tỉnh, thành phố. Kiểm tra từng tên địa danh trong sản phẩm xem còn đúng với hiện hành hay không, và ghi rõ mốc năm của bản đồ.",
  ],
  tuKiemTra: [
    "Tôi đã đối chiếu từng số liệu và năm lấy số liệu trong sản phẩm với Niên giám thống kê hoặc Atlat Địa lí Việt Nam đang dùng, và ghi rõ nguồn ngay dưới bảng số liệu.",
    "Tôi đã tự đọc lược đồ và tự làm hết câu hỏi biểu đồ trong sản phẩm, đồng thời kiểm tra tên địa danh khớp với bản đồ hành chính hiện hành.",
  ],
};
