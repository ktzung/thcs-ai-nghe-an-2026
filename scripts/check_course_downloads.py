#!/usr/bin/env python3
"""Verify the public current-download contract without private rendering inputs."""
import hashlib,json,zipfile,xml.etree.ElementTree as E
from pathlib import Path
from pypdf import PdfReader
from promote_web_slides import assignment
root=Path(__file__).resolve().parents[1];docs=root/'docs';folder=docs/'resources/slides/web-20261203'
m=json.loads((folder/'manifest.json').read_text());ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
h=hashlib.sha256()
for name in ['assets/deck.js','assets/app.js','assets/style.css']:h.update((docs/'bai-giang'/name).read_bytes())
assert m['sourceHash']==h.hexdigest()
catalog=(docs/'data/catalog.js').read_text();modules=assignment(catalog,'COURSE_MODULES')[0];resources=assignment(catalog,'COURSE_RESOURCES')[0]
assert [c['pages'] for c in m['chapters']]==[23,23,25,23,23,21]
for c in m['chapters']:
 for kind in ['pptx','pdf']:
  p=folder/c[kind];assert p.is_file() and p.stat().st_size==c[kind+'Bytes'];assert hashlib.sha256(p.read_bytes()).hexdigest()==c[kind+'Sha256']
 with zipfile.ZipFile(folder/c['pptx']) as z:
  p=E.fromstring(z.read('ppt/presentation.xml'));assert len(p.findall('p:sldIdLst/p:sldId',ns))==c['pages']
  slides=[n for n in z.namelist() if n.startswith('ppt/slides/slide') and n.endswith('.xml')]
  assert sum(len(E.fromstring(z.read(n)).findall('.//p:sp//a:t',ns)) for n in slides)>500
  notes=[n for n in z.namelist() if n.startswith('ppt/notesSlides/notesSlide') and n.endswith('.xml')]
  assert len(notes)==c['pages']
 assert len(PdfReader(folder/c['pdf']).pages)==c['pages']
 module=next(x for x in modules if x['id']==c['id']);assert module['pages']==c['contentSlides'] and module['downloads']['pages']==c['pages']
 resource=next(x for x in resources if x['id']=='web-'+c['id'])
 for kind in ['pptx','pdf']:
  target=m['base']+c[kind];assert module['downloads'][kind]==target
  assert any(l['href']==target and l.get('download') for l in resource['links'])
with zipfile.ZipFile(folder/m['bundle']) as z:
 assert z.testzip() is None
 for c in m['chapters']:
  for kind in ['pptx','pdf']:assert z.read(c[kind])==(folder/c[kind]).read_bytes()
 assert all('Fonts/NotoSans-'+n+'.ttf' in z.namelist() for n in ['Regular','Bold','Italic','BoldItalic'])
 assert 'Fonts/LICENSE.txt' in z.namelist() and 'HUONG_DAN.txt' in z.namelist()
js=(docs/'bai-giang/assets/downloads-data.js').read_text();assert json.loads(js.split('=',1)[1].strip().removesuffix(';'))==m
assert 'assets/downloads.js' in (docs/'bai-giang/index.html').read_text()
assert 'id="primary-files"' in (docs/'khoa-hoc.html').read_text()
assert not any('releases/download' in l['href'] or '/CD01_QR' in l['href'] for r in resources if r['kind']=='Bài giảng' for l in r['links'])
print(json.dumps({'passed':True,'chapters':6,'downloadFiles':12,'pages':138,'editablePowerPoint':True,'fontBundle':True,'currentSourceHash':m['sourceHash']}))
