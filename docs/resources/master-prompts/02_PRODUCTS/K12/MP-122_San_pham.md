Dữ liệu đầu vào là manifest JSON gồm id, subject, grade, filename. Agent kiểm ID trùng, lớp không hợp lệ, đường dẫn thoát thư mục và tệp không tồn tại. Không mở nội dung riêng tư để suy đoán môn học.

Chạy `python3 Agent_kho.py` để xem kế hoạch với ba tệp mẫu. Chạy `python3 Agent_kho.py --write-report Bao_cao_moi.json` để tạo báo cáo mới; từ chối nếu đích đã tồn tại. Chương trình không sửa tệp học liệu và không gọi mạng. Đây là tự động hóa quy tắc minh họa quyền agent, không có mô hình ngôn ngữ bên trong.

Schema một bản ghi: {"id":"HL01","subject":"Toan","grade":6,"filename":"Bai_day.md"}. Nếu thiếu trường bắt buộc, báo lỗi để người quản lý sửa manifest thay vì tự đoán.