---
title: Hiển thị lại kiểm tra tổng kết và mở rộng đánh giá trò chơi
status: in-progress
priority: P1
effort: large
branch: codex/course-assessment-upgrade
tags: [assessment, studio, online-only, release]
created: 2026-12-06
updated: 2026-12-06
---

# Kiểm tra tổng kết và Studio đa cấp

## Trạng thái

**Triển khai, kiểm thử và review đã hoàn tất; chưa xuất bản.** Bản ứng viên đã sẵn sàng cho quét bí mật cuối, commit/push và phát hành. Kế hoạch giữ `in-progress` đến khi nhận đủ biên nhận triển khai và kiểm tra live. Đã quét toàn thư mục kế hoạch: chỉ có `plan.md`, không có phase file cần đồng bộ riêng.

Mục tiêu: sửa lối vào kiến thức cuối khóa tại [website khóa học](https://ktzung.github.io/thcs-ai-nghe-an-2026/), giữ đề thực hành theo môn và hợp nhất mẫu đa cấp với bộ STEM/THCS mới nhất, không hạ về snapshot cũ.

## Triển khai đã kiểm chứng

- [x] Hợp nhất 124 mẫu hiện hành, gồm STEM, với 37 mẫu đa cấp thành **161 tài nguyên / 14 nhóm / 21 kiểu sản phẩm**; Mầm non 8, Tiểu học 14, THCS 124, THPT 15. Giữ wayfinding, không lặp banner.
- [x] Duy trì học trực tuyến, không nút tải/in/xuất bản sao cho học viên; bảo toàn **25 mô hình SVG**, slide chuẩn, 13 reader và quyền thống kê giảng viên.
- [x] Tạo `/kiem-tra-cuoi-khoa/`, hiển thị câu hỏi ngay; lỗi nạp có thông báo và thử lại. Hero và điều hướng dẫn đúng trang kiến thức, `/de-thi/` vẫn giữ đề thực hành.
- [x] Ngân hàng **120 câu / 20 mỗi chuyên đề**: 119 MCQ + 1 keyword, giải thích đủ đáp án, ví dụ và **72 mapping Web Slide**; snapshot 47 câu v3 được bảo toàn. Sửa 4C trong bank mới.
- [x] Ôn tổng hợp mặc định **36 câu / 6 mỗi chuyên đề**, không trùng trong lượt, trộn phương án, xem lại/làm lại/lưu nháp cục bộ, thang **100 điểm**; không ghi là kết quả đã gửi giảng viên.
- [x] Native Olympia ứng viên **version 4**, **20 câu / 4 vòng / tối đa 400 điểm**; giữ giới hạn lượt, quyền admin, dữ liệu và cách chấm lượt cũ qua snapshot/versioning.
- [x] Mỗi sản phẩm Studio có 7 tab và tự kiểm cho GV/HV: pool **12–22 câu**, **8 câu/lượt**, phản hồi kiến thức/nguồn, reset và khôi phục an toàn.
- [x] Demo thật đủ 21 kiểu; phiếu thực hành/prompt thích ứng lớp và ngữ liệu; nội dung HTML dán vào được hiển thị như văn bản, không thực thi.
- [x] Browser QA độc lập PASS **8.219 kiểm tra**: Studio 6.296, đa cấp 1.358, course 565; gồm đúng–sai/đổi đáp án, điểm, reload, ngân hàng lỗi và desktop/mobile. Không lỗi JavaScript, tải tệp ngoài dự kiến hoặc POST kết quả production.
- [x] Kiểm nội dung native PASS: 120 câu, **357 phản hồi nhiễu**, 287 tham chiếu, quy tắc 400 điểm và bảo toàn chấm V1–V3. Review **READY**.
- [x] Dựng theo thứ tự **Studio → course assessment → online-only finalizer**; đã đối chiếu sinh lại ổn định với cùng nguồn, không chạy đồng thời các bộ dựng trên một checkout.
- [x] Đồng bộ README, hướng dẫn triển khai và nhật ký quyết định; giữ lịch sử gói cũ và nội dung STEM.

## Phát hành còn chờ

- [ ] Quét bí mật trên diff cuối và kiểm phạm vi staging.
- [ ] Commit/push nguồn đã kiểm chứng tới nhánh phát hành `main:/docs`.
- [ ] Xuất bản native Site ứng viên qua dịch vụ hiện có, không thay dữ liệu hoặc quyền thống kê.
- [ ] Chờ GitHub Pages thành công đúng SHA đã push; smoke-test link thật và ghi biên nhận xuất bản, không tạo lượt thử production.

## Bằng chứng và phụ thuộc

Bằng chứng local: `.build/studio/qa-report.json`, `.build/studio/all-levels-report.json`, `.build/assessment/qa-course-report.json`; nguồn nội dung và rà đáp án ở `scripts/assessment/`. [Hướng dẫn triển khai](../../docs/deployment.md) ghi lệnh, URL và gate còn chờ; [nhật ký](../../docs/journals/2026-12-06-course-assessment.md) ghi quyết định duy trì. GitHub Pages và native Site là hai đích triển khai riêng; hoàn tất một đích chưa chứng minh đích kia đã cập nhật.

## Ranh giới và tiêu chí hoàn tất

Không xóa dữ liệu thật, không gửi kết quả thử production, không đổi mật khẩu hoặc mở quyền thống kê. Không thay SVG, STEM hoặc mẫu THCS bằng bản cũ; không tái xuất bản native PPTX/PDF/ZIP. Không tuyên bố chứng nhận năng lực hoặc hiệu quả học tập từ số kiểm tra phần mềm.

Hoàn tất kế hoạch khi mọi mục phát hành được đánh dấu bằng bằng chứng thực tế, Pages đúng SHA và cả hai luồng ôn cục bộ/bài thi lưu kết quả mở đúng trên URL thật.
