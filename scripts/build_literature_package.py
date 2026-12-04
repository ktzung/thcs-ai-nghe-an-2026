#!/usr/bin/env python3
"""Đóng gói riêng Không gian sáng tạo Ngữ văn thành bộ học liệu ngoại tuyến."""
import json,time,zipfile,re
from deterministic_zip import StableZipFile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SITE=ROOT/'docs/mon-hoc/ngu-van/sang-tao'
DEST=ROOT/'docs/resources/subject-studio/Ngu_van_sang_tao.zip'
SHARED=['assets/style.css','assets/ui.css','assets/ui.js','assets/favicon.svg']
GUIDE='''HƯỚNG DẪN DÙNG BỘ KHÔNG GIAN SÁNG TẠO NGỮ VĂN (NGOẠI TUYẾN)
=========================================================

1. Giải nén toàn bộ thư mục, mở BAT_DAU.html. Nếu trình duyệt chặn chuyển hướng,
   mở trực tiếp mon-hoc/ngu-van/sang-tao/index.html.
2. Bộ gồm 60 tài nguyên thuộc 10 nhóm. Mỗi tài nguyên có bảy phần: Sản phẩm mẫu,
   Tổng quan, Master Prompt, Tùy chỉnh Prompt, Hướng dẫn thực hành, Ứng dụng trên lớp,
   Đánh giá chất lượng.
3. Bản Ngữ văn sáu công việc gốc và Word/PowerPoint/PDF cũng có trong gói.
   Trong thư mục san-pham là 120 trang HTML chạy độc lập (60 bản giáo viên, 60 bản học
   sinh) kèm 120 tệp JSON chỉnh sửa. Mở bằng đúp chuột, không cần máy chủ.
4. Trong thư mục prompts là 300 tệp TXT: bản cơ bản, bản nâng cao, ví dụ đã điền,
   prompt kiểm tra chất lượng và prompt cải tiến cho từng tài nguyên.
5. Chạy hoàn toàn trong trình duyệt, không gọi API. Chỉ liên kết tới website khóa học
   hoặc nguồn tham khảo cần kết nối mạng.
6. Khi mở bằng file://, trình duyệt có thể chặn lưu bản nháp. Khi đó dùng các nút
   "Tải TXT"/"Tải JSON" để giữ bản đang làm, rồi mở lại vào lần sau.
7. Mỗi tài nguyên có PDF bản mẫu tải trực tiếp. Nút "Mở bản in · lưu PDF" dùng stylesheet A4 của chính sản phẩm; chọn Lưu as PDF
   trong hộp thoại in để có tệp PDF.
8. Bản học sinh loại phần tham chiếu dành cho giáo viên nhưng vẫn giữ phản hồi của thẻ
   trong trò chơi tự kiểm, nên không dùng làm đề thi bảo mật.
9. Ngữ liệu là văn bản tự biên soạn hoặc tóm lược có ghi nguồn. Khối lớp chỉ là gợi ý
   về độ khó hoạt động; cần đối chiếu chương trình, sách giáo khoa và kế hoạch giáo dục
   của trường trước khi dạy.
10. Không nhập thông tin nhận diện học sinh vào studio. Prompt chỉ chuẩn bị công việc;
    sản phẩm do công cụ AI thầy cô chọn tạo ra và cần giáo viên thẩm định theo bộ kiểm
    trong tab "Đánh giá chất lượng".
'''

def build():
    assert SITE.exists(),'chua build sang-tao; chay scripts/build_literature_lab.py'
    files=sorted(p for p in SITE.rglob('*') if p.is_file())
    counts={}
    for p in files:
        key=p.relative_to(SITE).parts[0] if len(p.relative_to(SITE).parts)>1 else '(gốc)'
        counts[key]=counts.get(key,0)+1
    DEST.parent.mkdir(parents=True,exist_ok=True)
    tmp=DEST.with_suffix('.zip.part')
    with StableZipFile(tmp,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        z.writestr('BAT_DAU.html','<!doctype html><html lang="vi"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=mon-hoc/ngu-van/sang-tao/index.html"><title>Không gian sáng tạo Ngữ văn</title><body><a href="mon-hoc/ngu-van/sang-tao/index.html">Mở Không gian sáng tạo Ngữ văn</a>')
        z.writestr('HUONG_DAN.txt',GUIDE)
        for p in files:z.write(p,p.relative_to(ROOT/'docs').as_posix())
        # Keep the legacy six-work studio and all its downloads usable inside the subject-only pack.
        legacy=ROOT/'docs/mon-hoc/ngu-van'
        for p in sorted(legacy.rglob('*')):
            if not p.is_file() or p.is_relative_to(SITE):continue
            relative=p.relative_to(ROOT/'docs').as_posix()
            if p==legacy/'index.html':
                page=p.read_text()
                page=re.sub(r'<select id="subject-switch">.*?</select>','<select id="subject-switch"><option value="ngu-van">Ngữ văn</option></select>',page,flags=re.S)
                page=re.sub(r'href="\.\./(?!index.html)([^/]+)/index.html"',lambda m:'href="https://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/'+m[1]+'/index.html"',page)
                z.writestr(relative,page)
            else:z.write(p,relative)
        for p in sorted((ROOT/'docs/mon-hoc/assets').rglob('*')):
            if p.is_file():z.write(p,p.relative_to(ROOT/'docs').as_posix())
        z.writestr('mon-hoc/index.html','<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bộ Ngữ văn ngoại tuyến</title><link rel="stylesheet" href="../assets/style.css"><body><main class="wrap" style="padding:40px 0"><h1>Bộ Ngữ văn ngoại tuyến</h1><p>Chọn không gian làm việc:</p><p><a class="button primary" href="ngu-van/sang-tao/index.html">60 tài nguyên sáng tạo</a></p><p><a href="ngu-van/index.html">Sáu công việc, Word, PowerPoint, PDF và lab gốc</a></p><p><a href="https://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/">Mở các môn khác trên website (cần mạng)</a></p></main></body></html>')
        for rel in SHARED:
            f=ROOT/'docs'/rel
            if f.exists():z.write(f,rel)
        for f in sorted((ROOT/'docs/assets/fonts').glob('*')):
            if f.is_file():z.write(f,'assets/fonts/'+f.name)
    tmp.replace(DEST)
    with zipfile.ZipFile(DEST) as z:
        names=z.namelist()
        assert not any(n.startswith('/') or '..' in n for n in names),'duong dan vuot thu muc'
        bad=z.testzip()
        assert bad is None,'tep loi: '+str(bad)
        report={'zip':str(DEST.relative_to(ROOT)),'bytes':DEST.stat().st_size,'entries':len(names),
                'html':sum(n.endswith('.html') for n in names),'json':sum(n.endswith('.json') for n in names),
                'txt':sum(n.endswith('.txt') for n in names),'svg':sum(n.endswith('.svg') for n in names),
                'ttf':sum(n.endswith(('.ttf','.woff','.woff2')) for n in names),'siteFiles':len(files),'counts':counts,
                'builtAt':time.strftime('%Y-%m-%d %H:%M',time.localtime())}
    out=ROOT/'.build/literature';out.mkdir(parents=True,exist_ok=True)
    (out/'package-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    from integrate_literature_lab import integrate
    integrate()
    print(json.dumps(report,ensure_ascii=False))

if __name__=='__main__':build()

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()
