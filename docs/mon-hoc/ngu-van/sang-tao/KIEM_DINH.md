# Kiểm định · Không gian sáng tạo học liệu số Ngữ văn

Tài liệu ghi phạm vi kiểm định và giới hạn của phân hệ `docs/mon-hoc/ngu-van/sang-tao/`. **Bản dựng cục bộ đã qua các cửa kiểm kỹ thuật bên dưới ngày 28/11/2026; công bố GitHub Pages được xác nhận riêng sau khi đóng gói bản chốt.** Kết quả kiểm là bằng chứng cho phạm vi đã chạy, không là chứng nhận chất lượng chuyên môn hay hiệu quả học tập.

## Phạm vi bản dựng

- 60 tài nguyên thuộc 10 nhóm, sáu tài nguyên mỗi nhóm, gồm 12 mẫu tiêu biểu. Mỗi tài nguyên có sản phẩm đã biên soạn, mục tiêu, Master Prompt, tham số tùy chỉnh, quy trình trên lớp và checklist chất lượng.
- 120 bản HTML và 120 JSON dành riêng cho giáo viên/học sinh; 120 PDF; 60 ảnh WebP chụp sản phẩm thật; 300 TXT prompt thuộc năm biến thể.
- Prompt dùng 12 thành phần; studio và TXT dùng chung bộ máy dựng. Thay dữ kiện chỉ đổi prompt, không tự thay sản phẩm mẫu bằng kết quả AI mới.
- Studio sáu công việc Ngữ văn, tệp Office và các xưởng môn học cũ tiếp tục có đường truy cập. Hai gói ngoại tuyến hiện tại đi cùng các bản ZIP trước nâng cấp được lưu riêng.

**Không tự chấm 90/100 hoặc 94/100 từ số lượng mục hoàn thành.** Checklist, phép tính và thử trình duyệt không thay thẩm định của giáo viên. Dữ liệu hư cấu và rubric mẫu không tạo ra điểm năng lực chính thức.

## Kết quả kiểm có bằng chứng

| Phạm vi | Kết quả cục bộ | Báo cáo |
| --- | --- | --- |
| Dữ liệu, loại sản phẩm và nội dung mẫu | 60 ID, 10 nhóm, 12 mẫu tiêu biểu; kiểm cấu trúc, nhánh/đồ thị, đáp án trò chơi, tổng rubric 100 và ma trận 10 | `build-manifest.json`, `completion/qa-completion.json` |
| Prompt và TXT | 60/60 tài nguyên qua audit; đủ 12 phần, TXT khớp bộ dựng; vai trò/nhiệm vụ/đầu ra/vòng sửa được kiểm tính riêng | `prompt-audit.json` |
| Đổi tác phẩm/tác giả/nguồn | Có ca kiểm riêng cho đổi tác phẩm, chỉ đổi tác giả và chỉ đổi nguồn; phần dựa vào ví dụ cũ phải chuyển sang yêu cầu trung tính, bỏ nguồn cũ và yêu cầu bổ sung dữ liệu thiếu | `completion/qa-completion.json` |
| Nguồn, bản học sinh và sửa tay | Kiểm provenance trong prompt; loại trường chỉ dành giáo viên khỏi JSON và dữ liệu HTML học sinh; kiểm snapshot/khôi phục khi rời sửa trực tiếp | `completion/qa-completion.json` |
| Sản phẩm và tải trực tiếp | 120 bản HTML mount đúng dữ liệu; 360 lượt kiểm tải HTML/JSON/PDF; bộ hoàn thiện đạt 2.001 kiểm, không lỗi hoặc ca thất bại | `completion/qa-completion.json` |
| Ảnh xem trước và PDF | Dựng 60 WebP và 120 PDF, không lỗi dựng; 120 PDF có 338 trang, không phát hiện trang trống theo kiểm văn bản và không thiếu ID | `render-report.json`, `pdf-inspection.json` |
| Giao diện và điều hướng | 137 kiểm; không lỗi trang, tài nguyên hỏng hoặc tràn ngang ở 360/390/768/1024/1440 px trong các view được thử; có kiểm bảy phần, URL/Back, phiên bản, bàn phím và reduced motion | `qa-report.json` |
| Hai gói ngoại tuyến | Giải nén và thử cả gói Ngữ văn lẫn gói 13 môn; mở thư viện, studio prompt, sản phẩm tương tác, đường về xưởng cũ và tệp Office; không có yêu cầu mạng hoặc lỗi trang trong các luồng này | `completion/qa-completion.json` |
| Bảo toàn và tích hợp | Kiểm 22 trang, 990 liên kết nội bộ; theo mốc UI có 1.491 đường cũ và 1.306 tệp bảo vệ không đổi. Mốc phát hành bổ sung ghi 2.115 đường cũ, 1.239 tệp bảo vệ và hai ZIP lưu trữ khớp bản trước | `.build/ui-v3/qa-integrity.json`, `preservation-release.json` |
| In từ runtime | Bộ ca sửa in gồm 14 PDF/51 trang; kiểm toàn nội dung, câu trả lời đã nhập và tham chiếu theo chế độ bằng canary; 51 trang được dựng ảnh và xem trong contact sheet | `debug-report.json`, `debug-print/` |

