#!/usr/bin/env python3
"""Check per-chapter Web/PPTX/PDF parity; publish only validated current exports."""
import argparse,collections,hashlib,json,re,shutil,struct,subprocess,unicodedata,zipfile
from pathlib import Path
from xml.etree import ElementTree as E
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[1];DOCS=ROOT/'docs';BUILD=ROOT/'.build/course-exports'
NS={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
def canonical(text):return ''.join(unicodedata.normalize('NFC',text).split()).casefold().replace('\u00ad','-')
def pdfcanonical(text):
 # Font extraction may omit a dash used as a prose bullet. Preserve numeric minus/range signs.
 return canonical(re.sub(r'[-\u00ad\u2010-\u2015](?!\s*\d)', '', text))
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def source_hash():
 h=hashlib.sha256()
 for name in ['assets/deck.js','assets/app.js','assets/style.css']:h.update((DOCS/'bai-giang'/name).read_bytes())
 return h.hexdigest()
def check(folder):
 manifest=json.loads((folder/'manifest.json').read_text());assert manifest['sourceHash']==source_hash(),'Web changed after export'
 assert [c['id'] for c in manifest['chapters']]==['CD01','CD02','CD03','CD04','CD05','CD06']
 public={'version':manifest['version'],'sourceHash':manifest['sourceHash'],'base':'resources/slides/web-20261203/','bundle':'Bai_giang_6_chuyen_de_PPTX_PDF.zip','chapters':[]}
 report=[]
 for c in manifest['chapters']:
  pptx=folder/c['pptx'];pdf=folder/c['pdf'];reader=PdfReader(pdf)
  pdf_pages=subprocess.run(['/opt/homebrew/bin/pdftotext','-enc','UTF-8',str(pdf),'-'],check=True,stdout=subprocess.PIPE).stdout.decode('utf8').split('\f')
  with zipfile.ZipFile(pptx) as z:
   presentation=E.fromstring(z.read('ppt/presentation.xml'))
   rels={r.attrib['Id']:r.attrib['Target'] for r in E.fromstring(z.read('ppt/_rels/presentation.xml.rels'))}
   ordered=[rels[s.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']] for s in presentation.findall('p:sldIdLst/p:sldId',NS)]
   assert len(ordered)==len(reader.pages)==c['pages']==c['contentSlides']+1,(c['id'],'page counts')
   editable=0
   for i,rel in enumerate(ordered):
    root=E.fromstring(z.read(rel.lstrip('/') if rel.startswith('/') else 'ppt/'+rel))
    texts=[''.join(sp.itertext()) for sp in []]
    texts=[''.join(t.text or '' for t in sp.findall('.//a:t',NS)) for sp in root.findall('p:cSld/p:spTree/p:sp',NS)]
    editable+=sum(bool(t) for t in texts)
    reference=json.loads((BUILD/'layout'/f'{c["webStart"]+i:03}.json').read_text())
    expected=''.join(e['text'] for e in reference['elements'] if e['kind']=='text')
    actual=''.join(texts)
    assert canonical(actual)==canonical(expected),(c['id'],i+1,'PowerPoint text differs from Web')
    pdf_text=pdf_pages[i]
    expected_chars=collections.Counter(pdfcanonical(expected));pdf_chars=collections.Counter(pdfcanonical(pdf_text))
    # The cover's decorative numeral is baked into its background; exclude it.
    missing=expected_chars-pdf_chars
    assert not missing,(c['id'],i+1,'PDF lost text',dict(missing))
   assert editable>100,(c['id'],'native text missing')
  item={**c,'pptxBytes':pptx.stat().st_size,'pdfBytes':pdf.stat().st_size,'pptxSha256':sha(pptx),'pdfSha256':sha(pdf)}
  public['chapters'].append(item);report.append({'id':c['id'],'pages':c['pages'],'nativeTextBoxes':editable,'contentParity':True})
 return public,report

def publish(folder,public):
 dest=DOCS/public['base'];dest.mkdir(parents=True,exist_ok=True)
 for c in public['chapters']:
  for kind in ['pptx','pdf']:shutil.copy2(folder/c[kind],dest/c[kind])
 (dest/'manifest.json').write_text(json.dumps(public,ensure_ascii=False,indent=2))
 with zipfile.ZipFile(dest/public['bundle'],'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for c in public['chapters']:
   for kind in ['pptx','pdf']:z.write(dest/c[kind],c[kind])
  font_root=Path('/Users/ktdung/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/libreoffice-headless/libreoffice/LibreOfficeDev.app/Contents/Resources/fonts/truetype')
  fonts=[font_root/f'NotoSans-{name}.ttf' for name in ['Regular','Bold','Italic','BoldItalic']]
  for font in fonts:
   if font.exists():z.write(font,'Fonts/'+font.name)
  # Read the supplied font's own copyright and license name records.
  font=fonts[0].read_bytes();records=struct.unpack_from('>H',font,4)[0];name_offset=None
  for i in range(records):
   tag,_,offset,_=struct.unpack_from('>4sIII',font,12+i*16)
   if tag==b'name':name_offset=offset;break
  assert name_offset is not None
  _,count,strings=struct.unpack_from('>HHH',font,name_offset);license_parts=[]
  for i in range(count):
   platform,encoding,language,name_id,length,offset=struct.unpack_from('>HHHHHH',font,name_offset+6+i*12)
   if name_id not in [0,13,14]:continue
   data=font[name_offset+strings+offset:name_offset+strings+offset+length]
   text=data.decode('utf-16-be' if platform in [0,3] else 'mac_roman')
   if text not in license_parts:license_parts.append(text)
  assert any('OFL' in value or 'Open Font License' in value for value in license_parts),'Font license missing'
  z.writestr('Fonts/LICENSE.txt','\n\n'.join(license_parts))
  z.writestr('HUONG_DAN.txt','BÀI GIẢNG ĐỒNG BỘ WEB SLIDE · NGHỆ AN 2026\n\nMỗi chuyên đề có PowerPoint chỉnh sửa được và PDF để đọc/in.\nSố trang gồm 1 bìa chuyên đề + các slide nội dung.\nPowerPoint sử dụng Noto Sans. Nếu máy chưa có font, cài các tệp TTF trong Fonts trước khi chỉnh sửa để giữ bố cục. PDF đã nhúng font.\nNguồn hiện hành: https://ktzung.github.io/thcs-ai-nghe-an-2026/bai-giang/\nCác tệp cũ được giữ trong Phiên bản trước, không dùng như bản hiện hành.\n')
 data='window.COURSE_DOWNLOADS = '+json.dumps(public,ensure_ascii=False,separators=(',',':'))+';\n'
 author=ROOT.parent/'THCS_AI_PEDAGOGY_TRAINING/10_WEB_SLIDES/assets/downloads-data.js'
 if author.parent.exists():author.write_text(data)
 (DOCS/'bai-giang/assets/downloads-data.js').write_text(data)
 print('Published',dest)

if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('folder',type=Path);parser.add_argument('--publish',action='store_true');args=parser.parse_args()
 public,report=check(args.folder)
 (BUILD/'content-parity.json').write_text(json.dumps(report,indent=2))
 print(json.dumps({'passed':True,'chapters':report},ensure_ascii=False))
 if args.publish:publish(args.folder,public)
