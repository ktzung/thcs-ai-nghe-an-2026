# Ngân hàng bài tổng kết đủ 200 câu · 06/12/2026

Bản 200 dùng cho ôn tập và bài tổng kết đầy đủ. Trò chơi Olympia vẫn dùng ngân hàng 120 câu và đề 20 câu/4 vòng của phiên bản 4; không đổi nội dung hoặc cách chấm lượt cũ.

| Chuyên đề | Kế thừa bản 120 | Bổ sung | Tổng |
| --- | ---: | ---: | ---: |
| 1 | 20 | 14 | 34 |
| 2 | 20 | 14 | 34 |
| 3 | 20 | 13 | 33 |
| 4 | 20 | 13 | 33 |
| 5 | 20 | 13 | 33 |
| 6 | 20 | 13 | 33 |
| Tổng | 120 | 80 | 200 |

- 200 câu trắc nghiệm, mỗi câu bốn phương án khác nhau; đúng một đáp án. Từ khóa năng lực số được chuyển thành câu trắc nghiệm riêng `c200-concept-01`; bản gốc giữ nguyên trong `course-questions-v4.json`.
- Đủ 200 giải thích đáp án đúng, **600 giải thích phương án nhiễu**, ví dụ thực hành và **367 liên kết bài học**. 72 mapping lesson–Web Slide đối chiếu đúng tên và màn hình của bộ bài giảng chuẩn.
- Câu bổ sung tập trung vào lựa chọn hành động, dữ liệu có căn cứ, phân hóa, khả năng tiếp cận, chất lượng câu hỏi, phản hồi, bảo mật và nghiệm thu. Có chuyển giao Mầm non, Tiểu học, THCS, THPT; không áp nguyên chỉ báo THCS cho cấp khác.
- Không thêm số hiệu pháp luật, giới hạn tuổi hoặc khẳng định tính năng công cụ dễ thay đổi. Khi cần kiểm công cụ/văn bản, đáp án yêu cầu đối chiếu nguồn chính thức và bối cảnh áp dụng.
- Độ khó là nhãn thiết kế, chưa hiệu chuẩn theo dữ liệu học viên. Kết quả là kiến thức của lượt làm, không tự chứng nhận toàn bộ năng lực số.

## Tái tạo và bảo toàn

Nguồn: snapshot `course-questions-v4.json` cộng ba tệp `additions-200*.json`. Chạy `expand_course_bank.py`, rồi `build_course_assessment.py`, cuối cùng `enforce_online_only.py`. Mã bank hiện tại: `c4020986174d20e1`. Đáp án đầu tiên trong nguồn là đúng; giao diện trộn vị trí khi sử dụng.

Bài ghi nhận kết quả cấp đủ 200 câu, trộn câu trong từng chuyên đề và trộn phương án. Mỗi câu đúng 2 điểm, tối đa 400. Máy chủ chỉ cho nộp khi 200 ID khác nhau đều có lựa chọn hợp lệ. Lưu từng câu và vị trí, cho sửa trước khi nộp. Lời giải chỉ cấp cho người làm sau khi hoàn tất, hoặc cho giảng viên đã có quyền.

Dữ liệu nằm ở bảng `course_attempts` riêng; migration chỉ thêm bảng/index, không sửa dữ liệu khảo sát hoặc Olympia. Bài đã nộp lưu cả nội dung lời giải theo phiên bản. Thống kê và CSV cần phiên giảng viên cùng mã quản trị cũ. Khóa/mở và giới hạn lượt dùng chung thiết lập hiện có; đếm lượt riêng cho mỗi hình thức, theo họ tên–đơn vị–lớp tự khai.

Ôn tập GitHub mặc định 200 câu, có thể chọn lượt ngắn hoặc riêng chuyên đề; điểm ôn tập quy đổi 100 và lưu cục bộ. Đường dẫn “Bài thi có lưu kết quả” mở dịch vụ đủ 200 câu. Không đồng nhất lượt ôn với kết quả đã nộp.

## Kiểm chứng

- Browser QA ôn tập: **894 PASS**, 200 câu, bốn phương án, lời giải, 367 tham chiếu, đúng/sai, reload, lưu trữ lỗi, nạp lại bank, bố cục 390 px và điều hướng dịch vụ. Không POST production.
- API với SQLite cô lập: **1.065 PASS**, hai lượt thật đủ 200 thao tác trả lời (400/400 và 0/400), chặn 0/199 câu, khôi phục, quyền sở hữu phiên, khóa/lượt, thống kê và CSV riêng.
- Kiểm hồi quy Olympia: quy tắc 400 điểm, 120 câu/357 phản hồi nhiễu, 287 tham chiếu, phiên bản cũ và bài kiểm thiết lập đều PASS trên cơ sở dữ liệu cục bộ.
- Xem trực tiếp: intake, lưu/reload, bản đồ 200 câu, fixture cục bộ 199 câu và thao tác nộp câu cuối, xem 200 lời giải. Không tạo bản ghi thử trên hệ thống thật.
