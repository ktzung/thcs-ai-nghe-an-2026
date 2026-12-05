#!/usr/bin/env python3
"""Apply the task-first UI without moving or rewriting learning resources."""
import html,json,re
from pathlib import Path
from subject_content import SUBJECTS
ROOT=Path(__file__).resolve().parents[1]; DOCS=ROOT/'docs'; BASE='https://ktzung.github.io/thcs-ai-nghe-an-2026/'
E=lambda s:html.escape(str(s),quote=True)

def section(page, *, id=None, cls=None):
    for m in re.finditer(r'<section\b[^>]*>',page):
        if id and not re.search(r'\bid="'+re.escape(id)+'"',m[0]):continue
        if cls and not re.search(r'\bclass="[^"]*\b'+re.escape(cls)+r'\b',m[0]):continue
        depth=1
        for end in re.finditer(r'</?section\b[^>]*>',page[m.end():]):
            depth+=-1 if end[0].startswith('</') else 1
            if depth==0:return page[m.start():m.end()+end.end()]
    raise ValueError(f'Missing section {id or cls}')

def header(prefix='',active=''):
    nav=[
        ('khoa-hoc.html','Khóa học','course'),
        ('studio/','Studio đa cấp','studio'),
        ('truc-quan/','Trực quan','visual'),
        ('mon-hoc/','Mẫu Word/PPT','subjects'),
        ('hoc-lieu.html','Tài liệu & Prompt','resources'),
        ('khao-sat.html','Khảo sát','survey'),
        ('kiem-tra-cuoi-khoa/','Kiểm tra cuối khóa','exam'),
    ]
    mark='<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M5 9c7-2 12-1 17 3 5-4 10-5 17-3v27c-7-2-12-1-17 3-5-4-10-5-17-3V9Z" stroke="currentColor" stroke-width="2.3"/><path d="M22 12v27M10 18h7m10 0h7M10 24h7m10 0h7" stroke="currentColor" stroke-width="2"/><circle cx="35" cy="8" r="6" fill="#e3b968" stroke="white" stroke-width="2"/></svg>'
    links=''.join(f'<a href="{prefix+p}" {"aria-current=\"page\"" if active==key else ""} data-online="{BASE+p}" {"data-local-subjects" if key=="subjects" else ""}>{label}</a>' for p,label,key in nav)
    return f'''<a class="skip" href="#main">Đến nội dung chính</a><header class="app-header"><div class="app-header-inner"><a class="app-brand" href="{prefix}index.html" data-home>{mark}<span>Sư phạm số<small>THCS · NGHỆ AN 2026</small></span></a><button type="button" class="app-menu-toggle" aria-expanded="false" aria-controls="app-nav">Danh mục <span aria-hidden="true">☰</span></button><nav id="app-nav" aria-label="Điều hướng chính">{links}</nav></div></header>'''

def footer(prefix=''):
    return f'''<footer class="app-footer"><div><a class="app-footer-brand" href="{prefix}index.html" data-home>Sư phạm số THCS</a><p>Nghệ An 2026 · Học liệu bồi dưỡng và thực hành</p></div><nav aria-label="Thông tin học liệu"><a href="{prefix}prompts.html" data-online="{BASE}prompts.html">Master Prompt</a><a href="{prefix}versions/index.html" data-online="{BASE}versions/">Phiên bản trước</a><a href="{prefix}resources/GHI_CHU_HOC_LIEU.txt" data-online="{BASE}resources/GHI_CHU_HOC_LIEU.txt">Nguồn & ghi chú</a><a href="https://github.com/ktzung/thcs-ai-nghe-an-2026">GitHub</a></nav><p class="app-local-note">Các mẫu giúp giáo viên chuẩn bị, đối chiếu và điều chỉnh cho lớp học. Nội dung trong xưởng chỉ lưu trên thiết bị; khảo sát trực tuyến có luồng gửi riêng.</p></footer>'''

