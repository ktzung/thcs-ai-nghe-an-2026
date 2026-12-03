"""Publish versioned Office files, local PDF previews and per-subject download packs."""
import hashlib,json,zipfile,re
from pathlib import Path
from pypdf import PdfReader
from subject_content import SUBJECTS
from build_office_samples import TITLES,JOB_IDS
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'docs/mon-hoc'
NOTES={'giao-an':'Kế hoạch tổ chức, hoạt động của giáo viên và học sinh, dữ kiện và rubric.','tro-choi':'Thẻ cho nhóm, luật chơi, đáp án giải thích và lượt chuyển giao.','de-hoc-sinh':'Bản học sinh gồm dữ kiện và sáu câu hỏi; không kèm đáp án.','dap-an-rubric':'Bản giáo viên có đáp án, bài làm tham khảo và hướng dẫn chấm.','phan-hoi':'Bài làm hư cấu, phản hồi cụ thể, nhiệm vụ hỗ trợ và mở rộng.','sang-kien':'Đề cương đã điền kèm kế hoạch thu minh chứng; chưa có kết quả thực nghiệm.','bai-giang':'12 slide có ghi chú tổ chức, bảng và sơ đồ chỉnh sửa được trong PowerPoint.'}
def meta(p,base):
    return dict(href=p.relative_to(base).as_posix(),filename=base.name+'_'+p.name,bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
def integrate():
    all_records=[]
    for s in SUBJECTS:
        base=OUT/s['slug'];v=base/'tai-lieu/v1';jobs={};records=[]
        for kind,label in dict(**TITLES,**{'bai-giang':'Bài giảng có thể chỉnh sửa'}).items():
            ext='pptx' if kind=='bai-giang' else 'docx';edit=v/(kind+'.'+ext);pdf=v/(kind+'.pdf')
            pages=len(PdfReader(pdf).pages);images=[v/'xem-truoc'/kind/f'{i:02d}.webp' for i in range(1,pages+1)]
            assert edit.exists() and all(p.exists() for p in images),(s['slug'],kind)
            record=dict(kind=kind,label=label,note=NOTES[kind],pages=pages,edit=dict(**meta(edit,base),ext=ext),pdf=meta(pdf,base),images=[p.relative_to(base).as_posix() for p in images])
            jobs.setdefault('bai-giang' if ext=='pptx' else JOB_IDS[kind],[]).append(record);records.append(record)
        pack=v/(s['slug']+'_Word_PowerPoint_PDF.zip')
        with zipfile.ZipFile(pack,'w',zipfile.ZIP_DEFLATED) as z:
            for p in sorted(v.iterdir()):
                if p.suffix in ['.docx','.pptx','.pdf']:z.write(p,p.name)
            z.writestr('DOC_TOI.txt',f'Học liệu mẫu môn {s["name"]}\n6 tệp Word, 1 PowerPoint và 7 PDF. Nội dung hoàn chỉnh cho chủ đề mẫu; giáo viên chỉnh sửa, đối chiếu yêu cầu bài đang dạy trước sử dụng. Sáng kiến là đề cương dự kiến, không có dữ liệu triển khai.\nMaster Prompt, nguồn và hướng dẫn: https://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/{s["slug"]}/\n')
        data=dict(version='1.0',subject=s['name'],slug=s['slug'],jobs=jobs,pack=dict(meta(pack,base),filename=pack.name))
        (base/'office-manifest.js').write_text('window.OFFICE_SAMPLES='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
        p=base/'index.html';page=p.read_text()
        if 'office-manifest.js' not in page:page=page.replace('</head>','<link rel="stylesheet" href="../assets/office-viewer.css"><script defer src="office-manifest.js"></script><script defer src="../assets/office-viewer.js"></script></head>')
        page=page.replace('6 kho công việc · 6 sản phẩm mẫu · 6 Master Prompt','6 kho công việc · Word, PowerPoint, PDF · 6 Master Prompt')
        p.write_text(page);all_records.append(data)
    hub=OUT/'index.html';page=hub.read_text()
    section='''<!-- office-downloads:start --><section class="hub-usage" id="tep-chinh-sua"><p class="eyebrow">TỪ MẪU TRÊN WEB ĐẾN TỆP CỦA THẦY CÔ</p><h2>Đọc trước. Tải về. Chỉnh sửa cho lớp.</h2><p>78 Word · 13 PowerPoint · 91 PDF. Mỗi môn có giáo án, bài giảng 12 slide, thẻ trò chơi, phiếu kiểm tra và đáp án riêng, phản hồi phân hóa, đề cương sáng kiến. Xem từng trang ngay trong mục “Sản phẩm mẫu”, cạnh Master Prompt và hướng dẫn.</p><div>'''
    for slug,label,kind,title in [('toan','Toán','giao-an','Kế hoạch bài dạy'),('ngu-van','Ngữ văn','de-hoc-sinh','Phiếu kiểm tra học sinh'),('khoa-hoc-tu-nhien','Khoa học tự nhiên','bai-giang','Bài giảng chỉnh sửa được')]:
        section+=f'<a href="{slug}/#viec-'+('kiem-tra' if kind=='de-hoc-sinh' else kind)+f'" style="color:inherit;text-decoration:none"><img src="{slug}/tai-lieu/v1/xem-truoc/{kind}/01.webp" alt="Trang đầu {title} môn {label}" loading="lazy" width="640" height="{360 if kind=="bai-giang" else 905}" style="display:block;width:100%;height:230px;object-fit:contain;object-position:top;background:#dce6ee;padding:10px;margin-bottom:16px"><b>{label}</b><p>{title} · xem trước và tải trực tiếp</p></a>'
    section+='</div><p>Đề cương sáng kiến là kế hoạch dự kiến, kèm biểu mẫu thu minh chứng. Các bản cũ vẫn được giữ trong kho ngoại tuyến. <a href="../resources/subject-studio/TEP_WORD_POWERPOINT_PDF.md">Hướng dẫn dùng tệp Word, PowerPoint và PDF</a>.</p></section><!-- office-downloads:end -->'
    if '<!-- office-downloads:start -->' in page:page=re.sub(r'<!-- office-downloads:start -->.*?<!-- office-downloads:end -->',section,page,flags=re.S)
    else:page=page.replace('<section class="hub-usage">',section+'<section class="hub-usage">',1)
    hub.write_text(page)
    (ROOT/'.build/office/manifests.json').write_text(json.dumps(all_records,ensure_ascii=False,indent=2))
    print('Integrated 13 subject file viewers and 13 packs; 182 Office/PDF files.')
if __name__=='__main__':integrate()

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()
