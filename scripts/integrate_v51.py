from pathlib import Path
import subprocess,os,json,csv,re,shutil
from PIL import Image
from pypdf import PdfReader,PdfWriter
ROOT=Path(__file__).resolve().parents[1];B=ROOT/'.build/v51';DOCS=ROOT/'docs'
OUT=ROOT.parent/'THCS_AI_PEDAGOGY_V5_1/02_PRESENTATIONS';V5=ROOT.parent/'THCS_AI_PEDAGOGY_UPGRADED_V5/02_PRESENTATIONS'
lecturer=json.loads((B/'lecturer.json').read_text());assert lecturer.get('name')
(ROOT/'.build/release-v1.1.0').mkdir(exist_ok=True)
cache=B/'font-cache';cache.mkdir(exist_ok=True);conf=B/'fonts.conf'
conf.write_text('<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>'+str(Path.home()/'Library/Fonts')+'</dir><dir>/Applications/LibreOffice.app/Contents/Resources/fonts/truetype</dir><cachedir>'+str(cache)+'</cachedir></fontconfig>')
profile=B/'lo-profile';profile.mkdir(exist_ok=True)
subprocess.run(['/Applications/LibreOffice.app/Contents/MacOS/soffice','-env:UserInstallation='+profile.as_uri(),'--headless','--convert-to','pdf:impress_pdf_Export','--outdir',str(B),str(B/'covers-candidate.pptx')],env=dict(os.environ,FONTCONFIG_FILE=str(conf)),check=True)
covers=PdfReader(B/'covers-candidate.pdf');assert len(covers.pages)==7
for i,id in enumerate(['main','CD01','CD02','CD03','CD04','CD05','CD06']):
    name='Bai_giang_Tong_hop_V5_1' if id=='main' else id+'_V5_1'
    old=PdfReader(V5/('Bai_giang_Tong_hop_Nang_cap_V5.pdf' if id=='main' else id+'.pdf'))
    w=PdfWriter();w.add_page(covers.pages[i])
    for page in list(old.pages)[1 if id=='main' else 0:]:w.add_page(page)
    w.add_metadata({'/Title':'Phát triển năng lực số và sư phạm số thích ứng dành cho giáo viên THCS trong thời đại trí tuệ nhân tạo','/Author':' '.join(filter(None,[lecturer.get('title'),lecturer['name']])),'/Subject':'Nghệ An 2026 · '+id+' · V5.1'})
    with open(OUT/(name+'.pdf'),'wb') as f:w.write(f)
    assert len(PdfReader(OUT/(name+'.pdf')).pages)==len(old.pages)+(id!='main')
    for ext in ['pdf']:
        shutil.copy2(OUT/(name+'.'+ext),DOCS/'resources/slides'/(name+'.'+ext))
    shutil.copy2(OUT/(name+'.pptx'),ROOT/'.build/release-v1.1.0'/(name+'.pptx'))
    im=Image.open(B/(id+'-cover.png')).convert('RGB');im.save(DOCS/'resources/slide-previews'/('MD-01.webp' if id=='main' else id+'-BIA.webp'),'WEBP',quality=90)

(DOCS/'data/lecturer.js').write_text('window.COURSE_LECTURER = '+json.dumps(lecturer,ensure_ascii=False)+';\n')
rows=[]
with (ROOT.parent/'THCS_AI_PEDAGOGY_UPGRADED_V5/04_REVIEW/Doi_chieu_ke_thua_nang_cap.csv').open(encoding='utf-8-sig') as f:
    for r in csv.DictReader(f):rows.append(dict(id=r['Ma_slide'],module=r['Chuyen_de'],title=r['Tieu_de'],page=int(r['Trang_V5']),image='resources/slide-previews/'+r['Ma_slide']+'.webp',fullPdf='resources/slides/Bai_giang_Tong_hop_V5_1.pdf'))
for mod in ['CD01','CD02','CD03','CD04','CD05','CD06']:
    group=[r for r in rows if r['module']==mod]
    for i,r in enumerate(group,2):r.update(chapterPage=i,chapterPdf='resources/slides/'+mod+'_V5_1.pdf')
    rows.append(dict(id=mod+'-BIA',module=mod,title='Trang tiêu đề · '+mod,chapterCover=True,page=0,chapterPage=1,chapterPdf='resources/slides/'+mod+'_V5_1.pdf',image='resources/slide-previews/'+mod+'-BIA.webp'))
