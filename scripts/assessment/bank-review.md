# Rà soát ngân hàng câu hỏi — 06/12/2026

Ngân hàng mới có **120 câu, đúng 20 câu/chuyên đề**. Bổ sung 73 câu vào 47 câu đã rà của bản v3; giữ 47 câu gốc trong `course-questions-v3.json` trước khi hiệu chỉnh nội dung. Snapshot này là dữ liệu bảo toàn lượt cũ, không phải tài sản công khai cho người làm bài.

## Kiểm tra số lượng và cấu trúc

| Chuyên đề | Câu gốc | Bổ sung | Tổng | Warm | Speed | Finish | Puzzle/keyword giữ lại |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 9 | 11 | 20 | 4 | 6 | 8 | 2 |
| 2 | 8 | 12 | 20 | 4 | 6 | 9 | 1 |
| 3 | 8 | 12 | 20 | 4 | 6 | 9 | 1 |
| 4 | 7 | 13 | 20 | 4 | 6 | 10 | 0 |
| 5 | 7 | 13 | 20 | 4 | 6 | 10 | 0 |
| 6 | 8 | 12 | 20 | 4 | 6 | 9 | 1 |
| **Tổng** | **47** | **73** | **120** | **24** | **36** | **55** | **5** |

- 120 ID duy nhất; ID mới có dạng `m3-s4`, không xung đột ID cũ.
- 119 câu trắc nghiệm có đúng bốn phương án khác nhau; **phương án đầu là đáp án đúng**.
- Cả 119 câu trắc nghiệm có `wrongExplanations` đúng ba phần tử, tương ứng lần lượt phương án 2, 3, 4. `explanation` giải thích đáp án đúng và căn cứ lựa chọn.
- Một câu `keyword` cũ giữ đáp án mở `nanglucso`, không thêm phương án hoặc thêm puzzle.
- Mọi câu có giải thích, ví dụ, `lessons` hợp lệ và ít nhất một `canonicalReferences`.
- Mức độ 1/2/3: **53/42/25**. Riêng pool finish có **12/18/25** câu ở ba mức; mỗi chuyên đề đều có cả ba mức.

## Kiểm tra bảo toàn câu cũ

45/47 câu giữ nguyên **tất cả trường gốc**, gồm câu hỏi, thứ tự phương án, đáp án đúng, giải thích, ví dụ và địa chỉ lesson. Chỉ bổ sung trường tham chiếu Web Slide. Không sử dụng bank mới để chấm lại lượt v3.

| Old ID thay đổi | Lý do | Hiệu chỉnh trong bank mới |
| --- | --- | --- |
| `w31` | Bank cũ gọi chặng thứ ba là Concept; canonical CD03 slide 9 dùng Kết nối – Thách thức – Khám phá – Cuối cùng. | Hỏi nhiệm vụ chặng Khám phá; cập nhật bốn phương án, giải thích từng lựa chọn và ví dụ đúng tiến trình. |
| `s32` | Tên chặng và chức năng trong câu phân số cũ lệch canonical 4C hiện tại. | Chuyển sang tình huống học sinh thực hiện, so sánh và giải thích ở chặng Khám phá; phân biệt với giao thử thách và chốt kết luận. |

Hai ID này vẫn giữ module, pool, difficulty và lessons. Root tích hợp bank mới với phiên bản trò chơi mới, đồng thời dùng snapshot v3 để bảo toàn câu hỏi và chấm lượt cũ.

Snapshot JSON tương đương chính xác nguồn 47 câu. SHA-256 tệp snapshot đã định dạng: `55d6eddaf251950c46fcda083f04a327548fd8204c56ff6244a3a1c83679c0a3`.

## Kiểm tra tham chiếu canonical

**Cần chuyển cả 6/6 chuyên đề**, không chỉ chuyên đề có câu mới. `reference-map.json` có đủ **72 cặp module/lesson**, mỗi chuyên đề 12 lesson. Mỗi mục có `module`, `lesson`, `localSlide`, `globalSlide`, `title`, `moduleTitle`, `href`, và `note` khi cần.

Mapping dùng `docs/bai-giang/assets/deck.js` của checkout này. Hash trang theo đúng virtual deck của `app.js`: hai trang bìa/nội dung, một divider trước mỗi chuyên đề. Offset cho slide nội dung lần lượt là **3, 26, 49, 74, 97, 120**; `globalSlide = localSlide + offset`.

