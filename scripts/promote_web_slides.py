#!/usr/bin/env python3
"""Publish 10_WEB_SLIDES as the current course; keep older resources in the archive."""
import argparse, hashlib, html, json, re, shutil, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
BASE = 'https://ktzung.github.io/thcs-ai-nghe-an-2026/'
E = lambda value: html.escape(str(value), quote=True)
MARKER = 'primary-web-exports-20261203'
ZIP_NAME = 'resources/slides/Bai_giang_Web_THCS_2026.zip'

def section(page, section_id):
    start = re.search(r'<section\b[^>]*\bid="' + re.escape(section_id) + r'"[^>]*>', page)
    if not start:
        return ''
    depth = 1
    for end in re.finditer(r'</?section\b[^>]*>', page[start.end():]):
        depth += -1 if end[0].startswith('</') else 1
        if depth == 0:
            return page[start.start():start.end()+end.end()]
    raise ValueError('Unclosed section: ' + section_id)

def assignment(text, name):
    prefix = 'window.' + name + ' = '
    start = text.index(prefix) + len(prefix)
    value, length = json.JSONDecoder().raw_decode(text[start:])
    return value, start, start+length

def replace_assignment(text, name, value):
    _, start, end = assignment(text, name)
    return text[:start]+json.dumps(value, ensure_ascii=False, separators=(',', ':'))+text[end:]

