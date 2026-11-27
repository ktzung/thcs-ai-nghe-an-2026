"""Package Artifact Tool cover slides with byte-preserved V5 content slides.

Only packaging relationships are rewired. Existing content objects are not rebuilt.
"""
from pathlib import Path
import zipfile,re,json,hashlib,posixpath
from lxml import etree as E
ROOT=Path(__file__).resolve().parents[1]
B=ROOT/'.build/v51'
SOURCE=ROOT.parent/'THCS_AI_PEDAGOGY_UPGRADED_V5/02_PRESENTATIONS'
P='http://schemas.openxmlformats.org/presentationml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
REL='http://schemas.openxmlformats.org/package/2006/relationships'
CT='http://schemas.openxmlformats.org/package/2006/content-types'
def parse(b):return E.fromstring(b)
def xml(t):return E.tostring(t,xml_declaration=True,encoding='UTF-8',standalone=True)
def resolve(part,target):return target.lstrip('/') if target.startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(part),target))
def file_map(p):
    with zipfile.ZipFile(p) as z:return {n:z.read(n) for n in z.namelist()}
def slides(m):return sorted([n for n in m if re.fullmatch(r'ppt/slides/slide\d+\.xml',n)],key=lambda n:int(re.search(r'(\d+)\.xml',n)[1]))

lecturer=json.loads((B/'lecturer.json').read_text()) if (B/'lecturer.json').exists() else {}
if not lecturer.get('name'):raise SystemExit('Chưa có thông tin giảng viên đã xác nhận; không tạo bản phát hành.')
covers=file_map(B/'covers-candidate.pptx')
reports=[]
for i,id in enumerate(['main','CD01','CD02','CD03','CD04','CD05','CD06'],1):
    src=SOURCE/('Bai_giang_Tong_hop_Nang_cap_V5.pptx' if id=='main' else id+'.pptx')
    original=file_map(src);m=dict(original);old_slides=slides(m)
    target='ppt/slides/slide1.xml' if id=='main' else f'ppt/slides/slide{len(old_slides)+1}.xml'
    cover=f'ppt/slides/slide{i}.xml'
    cover_rels=parse(covers[f'ppt/slides/_rels/slide{i}.xml.rels'])
    existing_rels=parse(m['ppt/slides/_rels/slide1.xml.rels'])
    layout=next(r.get('Target') for r in existing_rels if r.get('Type').endswith('/slideLayout'))
    old_note_rels=parse(m['ppt/notesSlides/_rels/notesSlide1.xml.rels'])
    notes_master=next(r.get('Target') for r in old_note_rels if r.get('Type').endswith('/notesMaster'))
    note_dest=f'ppt/notesSlides/notesSlideV51_{i}.xml'
    for rel in cover_rels:
        kind=rel.get('Type').split('/')[-1]
        source_part=resolve(cover,rel.get('Target'))
        if kind=='slideLayout':rel.set('Target',layout)
        elif kind=='image':
            dest='ppt/media/v51_'+id+'_'+posixpath.basename(source_part)
            m[dest]=covers[source_part];rel.set('Target','/'+dest)
        elif kind=='notesSlide':
            m[note_dest]=covers[source_part];rel.set('Target','/'+note_dest)
            nr=source_part.rsplit('/',1)[0]+'/_rels/'+source_part.rsplit('/',1)[1]+'.rels'
            note_rels=parse(covers[nr])
            for nr_el in note_rels:
                if nr_el.get('Type').endswith('/slide'):nr_el.set('Target','/'+target)
                elif nr_el.get('Type').endswith('/notesMaster'):nr_el.set('Target',notes_master)
                else:raise ValueError('Unexpected notes dependency')
            m[f'ppt/notesSlides/_rels/notesSlideV51_{i}.xml.rels']=xml(note_rels)
        else:raise ValueError('Unexpected cover dependency '+kind)
    m[target]=covers[cover]
    m[posixpath.dirname(target)+'/_rels/'+posixpath.basename(target)+'.rels']=xml(cover_rels)
    types=parse(m['[Content_Types].xml'])
    def override(part,kind):
        if not any(t.get('PartName')=='/'+part for t in types):E.SubElement(types,'{'+CT+'}Override',PartName='/'+part,ContentType=kind)
    override(note_dest,'application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml')
    if id!='main':
        override(target,'application/vnd.openxmlformats-officedocument.presentationml.slide+xml')
        pr=parse(m['ppt/_rels/presentation.xml.rels']);rid='RV51Cover'+id
        assert not any(r.get('Id')==rid for r in pr)
        E.SubElement(pr,'{'+REL+'}Relationship',Id=rid,Type=R+'/slide',Target='/'+target)
        m['ppt/_rels/presentation.xml.rels']=xml(pr)
        presentation=parse(m['ppt/presentation.xml']);lst=presentation.find('{'+P+'}sldIdLst')
        new_id=max(int(n.get('id')) for n in lst)+1
        entry=E.Element('{'+P+'}sldId',id=str(new_id));entry.set('{'+R+'}id',rid);lst.insert(0,entry)
        m['ppt/presentation.xml']=xml(presentation)
    m['[Content_Types].xml']=xml(types)
    count=len(old_slides)+(id!='main')
    app=parse(m['docProps/app.xml'])
    for n in app:
        if E.QName(n).localname=='Slides':n.text=str(count)
    m['docProps/app.xml']=xml(app)
    untouched=[n for n in old_slides if not (id=='main' and n.endswith('/slide1.xml'))]
    assert all(m[n]==original[n] for n in untouched)
    for n,b in m.items():
        if not n.endswith('.rels'):continue
        parent=posixpath.dirname(n).replace('/_rels','')
        part=posixpath.join(parent,posixpath.basename(n)[:-5])
        if n=='_rels/.rels':part=''
        for rel in parse(b):
            if rel.get('TargetMode')=='External':continue
            dep=resolve(part,rel.get('Target'))
            assert dep in m,(n,dep)
    name='Bai_giang_Tong_hop_V5_1.pptx' if id=='main' else id+'_V5_1.pptx'
    dest=B/('candidate-'+name)
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as z:
        for n,b in m.items():z.writestr(n,b)
    reports.append(dict(id=id,slides=count,originalContentSlidesByteIdentical=len(untouched),candidate=name,sourceSHA256=hashlib.sha256(src.read_bytes()).hexdigest()))
(B/'preservation.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2))
print(json.dumps(reports,ensure_ascii=False))
