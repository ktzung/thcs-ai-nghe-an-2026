export default {
  slug: "lich-su",
  ten: "Lịch sử",
  moTaNgan: "Tìm hiểu quá khứ qua sử liệu, tái hiện và giải thích sự kiện",
  goiY: [
    "Cách mạng tháng Tám năm 1945 — Lịch sử 9, học kì 1",
    "Nhà nước Văn Lang – Âu Lạc — Lịch sử 6, học kì 1",
    "Việt Nam thời Lý – Trần — Lịch sử 7, học kì 1: kháng chiến chống Mông – Nguyên",
    "Chủ đề lịch sử thế giới lớp 8: các cuộc cách mạng tư sản thời cận đại",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút + phiếu khai thác sử liệu in A4 + 3 câu hỏi kiểm tra miệng có đáp án.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn bài Lịch sử trung học cơ sở theo Chương trình GDPT 2018.
Dữ liệu: bài [TEN_BAI_DAY], sách [BO_SACH], lớp [LOP], thời lượng [SO_TIET] tiết 45 phút.
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án một tiết, đủ 4 hoạt động: mở đầu, hình thành kiến thức mới, luyện tập, vận dụng.
- Mỗi hoạt động ghi: mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến, sử liệu cần dùng.
- Kiến thức mới tổ chức theo mạch: bối cảnh, diễn biến, kết quả, ý nghĩa; mỗi mạch có ít nhất 1 câu hỏi cho học sinh trả lời.
- Tổng thời lượng đúng 45 phút.
2. phieu-hoc-tap.md — phiếu học tập in ra A4: bảng niên biểu ba cột (thời gian, sự kiện, nội dung chính) để điền, 1 yêu cầu quan sát tranh ảnh với chỗ ghi nguồn sử liệu, 2 câu hỏi giải thích nguyên nhân hoặc ý nghĩa.
3. cau-hoi-mieng.md — 3 câu hỏi miệng kèm đáp án và gợi ý nhận xét, trong đó 1 câu hỏi nêu ý kiến để học sinh đồng tình hoặc không đồng tình.
Ràng buộc:
- Không bịa trích dẫn, không tự đặt số liệu thương vong, tên văn kiện, lời phát biểu của nhân vật; mọi mốc thời gian và tên riêng phải ghi đúng như sách giáo khoa.
- Phần tranh ảnh chỉ mô tả loại sử liệu cần dùng và để chỗ "[GIAO_VIEN_DAN_TU_LIEU]", không tải ảnh có bản quyền.
- Chỗ nào cần đối chiếu sách thì ghi "[GIAO_VIEN_BO_SUNG]". Toàn bộ tiếng Việt có dấu, viết hoa đúng tên riêng và triều đại. Không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Dòng thời gian và bản đồ tương tác offline",
      moTa: "Một trang web tĩnh mở bằng nháy đúp: dòng thời gian bấm vào mốc hiện nội dung, sơ đồ nguyên nhân - diễn biến - kết quả, 6 câu tự chấm, in ra A4 được.",
      phuHop: "Cần học sinh tự ôn tập theo mốc thời gian, phát qua USB",
      prompt: `Mục tiêu: tạo trang ôn tập Lịch sử chạy offline cho lớp [LOP], bài [TEN_BAI_DAY], giai đoạn [GIAI_DOAN].
Phạm vi: chỉ tạo ba tệp index.html, su.css, duong-thoi-gian.js trong thư mục này; không dùng thư viện ngoài.
Kết quả:
- index.html: dòng thời gian nằm ngang gồm 6 đến 10 mốc, bấm vào mỗi mốc thì hiện bảng nội dung gồm năm, sự kiện, nhân vật liên quan, ý nghĩa và ô ghi nguồn sử liệu.
- Sơ đồ ba khối Nguyên nhân - Diễn biến - Kết quả, mỗi khối có 3 đến 5 gạch đầu dòng ngắn.
- Khối Luyện tập: 6 câu tự chấm gồm 3 câu sắp xếp mốc theo thứ tự thời gian và 3 câu hỏi đúng/sai có phản hồi ngay trên trang.
- duong-thoi-gian.js: chứa mảng các mốc và câu hỏi, mỗi mốc có trường nam, su_kien, nguon_ghi_chu; chỉ tính điểm tại chỗ, không gửi dữ liệu đi đâu.
- su.css: chữ đủ lớn cho máy chiếu, dòng thời gian cuộn ngang được trên màn hình nhỏ, in ra A4 không mất mốc nào.
Ràng buộc:
- Chạy hoàn toàn offline: không CDN, không phông chữ tải từ mạng, không theo dõi người học, không tải ảnh từ mạng.
- Mỗi mốc phải ghi rõ năm và nguồn "theo sách giáo khoa"; mốc nào chưa chắc chắn thì để trống kèm chú thích "[GIAO_VIEN_KIEM_LAI]".
- Không suy diễn nguyên nhân hay ý nghĩa vượt quá sách giáo khoa; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ kiểm tra, đánh giá",
      moTa: "Đề kiểm tra theo ma trận + đáp án có dẫn chứng + rubric chấm bài tự luận lịch sử + bảng hỏi ôn tập theo mốc.",
      phuHop: "Cần công cụ kiểm tra cuối tuần, cuối chủ đề, cuối kì",
      prompt: `Bạn là giáo viên Lịch sử trung học cơ sở soạn bộ kiểm tra theo Chương trình GDPT 2018.
Dữ liệu: chủ đề [TEN_CHU_DE], lớp [LOP], sách [BO_SACH], thời lượng làm bài 45 phút.
Tạo bốn tệp trong thư mục này:
1. ma-tran.md — bảng ma trận 3 mức độ (nhận biết, thông hiểu, vận dụng): mỗi dòng nêu số câu trắc nghiệm nhiều lựa chọn, số ý trắc nghiệm đúng/sai, số câu tự luận, điểm và yêu cầu cần đạt.
2. de-kiem-tra.md — đề 45 phút: 12 câu trắc nghiệm nhiều lựa chọn A, B, C, D; 2 câu trắc nghiệm đúng/sai mỗi câu 4 ý; 2 câu tự luận, trong đó 1 câu yêu cầu nêu chứng cứ và 1 câu yêu cầu bày tỏ ý kiến về một nhận định.
- Mỗi câu phải có ngữ cảnh rõ, phương án cùng độ dài, cuối câu ghi số điểm.
3. dap-an.md — bảng đáp án, mỗi câu một dòng nêu mốc thời gian hoặc sự kiện làm căn cứ; tự luận có đáp án chuẩn theo ý, mỗi ý kèm dẫn chứng cụ thể và biểu điểm đến 0,25 điểm.
4. rubric-tu-luan.md — rubric 4 mức cho bài tự luận lịch sử theo 4 tiêu chí: xác định đúng bối cảnh, dùng chứng cụ thể, lập luận nguyên nhân và kết quả, dùng thuật ngữ lịch sử; mỗi tiêu chí viết mô tả quan sát được.
Ràng buộc:
- Toàn bộ mốc thời gian, tên nhân vật, địa danh, tên sự kiện phải khớp sách giáo khoa; phương án sai phải là nhầm lẫn học sinh thật hay mắc (nhầm năm, nhầm nhân vật, nhầm giai đoạn), không phải chi tiết bịa đặt.
- Không ra câu hỏi yêu cầu học sinh thuộc số liệu hiếm hoặc trích nói chưa chắc chắn; mỗi câu hỏi chỉ kiểm tra một ý.
- Không chép nguyên văn câu hỏi trong sách bài tập; toàn bộ tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Đối chiếu từng mốc ngày, tháng, năm; tên nhân vật, địa danh, tên triều đại với sách giáo khoa. Agent thường tạo chi tiết gần đúng nhưng sai năm hoặc nhầm nhân vật, đây là lỗi nghiêm trọng nhất của môn Lịch sử.",
    "Không chấp nhận trích dẫn, số liệu thương vong hay tên văn kiện mà agent tự đặt; sử liệu đưa vào học liệu phải do giáo viên dán từ sách, bảo tàng hoặc nguồn đáng tin cậy.",
    "Tách rõ ba lớp: sự kiện, nhận định của sách, suy luận của học sinh; rà cách diễn đạt để không khái quát hoá quá mức và viết hoa đúng tên riêng lịch sử.",
  ],
  tuKiemTra: [
    "Tôi đã kiểm tra lại mọi mốc thời gian, tên nhân vật, địa danh và tên sự kiện trong sản phẩm so với sách giáo khoa.",
    "Tôi đã tự viết câu trả lời cho 2 câu tự luận và đối chiếu xem đáp án có đòi hỏi dẫn chứng cụ thể hay chỉ là nhận định chung.",
  ],
};