Đã dựng lại virtual deck độc lập và kiểm toàn bộ 72 mapping, cùng **215 tham chiếu** của 120 câu: đúng chuyên đề, số slide nội dung, hash và tên slide. 73 câu mới tham chiếu tổng cộng 65 slide nội dung khác nhau; một số tình huống dùng slide ngoài chuyên đề chính để chỉ đúng nguyên lý.

Các lesson triển khai NotebookLM, Canva, Gemini Gems hoặc Skills không luôn có slide thao tác riêng. Mapping ghi rõ nguồn chỉ nêu nguyên lý grounded AI, học liệu hoặc cấu hình trợ lý; không diễn đạt thành hướng dẫn giao diện hiện hành. Những tên lesson 4C cũ được ghi chú để root có thể cập nhật tiêu đề giao diện mà vẫn giữ địa chỉ lesson.

`canonicalReferences` của câu mới chọn slide sát nội dung câu hơn khi cần; vì vậy có thể khác slide neo của lesson. Trường có `module`, `moduleTitle`, `slideNumber` (số slide nội dung trong chuyên đề), `slideTitle`, `href` (hash trang toàn deck), `note` nếu chỉ là tình huống vận dụng. `lessons` được giữ để chuyển đổi định dạng native.

## Rà soát đáp án và nội dung

Đã đọc lại cả 120 cặp câu hỏi–đáp án đúng và rà ba phản hồi phương án nhiễu. Các câu mới phân biệt hành động đầy đủ với cách làm thiếu căn cứ hoặc chỉ thay hình thức. Khi lựa chọn sai có một phần hữu ích, giải thích nêu vì sao phần đó chưa đáp ứng mục tiêu hoặc chưa giải quyết vấn đề chính.

| Trọng tâm | Ví dụ ID |
| --- | --- |
| Prompt bốn thẻ, đầu ra kiểm được, sửa theo lỗi cụ thể | `m3-w3`, `m3-s3`, `m3-f4`, `m3-f5` |
| Giàn giáo, phân hóa và giữ phần tư duy cho người học | `m3-s4`, `m3-f6`, `m3-f7`, `m3-f8`, `m5-f6` |
| Tự phản biện vẫn phải kiểm nguồn; không suy rộng bằng chứng | `m2-f7`, `m2-f9`, `m5-f7` |
| Dữ liệu tối thiểu, nhận diện gián tiếp, giới hạn trợ lý | `m2-w4`, `m2-f5`, `m4-f9`, `m5-f8`, `m5-f10` |
| Chất lượng câu hỏi, đáp án, nhiễu và sự nhất quán khi chấm | `m5-s3`, `m5-f4`, `m5-f5` |
| Human in the loop: giáo viên kiểm và quyết định | `m3-w4`, `m5-s4`, `m6-f4` |
| Nghiệm thu, bằng chứng thực, khả năng dùng lại và quyền truy cập | `m1-f5`, `m4-f4`, `m4-f10`, `m6-f6`, `m6-f7`, `m6-f8` |
| Tự phản tỉnh và hành động sau khóa | `m3-f9`, `m6-s6`, `m6-f9` |

Ví dụ trải nhiều môn (Toán, Ngữ văn, KHTN, Địa lí, Lịch sử, Tiếng Anh, Tin học, Mỹ thuật), có tình huống mầm non, tiểu học, THCS, THPT và quản trị tổ/nhà trường. Ví dụ ngoài THCS là tình huống chuyển giao nguyên lý, không chép nguyên chỉ báo THCS sang cấp khác.

73 câu mới không thêm số hiệu pháp luật, điều khoản, ngưỡng tuổi hoặc khẳng định tính năng hiện hành của công cụ. Câu mới ưu tiên nhiệm vụ và khả năng tiếp cận trên web. Các nội dung cũ về phương án giấy được bảo toàn cùng 45 câu không sửa.

## Giới hạn và tích hợp

Độ khó hiện là nhãn thiết kế theo yêu cầu tư duy, chưa phải độ khó được hiệu chuẩn bằng dữ liệu người học. Nên dùng thống kê chọn phương án và phần giải thích của người học để cải tiến sau thực hành, tránh suy ra nguyên nhân sai chỉ từ đúng–sai.

Tệp bank dùng schema reviewed hiện có cộng `canonicalReferences`; đây là nguồn nội bộ để root tích hợp. Root xử lý version bump, chuyển URL nguồn khi gắn vào dịch vụ khác, bộ chọn câu, đồng hồ và hiển thị phản hồi. Việc sửa 4C chỉ thuộc phiên bản mới; snapshot v3 phải tiếp tục cấp câu cho lượt cũ. Không sửa native Site hay xuất bản trong phạm vi author bank này.