def head(title,desc,scripts='',prefix=''):
    return f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)} · Sư phạm số THCS</title><meta name="description" content="{E(desc)}"><meta name="theme-color" content="#153553"><meta property="og:title" content="{E(title)}"><meta property="og:image" content="{BASE}assets/social-cover.jpg"><link rel="icon" href="{prefix}assets/favicon.svg"><link rel="stylesheet" href="{prefix}assets/style.css"><link rel="stylesheet" href="{prefix}assets/portal.css"><link rel="stylesheet" href="{prefix}assets/ui.css"><script defer src="{prefix}assets/ui.js"></script>{scripts}</head>'''

def add_shared(page,prefix,active):
    page=re.sub(r'<a class="skip".*?</header>',lambda _:header(prefix,active),page,count=1,flags=re.S)
    page=re.sub(r'<footer class="(?:sh-footer|site-footer)".*?</footer>',lambda _:footer(prefix),page,count=1,flags=re.S)
    if 'assets/ui.css' not in page:page=page.replace('</head>',f'<link rel="stylesheet" href="{prefix}assets/ui.css"><script defer src="{prefix}assets/ui.js"></script></head>')
    return page

def upgrade_subjects():
    for s in SUBJECTS:
        p=DOCS/'mon-hoc'/s['slug']/'index.html';page=p.read_text()
        if 'data-ui-version="3"' in page:continue
        oldhead=page.split('</head>')[0]+'</head>'
        oldhead=oldhead.replace('</head>','<link rel="stylesheet" href="../../assets/ui.css"><script defer src="../../assets/ui.js"></script></head>')
        workspace=section(page,id='cong-viec')
        workspace=re.sub(r'<div class="section-head">.*?</div><p>.*?</p></div>', '<div class="workspace-intro"><h2>Hôm nay thầy cô cần làm gì?</h2><p>Chọn công việc, xem mẫu rồi tải về hoặc tạo biến thể cho lớp.</p></div>',workspace,count=1,flags=re.S)
        workspace=re.sub(r'<div class="workflow-intro">.*?</div>','',workspace,count=1,flags=re.S)
        craft=section(page,id='dac-thu')
        formula=section(page,id='xuong-cong-thuc') if s['slug']=='toan' else ''
        tool=f'<a href="#xuong-cong-thuc" class="subject-tool-link">Soạn công thức Toán</a>' if formula else ''
        tools=f'<details class="subject-toolbox"><summary>Nghiệp vụ đặc thù: {E(s["name"])}</summary>{craft}</details>'
        if formula:tools+=f'<details class="subject-toolbox formula-toolbox"><summary>Công cụ soạn công thức Toán</summary>{formula}<a href="#cong-viec" class="tool-return">Về công việc đang làm</a></details>'
        lab=''.join(section(page,id=i) for i in ['thu-san-pham','to-chuc','phieu','danh-gia','prompt'])
        lab=lab.replace('Làm một biến thể cho lớp của thầy cô.','Tạo biến thể của lab này.').replace('TỪ MẪU ĐẾN SẢN PHẨM RIÊNG','MASTER PROMPT RIÊNG CHO LAB')
        sources=section(page,cls='source-section');nexts=section(page,cls='next-subject')
        options=''.join(f'<option value="{o["slug"]}" {"selected" if o==s else ""}>{E(o["name"])}</option>' for o in SUBJECTS)
        p.write_text(oldhead+f'''<body data-subject="{s['slug']}" data-ui-version="3" style="--accent:{s['accent']};--soft:{s['soft']}">{header('../../','subjects')}<main id="main" class="sh-main"><p class="breadcrumb"><a href="../index.html">Xưởng bộ môn</a><span>/</span>{E(s['name'])}</p><section class="subject-banner"><div><p class="eyebrow">XƯỞNG BỘ MÔN</p><h1>{E(s['name'])}</h1><p>{E(s['title'])}</p></div><img src="../assets/{s['slug']}.svg" width="180" height="133" alt="{E(s['product'])}"><label class="subject-switch" for="subject-switch">Đổi môn<select id="subject-switch">{options}</select></label></section><div class="subject-toolbar"><nav class="workspace-modes" aria-label="Khu làm việc"><button type="button" data-mode="teacher" aria-pressed="true" aria-controls="teacher-area">Soạn học liệu</button><button type="button" data-mode="lab" aria-pressed="false" aria-controls="lab-area">Trải nghiệm bộ môn</button></nav><div class="subject-utilities">{tool}<a class="subject-pack" href="tai-lieu/v1/{s['slug']}_Word_PowerPoint_PDF.zip" download>Tải bộ môn · ZIP</a></div></div><div id="teacher-area">{tools}{workspace}</div><div id="lab-area"><nav class="lab-nav" aria-label="Trong bài thực hành"><a href="#thu-san-pham">Thử lab</a><a href="#to-chuc">Tổ chức lớp</a><a href="#phieu">Phiếu thực hành</a><a href="#danh-gia">Đánh giá</a><a href="#prompt">Prompt lab</a></nav>{lab}</div><details class="subject-sources"><summary>Nguồn, phạm vi và hướng dẫn sử dụng</summary>{sources}</details>{nexts}</main>{footer('../../')}</body></html>''')
    print('Upgraded 13 subject workspaces.')

def upgrade_hub():
    p=DOCS/'mon-hoc/index.html';old=p.read_text()
    if 'data-ui-version="3"' in old:return
    previews=section(old,id='tep-chinh-sua')
    usage=section(old,cls='hub-usage')
    if 'id="tep-chinh-sua"' in usage:usage='' # Office section is already preserved separately.
    cards=''.join(f'''<article class="subject-card compact-subject" data-group="{E(s['group'])}" data-search="{E(s['name']+' '+s['title']+' '+s['product']+' giáo án bài giảng trò chơi kiểm tra phản hồi sáng kiến')}" style="--accent:{s['accent']};--soft:{s['soft']}"><a class="card-art" href="{s['slug']}/index.html" tabindex="-1" aria-hidden="true"><img src="assets/{s['slug']}.svg" width="180" height="133" loading="lazy" alt=""></a><div class="subject-card-body"><h2><a href="{s['slug']}/index.html">{E(s['name'])}</a></h2><p class="card-lab">{E(s['product'])}</p><p class="card-meta">6 công việc · Word, PowerPoint, PDF</p><a class="card-enter" href="{s['slug']}/index.html">Mở xưởng {E(s['name'])}</a></div></article>''' for s in SUBJECTS)
    filters=''.join(f'<button aria-pressed="false" data-filter="{E(g)}">{E(g)}</button>' for g in dict.fromkeys(s['group'] for s in SUBJECTS))
    p.write_text(head('Xưởng bộ môn','Chọn môn và công việc: 78 bộ mẫu, 78 Master Prompt và 13 lab riêng từng môn.', '<link rel="stylesheet" href="assets/studio.css"><link rel="stylesheet" href="../assets/ui.css"><script defer src="assets/data.js"></script><script defer src="assets/studio.js"></script>', '../')+f'''<body class="hub-body" data-ui-version="3">{header('../','subjects')}<main id="main" class="sh-main"><section class="hub-banner"><div><p class="eyebrow">13 MÔN · 78 BỘ CÔNG VIỆC</p><h1>Chọn môn.<br>Bắt tay vào việc.</h1><p>Giáo án, bài giảng, trò chơi, kiểm tra, phản hồi và sáng kiến — mỗi bộ đi cùng mẫu hoàn chỉnh, Master Prompt và hướng dẫn.</p></div><a class="sh-button secondary" href="../resources/subject-studio/Bo_san_pham_13_mon.zip" download>Tải 13 môn ngoại tuyến</a></section><section id="danh-muc"><div class="hub-search"><label for="subject-search">Tìm môn hoặc sản phẩm</label><input id="subject-search" type="search" placeholder="Ví dụ: Ngữ văn, đồ thị, âm nhạc…" autocomplete="off"></div><div class="hub-filters" role="group" aria-label="Nhóm môn"><button aria-pressed="true" data-filter="">Tất cả</button>{filters}</div><p id="subject-count" class="status" role="status">13 xưởng học liệu</p><div class="subject-grid">{cards}</div><div id="subject-empty" class="empty-state" hidden><h2>Chưa có môn phù hợp</h2><p>Thử tên môn ngắn hơn hoặc xóa bộ lọc.</p><button id="reset-filter" class="sh-button secondary">Xem tất cả môn</button></div></section>{previews}<details class="hub-help"><summary>Cách dùng trong buổi tập huấn</summary><p>Chọn một công việc, xem và tải mẫu. Khi cần bài khác, điền bối cảnh vào Master Prompt, thực hiện bằng công cụ AI đã chọn rồi kiểm tra đầu ra theo hướng dẫn. Khu Trải nghiệm bộ môn gồm lab, phiếu học tập và gợi ý tổ chức lớp.</p></details><div class="hub-archive"><a href="../resources/subject-studio/Bo_san_pham_13_mon_v3_Office.zip" download>Bộ trước nâng cấp · Office & lab V3</a><a href="../versions/index.html">Các phiên bản trước</a><a href="../prompts.html">36 prompt liên môn</a></div></main>{footer('../')}</body></html>''')
    # studio.css precedes ui.css so the compact rules always win.
    p.write_text(p.read_text().replace('<link rel="stylesheet" href="../assets/ui.css">','',1))
    page=p.read_text()
    for name in ['style.css','portal.css']:
        page=page.replace(f'<link rel="stylesheet" href="../assets/{name}">','')
    # Global ZIPs and archives live outside the self-contained subject download.
    page=re.sub(r'<a ([^>]*?)href="(\.\./(?:resources/subject-studio/Bo_san_pham_13_mon[^\"]*|versions/index.html|prompts.html))"',lambda m:'<a '+m[1]+'data-online="'+BASE+m[2][3:]+'" href="'+m[2]+'"',page)
    p.write_text(page)

def main_pages():
    src=(DOCS/'versions/ui-v2/index.html').read_text()
    src=src.replace('<base href="../../">','').replace('src="versions/ui-v2/site.js"','src="assets/site.js"')
    catalog=(DOCS/'data/catalog.js').read_text();modules=json.JSONDecoder().raw_decode(catalog.split('window.COURSE_MODULES = ',1)[1].lstrip())[0]
    scripts='<script defer src="data/catalog.js"></script><script defer src="assets/site.js"></script><script defer src="data/slides.js"></script><script defer src="data/lecturer.js"></script><script defer src="assets/portal.js"></script>'
    common=lambda title,desc,body,active,extra='':head(title,desc,scripts+extra)+f'<body data-ui-version="3">{header(active=active)}<main id="main">{body}</main>{footer()}</body></html>'
    course_intro=section(src,id='gioi-thieu');course_slides=section(src,id='xem-slide');course_modules=section(src,id='chuong-trinh');lecturer=section(src,id='giang-vien')
    course_top='''<section class="page-banner wrap"><p class="breadcrumb"><a href="index.html">Trang chủ</a> / Khóa học</p><p class="eyebrow">3 NGÀY · 6 CHUYÊN ĐỀ · 24 TIẾT</p><h1>Học theo chuyên đề.<br>Thực hành qua sản phẩm.</h1><p>Chọn chuyên đề để xem slide, tải bài giảng và mở kho mẫu liên quan.</p><a class="button primary" href="#xem-slide">Mở bộ xem slide</a><div data-lecturer-inline hidden></div></section>'''
    (DOCS/'khoa-hoc.html').write_text(common('Khóa học và bài giảng','6 chuyên đề, trình xem slide và PowerPoint/PDF có QR đầu cuối.',course_top+course_modules+course_slides+course_intro+lecturer,'course'))
    downloads=section(src,id='tai-ve')
    archive_link='<a href="resources/subject-studio/Bo_san_pham_13_mon.zip" download>Tải xưởng 13 môn · giao diện mới, đủ Word/PPTX/PDF</a><a href="resources/subject-studio/Bo_san_pham_13_mon_v3_Office.zip" download>Bản xưởng trước nâng cấp · V3 Office</a><a href="versions/index.html">Xem mọi phiên bản được giữ lại</a>'
    downloads=downloads.replace('<div class="download-choices">','<div class="download-choices">'+archive_link)
    lib_top='''<section class="page-banner wrap"><p class="breadcrumb"><a href="index.html">Trang chủ</a> / Kho tài nguyên</p><p class="eyebrow">TÌM · XEM · TẢI · CHỈNH SỬA</p><h1>Tài nguyên cho<br>công việc đang làm.</h1><p>Tìm học liệu khóa học, mở kho prompt liên môn hoặc chọn bộ mẫu riêng của môn thầy cô dạy.</p><div class="library-entry-links"><a href="prompts.html">36 Master Prompt liên môn</a><a href="mon-hoc/">78 bộ mẫu & prompt theo môn</a><a href="#tai-ve">Tải ngoại tuyến</a></div></section>'''
    lib_nav='<nav class="resource-mode-nav wrap" aria-label="Khu tài nguyên"><a href="#hoc-lieu" data-library-mode="find">Tìm tài nguyên</a><a href="#san-pham" data-library-mode="examples">Trải nghiệm mẫu</a><a href="#tai-ve" data-library-mode="downloads">Tải ngoại tuyến & hỗ trợ</a></nav>'
    libbody=lib_top+lib_nav+'<div data-library-area="find">'+section(src,id='hoc-lieu')+'<details class="library-prompt-info wrap"><summary>Giới thiệu kho 36 Master Prompt liên môn</summary>'+section(src,id='master-prompt')+'</details></div><div data-library-area="examples">'+section(src,id='san-pham')+'</div><div data-library-area="downloads">'+downloads+'<details class="library-prompt-info wrap"><summary>Kế hoạch chuyển hóa sau tập huấn</summary>'+section(src,id='chuyen-hoa')+'</details>'+section(src,id='huong-dan')+'</div>'
    (DOCS/'hoc-lieu.html').write_text(common('Kho tài nguyên','Bài giảng, Master Prompt, sản phẩm mẫu và toàn bộ gói tải ngoại tuyến.',libbody,'resources'))
    subjectlinks=''.join(f'<a href="mon-hoc/{s["slug"]}/"><img src="mon-hoc/assets/{s["slug"]}.svg" width="64" height="48" alt="" loading="lazy"><span>{E(s["name"])}</span></a>' for s in SUBJECTS)
    modcards=''.join(f'<a class="course-shortcut" href="khoa-hoc.html#{m["id"].lower()}"><span>{m["id"]}</span><b>{E(m["title"])}</b><small>{m["pages"]} slide · Buổi {m["session"]}</small></a>' for m in modules)
    home='''<section class="home-workbench wrap"><div class="home-lead"><p class="eyebrow">BỒI DƯỠNG GIÁO VIÊN THCS</p><h1>Đưa AI vào lớp học.<br><span>Bắt đầu từ sư phạm.</span></h1><p>Chọn việc cần làm. Xem một mẫu dùng được. Điều chỉnh cho học sinh của thầy cô.</p><a class="button primary" href="mon-hoc/">Làm sản phẩm theo môn</a><a class="home-course-link" href="khoa-hoc.html">Học theo 6 chuyên đề</a><div data-lecturer-inline hidden></div></div><figure class="home-artifact"><div class="artifact-slide"><img src="mon-hoc/khoa-hoc-tu-nhien/tai-lieu/v1/xem-truoc/bai-giang/02.webp" width="1280" height="720" alt="Slide mẫu Khoa học tự nhiên có thể tải và chỉnh sửa trong PowerPoint"><span>PowerPoint · chỉnh sửa được</span></div><div class="artifact-paper"><img src="mon-hoc/ngu-van/tai-lieu/v1/xem-truoc/giao-an/01.webp" width="1123" height="1588" alt="Bản xem trước kế hoạch bài dạy môn Ngữ văn"><span>Word · giáo án hoàn chỉnh</span></div><figcaption>Sản phẩm thực tế trong kho học liệu</figcaption></figure></section><nav class="home-paths wrap" aria-label="Bắt đầu theo nhu cầu"><a href="khoa-hoc.html"><span>Trong buổi tập huấn</span><b>Học theo chuyên đề</b><small>Xem slide, tải bài giảng và thực hành</small></a><a href="mon-hoc/"><span>Chuẩn bị cho lớp học</span><b>Làm sản phẩm theo môn</b><small>Mẫu hoàn chỉnh, prompt và hướng dẫn</small></a><a href="khao-sat.html"><span>Trước và sau khóa học</span><b>Khảo sát năng lực</b><small>Mở form trực tuyến và gửi kết quả</small></a></nav>'''
    home+=f'<section class="home-subjects wrap" id="san-pham-theo-mon"><div class="compact-heading"><div><p class="eyebrow">XƯỞNG BỘ MÔN</p><h2>Môn của thầy cô.</h2></div><a href="mon-hoc/">Tìm môn và khám phá sản phẩm</a></div><nav class="subject-home-links" aria-label="Chọn môn học">{subjectlinks}</nav><p class="home-subject-note">Mỗi môn có 6 công việc: giáo án, bài giảng, trò chơi, kiểm tra, phản hồi và sáng kiến; kèm lab đặc trưng để thử trực tiếp.</p></section>'
    home+=f'<section class="home-course wrap" id="chuong-trinh"><div class="compact-heading"><div><p class="eyebrow">CHƯƠNG TRÌNH TẬP HUẤN</p><h2>Từ hiểu đến làm.</h2></div><a href="khoa-hoc.html#xem-slide">Xem toàn bộ bài giảng</a></div><div class="course-shortcuts">{modcards}</div></section>'
    home+='''<section class="home-featured wrap"><div class="compact-heading"><div><p class="eyebrow">MỞ MẪU ĐỂ BẮT ĐẦU</p><h2>Xem sản phẩm thật.</h2></div><a href="hoc-lieu.html#san-pham">Thêm video, âm thanh và trò chơi</a></div><div class="home-feature-grid"><a class="featured-main" href="mon-hoc/khoa-hoc-tu-nhien/#viec-bai-giang"><img src="mon-hoc/khoa-hoc-tu-nhien/tai-lieu/v1/xem-truoc/bai-giang/04.webp" width="1280" height="720" loading="lazy" alt="Bản xem trước bài giảng Khoa học tự nhiên"><div><span>POWERPOINT · 12 SLIDE</span><h3>Bài giảng có thể chỉnh sửa</h3><p>Từ nhiệm vụ tới dự đoán, phép kiểm và lời giải thích.</p></div></a><div class="featured-side"><a href="mon-hoc/toan/#viec-kiem-tra"><img src="mon-hoc/assets/toan.svg" width="170" height="126" loading="lazy" alt="Đồ thị hai phương án chi phí"><div><span>TOÁN · KIỂM TRA</span><h3>Đề học sinh và đáp án riêng</h3><p>Xem đề, đáp án và đối chiếu rubric.</p></div></a><a href="mon-hoc/ngu-van/#thu-san-pham"><img src="mon-hoc/assets/ngu-van.svg" width="170" height="126" loading="lazy" alt="Ngữ liệu và chi tiết làm căn cứ đọc hiểu"><div><span>NGỮ VĂN · LAB</span><h3>Đọc bằng chứng, thử lập luận</h3><p>Tương tác, ghi phiếu và tạo biến thể.</p></div></a></div></div></section>'''
    home+='''<section class="home-download wrap" id="tai-ve"><div><p class="eyebrow">MANG HỌC LIỆU VỀ MÁY</p><h2>Sẵn sàng cho buổi dạy.</h2><p>Tải bộ xưởng 13 môn hoặc toàn bộ học liệu khóa học. Các bản trước vẫn được giữ để tra cứu và sử dụng.</p></div><div><a class="button primary" href="resources/subject-studio/Bo_san_pham_13_mon.zip" download>Tải xưởng 13 môn · ZIP</a><a href="hoc-lieu.html#tai-ve">Toàn bộ khóa học và các gói tải</a><a href="versions/index.html">Phiên bản trước</a></div></section><div class="legacy-anchors wrap" aria-label="Lối vào học liệu"><span id="xem-slide"><a href="khoa-hoc.html#xem-slide">Bộ xem slide</a></span><span id="hoc-lieu"><a href="hoc-lieu.html">Kho tài nguyên</a></span><span id="master-prompt"><a href="prompts.html">Master Prompt</a></span><span id="san-pham"><a href="hoc-lieu.html#san-pham">Sản phẩm minh họa</a></span><span id="trai-nghiem"><a href="hoc-lieu.html#trai-nghiem">Trải nghiệm mẫu</a></span><span id="huong-dan"><a href="hoc-lieu.html#huong-dan">Hướng dẫn sử dụng</a></span><span id="gioi-thieu"><a href="khoa-hoc.html#gioi-thieu">Về chương trình</a></span><span id="chuyen-hoa"><a href="hoc-lieu.html#chuyen-hoa">Chuyển hóa sau tập huấn</a></span></div>'''
    home=home.replace('khoa-hoc-tu-nhien/tai-lieu/v1/xem-truoc/bai-giang/02.webp','toan/tai-lieu/v1/xem-truoc/bai-giang/05.webp').replace('Slide mẫu Khoa học tự nhiên có thể tải','Slide mẫu Toán có thể tải').replace('khoa-hoc-tu-nhien/tai-lieu/v1/xem-truoc/bai-giang/04.webp','khoa-hoc-tu-nhien/tai-lieu/v1/xem-truoc/bai-giang/05.webp')
    (DOCS/'index.html').write_text(common('Sư phạm số THCS · Nghệ An 2026','Chọn môn, chọn công việc, xem mẫu và tạo học liệu phù hợp cho lớp học.',home,'') .replace('<body data-ui-version="3">','<body data-ui-version="3" data-homepage>'))
    for filename,active in [('prompts.html','resources'),('khao-sat.html','survey'),('khao-sat-ngoai-tuyen.html','survey')]:
        p=DOCS/filename;page=add_shared(p.read_text(),'',active)
        if filename=='prompts.html' and 'prompt-scope-links' not in page:
            page=page.replace('<div class="wrap library-layout">','<nav class="prompt-scope-links wrap" aria-label="Phạm vi prompt"><span aria-current="page">36 prompt liên môn</span><a href="mon-hoc/">78 prompt theo môn và công việc</a></nav><div class="wrap library-layout">')
        # Existing survey's skip target differs; preserve its main id and point the shared skip link there.
        if 'id="survey-main"' in page:page=page.replace('href="#main"','href="#survey-main"',1)
        if filename=='prompts.html':page=page.replace('<main>','<main id="main">',1)
        p.write_text(page)
    archives=f'''<section class="page-banner wrap"><p class="breadcrumb"><a href="../index.html">Trang chủ</a> / Phiên bản trước</p><h1>Các bản được giữ lại.</h1><p>Chọn phiên bản khi cần đối chiếu hoặc sử dụng lại tài nguyên trước nâng cấp.</p></section><section class="archive-list wrap"><article><h2>Giao diện trước nâng cấp</h2><a href="ui-v2/index.html">Mở trang chủ trước nâng cấp</a><p>Ảnh chụp cấu trúc trang trước ngày 28/11/2026; tài nguyên tải giữ địa chỉ cũ.</p></article><article><h2>Xưởng 13 môn</h2><a href="../resources/subject-studio/Bo_san_pham_13_mon_v3_Office.zip" download>V3 · Mẫu Word, PowerPoint, PDF và lab</a><a href="../resources/subject-studio/Bo_san_pham_13_mon_v2.zip" download>V2 · Sáu công việc và Master Prompt</a><a href="../resources/subject-studio/Bo_san_pham_13_mon_v1.zip" download>V1 · Các lab đặc trưng theo môn</a></article><article><h2>Học liệu khóa học và slide QR</h2>{''.join(f'<a href="https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/tag/{v}">Bản phát hành {v}</a>' for v in ['v1.1.0','v1.0.3','v1.0.2','v1.0.1','v1.0.0'])}</article></section>'''
    (DOCS/'versions/index.html').write_text(head('Phiên bản trước','Các bản học liệu và giao diện được bảo toàn.',prefix='../')+f'<body>{header("../","resources")}<main id="main">{archives}</main>{footer("../")}</body></html>')

def upgrade():
    main_pages();upgrade_subjects();upgrade_hub()
    pages=[DOCS/name for name in ['index.html','khoa-hoc.html','hoc-lieu.html','prompts.html','khao-sat.html','khao-sat-ngoai-tuyen.html']]+[DOCS/'mon-hoc/index.html']+[DOCS/'mon-hoc'/s['slug']/'index.html' for s in SUBJECTS]+[DOCS/'versions/index.html']
    for p in pages:
        page=p.read_text()
        page=re.sub(r'((?:href|src)=")([^"?]+/(?:ui|site|workflows|office-viewer|studio)\.(?:css|js))"',r'\1\2?v=ui3-20261128"',page)
        if 'rel="canonical"' not in page:
            path=p.relative_to(DOCS).as_posix().removesuffix('index.html')
            page=page.replace('</head>',f'<link rel="canonical" href="{BASE+path}"></head>')
        p.write_text(page)
    p=DOCS/'sitemap.xml';page=p.read_text()
    for path in ['khoa-hoc.html','hoc-lieu.html','versions/']:
        if BASE+path+'<' not in page:page=page.replace('</urlset>',f'<url><loc>{BASE+path}</loc></url></urlset>')
    p.write_text(page)
    from integrate_literature_lab import integrate
    integrate()
    from promote_web_slides import promote
    promote()
    if (ROOT/'docs/truc-quan/index.html').exists():
        from build_visual_library import integrate as integrate_visual
        integrate_visual()
    print('Task-first UI applied; primary Web slides promoted and older versions archived.')
if __name__=='__main__':upgrade()

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()
