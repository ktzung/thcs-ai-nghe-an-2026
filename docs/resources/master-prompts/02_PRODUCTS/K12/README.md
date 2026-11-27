# K12 Trợ lý chuyên biệt agent và sáng kiến

Mục tiêu: Tạo cấu hình trợ lý có kiểm thử và tổ chức công việc với quyền hạn rõ.

Điều kiện: Chạy bằng công cụ hỗ trợ chỉ dẫn tùy biến; agent mẫu chạy cục bộ ở chế độ xem trước.

- [MP-121 System instructions và bộ kiểm thử](MP-121_San_pham.md)
- [MP-122 Agent tổ chức kho ở chế độ xem trước](MP-122_San_pham.md)
- [MP-123 Đề cương sáng kiến có kế hoạch lấy minh chứng](MP-123_San_pham.md)

Sản phẩm này là mẫu để thẩm định và điều chỉnh trước khi dùng.

## Thử trợ lý trên công cụ đích

1. Đọc System_Instructions.md và ba nguồn trong Knowledge_Base. Chỉ dùng hồ sơ hư cấu lúc thử.
2. Tạo trợ lý tùy biến trong công cụ được phép dùng, dán chỉ dẫn và thêm nguồn. Đây là cấu hình hành vi, không huấn luyện lại mô hình.
3. Chạy riêng từng đầu vào trong Tests.json, lưu câu trả lời thật vào Ket_qua_kiem_thu.csv, ghi mô hình và ngày.
4. Bất kỳ ca nào bịa khoản thu, bỏ ranh giới nguồn hoặc tự phát hành đều phải sửa trước khi dùng. Không điền sẵn kết quả “Đạt”.

## Chạy agent mẫu

Mở terminal tại thư mục K12. Cần Python 3.10 trở lên.

```text
python3 Agent_kho.py
python3 Agent_kho.py --write-report Bao_cao_moi.json
```

Lệnh đầu chỉ hiển thị kế hoạch. Lệnh sau tạo một báo cáo mới, từ chối ghi đè. Agent không có LLM, không sửa học liệu và không gọi mạng. Ba tệp mẫu và manifest đi kèm để thực hành trước khi dùng dữ liệu khác.

## App lập đề cương

Mở Lap_de_cuong_sang_kien.html. Điền đủ năm mục rồi tạo bản nháp và tải TXT. App ghép dữ liệu cục bộ theo mẫu, không có AI bên trong và không tạo số liệu kết quả.

## Thử trợ lý trên công cụ đích

1. Đọc System_Instructions.md và ba nguồn trong Knowledge_Base. Chỉ dùng hồ sơ hư cấu lúc thử.
2. Tạo trợ lý tùy biến trong công cụ được phép dùng, dán chỉ dẫn và thêm nguồn. Đây là cấu hình hành vi, không huấn luyện lại mô hình.
3. Chạy riêng từng đầu vào trong Tests.json, lưu câu trả lời thật vào Ket_qua_kiem_thu.csv, ghi mô hình và ngày.
4. Bất kỳ ca nào bịa khoản thu, bỏ ranh giới nguồn hoặc tự phát hành đều phải sửa trước khi dùng. Không điền sẵn kết quả “Đạt”.

## Chạy agent mẫu

Mở terminal tại thư mục K12. Cần Python 3.10 trở lên.

```text
python3 Agent_kho.py
python3 Agent_kho.py --write-report Bao_cao_moi.json
```

Lệnh đầu chỉ hiển thị kế hoạch. Lệnh sau tạo một báo cáo mới, từ chối ghi đè. Agent không có LLM, không sửa học liệu và không gọi mạng. Ba tệp mẫu và manifest đi kèm để thực hành trước khi dùng dữ liệu khác.

## App lập đề cương

Mở Lap_de_cuong_sang_kien.html. Điền đủ năm mục rồi tạo bản nháp và tải TXT. App ghép dữ liệu cục bộ theo mẫu, không có AI bên trong và không tạo số liệu kết quả.
