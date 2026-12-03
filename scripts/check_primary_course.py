#!/usr/bin/env python3
"""Check the new course's public entry points, archive isolation and portable assets."""
import hashlib, json, re, subprocess, sys, zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse
ROOT=Path(__file__).resolve().parents[1];DOCS=ROOT/'docs';sys.path.insert(0,str(ROOT/'scripts'))
from promote_web_slides import assignment
catalog=(DOCS/'data/catalog.js').read_text();modules=assignment(catalog,'COURSE_MODULES')[0];resources=assignment(catalog,'COURSE_RESOURCES')[0]
deck=json.loads((DOCS/'bai-giang/assets/deck.js').read_text().split('=',1)[1].strip().removesuffix(';'))
assert len(deck['slides'])==132 and len(deck['chapters'])==6
position=3
for ch,module in zip(deck['chapters'],modules):
 count=sum(s['ch']==ch['id'] for s in deck['slides'])
 assert module['id']==ch['id'] and module['pages']==count
 assert module['web']=='bai-giang/#'+str(position)
 assert module['title']==ch['title']
 position+=count+1
assert position-1==140
for r in resources:
 for link in r['links']:
  assert not re.search(r'resources/slides/(CD0[1-6]|Bai_giang_Tong_hop|Slide_mo_dau)',link['href']),r['id']
 assert r['id'] not in ['full','sixQR','surveyQR','CD01','CD02','CD03','CD04','CD05','CD06']
assert len([r for r in resources if r['id'].startswith('web-')])==7
class Links(HTMLParser):
 def __init__(self):super().__init__();self.base=None;self.links=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if tag=='base':self.base=d.get('href')
  if tag in ['a','link'] and d.get('href'):self.links.append(d['href'])
  if tag in ['img','iframe','script'] and d.get('src'):self.links.append(d['src'])
paths=['index.html','khoa-hoc.html','hoc-lieu.html','bai-giang/index.html','versions/index.html','versions/khoa-hoc-truoc-20261203.html','versions/ui-v2/index.html']
checked=0
for name in paths:
 path=DOCS/name;content=path.read_text();parser=Links();parser.feed(content)
 base=urljoin('https://check.example/'+name,parser.base or '')
 if name in ['index.html','khoa-hoc.html','hoc-lieu.html']:
  assert not re.search(r'href="(?:resources/slides/(?:CD0[1-6]|Bai_giang_Tong_hop|Slide_mo_dau)|https://github.com/ktzung/thcs-ai-nghe-an-2026/releases/)',content),name
  assert 'src="data/slides.js"' not in content,name
  assert 'data/catalog.js?v=primary-web-20261203' in content,name
 for href in parser.links:
  url=urlparse(urljoin(base,href))
  if url.hostname!='check.example':continue
  target=DOCS/unquote(url.path.lstrip('/'))
  if target.is_dir():target=target/'index.html'
  assert target.is_file(),(name,href)
  checked+=1
course=(DOCS/'khoa-hoc.html').read_text()
assert 'id="primary-course-frame"' in course and 'id="slide-browser"' not in course
assert 'id="primary-chapter"' in course and 'allowfullscreen' in course
assert all('bai-giang/#'+str(m['webSlide']) in (DOCS/'index.html').read_text() for m in modules)
assert (DOCS/'versions/index.html').read_text().count('<h2>Bài giảng trước ngày 03/12/2026</h2>')==1
archive=(DOCS/'versions/khoa-hoc-truoc-20261203.html').read_text()
assert 'versions/data/catalog-v5.js' in archive and 'id="slide-browser"' in archive
assert assignment((DOCS/'versions/data/catalog-v5.js').read_text(),'COURSE_MODULES')[0][0]['pages']==20
source=ROOT.parent/'THCS_AI_PEDAGOGY_TRAINING/10_WEB_SLIDES'
if source.is_dir():
 for p in [source/'index.html',*sorted((source/'assets').rglob('*'))]:
  if p.is_file():assert (DOCS/'bai-giang'/p.relative_to(source)).read_bytes()==p.read_bytes(),str(p)
with zipfile.ZipFile(DOCS/'resources/slides/Bai_giang_Web_THCS_2026.zip') as z:
 assert z.testzip() is None
 runtime={p.relative_to(DOCS/'bai-giang').as_posix():p for p in (DOCS/'bai-giang').rglob('*') if p.is_file()}
 assert set(z.namelist())==set(runtime)
 for name,p in runtime.items():assert z.read(name)==p.read_bytes(),name
 assert not any(name.startswith('build/') for name in z.namelist())
# A second integration must not change any public file or the ZIP.
def hashes():return {p.relative_to(DOCS).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in DOCS.rglob('*') if p.is_file()}
before=hashes();subprocess.run([sys.executable,str(ROOT/'scripts/promote_web_slides.py')],check=True,stdout=subprocess.DEVNULL);after=hashes()
assert before==after,'Integration is not idempotent'
print(json.dumps({'passed':True,'chapters':6,'content_slides':132,'screens':140,'local_links':checked,'runtime_assets_match_source':source.is_dir(),'offline_matches_runtime':True,'idempotent':True}))
