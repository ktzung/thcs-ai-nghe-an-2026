"""Preserve presenter notes from the editable authoring sources; no slide mutation."""
import json,posixpath,re,zipfile,xml.etree.ElementTree as E
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=root.parent/'THCS_AI_PEDAGOGY_TRAINING/02_PRESENTATIONS/Ban_nang_cap_V2'
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
result={}
for path in sorted(source.glob('CD*.pptx')):
 chapter={}
 with zipfile.ZipFile(path) as z:
  rels={r.attrib['Id']:r.attrib['Target'] for r in E.fromstring(z.read('ppt/_rels/presentation.xml.rels'))}
  slides=E.fromstring(z.read('ppt/presentation.xml')).findall('p:sldIdLst/p:sldId',ns)
  for position,slide in enumerate(slides):
   if position<1:continue
   slide_path=posixpath.normpath('ppt/'+rels[slide.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']])
   name=posixpath.dirname(slide_path)+'/_rels/'+posixpath.basename(slide_path)+'.rels'
   if name not in z.namelist():continue
   for rel in E.fromstring(z.read(name)):
    if not rel.attrib.get('Type','').endswith('/notesSlide'):continue
    target=posixpath.normpath(posixpath.dirname(slide_path)+'/'+rel.attrib['Target'])
    body=[]
    for shape in E.fromstring(z.read(target)).findall('.//p:sp',ns):
     ph=shape.find('.//p:ph',ns)
     if ph is not None and ph.attrib.get('type') not in ['body',None]:continue
     body+=[''.join(p.itertext()).strip() for p in shape.findall('.//a:p',ns)]
    text='\n'.join(s for s in body if s)
    if text:chapter[str(position)]=text
 result[path.stem]=chapter
(root/'scripts/course_presenter_notes.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:len(v) for k,v in result.items()}))
