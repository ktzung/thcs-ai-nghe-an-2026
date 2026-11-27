"""Create a portable public teaching package, excluding source/build metadata."""
from pathlib import Path
import zipfile,re,hashlib,json,shutil,math
ROOT=Path(__file__).resolve().parents[1]
docs=ROOT/'docs'
release=ROOT/'.build/release'
name='Hoc_lieu_THCS_AI_Nghe_An_2026_Offline.zip'
base='https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/download/v1.0.0/'

def write_zip():
    target=release/name
    with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for f in sorted(docs.rglob('*')):
            if not f.is_file():continue
            rel=f.relative_to(docs)
            content=f.read_bytes()
            if f.suffix in ['.html','.js']:
                s=content.decode()
                for pptx in release.glob('*.pptx'):
                    dest=Path('resources/slides')/pptx.name
                    import posixpath
                    href=str(dest) if f.suffix=='.js' else posixpath.relpath(str(dest),str(rel.parent))
                    s=s.replace(base+pptx.name,href)
                if f.name=='index.html' and rel.parent==Path('.'):
                    s=s.replace(base+name,'resources/GHI_CHU_HOC_LIEU.txt')
                    s=re.sub(r'Tải trọn bộ ngoại tuyến · ZIP <span class="zip-size">.*?</span>','Đang dùng bản ngoại tuyến',s)
                content=s.encode()
            z.writestr('Hoc_lieu_THCS_AI_Nghe_An_2026/'+str(rel),content)
            if str(rel)=='index.html':z.writestr('Hoc_lieu_THCS_AI_Nghe_An_2026/BAT_DAU.html',content)
        for f in sorted(release.glob('*.pptx')):
            z.write(f,'Hoc_lieu_THCS_AI_Nghe_An_2026/resources/slides/'+f.name)
        z.writestr('Hoc_lieu_THCS_AI_Nghe_An_2026/DOC_TOI_TRUOC.txt','Giải nén toàn bộ thư mục rồi mở BAT_DAU.html bằng trình duyệt.\nWebsite, prompt, sách lật và trò chơi dùng được ngoại tuyến; dịch vụ AI bên ngoài cần mạng và tài khoản.\nCác tệp PowerPoint, Word, Excel cần phần mềm phù hợp.\nĐọc resources/GHI_CHU_HOC_LIEU.txt trước khi sử dụng.\n')
    return target

target=write_zip()
size=str(math.ceil(target.stat().st_size/1e6))+' MB'
p=docs/'index.html'
p.write_text(re.sub(r'(<span class="zip-size">).*?(</span>)',r'\g<1>· '+size+r'\2',p.read_text()))
target=write_zip()
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    names=z.namelist()
    assert not any('/05_SOURCE/' in n or '/.build/' in n for n in names)
manifest=[]
for f in sorted(release.iterdir()):
    if f.is_file() and f.suffix in ['.pptx','.zip']:
        manifest.append({'file':f.name,'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
(release/'SHA256SUMS.txt').write_text(''.join(m['sha256']+'  '+m['file']+'\n' for m in manifest))
(ROOT/'.build/release-manifest.json').write_text(json.dumps(manifest,indent=2))
print(json.dumps({'zip':name,'bytes':target.stat().st_size,'entries':len(names),'release_assets':len(manifest)},ensure_ascii=False))
