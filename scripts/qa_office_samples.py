"""Verify editable Office packages, PDF coverage, manifest hashes and offline packs."""
import hashlib,json,re,zipfile
from pathlib import Path
from lxml import etree
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'docs/mon-hoc'
NS={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math','p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
checks=[]
def check(v,label):
    assert v,label
    checks.append(label)
records=[]
for file in sorted(OUT.glob('*/office-manifest.js')):
    d=json.loads(file.read_text().split('=',1)[1].rstrip(';\n'));base=file.parent;slug=base.name;total=0
    check(len(d['jobs'])==6,slug+' six workflows with actual files')
    check(len(d['jobs']['kiem-tra'])==2,slug+' separate student and teacher files')
    for job,items in d['jobs'].items():
        for item in items:
            kind=item['kind'];total+=1
            for fmt in ['edit','pdf']:
                meta=item[fmt];p=base/meta['href'];check(p.stat().st_size==meta['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256'],slug+'/'+kind+' '+fmt+' exact bytes/hash')
            edit=base/item['edit']['href'];pdf=base/item['pdf']['href'];reader=PdfReader(pdf);text='\n'.join(p.extract_text() for p in reader.pages)
            check(len(reader.pages)==item['pages']==len(item['images']),slug+'/'+kind+' complete page coverage')
            check(all((base/p).is_file() for p in item['images']),slug+'/'+kind+' previews all present')
            check(all(len(p.extract_text().strip())>50 for p in reader.pages),slug+'/'+kind+' no blank or orphan pages')
            check('\ufffd' not in text and not re.search(r'TODO|TBD|Lorem ipsum|\[Chèn|\[Điền',text,re.I),slug+'/'+kind+' no unresolved placeholder')
            with zipfile.ZipFile(edit) as z:
                check(z.testzip() is None,slug+'/'+kind+' Office archive intact')
                if edit.suffix=='.docx':
                    xml=etree.fromstring(z.read('word/document.xml'));check(len(xml.xpath('//w:t',namespaces=NS))>15,slug+'/'+kind+' native editable text')
                    if slug=='toan':check(bool(xml.xpath('//m:oMath',namespaces=NS)),kind+' native editable math')
                    if kind=='de-hoc-sinh':check('Đáp án' not in text and 'Phần người điều phối' not in text,slug+' student PDF excludes key')
                    if kind=='sang-kien':check('chưa có số liệu triển khai' in text and 'Chưa thu thập' in text,slug+' innovation has explicit prospective status')
                else:
                    slides=[n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+.xml',n)];notes=[n for n in z.namelist() if re.fullmatch(r'ppt/notesSlides/notesSlide\d+.xml',n)]
                    check(len(slides)==len(notes)==12,slug+' 12 slides with speaker notes')
                    xml=etree.fromstring(z.read('ppt/slides/slide6.xml'));check(bool(xml.xpath('//a:tbl',namespaces=NS)),slug+' editable native table')
                    check(not any(n.startswith('ppt/media/') for n in z.namelist()),slug+' graphics are native editable shapes')
            records.append(dict(subject=slug,kind=kind,pages=item['pages']))
    pack=base/d['pack']['href']
    with zipfile.ZipFile(pack) as z:check(len([n for n in z.namelist() if n.endswith(('.docx','.pptx','.pdf'))])==14 and z.testzip() is None,slug+' pack contains all 14 final files')
    check(total==7,slug+' seven editable artifacts')
check(len(records)==91,'13 subjects times seven artifacts')
report=dict(passed=True,checks=len(checks),subjects=13,word=78,powerpoint=13,pdf=91,pages=sum(r['pages'] for r in records),records=records)
(ROOT/'.build/office/qa-packages.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in report.items() if k!='records'}))
