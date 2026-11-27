"""Prepare an independent, curated public copy. Never edits course originals."""
from pathlib import Path
from PIL import Image
import json, shutil, re, csv, urllib.request, zipfile

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT.parent
V5 = COURSE / 'THCS_AI_PEDAGOGY_UPGRADED_V5'
V3 = COURSE / 'THCS_AI_PEDAGOGY_VISUAL_V3'
DOCS = ROOT / 'docs'
RELEASE = ROOT / '.build/release'
RELEASE.mkdir(parents=True, exist_ok=True)
BASE = 'https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/download/v1.0.0/'

def copy(src, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dest)

def webp(src, dest, width=1100, quality=85):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im = im.convert('RGB')
        im.thumbnail((width, width))
        im.save(dest, 'WEBP', quality=quality)

def clean_obj(obj):
    if isinstance(obj, dict): return {k: clean_obj(v) for k, v in obj.items()}
    if isinstance(obj, list): return [clean_obj(v) for v in obj]
    if isinstance(obj, str):
        obj = re.sub(r'/Users/[^\s"<>]+', '[đường dẫn biên soạn đã lược bỏ]', obj)
        obj = re.sub(r'/mnt/data/[^\s"<>]+', '[tệp minh họa]', obj)
    return obj

assets = DOCS / 'assets'
visuals = V5 / '05_SOURCE/Visuals'
for name in ['classroom', 'cd01_01', 'sift', 'cd03_07', 'multimedia', 'assessment', 'plc', 'cd06_14']:
    webp(visuals / (name+'.jpg'), assets / (name+'.webp'), 1400 if name=='classroom' else 800)
font_dir = assets / 'fonts'
font_dir.mkdir(exist_ok=True)
for weight in ['Regular', 'SemiBold', 'Bold', 'ExtraBold']:
    copy(Path.home() / 'Library/Fonts' / ('BeVietnamPro-'+weight+'.ttf'), font_dir / ('BeVietnamPro-'+weight+'.ttf'))
lic = font_dir / 'OFL.txt'
if not lic.exists():
    urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/bevietnampro/OFL.txt', lic)

resource_dir = DOCS / 'resources'
slides = resource_dir / 'slides'
slides.mkdir(parents=True, exist_ok=True)
for f in (V5 / '02_PRESENTATIONS').glob('*.pdf'): copy(f, slides/f.name)
for f in (V5 / '02_PRESENTATIONS').glob('*.pptx'): copy(f, RELEASE/f.name)
for sid in ['CD01-01','CD02-01','CD03-01','CD04-01','CD05-01','CD06-01','CD03-07','CD04-23']:
    p=V5 / '02_PRESENTATIONS/Slide_PNG' / (sid+'.png')
    if p.exists(): webp(p, assets / ('slide-'+sid+'.webp'),1000,88)

library = resource_dir / 'master-prompts'
for directory in ['01_LIBRARY','02_PRODUCTS']:
    shutil.copytree(V5/'03_MASTER_PROMPT'/directory, library/directory, dirs_exist_ok=True)
for f in library.rglob('*.json'):
    try: f.write_text(json.dumps(clean_obj(json.loads(f.read_text())),ensure_ascii=False,indent=2))
    except json.JSONDecodeError: pass
for f in library.rglob('*'):
    if f.is_file() and f.suffix.lower() in ['.html','.md','.txt','.csv','.py']:
        text=f.read_text()
        text=re.sub(r'/Users/[^\s"<>]+', '[đường dẫn biên soạn đã lược bỏ]', text)
        f.write_text(text)
# Add a clear return route without changing the native demos.
for f in library.rglob('*.html'):
    depth=len(f.relative_to(DOCS).parents)-1
    home='../'*depth+'index.html'
    banner=f'<div style="padding:12px 20px;background:#152d47;color:white;font:15px/1.6 sans-serif"><a style="color:white" href="{home}">Về website khóa học</a> · Tài nguyên minh họa, có thể dùng ngoại tuyến</div>'
    s=f.read_text()
    if re.search(r'<body[^>]*>',s): s=re.sub(r'(<body[^>]*>)',r'\1'+banner,s,count=1)
    else: s=s.replace('<header>',banner+'<header>',1)
    f.write_text(s)

data=json.loads((library/'01_LIBRARY/library.json').read_text())
(DOCS/'data').mkdir(exist_ok=True)
(DOCS/'data/library.js').write_text('window.COURSE_LIBRARY = '+json.dumps(data,ensure_ascii=False)+';\n')

guide_dirs={
 '03_LECTURER_GUIDE':'guides', '04_TEACHER_WORKBOOK':'guides',
 '05_ASSESSMENT':'assessment', '06_CASE_LIBRARY/Vi_du_Lien_mon':'cases',
 '06_CASE_LIBRARY/Offline_Kit':'offline'
}
for old,new in guide_dirs.items():
    for f in (V3/old).rglob('*'):
        if f.is_file() and f.suffix in ['.pdf','.docx','.xlsx','.html']:
            copy(f,resource_dir/new/f.name)