Tên báo cáo trong bảng là hiện vật cục bộ tại `.build/literature/`, trừ đường dẫn được ghi đầy đủ. Số kiểm là số mệnh đề của bộ thử, không phải số giáo viên tham gia hoặc điểm chất lượng. Báo cáo nguồn in kiểm những fixture được chọn; bộ hoàn thiện sau dựng bổ sung kiểm các tệp thực tế. Kiểm văn bản 338 trang PDF không có nghĩa đã xem bằng mắt toàn bộ 338 trang. Việc duyệt ảnh trang đầu/cuối của các PDF là một lớp kiểm riêng, không được diễn giải thành duyệt mọi trang.

Trò chơi tự kiểm giữ phản hồi và đáp án trong client để dùng ngoại tuyến. **Bản học sinh không phải đề thi bảo mật**; loại tham chiếu giáo viên không biến HTML thành kho đáp án không thể xem.

## Đóng gói và công bố

Đã sửa bản giấy của GAM03, VIE03 và VIE05: đủ ngân hàng phương án, câu hỏi, chỗ ghi lựa chọn và phần giải thích riêng cho giáo viên. Bản từ vựng in đủ các mục; truyện phân nhánh in đủ cảnh và kết thúc; kế hoạch có nội dung ngay trang đầu. Bộ kiểm PDF đối chiếu nội dung này trên tệp phân phối thực tế. Đã xem ảnh toàn bộ 42 trang của 14 PDF chịu ảnh hưởng trong ba contact sheet tại `pdf-final/`, bổ sung cho lượt xem trang đầu/cuối của 60 bản giáo viên. Không phát hiện chữ chồng lấn hoặc cắt nội dung trong các ảnh đã duyệt.

Bản chốt cần được đóng gói sau khi cố định tài liệu này, so SHA256 qua hai lượt đóng gói từ cùng tập tệp, rồi xác nhận build GitHub Pages và các đường tải trên server cho đúng commit. Không ghi kích thước/hash trước bước đóng gói cuối vì chính tài liệu này nằm trong ZIP. Receipt công bố và đồng bộ trạng thái giai đoạn 5 được lưu trong kế hoạch/journal của repository.

Hai packer dùng metadata cố định và thứ tự tệp ổn định: cùng byte tệp nguồn cho cùng byte ZIP. Điều này không hứa toàn bộ chuỗi dựng PDF sẽ giống từng byte giữa các lần render; PDF do Chromium tạo có thể có metadata riêng trước khi đóng gói.

## Tái tạo

Chạy từ gốc repository, dùng Python/Node và Playwright của môi trường đang sử dụng:

```sh
python3 scripts/build_literature_lab.py
node scripts/build_literature_prompts.mjs
node scripts/render_literature_artifacts.mjs
python3 scripts/build_literature_lab.py
python3 scripts/build_literature_package.py
python3 -c "import sys; sys.path.insert(0, 'scripts'); from build_subject_studio import package; package()"
node scripts/audit_literature_prompts.mjs
node scripts/qa_literature_lab.mjs
python3 scripts/qa_literature_pdf.py
REQUIRE_PDF=1 node scripts/qa_literature_completion.mjs
python3 scripts/qa_ui_integrity.py
```

Đặt `PLAYWRIGHT_MODULE`, `BROWSER_EXECUTABLE` và `BASE_URL` theo môi trường. `BASE_URL` của hai bộ kiểm Ngữ văn phải trỏ đúng tới `/mon-hoc/ngu-van/sang-tao/`; bộ toàn site có cấu hình gốc riêng. Phục vụ `docs/` bằng máy chủ HTTP khi kiểm cục bộ. Các báo cáo trong `.build/` là hiện vật kiểm, không phải dữ liệu khảo sát của học viên.

Gói Ngữ văn: `docs/resources/subject-studio/Ngu_van_sang_tao.zip`; gói 13 môn: `Bo_san_pham_13_mon.zip` cùng thư mục. Các bản trước giữ ở `Ngu_van_sang_tao_v1.zip`, `Bo_san_pham_13_mon_v4_UI.zip` và danh mục Phiên bản trước.

## Giới hạn sử dụng và thẩm định chuyên môn

- Khối lớp là gợi ý thiết kế hoạt động, không xác nhận tác phẩm thuộc một bộ SGK hoặc kế hoạch giáo dục cụ thể. Giáo viên đối chiếu yêu cầu và bản văn đang dùng.
- Văn bản tự viết, tóm lược và chuyển thể có nhãn. Mỗi nguồn chỉ hỗ trợ phạm vi được nêu; bản chép Lão Hạc được dẫn còn hạn chế, không được coi là bản văn chuẩn để tự chế trích dẫn.
- Studio tạo/chỉnh prompt, không gọi API AI. Giáo viên dùng công cụ AI mình chọn và kiểm lại kiến thức, dẫn chứng, quyền sử dụng và sản phẩm đầu ra.
- Bản nháp lưu tại thiết bị nếu trình duyệt cho phép. Khi `file://` hạn chế lưu, tải TXT/JSON để giữ việc đang làm; không nhập thông tin nhận diện học sinh.
- Podcast/trailer là kịch bản hoặc trình diễn HTML theo khả năng triển khai; không cung cấp MP3/MP4 nếu chưa có tệp thật. DOCX/PPTX có sẵn thuộc bộ Office kế thừa; không suy rằng cả 60 mẫu mới đều có các định dạng này.
- Thử tự động dùng Chromium. Chưa thay thử sử dụng với giáo viên, kiểm toàn bộ tổ hợp trên Safari/Firefox/điện thoại thật hoặc đo tác động học tập. Giáo viên giữ quyền phán đoán chuyên môn và điều chỉnh theo lớp.
