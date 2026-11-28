export default {
  slug: "tieng-anh",
  ten: "Tiếng Anh",
  moTaNgan: "Giao tiếp 4 kỹ năng và ngữ pháp, từ vựng theo bậc A1-B2",
  goiY: [
    "Global Success 9, Unit 1: Local environment (lớp 9, học kì 1)",
    "Global Success 8, Unit 2: Our customs (lớp 8, học kì 1)",
    "Global Success 7, Unit 5: Food and drinks (lớp 7, học kì 1)",
    "Global Success 6, Unit 1: My new school (lớp 6, học kì 1)",
  ],
  nhom: [
    {
      ma: "A",
      ten: "Bộ học liệu một tiết dạy",
      moTa: "Giáo án 45 phút cho một kỹ năng + worksheet in A4 + 3 câu hỏi kiểm tra miệng, có phần lời thoại của giáo viên.",
      phuHop: "Người mới dùng agent lần đầu",
      prompt: `Bạn là trợ lý soạn bài Tiếng Anh trung học cơ sở theo Chương trình GDPT 2018, viết tiến trình bằng tiếng Việt và toàn bộ ngữ liệu bằng tiếng Anh.
Dữ liệu: sách [BO_SACH], lớp [LOP], unit [TEN_UNIT], kỹ năng chính [KY_NANG_CHINH] (nghe, nói, đọc, viết hoặc ngôn ngữ), thời lượng [SO_TIET] tiết 45 phút.
Hãy tạo ba tệp trong thư mục này:
1. giao-an.md — giáo án một tiết theo trình tự Pre/While/Post cho kỹ năng chính.
- Mỗi hoạt động ghi: mục tiêu, thời lượng, việc của giáo viên, việc của học sinh, sản phẩm dự kiến, thời gian dự kiến.
- Có sẵn lời giáo viên nói trên lớp bằng tiếng Anh (teacher's language) cho từng bước chuyển hoạt động, mỗi câu không quá 15 từ.
- Tổng thời lượng đúng 45 phút.
2. worksheet.md — phiếu bài tập in ra A4: phần từ vựng mới (word, phonetic, nghĩa tiếng Việt, 1 ví dụ), phần bài tập kỹ năng, phần output cho học sinh viết hoặc nói 5-7 câu.
3. kiem-tra-mieng.md — 3 câu hỏi miệng kèm gợi ý trả lời, mỗi câu có thêm 1 phương án hỗ trợ cho học sinh yếu.
Ràng buộc:
- Từ vựng lấy trong bảng từ của unit đã nêu; nếu cần từ ngoài bảng từ thì ghi rõ nghĩa tiếng Việt và đánh dấu ngoặc đơn.
- Không bịa tên bài đọc, đoạn hội thoại, nhân vật hay số trang trong sách giáo khoa; chỗ chưa chắc chắn thì ghi "[GIAO_VIEN_BO_SUNG]".
- Câu tiếng Anh phải tự nhiên, đúng ngữ pháp và trong tầm trình độ lớp [LOP]; phần giải thích tiến trình và lưu ý sư phạm viết tiếng Việt có dấu. Không tạo tệp README.`,
    },
    {
      ma: "B",
      ten: "Trang tự học tiếng Anh chạy offline",
      moTa: "Một trang web tĩnh mở bằng nháy đúp: bảng từ vựng có nút đọc câu, bài đọc tự chấm điểm, phần nói theo mẫu, in ra A4 được.",
      phuHop: "Muốn học sinh tự học ở nhà, phát qua USB",
      prompt: `Mục tiêu: tạo trang tự học Tiếng Anh offline cho học sinh lớp [LOP], unit [TEN_UNIT].
Phạm vi: chỉ tạo ba tệp index.html, hoc.css, tu-hoc.js trong thư mục này; không dùng thư viện bên ngoài.
Kết quả:
- index.html gồm 3 khối: Vocabulary (bảng từ), Reading (đoạn văn 150-200 từ và 5 câu hỏi), Speaking (6 câu mẫu để học sinh luyện nói theo).
- Vocabulary: mỗi từ có phiên âm IPA, nghĩa tiếng Việt, một ví dụ và nút Lo để đọc to cả từ lẫn câu ví dụ bằng speechSynthesis với lang en-GB; nếu trình duyệt không có giọng đọc thì ẩn nút và ghi chú.
- Reading: 5 câu hỏi nhiều lựa chọn có phản hồi đúng/sai ngay tại chỗ kèm giải thích một dòng và vị trí câu chứa đáp án trong bài đọc.
- Speaking: mỗi câu mẫu có nút phát, ô ghi gợi ý trả lời và nút Hiện câu hỏi để học sinh tự luyện theo cặp.
- tu-hoc.js chứa toàn bộ dữ liệu từ vựng, bài đọc, câu hỏi, đáp án trong tệp; không gửi dữ liệu đi đâu.
- hoc.css: chữ đủ lớn cho máy chiếu, khoảng cách dòng rộng để dễ đọc, in ra A4 không cắt nội dung.
Ràng buộc:
- Chạy hoàn toàn offline: không CDN, không font tải từ mạng, không API bên ngoài, không theo dõi người học.
- Độ dài đoạn văn và cấu trúc ngữ pháp phải khớp trình độ lớp [LOP]; không dùng thành ngữ hay thì chưa học.
- Không tạo tệp README; nhãn trên giao diện viết tiếng Anh, phần hướng dẫn cho giáo viên viết tiếng Việt có dấu.`,
    },
    {
      ma: "C",
      ten: "Bộ công cụ kiểm tra 4 kỹ năng",
      moTa: "Đề kiểm tra kỹ năng đọc-viết nghe-nói kèm script đọc cho giáo viên, ma trận, đáp án và rubric nói 4 tiêu chí.",
      phuHop: "Cần công cụ kiểm tra giữa kì, cuối kì, cuối chủ đề",
      prompt: `Bạn là tổ trưởng chuyên môn Tiếng Anh trung học cơ sở soạn đề kiểm tra theo Chương trình GDPT 2018.
Dữ liệu: lớp [LOP], sách [BO_SACH], phạm vi [PHAM_VI_UNIT], thời lượng làm bài [SO_PHUT] phút cho kỹ năng viết và đọc.
Tạo bốn tệp trong thư mục này:
1. ma-tran.md — bảng ma trận 3 mức độ (nhận biết, thông hiểu, vận dụng) cho từng phần: Listening, Phonetics và Vocabulary và Grammar, Reading, Writing; ghi số câu, điểm, yêu cầu cần đạt.
2. de-kiem-tra.md — đề in được cho học sinh: bài nghe với ô trả lời, 10 câu ngữ âm và từ vựng - ngữ pháp, 1 bài đọc 180-220 từ với 5 câu chọn đáp án và 3 câu trả lời ngắn, 1 đề viết 60-80 từ kèm dàn ý gợi ý.
3. script-nghe.md — lời đọc của giáo viên cho bài nghe: độ dài 120-160 từ, tốc độ chậm vừa, đọc 2 lần, đánh dấu chỗ ngắt hơi, kèm transcript có in đậm đáp án.
4. dap-an-va-rubric.md — bảng đáp án chi tiết cho từng câu; rubric nói 4 tiêu chí (nội dung, độ lưu loát, từ vựng và ngữ pháp, phát âm) mỗi tiêu chí 4 mức mô tả cụ thể; rubric viết theo thang điểm nội dung, bố cục, ngôn ngữ.
Ràng buộc:
- Lời thoại và đáp án bài nghe phải tự viết, không lấy lại bài nghe có bản quyền; nhân vật và ngữ cảnh gần gũi học sinh Việt Nam.
- Không dùng từ ngoài bảng từ của các unit đã nêu mà không chú nghĩa; câu hỏi không có hai đáp án cùng đúng.
- Mọi câu tiếng Anh phải tự nhiên, đúng ngữ pháp, đúng thì đã học; đáp án câu trả lời ngắn chấp nhận được nhiều cách diễn đạt.
- Toàn bộ hướng dẫn cho giáo viên viết tiếng Việt có dấu; không tạo tệp README.`,
    },
  ],
  dacThu: [
    "Đọc to toàn bộ lời thoại và bài khoá: câu đúng ngữ pháp nhưng không tự nhiên, hoặc cụm từ người bản xứ không dùng, là lỗi phổ biến nhất khi agent soạn môn Tiếng Anh.",
    "Kiểm tra từ vựng và thì có vượt trình độ lớp học không, đoạn đọc có nằm trong khoảng 150-220 từ theo quy định của sách hay không; từ ngoài bảng từ phải có nghĩa tiếng Việt.",
    "Bài nghe phải có script đọc và transcript đi kèm, độ dài và tốc độ đọc phù hợp; tự đọc thử một lần để chắc rằng học sinh nghe được trong hai lần đọc.",
  ],
  tuKiemTra: [
    "Tôi đã đọc to mọi câu tiếng Anh trong sản phẩm và sửa những câu nghe gượng hoặc vượt trình độ học sinh lớp mình.",
    "Tôi đã đối chiếu từ vựng với bảng từ của unit trong sách giáo khoa và tự làm hết phần đọc, phần viết trước khi đưa cho học sinh.",
  ],
};
