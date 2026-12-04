"""Attach the new subject studios to the existing portal without replacing resources."""
import json,re
from pathlib import Path
from subject_content import SUBJECTS
from build_subject_studio import E,BASE
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'docs/index.html';page=p.read_text()
page=page.replace('<a href="#san-pham">Sản phẩm mẫu</a>','<a href="mon-hoc/">Sản phẩm theo môn</a>')
if 'data-kind="Sản phẩm mẫu"' not in page:
    page=page.replace('<button class="filter" data-kind="Sổ tay & biểu mẫu"', '<button class="filter" data-kind="Sản phẩm mẫu" aria-pressed="false">Sản phẩm mẫu</button><button class="filter" data-kind="Sổ tay & biểu mẫu"')
section='''<!-- SUBJECT-STUDIOS:START -->
<section class="section wrap subject-home" id="san-pham-theo-mon"><div class="section-heading"><div><p class="eyebrow">XƯỞNG SẢN PHẨM THEO MÔN</p><h2>Mỗi môn một cách khám phá.<br>Mỗi mẫu một việc học sinh làm.</h2></div><p>13 chuyên trang với 78 bộ công việc mẫu: giáo án, bài giảng, trò chơi, đề kiểm tra, phản hồi và sáng kiến. Lab đặc trưng đi từ đồ thị, chứng cứ đọc hiểu đến mạch điện, bàn nhịp và xưởng poster. Mỗi bộ có mẫu đã điền, Master Prompt và hướng dẫn thực hiện từng bước. Bổ sung 78 Word, 13 PowerPoint và 91 PDF có xem trước, tải trực tiếp để chỉnh sửa.</p></div><div class="subject-home-feature"><div class="subject-home-images"><img src="mon-hoc/assets/toan.svg" alt="Đồ thị hai phương án chi phí" width="480" height="355" loading="lazy"><img src="mon-hoc/assets/mi-thuat.svg" alt="Thử các bố cục poster" width="480" height="355" loading="lazy"><img src="mon-hoc/assets/khoa-hoc-tu-nhien.svg" alt="Mạch điện lý tưởng để kiểm tra giả thuyết" width="480" height="355" loading="lazy"></div><div class="subject-home-copy"><p class="eyebrow">THỬ · GIẢI THÍCH · TỰ LÀM LẠI</p><h3>Học liệu mang bản sắc<br>của môn thầy cô dạy.</h3><p>Mở sản phẩm, thử nhiệm vụ rồi tạo biến thể cho lớp. Các mẫu chạy trong trình duyệt, không cần tài khoản hay API.</p><a class="button primary" href="mon-hoc/">Khám phá 13 xưởng bộ môn</a><a class="text-link" href="resources/subject-studio/Bo_san_pham_13_mon.zip" download>Tải bộ sản phẩm ngoại tuyến · ZIP</a></div></div><nav class="subject-home-links" aria-label="Chọn sản phẩm theo môn">'''+''.join(f'<a href="mon-hoc/{s["slug"]}/">{E(s["name"])}</a>' for s in SUBJECTS)+'''</nav></section>
<!-- SUBJECT-STUDIOS:END -->'''
if 'data-ui-version="3"' in page:
    pass  # The task-first homepage already has its compact 13-subject directory.
elif '<!-- SUBJECT-STUDIOS:START -->' in page:
    page=re.sub(r'<!-- SUBJECT-STUDIOS:START -->.*?<!-- SUBJECT-STUDIOS:END -->',section,page,flags=re.S)
else:
    at=page.rfind('  <section',0,page.index('id="san-pham"'))
    if at<0:raise ValueError('Existing product section not found')
    page=page[:at]+section+'\n'+page[at:]
p.write_text(page)
css=ROOT/'docs/assets/portal.css';v=css.read_text()
styles='''/* SUBJECT-STUDIOS:START */
.subject-home-feature{display:grid;grid-template-columns:1.25fr 1fr;gap:50px;background:#eaf2f8;border-radius:12px;padding:36px;align-items:center}.subject-home-images{display:grid;grid-template-columns:1fr 1fr;gap:14px}.subject-home-images img{border-radius:10px;background:white;width:100%;height:auto}.subject-home-images img:first-child{grid-column:1/-1;width:82%;margin-left:10%;transform:rotate(2deg)}.subject-home-images img:nth-child(2){transform:rotate(-3deg)}.subject-home-copy h3{font-size:28px;margin:12px 0 20px}.subject-home-copy p:not(.eyebrow){font-size:16px;color:#526575}.subject-home-copy .text-link{display:block;font-size:14px;margin-top:18px}.subject-home-links{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.subject-home-links a{padding:9px 16px;border:1px solid #b9cbd7;border-radius:6px;min-height:44px;font-size:14px;font-weight:600;text-decoration:none}.subject-home-links a:hover{background:#eaf2f8;color:#073b83}@media(max-width:760px){.subject-home-feature{grid-template-columns:1fr;padding:22px;gap:28px}.subject-home-copy h3{font-size:25px}.subject-home-links{gap:9px}.subject-home-links a{font-size:13px;padding:9px 12px}}
/* SUBJECT-STUDIOS:END */'''
v=re.sub(r'/\* SUBJECT-STUDIOS:START \*/.*?/\* SUBJECT-STUDIOS:END \*/',styles,v,flags=re.S) if '/* SUBJECT-STUDIOS:START */' in v else v+'\n'+styles
css.write_text(v)
catalog=ROOT/'docs/data/catalog.js';v=catalog.read_text();prefix='window.COURSE_RESOURCES = ';before,raw=v.split(prefix,1);items=json.loads(raw.strip().removesuffix(';'))
items=[x for x in items if x['id']!='subject-studios']
items.insert(2,dict(id='subject-studios',title='13 xưởng sản phẩm mẫu theo môn học',description='78 bộ công việc mẫu và 78 Master Prompt cho giáo án, bài giảng, trò chơi, kiểm tra, phản hồi, sáng kiến; kèm 13 lab, 78 Word, 13 PowerPoint, 91 PDF có xem trước và bản ngoại tuyến.',kind='Sản phẩm mẫu',themes=['CD03','CD04','CD05'],links=[dict(label='Mở xưởng bộ môn',href='mon-hoc/',bytes=0),dict(label='ZIP ngoại tuyến · 13 môn',href='resources/subject-studio/Bo_san_pham_13_mon.zip',bytes=(ROOT/'docs/resources/subject-studio/Bo_san_pham_13_mon.zip').stat().st_size)]))
catalog.write_text(before+prefix+json.dumps(items,ensure_ascii=False)+';\n')
sitemap=ROOT/'docs/sitemap.xml';v=sitemap.read_text();v=re.sub(r'\s*<url><loc>'+re.escape(BASE)+r'mon-hoc/.*?</url>','',v)
v=v.replace('</urlset>',''.join(f'  <url><loc>{BASE}mon-hoc/{path}</loc></url>\n' for path in ['']+[s['slug']+'/' for s in SUBJECTS])+'</urlset>');sitemap.write_text(v)
print('Integrated subject studio hub, 13 links, resource catalog and sitemap.')

from integrate_literature_lab import integrate as integrate_literature
integrate_literature()

if (ROOT/'docs/truc-quan/index.html').exists():
    from build_visual_library import integrate as integrate_visual
    integrate_visual()

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()
