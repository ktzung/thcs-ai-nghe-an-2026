---
title: Không gian sáng tạo học liệu Ngữ văn
status: in-progress
priority: P1
effort: large
branch: main
tags: [literature, gallery, prompts, pedagogy]
created: 2026-11-28
---

# Triển khai NguVan.md

Phân hệ tĩnh tại `docs/mon-hoc/ngu-van/sang-tao/`; đủ 60 tài nguyên thuộc 10 nhóm và 12 flagship. Giữ studio sáu công việc, 13 môn, đường tải, QR và khảo sát. Kiến trúc và tiêu chí đã được planner, UI reviewer và root rà soát trong `architecture.json`.

Các giai đoạn và minh chứng nghiệm thu nằm trong các tệp phase bên cạnh. Không tích hợp API AI hoặc đưa khóa trên client; mẫu biên soạn tách biệt prompt tùy chỉnh.


## Đồng bộ tiến độ sau rà soát

| Giai đoạn | Trạng thái | Căn cứ |
| --- | --- | --- |
| 1 · Khảo sát và hợp đồng dữ liệu | completed | Kiến trúc được rà; kho có đủ 60 ID, 10 nhóm và chính sách nguồn |
| 2 · Giao diện và workflow | completed | Có triển khai; đang sửa các cửa kiểm prompt, payload và bảo toàn sửa tay |
| 3 · 12 mẫu tiêu biểu | completed | Có nội dung/renderer; chờ kiểm bản phân phối sau sửa in |
| 4 · Mở rộng 60 tài nguyên | completed | Kho dữ liệu đủ; chờ kiểm toàn bộ bản giáo viên/học sinh và gói tải |
| 5 · Kiểm định và công bố | in-progress | Chờ báo cáo mới, bảo toàn học liệu và receipt GitHub Pages đúng commit |

Các checkbox trong cả năm phase sẽ được rà lại cùng bằng chứng. Không tự gán điểm chất lượng từ số kiểm tra; thẩm định chuyên môn và hiệu quả học tập được nêu riêng trong hồ sơ kiểm định.