first_pages={mod:min(x['page'] for x in rows if x['module']==mod and not x.get('chapterCover')) for mod in ['CD01','CD02','CD03','CD04','CD05','CD06']}
rows.sort(key=lambda r: r['page'] if not r.get('chapterCover') else first_pages[r['module']]-.5)
(DOCS/'data/slides.js').write_text('window.COURSE_SLIDES = '+json.dumps(rows,ensure_ascii=False)+';\n')
catalog=(DOCS/'data/catalog.js').read_text();first='window.COURSE_MODULES = ';second='window.COURSE_RESOURCES = '
modules=json.loads(catalog.split(first)[1].split(';\n')[0]);resources=json.loads(catalog.split(second)[1].rstrip(';\n'))
BASE='https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/download/v1.1.0/'
for m in modules:
    m['pages']+=1;m['pdf']='resources/slides/'+m['id']+'_V5_1.pdf';m['pptx']=BASE+m['id']+'_V5_1.pptx'
for r in resources:
    if r['id']=='full' or r['id'] in [m['id'] for m in modules]:
        name='Bai_giang_Tong_hop_V5_1' if r['id']=='full' else r['id']+'_V5_1'
        r['title']=r['title'].replace('V5','V5.1')
        for l in r['links']:
            if l['label']=='PDF':l['href']='resources/slides/'+name+'.pdf';l['bytes']=(OUT/(name+'.pdf')).stat().st_size
            if l['label']=='PPTX':l['href']=BASE+name+'.pptx';l['bytes']=(OUT/(name+'.pptx')).stat().st_size
(DOCS/'data/catalog.js').write_text(first+json.dumps(modules,ensure_ascii=False)+';\n'+second+json.dumps(resources,ensure_ascii=False)+';\n')
p=DOCS/'index.html';s=p.read_text().replace('156 slide V5,','156 slide V5.1,').replace('156 slide tổng hợp V5','156 slide tổng hợp V5.1').replace('Bài giảng V5 ·','Bài giảng V5.1 ·').replace('bản trình chiếu V5,','bản trình chiếu V5.1,').replace('là bản trình chiếu nâng cấp.','là bản trình chiếu nâng cấp. V5.1 bổ sung trang tiêu đề và thông tin giảng viên.').replace('resources/slides/Bai_giang_Tong_hop_Nang_cap_V5.pdf','resources/slides/Bai_giang_Tong_hop_V5_1.pdf').replace('/releases/download/v1.0.0/','/releases/download/v1.1.0/').replace('/releases/tag/v1.0.0','/releases/tag/v1.1.0');p.write_text(s)
review=DOCS/'resources/review/index.html'
r=review.read_text().replace('https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/download/v1.0.0/Bai_giang_Tong_hop_Nang_cap_V5.pptx',BASE+'Bai_giang_Tong_hop_V5_1.pptx').replace('../slides/Bai_giang_Tong_hop_Nang_cap_V5.pdf','../slides/Bai_giang_Tong_hop_V5_1.pdf')
review.write_text(r)
readme=ROOT.parent/'THCS_AI_PEDAGOGY_V5_1/README.md';readme.write_text('''# Bài giảng V5.1

Bổ sung trang tiêu đề đầy đủ và thông tin giảng viên đã xác nhận.
Bản tổng hợp giữ 156 trang: thay trang bìa V5 và giữ nguyên 155 trang nội dung.
Sáu chuyên đề có thêm 1 trang bìa mỗi tệp; toàn bộ trang nội dung V5 giữ nguyên.
Giữ riêng các tệp V5 gốc. Bản PDF kế thừa nguyên các trang nội dung, ghép bìa mới.
Website có 156 trang xem trước tổng hợp và 6 bìa chuyên đề, khảo sát đầu vào và sản phẩm tương tác.
''')
print(json.dumps({'fullSlides':156,'chapterSlides':[m['pages'] for m in modules],'previewImages':len(rows),'lecturer':lecturer['name']},ensure_ascii=False))