def promote(source=None):
    source = Path(source) if source else ROOT.parent/'THCS_AI_PEDAGOGY_TRAINING/10_WEB_SLIDES'
    dest = DOCS/'bai-giang'
    # The published copy is sufficient when rebuilding from a GitHub checkout alone.
    if source.is_dir():
        runtime = [source/'index.html', *sorted((source/'assets').rglob('*'))]
        for p in runtime:
            if p.is_file():
                target = dest/p.relative_to(source)
                target.parent.mkdir(parents=True, exist_ok=True)
                if not target.exists() or target.read_bytes() != p.read_bytes():
                    shutil.copy2(p, target)
    if not (dest/'assets/deck.js').is_file():
        raise FileNotFoundError('No web slide deck found')
    deck = json.loads((dest/'assets/deck.js').read_text().split('=', 1)[1].strip().removesuffix(';'))
    chapters = deck['chapters']
    slide = 3
    for ch in chapters:
        ch['actualCount'] = sum(s['ch'] == ch['id'] for s in deck['slides'])
        ch['start'] = slide
        slide += ch['actualCount']+1
    content_count = sum(c['actualCount'] for c in chapters)
    total = slide-1
    course_path = DOCS/'khoa-hoc.html'
    course = course_path.read_text()
    catalog_path = DOCS/'data/catalog.js'
    catalog = catalog_path.read_text()
    archive = DOCS/'versions/khoa-hoc-truoc-20261203.html'
    archive_catalog = DOCS/'versions/data/catalog-v5.js'
    archive_catalog.parent.mkdir(parents=True, exist_ok=True)
    if not archive_catalog.exists():
        archive_catalog.write_text(catalog)
    if not archive.exists() and MARKER not in course:
        previous = course.replace('<head>', '<head><base href="../">', 1)
        previous = previous.replace('src="data/catalog.js"', 'src="versions/data/catalog-v5.js"')
        previous = previous.replace('<main id="main">', '<main id="main"><p class="wrap archive-notice">Bản bài giảng trước ngày 03/12/2026. <a href="bai-giang/">Mở bài giảng hiện hành</a>.</p>', 1)
        previous = previous.replace('</head>', '<meta name="robots" content="noindex"></head>', 1)
        previous = re.sub(r'<link rel="canonical"[^>]+>', '', previous)
        archive.write_text(previous)
    downloads_path = DOCS/'resources/slides/web-20261203/manifest.json'
    downloads = json.loads(downloads_path.read_text()) if downloads_path.exists() else None
    if downloads:
        digest = hashlib.sha256()
        for name in ['assets/deck.js','assets/app.js','assets/style.css']:
            digest.update((dest/name).read_bytes())
        if digest.hexdigest() != downloads['sourceHash']:
            raise ValueError('PowerPoint/PDF exports are stale; export and validate the current Web slides first.')
    modules, _, _ = assignment(catalog, 'COURSE_MODULES')
    by_id = {m['id']:m for m in modules}
    for ch in chapters:
        m = by_id[ch['id']]
        m.update(title=ch['title'], pages=ch['actualCount'], web='bai-giang/#'+str(ch['start']), webSlide=ch['start'])
        m.pop('downloads', None)
        if downloads:
            item = next(d for d in downloads['chapters'] if d['id'] == ch['id'])
            m['downloads'] = {'pptx':downloads['base']+item['pptx'],'pdf':downloads['base']+item['pdf'],'pages':item['pages']}
            for kind in ['pptx','pdf']:
                if hashlib.sha256((DOCS/m['downloads'][kind]).read_bytes()).hexdigest() != item[kind+'Sha256']:
                    raise ValueError('Download file differs from validated export: '+item['id']+' '+kind)
    resources, _, _ = assignment(catalog, 'COURSE_RESOURCES')
    legacy = {'full', 'sixQR', 'surveyQR', *(c['id'] for c in chapters)}
    resources = [r for r in resources if r['id'] not in legacy and not r['id'].startswith('web-')]
    web_resources = [{'id':'web-main','title':'Bài giảng chính · 6 chuyên đề','description':f'{content_count} slide nội dung, {total} màn hình trình chiếu. Có mục lục, tìm kiếm, phím tắt và toàn màn hình.','kind':'Bài giảng','themes':[], 'links':[{'label':'Mở bài giảng Web','href':'bai-giang/','bytes':0},{'label':'Tải bản Web ngoại tuyến · ZIP','href':ZIP_NAME,'bytes':0}]}]
    web_resources += [{'id':'web-'+c['id'],'title':c['id']+' · '+c['title'],'description':f"{c['session']} · {c['actualCount']} slide nội dung. "+by_id[c['id']]['description'],'kind':'Bài giảng','themes':[c['id']], 'links':[{'label':'Mở chuyên đề','href':by_id[c['id']]['web'],'bytes':0}]} for c in chapters]
    if downloads:
        web_resources[0]['links'].append({'label':'Tải PowerPoint + PDF · 6 chuyên đề · ZIP','href':downloads['base']+downloads['bundle'],'bytes':(DOCS/downloads['base']/downloads['bundle']).stat().st_size,'download':True})
        for entry in web_resources[1:]:
            item = next(d for d in downloads['chapters'] if entry['id'] == 'web-'+d['id'])
            entry['links'] += [{'label':'Tải '+('PowerPoint' if kind=='pptx' else 'PDF'),'href':downloads['base']+item[kind],'bytes':item[kind+'Bytes'],'download':True} for kind in ['pptx','pdf']]
    catalog = replace_assignment(catalog, 'COURSE_MODULES', modules)
    catalog = replace_assignment(catalog, 'COURSE_RESOURCES', web_resources+resources)
    catalog_path.write_text(catalog)
    header = re.search(r'<header\b.*?</header>', course, re.S)[0]
    footer = re.search(r'<footer\b.*?</footer>', course, re.S)[0]
    head = course.split('</head>')[0]+'</head>'
    head = re.sub(r'<script\b[^>]*src="data/slides.js"[^>]*>\s*</script>', '', head)
    head = re.sub(r'<meta name="description"[^>]*>', f'<meta name="description" content="Bài giảng chính: {content_count} slide nội dung, 6 chuyên đề; trình chiếu, tìm kiếm và thực hành trực tiếp trên Web.">', head)
    head = re.sub(r'<link[^>]*href="assets/course-viewer.css[^>]*>', '', head)
    head = re.sub(r'<script[^>]*src="assets/course-viewer.js[^>]*>\s*</script>', '', head)
    head = head.replace('</head>', f'<link rel="stylesheet" href="assets/course-viewer.css?v={MARKER}"><script defer src="assets/course-viewer.js?v={MARKER}"></script></head>')
    banner = f'''<section class="page-banner wrap"><p class="breadcrumb"><a href="index.html">Trang chủ</a> / Khóa học</p><p class="eyebrow">BÀI GIẢNG CHÍNH · 3 NGÀY · 6 CHUYÊN ĐỀ</p><h1>Học theo chuyên đề.<br>Thực hành qua sản phẩm.</h1><p>{content_count} slide nội dung, {total} màn hình gồm bìa và trang chuyển chuyên đề. Xem trực tiếp, tìm kiếm và mở đúng phần cần học.</p><div class="primary-course-actions"><a class="button primary" href="bai-giang/">Mở bài giảng chính</a><a class="button outline" href="{ZIP_NAME}" download>Tải bài giảng Web · ZIP</a></div><div data-lecturer-inline hidden></div></section>'''
    options = ''.join(f'<option value="{c["start"]}">{c["id"]} · {E(c["title"])}</option>' for c in chapters)
    viewer = f'''<section class="section wrap primary-course" id="xem-slide" data-primary-course="{MARKER}"><div class="section-heading"><div><p class="eyebrow">TRÌNH CHIẾU TRỰC TIẾP</p><h2>Một bài giảng.<br>Trọn mạch sáu buổi.</h2></div><p>Dùng Mục lục để tìm slide; phím trái/phải để chuyển trang. Trên điện thoại, mở bài giảng riêng và xoay ngang để xem lớn hơn.</p></div><div class="primary-course-toolbar"><label for="primary-chapter">Mở nhanh chuyên đề<select id="primary-chapter"><option value="1">Bìa toàn khóa</option><option value="2">Mục lục 6 chuyên đề</option>{options}</select></label><a class="button primary" id="primary-open" href="bai-giang/#1" target="_blank" rel="noopener">Mở riêng để trình chiếu</a></div><div class="primary-file-actions" id="primary-files" hidden><a class="button outline" data-format="pptx" download>Tải PowerPoint chuyên đề</a><a class="button outline" data-format="pdf" download>Tải PDF chuyên đề</a></div><iframe class="primary-course-frame" id="primary-course-frame" src="bai-giang/?v={MARKER}#1" title="Bài giảng chính: Phát triển năng lực số và sư phạm số thích ứng" allow="fullscreen" allowfullscreen></iframe><noscript><p><a href="bai-giang/">Mở trực tiếp bài giảng Web</a>. Trình chiếu tương tác cần JavaScript.</p></noscript></section>'''
    roadmap = '''<section class="section wrap" id="chuong-trinh"><div class="section-heading"><div><p class="eyebrow">LỘ TRÌNH 6 CHUYÊN ĐỀ</p><h2>Từ hiểu đúng<br>đến làm được trong lớp học.</h2></div><p>Chọn chuyên đề để mở bài giảng chính tại đúng phần. Dùng kho mẫu liên quan để tạo và đối chiếu sản phẩm thực hành.</p></div><div class="module-grid" id="module-grid"></div></section>'''
    intro = section(course, 'gioi-thieu').replace('Website tập hợp bản trình chiếu V5, kho Master Prompt V4 và các sổ tay, công cụ nền V3. Mỗi tài nguyên ghi rõ định dạng và phiên bản để thầy cô lựa chọn.', 'Bài giảng Web hiện hành đi cùng kho Master Prompt, sổ tay và công cụ thực hành. Chọn chuyên đề, xem mẫu rồi tạo sản phẩm phù hợp với lớp học.')
    lecturer = section(course, 'giang-vien')
    course_path.write_text(head+'<body data-ui-version="3"><a class="skip" href="#main">Đến nội dung chính</a>'+header+'<main id="main">'+banner+viewer+roadmap+intro+lecturer+'</main>'+footer+'</body></html>')
    home_path = DOCS/'index.html';home = home_path.read_text()
    home = re.sub(r'<script\b[^>]*src="data/slides.js"[^>]*>\s*</script>', '', home)
    home = home.replace('<a class="button primary" href="mon-hoc/">Làm sản phẩm theo môn</a><a class="home-course-link" href="khoa-hoc.html">Học theo 6 chuyên đề</a>', '<a class="button primary" href="bai-giang/">Mở bài giảng chính</a><a class="home-course-link" href="mon-hoc/">Làm sản phẩm theo môn</a>')
    home = home.replace('Xem slide, tải bài giảng và thực hành', 'Bài giảng Web hiện hành và sản phẩm thực hành')
    cards = ''.join(f'<a class="course-shortcut" href="{E(by_id[c["id"]]["web"])}"><span>{c["id"]}</span><b>{E(c["title"])}</b><small>{c["actualCount"]} slide nội dung · Buổi {c["num"]}</small></a>' for c in chapters)
    home = re.sub(r'<div class="course-shortcuts">.*?</div>', '<div class="course-shortcuts">'+cards+'</div>', home, count=1, flags=re.S)
    home = home.replace('href="khoa-hoc.html#xem-slide">Xem toàn bộ bài giảng', 'href="bai-giang/">Xem bài giảng chính')
    home_path.write_text(home)
    library_path = DOCS/'hoc-lieu.html';library = library_path.read_text()
    download = section(library, 'tai-ve')
    download = re.sub(r'<p>Gói v1\.1\.0.*?</p>', '<p>Tải bài giảng Web hiện hành hoặc xưởng 13 môn để chuẩn bị trước buổi tập huấn. Bài giảng Web gồm đủ 6 chuyên đề và font chữ, dùng được khi mất mạng.</p>', download, count=1, flags=re.S)
    download = download.replace('Mở BAT_DAU.html để sử dụng trên máy.', 'Giải nén bài giảng Web rồi mở <b>index.html</b> trong thư mục vừa giải nén.')
    download = re.sub(r'<a\b[^>]*href="https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/[^\"]*"[^>]*>.*?</a>', '', download, flags=re.S)
    if ZIP_NAME not in download:
        download = download.replace('<div class="download-choices">', f'<div class="download-choices"><a class="button light" href="{ZIP_NAME}" download>Tải bài giảng chính · Web ngoại tuyến · ZIP</a>')
    library = library.replace(section(library, 'tai-ve'), download)
    library_path.write_text(library)
    versions_path = DOCS/'versions/index.html';versions = versions_path.read_text()
    archive_card = '<article><h2>Bài giảng trước ngày 03/12/2026</h2><p>Các bộ V5/TRAINING đã được thay bằng bài giảng Web chính và ẩn khỏi danh mục hiện hành.</p><a href="khoa-hoc-truoc-20261203.html">Mở bài giảng cũ để đối chiếu</a><a href="../bai-giang/">Mở bài giảng hiện hành</a></article>'
    versions = versions.replace(archive_card, '')
    versions = versions.replace('<section class="archive-list wrap">', '<section class="archive-list wrap">'+archive_card, 1)
    versions_path.write_text(versions)
    old_home = DOCS/'versions/ui-v2/index.html'
    if old_home.exists():
        old_home.write_text(old_home.read_text().replace('src="data/catalog.js"', 'src="versions/data/catalog-v5.js"'))
    zip_path = DOCS/ZIP_NAME;zip_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in sorted(dest.rglob('*')):
            if p.is_file():
                info = zipfile.ZipInfo(p.relative_to(dest).as_posix(), (2026,12,3,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16
                z.writestr(info, p.read_bytes())
    for page_name in ['index.html', 'khoa-hoc.html', 'hoc-lieu.html']:
        page_path = DOCS/page_name
        text = page_path.read_text()
        text = re.sub(r'<script\b[^>]*src="data/slides.js"[^>]*>\s*</script>', '', text)
        text = re.sub(r'((?:src)="(?:assets/site.js|data/catalog.js))(?:\?[^"]*)?"', r'\1?v='+MARKER+'"', text)
        page_path.write_text(text)
    sitemap = DOCS/'sitemap.xml';xml = sitemap.read_text()
    if BASE+'bai-giang/<' not in xml:
        xml = xml.replace('</urlset>', '<url><loc>'+BASE+'bai-giang/</loc></url></urlset>')
    sitemap.write_text(xml)
    print(json.dumps({'content_slides':content_count,'screens':total,'chapters':[{k:c[k] for k in ['id','actualCount','start']} for c in chapters], 'offline_bytes':zip_path.stat().st_size},ensure_ascii=False))

if __name__ == '__main__':
    parser = argparse.ArgumentParser();parser.add_argument('--source', type=Path)
    promote(parser.parse_args().source)
