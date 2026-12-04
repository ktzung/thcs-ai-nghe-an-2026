"""Expose the literature lab while preserving every existing work and download route."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];DOCS=ROOT/'docs';LAB=DOCS/'mon-hoc/ngu-van/sang-tao'
BASE='https://ktzung.github.io/thcs-ai-nghe-an-2026/'
def integrate():
    if not (LAB/'index.html').exists():return
    thumb='webp' if (LAB/'thumbnails/MED01.webp').exists() else 'svg'
    entry=f'''<!--NV-LAB:START--><aside class="nv-lab-entry"><a class="nv-lab-entry-image" href="sang-tao/"><img src="sang-tao/thumbnails/MED01.{thumb}" width="900" height="650" alt="Sản phẩm truyện tranh trong Không gian sáng tạo Ngữ văn" loading="lazy"></a><div><p>KHÔNG GIAN SÁNG TẠO NGỮ VĂN</p><h2>60 tài nguyên. Nhiều cách đưa văn bản vào lớp học.</h2><span>Mẫu tương tác, Master Prompt và hướng dẫn cho 10 nhóm nhiệm vụ; có bản giáo viên, học sinh và tệp chỉnh sửa.</span><nav><a href="sang-tao/">Mở studio sáng tạo</a><a href="../../resources/subject-studio/Ngu_van_sang_tao.zip" download>Tải bộ Ngữ văn ngoại tuyến</a></nav></div></aside><!--NV-LAB:END-->'''
    p=DOCS/'mon-hoc/ngu-van/index.html';page=p.read_text()
    if '<!--NV-LAB:START-->' in page:page=re.sub(r'<!--NV-LAB:START-->.*?<!--NV-LAB:END-->',lambda _:entry,page,flags=re.S)
    else:page=page.replace('<div class="subject-toolbar">',entry+'<div class="subject-toolbar">',1)
    if 'sang-tao/assets/entry.css' not in page:page=page.replace('</head>','<link rel="stylesheet" href="sang-tao/assets/entry.css?v=nv3"></head>')
    p.write_text(page)
    p=DOCS/'index.html';page=p.read_text()
    block=f'''<!--NV-LAB-HOME:START--><a href="mon-hoc/ngu-van/sang-tao/"><img src="mon-hoc/ngu-van/sang-tao/thumbnails/MED01.{thumb}" width="170" height="126" loading="lazy" alt="Truyện tranh mẫu Ngữ văn"><div><span>NGỮ VĂN · STUDIO SÁNG TẠO</span><h3>60 tài nguyên để khám phá và tự làm</h3><p>Xem sản phẩm, tùy chỉnh prompt và triển khai trên lớp.</p></div></a><!--NV-LAB-HOME:END-->'''
    if '<!--NV-LAB-HOME:START-->' in page:page=re.sub(r'<!--NV-LAB-HOME:START-->.*?<!--NV-LAB-HOME:END-->',lambda _:block,page,flags=re.S)
    else:page=re.sub(r'<a href="mon-hoc/ngu-van/#thu-san-pham">.*?</a>',lambda _:block,page,count=1,flags=re.S)
    p.write_text(page)
    p=DOCS/'mon-hoc/index.html';page=p.read_text()
    def card(m):
        text=m[0]
        if 'href="ngu-van/index.html"' in text and 'ngu-van/sang-tao/' not in text:text=text.replace('</div></article>','<a class="card-enter" href="ngu-van/sang-tao/">Studio sáng tạo · 60 tài nguyên</a></div></article>')
        return text
    page=re.sub(r'<article\b.*?</article>',card,page,flags=re.S);p.write_text(page)
    p=DOCS/'hoc-lieu.html';page=p.read_text()
    links='''<!--NV-LAB-DOWNLOAD:START--><a href="resources/subject-studio/Ngu_van_sang_tao.zip" download>Không gian sáng tạo Ngữ văn · 60 tài nguyên · ZIP</a><a href="resources/subject-studio/Ngu_van_sang_tao_v1.zip" download>Bản Ngữ văn trước cập nhật · V1</a><!--NV-LAB-DOWNLOAD:END-->'''
    if '<!--NV-LAB-DOWNLOAD:START-->' in page:page=re.sub(r'<!--NV-LAB-DOWNLOAD:START-->.*?<!--NV-LAB-DOWNLOAD:END-->',links,page,flags=re.S)
    else:page=page.replace('<div class="download-choices">','<div class="download-choices">'+links,1)
    p.write_text(page)
    p=DOCS/'versions/index.html';page=p.read_text()
    archive='''<!--NV-LAB-ARCHIVE:START--><section class="archive-list wrap"><article><h2>Không gian sáng tạo Ngữ văn</h2><a href="../mon-hoc/ngu-van/sang-tao/">Mở phiên bản hiện tại</a><a href="../resources/subject-studio/Ngu_van_sang_tao_v1.zip" download>Bản đầu · HTML, JSON và Master Prompt</a></article><article><h2>Xưởng 13 môn trước khi tích hợp studio Ngữ văn</h2><a href="../resources/subject-studio/Bo_san_pham_13_mon_v4_UI.zip" download>V4 · Giao diện theo công việc, giữ nguyên bộ Office</a></article></section><!--NV-LAB-ARCHIVE:END-->'''
    if '<!--NV-LAB-ARCHIVE:START-->' in page:page=re.sub(r'<!--NV-LAB-ARCHIVE:START-->.*?<!--NV-LAB-ARCHIVE:END-->',archive,page,flags=re.S)
    else:page=page.replace('</main>',archive+'</main>')
    p.write_text(page)
    p=DOCS/'data/catalog.js';page=p.read_text();prefix='window.COURSE_RESOURCES = ';before,raw=page.split(prefix,1);items=json.loads(raw.strip().removesuffix(';'));items=[i for i in items if i['id']!='literature-creative-lab'];pack=DOCS/'resources/subject-studio/Ngu_van_sang_tao.zip'
    items.insert(3,dict(id='literature-creative-lab',title='Không gian sáng tạo Ngữ văn · 60 tài nguyên',description='10 nhóm học liệu với sản phẩm tương tác, Master Prompt 12 thành phần, studio tùy chỉnh, hướng dẫn trên lớp và bộ kiểm chất lượng; 12 mẫu tiêu biểu.',kind='Sản phẩm mẫu',themes=['CD03','CD04','CD05'],links=[dict(label='Mở studio Ngữ văn',href='mon-hoc/ngu-van/sang-tao/',bytes=0),dict(label='ZIP Ngữ văn ngoại tuyến',href='resources/subject-studio/Ngu_van_sang_tao.zip',bytes=pack.stat().st_size if pack.exists() else 0)]))
    global_pack=DOCS/'resources/subject-studio/Bo_san_pham_13_mon.zip'
    for item in items:
        for link in item.get('links',[]):
            if link.get('href')=='resources/subject-studio/Bo_san_pham_13_mon.zip' and global_pack.exists():link['bytes']=global_pack.stat().st_size
    p.write_text(before+prefix+json.dumps(items,ensure_ascii=False)+';\n')
    p=DOCS/'sitemap.xml';page=p.read_text();url=BASE+'mon-hoc/ngu-van/sang-tao/'
    if '<loc>'+url+'</loc>' not in page:page=page.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>')
    p.write_text(page)
    print('Integrated literature gallery, subject/home/hub entry, catalog, downloads and archives.')
if __name__=='__main__':integrate()

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()
