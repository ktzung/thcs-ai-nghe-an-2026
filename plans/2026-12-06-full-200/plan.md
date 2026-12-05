---
title: Hoàn thiện khảo sát V3 và bài tổng kết đủ 200 câu
status: completed
created: 2026-12-06
branch: codex/course-assessment-200
---

# Khảo sát V3 và bài tổng kết đủ 200 câu

- [x] Phiếu đầu vào V3: 53 câu, 50 bắt buộc, bốn phần, mọi cấp học; không cần đăng nhập ChatGPT. Dữ liệu và quyền giảng viên cũ được giữ.
- [x] Khảo sát native version 6 / questionnaire 3.0 triển khai thành công, source `92cc8941fecade278fac08c97eaef7c2756cfb5e`. GitHub survey landing phát hành `332eecdb1fd6a28f1e05a6dea51b3187e052699a`.
- [x] Đủ 200 câu thực, phân bổ 34/34/33/33/33/33; 600 giải thích phương án nhiễu, ví dụ và 367 liên kết bài học. Lưu snapshot V4 120 câu.
- [x] Bài ghi nhận kết quả mới: lưu từng câu/vị trí, chỉ nộp đủ 200; 2 điểm/câu, tối đa 400. Gắn phiên riêng, không ChatGPT login. Khóa/lượt giữ cùng thiết lập, đếm lượt riêng.
- [x] Giảng viên: tab 200/Olympia, bộ lọc, thống kê sáu chuyên đề, xem đủ lời giải và CSV. Xác thực hiện có, không đổi mã.
- [x] QA: 894 browser assertions và 1.065 local API checks PASS; hai lượt API đầy đủ 200; UI lưu/reload, fixture 199 và nộp câu cuối, chi tiết 200, CSV giảng viên. Không POST dữ liệu thử production.
- [x] Giữ Olympia V4, ngân hàng và cách chấm cũ; migration chỉ thêm bảng/index. Giữ 161 Studio, 25 SVG, 15 tệp Web Slide chuẩn và học trực tuyến.
- [x] Native Site **version 14**, source `3d322ac1bc0d712988781e2292fcaab7f0e8a042`; deployment `appgdep_6b14a22375408191b299396ba9cec8af` **succeeded**, runtime secret revision và DB giữ nguyên.
- [x] Quét bí mật và staged bytes 16 tệp PASS; push fast-forward `f3c00c0fba3dd5aa47c4211d2f63fbb37384f361`; [run 47584233606](https://github.com/ktzung/thcs-ai-nghe-an-2026/actions/runs/47584233606) thành công, Pages **built** đúng SHA lúc `2026-12-05T23:47:36Z`; **10/10 tệp live** HTTP 200 và hash khớp. Browser hiện câu 1/200, launcher đúng `/kiem-tra-200` và intake công khai.

Bằng chứng riêng ở `.build`; không xuất bản fixtures, mã test, cookie hoặc dữ liệu học viên. [Nội dung](../../scripts/assessment/bank-200-review.md), [vận hành](../../docs/deployment.md).
