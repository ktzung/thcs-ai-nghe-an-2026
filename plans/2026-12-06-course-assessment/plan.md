---
title: Hiển thị lại kiểm tra tổng kết và mở rộng đánh giá trò chơi
status: completed
priority: P1
effort: large
branch: codex/course-assessment-upgrade
tags: [assessment, studio, online-only, release]
created: 2026-12-06
updated: 2026-12-06
---

# Kiểm tra tổng kết và Studio đa cấp

## Trạng thái

**Đã phát hành và kiểm tra live.** GitHub Pages xác nhận đúng commit `e74f58f51e32747ef7b09c72f53953f4692d281a`; native Site version 13 / game version 4 đã triển khai riêng. Cả quét bí mật, push, biên nhận Pages và đối chiếu 26 tệp live đều hoàn tất. Đã quét toàn thư mục kế hoạch: chỉ có `plan.md`, không có phase file cần đồng bộ riêng.

Mục tiêu: sửa lối vào kiến thức cuối khóa tại [website khóa học](https://ktzung.github.io/thcs-ai-nghe-an-2026/), giữ đề thực hành theo môn và hợp nhất mẫu đa cấp với bộ STEM/THCS mới nhất, không hạ về snapshot cũ.

## Triển khai đã kiểm chứng

- [x] Hợp nhất 124 mẫu hiện hành, gồm STEM, với 37 mẫu đa cấp thành **161 tài nguyên / 14 nhóm / 21 kiểu sản phẩm**; Mầm non 8, Tiểu học 14, THCS 124, THPT 15. Giữ wayfinding, không lặp banner.
- [x] Duy trì học trực tuyến, không nút tải/in/xuất bản sao cho học viên; bảo toàn **25 mô hình SVG**, slide chuẩn, 13 reader và quyền thống kê giảng viên.
- [x] Tạo `/kiem-tra-cuoi-khoa/`, hiển thị câu hỏi ngay; lỗi nạp có thông báo và thử lại. Hero và điều hướng dẫn đúng trang kiến thức, `/de-thi/` vẫn giữ đề thực hành.
- [x] Ngân hàng **120 câu / 20 mỗi chuyên đề**: 119 MCQ + 1 keyword, giải thích đủ đáp án, ví dụ và **72 mapping Web Slide**; snapshot 47 câu v3 được bảo toàn. Sửa 4C trong bank mới.
- [x] Ôn tổng hợp mặc định **36 câu / 6 mỗi chuyên đề**, không trùng trong lượt, trộn phương án, xem lại/làm lại/lưu nháp cục bộ, thang **100 điểm**; không ghi là kết quả đã gửi giảng viên.
- [x] Native Olympia đã triển khai **version 4**, **20 câu / 4 vòng / tối đa 400 điểm**; giữ giới hạn lượt, quyền admin, dữ liệu và cách chấm lượt cũ qua snapshot/versioning.
- [x] Mỗi sản phẩm Studio có 7 tab và tự kiểm cho GV/HV: pool **12–22 câu**, **8 câu/lượt**, phản hồi kiến thức/nguồn, reset và khôi phục an toàn.
- [x] Demo thật đủ 21 kiểu; phiếu thực hành/prompt thích ứng lớp và ngữ liệu; nội dung HTML dán vào được hiển thị như văn bản, không thực thi.
- [x] Browser QA độc lập PASS **8.224 kiểm tra**: Studio 6.296, đa cấp 1.358, course 570; gồm đúng–sai/đổi đáp án, điểm, reload, ngân hàng lỗi và desktop/mobile. Không lỗi JavaScript, tải tệp ngoài dự kiến hoặc POST kết quả production.
- [x] Kiểm nội dung native PASS: 120 câu, **357 phản hồi nhiễu**, 287 tham chiếu, quy tắc 400 điểm và bảo toàn chấm V1–V3. Review **READY**.
- [x] Dựng theo thứ tự **Studio → course assessment → online-only finalizer**; đã đối chiếu sinh lại ổn định với cùng nguồn, không chạy đồng thời các bộ dựng trên một checkout.
- [x] Đồng bộ README, hướng dẫn triển khai và nhật ký quyết định; giữ lịch sử gói cũ và nội dung STEM.

## Phát hành đã xác nhận

- [x] Quét bí mật/phạm vi 666 tệp thay đổi, gồm 91 tệp mới, cùng quét lại 38 tệp sửa điều hướng; staged bytes khớp tệp đã quét, cached diff check PASS. Không đưa `.build`, thông tin truy cập hoặc dữ liệu học viên vào commit.
- [x] Commit nguồn `5aebd82` và tài liệu `e74f58f`, push fast-forward `main:/docs`; không ghi đè commit hiện hành hoặc quay lùi STEM/25 SVG.
- [x] Native Site **version 13**, game **version 4**, nguồn `bb9acd64`: `DEPLOY SUCCEEDED`; đã kiểm production footer, 20 câu / 400 điểm và quyền admin, không thay dữ liệu hoặc tạo kết quả thử.
- [x] [Pages run 47550309355](https://github.com/ktzung/thcs-ai-nghe-an-2026/actions/runs/47550309355) PASS; build `1435144681` là `built` đúng `e74f58f51e32747ef7b09c72f53953f4692d281a` lúc `2026-12-05T17:52:45Z`. Live lúc `17:53:07Z`: **26/26 tệp HTTP 200 và SHA-256 khớp commit**, catalog 161/14/21; các lối vào kiến thức và native mở đúng.
- [x] Kiểm lại thẻ chính trang chủ và menu sau sửa định tuyến `e74f58f`; giữ đề thực hành riêng, đồng bộ `href`/`data-online`. QA course bổ sung kiểm điều hướng đạt 570 PASS; IAB production đã click cả thẻ chính lẫn menu vào câu hỏi bốn lựa chọn, lượt mới bắt đầu ở câu 1/36.
- [x] Chỉnh bốn khoảng trắng ở nhãn/template trong `e998b58`; kiểm sinh lại hai lần ổn định, giữ nguyên ngân hàng và JavaScript.

## Bằng chứng và phụ thuộc

Bằng chứng local: `.build/studio/qa-report.json`, `.build/studio/all-levels-report.json`, `.build/assessment/qa-course-report.json`; nguồn nội dung và rà đáp án ở `scripts/assessment/`. [Hướng dẫn triển khai](../../docs/deployment.md) ghi lệnh, URL và biên nhận đã đạt; [nhật ký](../../docs/journals/2026-12-06-course-assessment.md) ghi quyết định duy trì. GitHub Pages và native Site là hai đích triển khai riêng, đã xác nhận từng đích.

## Ranh giới và tiêu chí hoàn tất

Không xóa dữ liệu thật, không gửi kết quả thử production, không đổi mật khẩu hoặc mở quyền thống kê. Không thay SVG, STEM hoặc mẫu THCS bằng bản cũ; không tái xuất bản native PPTX/PDF/ZIP. Không tuyên bố chứng nhận năng lực hoặc hiệu quả học tập từ số kiểm tra phần mềm.

Mọi mục phát hành đã có bằng chứng thực tế: Pages đúng SHA, các tệp live khớp commit và cả hai luồng ôn cục bộ/bài thi lưu kết quả mở đúng trên URL thật. Kế hoạch hoàn tất.
