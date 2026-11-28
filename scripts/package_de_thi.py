"""Reproducible blank dossiers. Run after build_de_thi.mjs; no learner data."""
import json
import zipfile
from pathlib import Path
from deterministic_zip import StableZipFile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/de-thi/tai-ve'
for subject in json.loads((OUT / 'ho-so-data.json').read_text()):
    slug, name = subject['slug'], subject['ten']
    info = f'''# THÔNG TIN BÀI THỰC HÀNH · {name}

Đây là KHUNG TRỐNG, chưa phải bài hoàn thành.

- Họ tên giáo viên: [ĐIỀN KHI NỘP QUA KÊNH GIẢNG VIÊN]
- Mã lớp tập huấn (nếu có): [ĐIỀN]
- Nhóm duy nhất đã chọn: [A / B / C]
- Lớp đang dạy: [ĐIỀN]
- Bộ sách / tài liệu: [ĐIỀN]
- Bài dạy / chủ đề: [ĐIỀN]
- Yêu cầu cần đạt: [ĐIỀN]
- Nguồn đối chiếu, trang/mục/URL và ngày truy cập: [ĐIỀN]
- Công cụ, chế độ/model thực tế đã dùng: [ĐIỀN]
- Cách mở sản phẩm: [ĐIỀN]
- Tệp dành cho học sinh: [ĐIỀN]
- Tệp đáp án/hướng dẫn giáo viên: [ĐIỀN NẾU CÓ]

Không đưa dữ liệu thật của học sinh vào công cụ hoặc gói nộp.
Hạn nộp và kênh nhận bài do giảng viên thông báo, trang web không nhận bài.
'''
    log = '''# HỒ SƠ CÂU LỆNH THỰC TẾ

Chỉ ghi những lượt đã thực hiện, không chép mẫu như thể đã dùng.
Lặp lại khung dưới đây cho mỗi lượt giao việc.

## Lượt 1
- Công cụ/model/chế độ: [ĐIỀN]
- Mục đích: [ĐIỀN]
- Nguyên văn câu lệnh đã gửi:

```text
[DÁN PROMPT THỰC TẾ]
```

- Đã thay gì so với mẫu, vì sao: [ĐIỀN]
- Kết quả nhận được / tệp tạo ra: [ĐIỀN]
- Vấn đề phát hiện, yêu cầu điều chỉnh tiếp: [ĐIỀN]
- Ảnh minh chứng: [ĐƯỜNG DẪN trong 20-san-pham/minh-chung/]

Có 1–2 ảnh phiên làm việc đã che email, avatar và thông tin cá nhân.
'''
    checks = f'# TỰ KIỂM TRA · {name}\n\nNhóm: [CHƯA CHỌN]\nTrạng thái: KHUNG TRỐNG — chưa thực hiện.\n\n## Bảng kiểm\n'
    checks += '\n'.join('- [ ] ' + x for x in subject['checks'])
    checks += '\n\n## Ba quyết định rà soát\n'
    for i, title in enumerate(['Kiến thức và nguồn', 'Thử sử dụng sản phẩm', 'Sự phù hợp với lớp học'], 1):
        checks += f'\n### {i}. {title}\n- Đã kiểm tra: [ĐIỀN]\n- Kết quả: [ĐIỀN]\n- Minh chứng (nguồn, trang, ảnh hoặc thao tác): [ĐIỀN]\n- Quyết định sửa/giữ nguyên và lý do: [ĐIỀN]\n'
    checks += '\nĐây là tự khai, không phải điểm chấm hoặc xác nhận đã nộp bài.\n'
    guide = f'KHUNG SẢN PHẨM · {name}\n\nChỉ chọn một nhóm:\n'
    guide += '\n'.join(f"{n['ma']}. {n['ten']}: {n['moTa']}" for n in subject['nhom'])
    guide += '''\n\nĐẶT TỆP HOÀN THIỆN VÀO THƯ MỤC NÀY, XÓA TỆP HƯỚNG DẪN KHI NỘP.
- A/C: giữ bản nguồn Markdown và Word hoặc PDF in A4; tách bản học sinh/giáo viên nếu có đáp án.
- B: index.html và mọi ảnh/CSS/JS/âm thanh cục bộ. Thử nháy đúp mở khi tắt mạng.
- Ảnh minh chứng để trong thư mục minh-chung/, dẫn đường dẫn từ 10-cau-lenh.md.
- Tự rà soát mọi dữ kiện, trích dẫn, đáp án; không để ô chờ xác minh trong bản sử dụng.
- Trang tự luyện có đáp án/phản hồi không phải nền tảng thi bảo mật.

Sau khi hoàn thiện, nén đúng 4 mục: 00-thong-tin.md, 10-cau-lenh.md, 20-san-pham/, 30-kiem-tra.md.
Tên ZIP: Ho_Ten_NhomA_Ten_Bai_Day.zip (thay A bằng nhóm đã chọn).
'''
    files = {'00-thong-tin.md': info, '10-cau-lenh.md': log, '20-san-pham/HUONG-DAN-THAY-TEP.txt': guide, '30-kiem-tra.md': checks}
    with StableZipFile(OUT / f'ho-so-{slug}.zip', 'w', zipfile.ZIP_DEFLATED) as package:
        for filename, text in sorted(files.items()):
            package.writestr(filename, text)
print('Packaged 13 blank dossiers; each has exactly four top-level entries.')
