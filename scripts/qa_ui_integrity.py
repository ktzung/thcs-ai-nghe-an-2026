"""Read-only UI link and resource preservation checks against a saved pre-change manifest."""
import hashlib,json,sys,zipfile
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse,unquote
ROOT=Path(__file__).resolve().parents[1];DOCS=ROOT/'docs';OUT=ROOT/'.build/ui-v3';OUT.mkdir(parents=True,exist_ok=True)
class Links(HTMLParser):
 def __init__(self):super().__init__();self.base=None;self.links=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if tag=='base':self.base=d.get('href')
  if tag in ['a','link'] and d.get('href'):self.links.append(d['href'])
  if tag in ['img','script','iframe','source','track'] and d.get('src'):self.links.append(d['src'])
files=[DOCS/p for p in ['index.html','khoa-hoc.html','hoc-lieu.html','prompts.html','khao-sat.html','khao-sat-ngoai-tuyen.html','mon-hoc/index.html','versions/index.html','versions/ui-v2/index.html']]+list((DOCS/'mon-hoc').glob('*/index.html'))
checked=0;errors=[]
for p in files:
 parser=Links();parser.feed(p.read_text());origin='http://check/'+p.relative_to(DOCS).as_posix();base=urljoin(origin,parser.base or '')
 for href in parser.links:
  u=urlparse(urljoin(base,href))
  if u.scheme not in ['http','https'] or u.hostname!='check':continue
  path=DOCS/unquote(u.path.lstrip('/'));path=path/'index.html' if path.is_dir() else path
  checked+=1
  if not path.is_file():errors.append((p.relative_to(DOCS).as_posix(),href))
assert not errors,errors
preserved=None;bp=OUT/'baseline.json'
if bp.exists():
 baseline=json.loads(bp.read_text());missing=[p for p in baseline if not (DOCS/p).is_file()];assert not missing,missing
 allowed={'resources/subject-studio/Bo_san_pham_13_mon.zip','resources/subject-studio/HUONG_DAN.md','resources/subject-studio/TEP_WORD_POWERPOINT_PDF.md'}
 protected=[p for p in baseline if p.startswith('resources/') or '/tai-lieu/' in p or '/cong-viec/' in p or '/prompts/' in p or p.endswith(('workflows-data.js','office-manifest.js')) or p in ['data/slides.js','data/lecturer.js','assets/qr-khao-sat.png','assets/qr-hoc-lieu.png']]
 changed=[p for p in protected if p not in allowed and hashlib.sha256((DOCS/p).read_bytes()).hexdigest()!=baseline[p]];assert not changed,changed
 old=DOCS/'resources/subject-studio/Bo_san_pham_13_mon_v3_Office.zip';assert hashlib.sha256(old.read_bytes()).hexdigest()==baseline['resources/subject-studio/Bo_san_pham_13_mon.zip']
 preserved={'all_original_paths':len(baseline),'protected_files_unchanged':len([p for p in protected if p not in allowed]),'old_office_package_exact':True}
pack=DOCS/'resources/subject-studio/Bo_san_pham_13_mon.zip'
with zipfile.ZipFile(pack) as z:
 assert z.testzip() is None
 names=z.namelist();assert all(p in names for p in ['assets/ui.css','assets/ui.js','mon-hoc/index.html','BAT_DAU.html'])
 assert sum(n.endswith('.docx') for n in names)==78
 assert sum(n.endswith('.pptx') for n in names)==13
 module='mon-hoc/ngu-van/sang-tao/'
 assert sum(n.endswith('.pdf') and not n.startswith(module) for n in names)==91
 assert sum(n.endswith('.webp') and not n.startswith(module) for n in names)==325
 assert sum(n.endswith('.pdf') and n.startswith(module) for n in names)==120
 assert sum(n.endswith('.webp') and n.startswith(module) for n in names)==60
 z.extractall(OUT/'offline')
result={'passed':True,'html_pages':len(files),'local_links_checked':checked,'preservation':preserved,'offline_files':len(names),'offline_bytes':pack.stat().st_size,'offline_sha256':hashlib.sha256(pack.read_bytes()).hexdigest()}
(OUT/'qa-integrity.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