# The before/after page uses 42 selected final previews, not all 156 full PNGs.
review=resource_dir/'review'
review.mkdir(exist_ok=True)
s=(V5/'01_NANG_CAP/index.html').read_text()
for kind,folder in [('Before',V5/'01_NANG_CAP/Before'),('After',V5/'02_PRESENTATIONS/Slide_PNG')]:
    names=set(re.findall(r'(?:Before/|Slide_PNG/)([^"/]+)\.png',s))
    for name in names:
        src=folder/(name+'.png')
        if src.exists(): webp(src,review/kind/(name+'.webp'),1100,88)
s=re.sub(r'Before/([^"/]+)\.png',r'Before/\1.webp',s)
s=re.sub(r'\.\./02_PRESENTATIONS/Slide_PNG/([^"/]+)\.png',r'After/\1.webp',s)
s=s.replace('../02_PRESENTATIONS/','../slides/')
s=s.replace('../slides/Bai_giang_Tong_hop_Nang_cap_V5.pptx',BASE+'Bai_giang_Tong_hop_Nang_cap_V5.pptx')
s=s.replace('href="../index.html"','href="../../index.html"')
(review/'index.html').write_text(s)

modules=[
 ('CD01','Năng lực số & công bằng','Nhìn lại năng lực số, lựa chọn bước phát triển phù hợp và hỗ trợ đồng nghiệp.',18,'cd01_01','Bản tự đánh giá và kế hoạch phát triển năng lực số.','K11'),
 ('CD02','An toàn & tri thức có nguồn','Bảo vệ dữ liệu học sinh, thực hành đạo đức AI và kiểm chứng thông tin bằng SIFT.',22,'sift','Phiếu kiểm chứng nguồn và quy tắc sử dụng AI.','K02'),
 ('CD03','Sư phạm số thích ứng','Kết nối mục tiêu, hoạt động, minh chứng; thiết kế bài dạy và phân hóa có giàn giáo.',30,'cd03_07','Kế hoạch bài dạy và nhiệm vụ phân hóa.','K01'),
 ('CD04','Học liệu đa phương tiện','Biến nội dung thành slide, infographic, âm thanh, video, sách lật và trò chơi.',34,'multimedia','Một học liệu dùng được cùng phương án ngoại tuyến.','K05'),
 ('CD05','Đánh giá & phản hồi','Xây dựng rubric, đọc dữ liệu học tập và thiết kế trợ lý chuyên biệt có kiểm thử.',25,'assessment','Bộ công cụ đánh giá và phản hồi có căn cứ.','K03'),
 ('CD06','Quản trị & cộng đồng học tập','Tổ chức kho học liệu, phân công phối hợp và cải tiến qua PLC, PDCA trong 4 tuần.',17,'plc','Kế hoạch chuyển hóa và minh chứng cải tiến.','K11'),
]
module_data=[]
for i,(id,title,desc,pages,img,outcome,bank) in enumerate(modules):
    module_data.append(dict(id=id,title=title,description=desc,pages=pages,image=f'assets/{img}.webp',outcome=outcome,bank=bank,session=i+1,pdf=f'resources/slides/{id}.pdf',pptx=BASE+id+'.pptx'))

def file_link(path,label=None):
    path=Path(path)
    f=DOCS/path
    return dict(label=label or path.suffix[1:].upper(),href=str(path),bytes=f.stat().st_size)
catalog=[]
def add(id,title,desc,kind,themes,links):
    catalog.append(dict(id=id,title=title,description=desc,kind=kind,themes=themes,links=links))
add('full','Bài giảng tổng hợp V5','156 slide: khung lý luận, tình huống, 24 trang thực hành tích hợp.','Bài giảng',[],[file_link('resources/slides/Bai_giang_Tong_hop_Nang_cap_V5.pdf'),dict(label='PPTX',href=BASE+'Bai_giang_Tong_hop_Nang_cap_V5.pptx',bytes=(RELEASE/'Bai_giang_Tong_hop_Nang_cap_V5.pptx').stat().st_size)])
for m in module_data:
    add(m['id'],m['id']+' · '+m['title'],m['description'],'Bài giảng',[m['id']],[file_link(m['pdf']),dict(label='PPTX',href=m['pptx'],bytes=(RELEASE/(m['id']+'.pptx')).stat().st_size)])
