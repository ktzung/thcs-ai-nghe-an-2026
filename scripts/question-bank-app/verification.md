# Kiểm định ứng dụng mẫu đề D

Phạm vi: ứng dụng tĩnh `/ngan-hang-cau-hoi/`, dữ liệu tự nhập lưu ở trình duyệt. Không thay đổi máy chủ khảo sát, quyền giảng viên hoặc kết quả học viên.

- `node scripts/question-bank-app/check.mjs`: 13.038 điều kiện đạt; 180 câu/6 kho; 40 seed/kho; ma trận, điểm, khóa sau trộn, giới hạn trùng, bản chốt và nhập theo ID. Sinh 14 cặp PDF/DOCX HS/GV.
- Kiểm nhị phân: 491 điều kiện đạt trên 14 cặp; A4, tiêu đề động, đủ số câu, văn bản tiếng Việt, glyph trong trang, OOXML/CRC và sentinel riêng của GV không xuất hiện ở bất kỳ mục ZIP nào của DOCX HS hoặc văn bản PDF HS.
- Đã chuyển 15 DOCX mẫu sang PDF bằng LibreOffice, kiểm đủ câu/khổ/không có trang trắng và tách đáp án. Rà 84 trang kết xuất PDF và DOCX trên contact sheets; các trang không cắt chữ hoặc chồng nội dung. PDF và DOCX dùng phông khác nhau nên số trang có thể khác.
- Browser cục bộ: thêm/sửa TN/TL, chặn thiếu nội dung/phương án trùng; thêm môn/lớp; lưu trữ/khôi phục; reload giữ dữ liệu; bản đề chốt không đổi sau khi sửa câu đã chọn; chặn sai tổng/thiếu kho; ba mã cùng bộ câu. Tải thật PDF/DOCX và ZIP đủ tám tệp của hai mã, CRC hợp lệ.
- Sao lưu JSON qua giao diện; nhập bằng ô dán JSON chung bộ kiểm với nhập tệp: chặn schema sai, xem trước 182 xung đột, mặc định giữ câu, thay khi chọn rõ và reload giữ bản thay. Bộ chọn tệp gốc chưa được xác nhận qua công cụ browser; ô dán JSON là luồng thay thế đã thử thành công.
- Kiểm giao diện 390 px không tràn trang. Nút in gọi `window.print()` trên bản A4 tách riêng và trả thông báo; chưa kiểm chứng giấy ra máy in vật lý.
- `node scripts/check_question_bank_assignment.mjs`: 4.724 điều kiện đạt cho đề D/prompt/demo nhanh hiện có. Finalizer online-only chạy cuối; app dùng cache query riêng cho ngoại lệ xuất sản phẩm người dùng.

QA dùng dữ liệu giả cục bộ, không gửi lượt thi/khảo sát production. `.build/` chứa tệp thử và kết quả render, không phát hành. Mã giảng viên không có trong ứng dụng hoặc tài liệu công khai.
