---
title: Kiểm tra tổng kết và hợp nhất Studio đa cấp
status: released
created: 2026-12-06
scope: course assessment, Studio content preservation, native game compatibility
---

# Kiểm tra tổng kết và Studio đa cấp · 06/12/2026

## Bối cảnh và kết quả

Lối vào “kiểm tra cuối khóa” từng dẫn tới đề sản phẩm theo môn, khiến học viên không thấy phần câu hỏi kiến thức. Bản phát hành đã sửa hero/điều hướng sang `/kiem-tra-cuoi-khoa/`, giữ `/de-thi/` cho thực hành và hợp nhất 124 mẫu mới nhất, gồm STEM, với 37 mẫu đa cấp thành 161 tài nguyên / 14 nhóm / 21 kiểu. Bảo toàn 25 mô hình SVG, slide chuẩn và các reader.

## Ba quyết định duy trì

| Quyết định | Lý do và hệ quả |
| --- | --- |
| Phân biệt ôn cục bộ với bài thi có lưu kết quả | Ôn GitHub mặc định 36 câu cân bằng sáu chuyên đề, điểm 100 và lưu nháp trong trình duyệt; chưa gửi giảng viên. Native Olympia riêng có 20 câu / 4 vòng / tối đa 400 điểm và quản lý lượt/ghi nhận kết quả. Đề thực hành theo môn giữ địa chỉ riêng, tránh đồng nhất ba nhiệm vụ. |
| Bảo toàn phiên bản câu hỏi cũ | Bank mới có 120 câu, 20/chuyên đề, đủ giải thích và 72 mapping canonical; hai câu 4C được sửa cho Web Slide. Native version 4 giữ snapshot 47 câu v3 và chấm theo phiên bản, bảo toàn lượt đã bắt đầu và dữ liệu cũ. Snapshot là nguồn đối chiếu trong repository; kết quả học viên nằm riêng trong cơ sở dữ liệu native. |
| Hợp nhất nguồn mới nhất thay vì dựng từ snapshot cũ | Giữ trọn bộ STEM/THCS hiện hành rồi thêm mẫu đa cấp; không mất nội dung đã cập nhật. Dựng tuần tự Studio → course assessment → finalizer trực tuyến để không khôi phục nhầm lối vào hoặc nút tải cũ. |

## Phản tỉnh và kiểm chứng

Cần kiểm cả đường đi của người học lẫn tính đúng của bank; tăng số câu không tự sửa được lối vào sai. Phản hồi từng phương án, ví dụ và nguồn giúp học viên biết cần sửa cách nghĩ nào. Studio có pool 12–22 câu và 8 câu/lượt; nguồn course gồm 119 MCQ và một keyword.

Browser QA PASS **8.224 kiểm tra** (6.296 Studio + 1.358 đa cấp + 570 course), không lỗi JavaScript, tải tệp ngoài dự kiến hoặc POST production. Native content/scoring PASS 120 câu, 357 phản hồi nhiễu, 287 tham chiếu và quy tắc 400 điểm; review **READY**. Các kết quả này xác nhận hành vi phần mềm trong phạm vi đã thử, không đo hiệu quả học tập.

## Biên nhận phát hành

Dịch vụ native đã triển khai **Site version 13 / game version 4**, giữ dữ liệu và cách chấm lượt cũ. GitHub Pages đã phát hành `e74f58f51e32747ef7b09c72f53953f4692d281a`: [run 47550309355](https://github.com/ktzung/thcs-ai-nghe-an-2026/actions/runs/47550309355) PASS và Pages build `1435144681` xác nhận đúng SHA lúc **00:52:45 ngày 06/12/2026 (UTC+7)**. Kiểm live lúc 00:53:07: **26/26 đường dẫn/tệp chính HTTP 200, SHA-256 khớp bản commit**, gồm khóa học, Studio, STEM, mẫu Mầm non, 25 SVG và slide chuẩn. Đã mở Studio đa cấp, mẫu Mầm non có bảy tab và tự kiểm tám câu; ôn khóa học hiện câu hỏi, lời giải và tham chiếu Web Slide, native hiện intake v4. Thẻ chính/menu và metadata điều hướng được sửa trong `e74f58f`, giữ đề thực hành riêng. Không tạo kết quả thử production.

Quét bí mật/phạm vi 666 tệp và kiểm staged diff đều PASS. Chỉnh khoảng trắng nhãn cuối ở `e998b58` không đổi ngân hàng hoặc JavaScript, dựng lại hai lần ổn định. [Kế hoạch](../../plans/2026-12-06-course-assessment/plan.md) đã hoàn tất; [hướng dẫn triển khai](../deployment.md) ghi biên nhận, quy trình lần sau và URL quản lý có xác thực, không chứa PIN/token.