for stem,title,desc,folder,kind,themes in [
 ('Giao_trinh_Giang_vien','Giáo trình giảng viên','Khung triển khai và hướng dẫn tổ chức tập huấn.','guides','Sổ tay & biểu mẫu',[]),
 ('So_tay_Thuc_hanh','Sổ tay thực hành','Ghi chép, thực hành và tự đánh giá sau mỗi chuyên đề.','guides','Sổ tay & biểu mẫu',[]),
 ('Phieu_Thuc_hanh','Phiếu thực hành','Mẫu phiếu để điều chỉnh cho lớp và tổ chuyên môn.','guides','Sổ tay & biểu mẫu',[]),
 ('Prompt_Library','Thư viện prompt nền V3','Bộ prompt theo mạch nội dung của chương trình nền.','guides','Master Prompt',[]),
 ('Bo_cong_cu_Danh_gia','Bộ công cụ đánh giá','Công cụ và hướng dẫn đánh giá trong khóa học.','assessment','Đánh giá & dữ liệu',['CD05']),
 ('Bo_de_Phan_hoa_KHTN7','Bộ đề phân hóa KHTN 7','Ví dụ tham khảo để giáo viên thẩm định và điều chỉnh.','assessment','Đánh giá & dữ liệu',['CD03','CD05']),
 ('Ngan_hang_Lien_mon','Ngân hàng ví dụ liên môn','Tình huống và gợi ý vận dụng theo môn học.','cases','Sổ tay & biểu mẫu',['CD03']),
 ('Hoc_lieu_Giay','Học liệu giấy','Phương án thực hành khi hạn chế thiết bị hoặc kết nối.','offline','Sổ tay & biểu mẫu',[]),
]:
    links=[file_link(f'resources/{folder}/{stem}.{ext}') for ext in ['pdf','docx']]
    add(stem,title,desc,kind,themes,links)
for stem,title in [('Khao_sat','Khảo sát đầu vào'),('Rubric','Rubric đánh giá sản phẩm'),('Phan_tich_Cau_hoi','Phân tích câu hỏi'),('Dashboard','Bảng theo dõi học tập'),('PDCA_4_Tuan','Kế hoạch PDCA 4 tuần')]:
    add(stem,title,'Tệp Excel có thể tải về và điều chỉnh; dữ liệu minh họa không phải kết quả triển khai.','Đánh giá & dữ liệu',['CD06'] if stem.startswith('PDCA') else ['CD05'],[file_link(f'resources/assessment/{stem}.xlsx')])
bank_themes={'K01':['CD03'],'K02':['CD02'],'K03':['CD05'],'K04':['CD04'],'K05':['CD04'],'K06':['CD04'],'K07':['CD04'],'K08':['CD04'],'K09':['CD04'],'K10':['CD03'],'K11':['CD06'],'K12':['CD05','CD06']}
for g in data['groups']:
    add(g['id'],g['id']+' · '+g['title'],g['target'],'Master Prompt',bank_themes[g['id']],[dict(label='Mở 3 prompt',href='prompts.html?bank='+g['id'],bytes=0),file_link(f'resources/master-prompts/02_PRODUCTS/{g["id"]}/Bo_mau.pdf'),file_link(f'resources/master-prompts/02_PRODUCTS/{g["id"]}/Bo_mau.docx')])
(DOCS/'data/catalog.js').write_text('window.COURSE_MODULES = '+json.dumps(module_data,ensure_ascii=False)+';\nwindow.COURSE_RESOURCES = '+json.dumps(catalog,ensure_ascii=False)+';\n')

# Public explanatory notes include limitations already established in the course.
(resource_dir/'GHI_CHU_HOC_LIEU.txt').write_text('''HỌC LIỆU THCS · NGHỆ AN 2026
Bản trình chiếu chính: V5 (156 slide); kho Master Prompt: V4 (36 mẫu / 12 kho).
Giáo trình, sổ tay và công cụ nền: V3. Các bản gốc được giữ nguyên.
Các ví dụ, nhân vật, dữ liệu lớp học và tài liệu nội bộ trong bộ mẫu là hư cấu.
Ảnh minh họa được tạo bằng AI; âm thanh mẫu là TTS; video được ghép từ ảnh/slide và TTS.
Sản phẩm web ngoại tuyến là minh họa có kịch bản hoặc theo quy tắc, không kết nối AI trực tiếp.
Ca thử trợ lý chưa chạy trên mô hình đích. Chưa có số liệu hiệu quả học tập đã đo.
Giáo viên thẩm định kiến thức, mục tiêu, nguồn và điều kiện lớp học trước khi dùng.
Nguồn pháp lý tham khảo kế thừa V3; cần đối chiếu hiệu lực văn bản khi áp dụng.
Không nhập dữ liệu nhận diện học sinh vào công cụ AI công cộng.
Định hướng tham khảo: https://diavn.github.io/research/shd-ai/?lang=vi#content
Font Be Vietnam Pro được phân phối theo SIL OFL 1.1 (assets/fonts/OFL.txt).
''')

print(json.dumps({'catalog':len(catalog),'modules':len(module_data),'prompts':len(data['prompts']),'public_MB':round(sum(p.stat().st_size for p in DOCS.rglob('*') if p.is_file())/1e6,1),'release_files':len(list(RELEASE.glob('*.pptx')))},ensure_ascii=False))
