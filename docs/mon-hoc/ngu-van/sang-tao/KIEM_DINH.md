# Kiểm định · Không gian sáng tạo học liệu số Ngữ văn

Tài liệu này ghi lại **cách đã kiểm** và **điểm chưa kiểm** của phân hệ `docs/mon-hoc/ngu-van/sang-tao`. Mọi số liệu dưới đây lấy từ lệnh chạy trên máy phát triển ngày 28/11/2026, không phải ước lượng.

## 1. Phạm vi sản phẩm

| Thành phần | Số lượng | Đường dẫn |
| --- | --- | --- |
| Tài nguyên | 60 (10 nhóm × 6), 12 mẫu tiêu biểu | `data/catalog.js` |
| Trang thư viện một cửa (5 màn, hash routing) | 1 | `index.html` |
| Sản phẩm HTML chạy độc lập | 120 (60 bản giáo viên + 60 bản học sinh) | `san-pham/*.html` |
| Dữ liệu chỉnh sửa | 120 JSON | `san-pham/*.json` |
| Tệp prompt TXT | 300 (60 × 5 loại) | `prompts/*.txt` |
| Ảnh bìa SVG sinh tất định | 60 | `thumbnails/*.svg` |
| Kiểu showcase có bộ vẽ riêng | 53 | `assets/showcase-*.js` |
| Giao diện | 1 stylesheet ~31 KB, không CDN | `assets/literature.css` |

Không có tệp PDF tĩnh trong thư mục. Bản in do chính trình duyệt xuất từ stylesheet A4 của từng sản phẩm (nút **Mở bản in · lưu PDF** trong tab *Sản phẩm mẫu*); cách này giữ cho bản in luôn khớp với HTML đang xem.

## 2. Lệnh tái tạo và kiểm

```sh
python3 scripts/build_literature_lab.py        # dữ liệu -> gallery, data/, thumbnails/, san-pham/
node scripts/build_literature_prompts.mjs      # 300 TXT đúng bằng nội dung studio render
python3 scripts/build_literature_package.py    # docs/resources/subject-studio/Ngu_van_sang_tao.zip
node scripts/audit_literature_prompts.mjs      # 12 thành phần, biến, TXT ≡ trình duyệt, rò rỉ dữ kiện mẫu
node scripts/qa_literature_lab.mjs             # QA trình duyệt với máy chủ tĩnh ở 127.0.0.1:8769
python3 scripts/qa_ui_integrity.py             # hồi quy liên kết nội bộ và các gói đã publish
```

`qa_literature_lab.mjs` dùng `BASE_URL`, `PLAYWRIGHT_MODULE`, `BROWSER_EXECUTABLE` như các script QA khác trong repo; để kiểm bản đã publish, chạy với `BASE_URL=https://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/ngu-van/sang-tao/`. Chứng cứ chạy nằm ở `.build/literature/` (`qa-report.json`, `prompt-audit.json`, `package-report.json`, `build-manifest.json`, ảnh chụp `*-1440.png`, `*-390.png`).

## 3. Kết quả kiểm

| Hạng mục | Cách kiểm | Kết quả |
| --- | --- | --- |
| Cấu trúc dữ liệu | builder assert: 60 ID khớp khung 10×6, không trùng, checklist ≥9, workflow = 4 giai đoạn, fields 2–6, `sourceText` >160 ký tự, không chứa `TODO/placeholder`, rubric đủ 100 điểm, matrix đúng 10 điểm, mọi `sourceReferences` có trong registry | đạt, `build-manifest.json` báo 60/10 nhóm |
| Master Prompt | `audit_literature_prompts.mjs` trên cả 60 tài nguyên: đúng 12 nhãn theo thứ tự; ROLE/TASK/OUTPUT SPECIFICATION/ITERATION khác nhau 60/60; bản template giữ ≥12 biến, bản đã điền không còn `{{ }}`; không còn chỗ giương | `clean: 60/60`, median 2.524 ký tự/prompt |
| Prompt không dính mẫu cũ | sinh bản thay `literary_work`/`author`/`source_text`, tìm cả từ khóa đặc trưng (tần suất 1/60) lẫn tên riêng trích từ `work`/`author` trong mục 1–12 | 0/60 rò rỉ. Ba đường sinh text đã sửa: §5 thay nhiệm vụ mẫu bằng mô tả theo loại sản phẩm, §8 cảnh báo khi phong cách vẫn lấy từ mẫu, §11 bỏ dòng tiêu chí trích từ checklist của tác liệu mẫu |
| TXT ≡ trình duyệt | `build_literature_prompts.mjs` chạy đúng `prompt-engine.js` trong `node:vm`; QA đối chiếu nội dung tệp với nội dung trang render | 300/300 khớp từng byte |
| Sản phẩm mẫu | 120 HTML mở độc lập, mỗi trang tự mount showcase; 12 mẫu tiêu biểu chờ trạng thái "sẵn sàng" trong khung xem trước | đạt, không lỗi trang |
| Bản học sinh | so JSON giáo viên và học sinh cùng tài nguyên; bộ lọc bỏ `teacher*`, `reference`, `answerKey`, `solution` | bản học sinh nhỏ hơn và không còn trường tham chiếu của giáo viên |
| Điều hướng | 7 tab permalink cho từng tài nguyên; đổi tài nguyên bằng select; nút về bộ sưu tập giữ nguyên bộ lọc; tab không hợp lệ rơi về *Sản phẩm mẫu* | đạt |
| Studio tùy chỉnh | đổi trường -> prompt đổi; đổi tác phẩm -> xóa trường gắn ngữ liệu mẫu và hiện cảnh báo; phiên bản cơ bản/nâng cao; chỉnh trực tiếp; lưu phiên bản và khôi phục; tải TXT/JSON | đạt, trạng thái còn sau khi tải lại trang |
| Bộ lọc thư viện | từ khóa không dấu, 10 nhóm, khối, năng lực, loại sản phẩm, độ khó, yêu thích, tải thêm, trạng thái rỗng | đạt, số đếm khớp bộ lọc |
| Tiếp cận | nhãn ARIA cho tab/`aria-pressed`/`role=status`, `:focus-visible` theo `ui.css`, điều khiển ≥44 px, không dùng emoji làm biểu tượng, `prefers-reduced-motion` | đạt ở 360/390/768/1024/1440 px, không tràn ngang |
| Liên kết | `requestfailed` và phản hồi ≥400 trong toàn phiên QA; 60 ảnh bìa `decode()` | 137 kiểm tra đạt, 0 yêu cầu lỗi, 0 lỗi trang, 0 tràn ngang |
| Ngoại tuyến | `Ngu_van_sang_tao.zip` (4,1 MB, 626 mục) giải nén và mở bằng `file://` | trang chạy, prompt studio dài 3.891 ký tự, 0 request thất bại, 0 lỗi trang; `CourseUI` và Be Vietnam Pro ở trạng thái `loaded`, `document.fonts.check` đạt cho cả hai họ |
| Bản đã publish | chạy lại `qa_literature_lab.mjs` với `BASE_URL` trỏ GitHub Pages ngày 28/11/2026, sau commit `8d87944` | 137/137 kiểm tra đạt, 0 request lỗi, 0 lỗi trang; mọi URL của thư viện trả về 200 và ZIP trên server khớp từng byte với gói đã kiểm offline |
| Hồi quy | `qa_ui_integrity.py` | passed: 979 liên kết nội bộ, 1.491 đường dẫn cũ được giữ, `Bo_san_pham_13_mon.zip` không đổi |

