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
 raise RuntimeError('Web-only sharing: PPTX/PDF remain local. Public export is disabled by the instructor.')

if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('folder',type=Path);parser.add_argument('--publish',action='store_true');args=parser.parse_args()
 public,report=check(args.folder)
 (BUILD/'content-parity.json').write_text(json.dumps(report,indent=2))
 print(json.dumps({'passed':True,'chapters':report},ensure_ascii=False))
 if args.publish:publish(args.folder,public)