## 4. Tự chấm theo rubric 100 điểm

| Tiêu chí | Điểm | Chứng cứ chính |
| --- | --- | --- |
| Chuyên môn Ngữ văn | 19/20 | ngữ liệu tự biên soạn hoặc tóm lược có ghi nguồn trong tab *Tổng quan*; 4 câu sư phạm dính mẫu gốc đã viết lại (LIT01, LIT02) |
| Giá trị sư phạm | 23/25 | mỗi tài nguyên có vấn đề sư phạm, mục tiêu quan sát được, 4 giai đoạn lên lớp; chưa đối chiếu từng bài trong SGK |
| Chất lượng prompt | 15/15 | 12 thành phần, 15 biến chuẩn + tham số riêng, 0/60 rò rỉ dữ kiện mẫu |
| Thiết kế thị giác | 18/20 | hệ editorial giấy ngà–navy–vàng đồng, serif cho hiển thị, 9 mô-típ ảnh bìa theo loại sản phẩm; chưa rà liên trang trên Safari/Firefox |
| Tương tác | 9/10 | 53 kiểu showcase thật, trình chiếu/in/philên bản hoạt động; một vài loại không có chế độ trình chiếu nên nút chỉ hiện khi renderer hỗ trợ |
| Tiếp cận và tái sử dụng | 5/5 | không CDN, HTML/JSON mở offline, phím and nhãn ARIA, in A4 |
| Đạo đức và quyền | 5/5 | không dữ liệu nhận diện học sinh, ghi rõ nguyên tác/tóm lược/chuyển thể, ràng buộc chặn bịa trích dẫn |
| **Tổng** | **94/100** |rubric chỉ là tự đánh giá; điểm thật cần biên bản kiểm của tổ chuyên môn |

## 5. Giới hạn cần biết trước khi dùng

- Trang này **chưa được liên kết từ các trang đã publish** (theo yêu cầu không sửa trang cũ). Truy cập bằng URL trực tiếp, từ ZIP, hoặc thêm một liên kết vào `docs/mon-hoc/ngu-van/index.html` khi quy trình `build_subject_studio.py` chạy lại.
- Khối lớp là **gợi ý độ khó hoạt động**, không phải khẳng định trong sách giáo khoa; giáo viên cần đối chiếu chương trình và kế hoạch giáo dục của trường.
- Website **không gọi API AI nào**. Studio chuẩn bị prompt và lưu nháp trên thiết bị; sản phẩm do công cụ thầy cô chọn tạo ra rồi mới đưa vào tab *Đánh giá chất lượng*.
- Khi mở bằng `file://`, trình duyệt có thể chặn `localStorage`; khi đó dùng nút tải TXT/JSON để giữ bản làm dở.
- Ảnh bìa là SVG **minh họa cấu trúc** theo loại sản phẩm, không phải ảnh tư liệu hay ảnh chụp sách.
- Chữ serif cho tiêu đề lấy từ máy người dùng theo chuỗi `Lora → Noto Serif → Georgia`; chỉ thân văn bản Be Vietnam Pro là nhúng kèm trong gói. Máy tối giản font hệ thống sẽ thấy Georgia, không phải Lora.
- Tự động hóa mới chạy trên Chromium headless. Chưa kiểm trên Safari, Firefox, trình duyệt điện thoại thật và chưa kiểm tự động 120 bản in PDF.
- Phần âm thanh (podcast, trailer) là kịch bản và chuỗi cảnh HTML; không có tệp MP4/MP3 nào được tạo.
