#!/usr/bin/env python3
"""Compile the literature gallery, separated data and self-contained authored artifacts."""
import argparse,base64,copy,hashlib,html,json,re,textwrap
from pathlib import Path
from upgrade_ui import header,footer
from literature_thumbs import svg_thumb
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'docs/mon-hoc/ngu-van/sang-tao';DATA=ROOT/'scripts/literature_data';E=lambda s:html.escape(str(s),quote=True)
CATEGORIES=[('LIT','Trực quan văn học','Literary Visualization'),('REA','Đọc hiểu','Reading Comprehension'),('WRI','Phát triển viết','Writing Development'),('VIE','Tiếng Việt','Vietnamese Language'),('SPE','Nói và nghe','Speaking and Listening'),('MED','Kể chuyện đa phương tiện','Multimedia Storytelling'),('GAM','Trò chơi học tập','Gamification'),('ASS','Đánh giá và phản hồi','Assessment and Feedback'),('PED','Thiết kế dạy học','Instructional Design'),('PRO','Nghiệp vụ giáo viên','Teacher Professional Tasks')]
FLAGS=['LIT01','LIT02','LIT04','REA02','REA05','WRI01','WRI04','SPE02','MED01','MED04','GAM01','ASS02']
SCRIPTS=['showcase-core.js','showcase-literary.js','showcase-workshop.js','showcase-narrative.js','showcase-assessment.js']
def js(value):return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
def student_payload(value):
    if isinstance(value,list):return [student_payload(v) for v in value]
    if isinstance(value,dict):return {k:student_payload(v) for k,v in value.items() if not(k.lower().startswith('teacher') or k in ['reference','referenceAnswers','answerKey','solution','expected','hypotheses','decisionRules','analyses'])}
    return value

def load(draft=False):
    rows=[]
    for name in ['part1.json','part2.json','part3.json']:
        p=DATA/name
        if p.exists():rows+=json.loads(p.read_text())
    expected=[prefix+f'{i:02d}' for prefix,_,_ in CATEGORIES for i in range(1,7)]
    assert len(set(r['id'] for r in rows))==len(rows),'Duplicate IDs'
    if not draft:assert set(r['id'] for r in rows)==set(expected),(len(rows),set(expected)-set(r['id'] for r in rows))
    required=['id','title','englishTitle','description','gradeLevels','competencies','textGenres','difficulty','estimatedTime','work','author','sourceType','sourceText','sourceReferences','objectives','pedagogy','prompt','fields','showcase','workflow','checklist','tools']
    source=json.loads((DATA/'sources.json').read_text());registry={s['id']:s for s in source['sources']};registry['SELF']={'id':'SELF','title':'Ngữ liệu tự biên soạn — Bộ học liệu Ngữ văn, 2026','limits':'Tình huống, đoạn văn và lời thoại tự biên soạn cho hoạt động học; không gán cho tác giả có thật.'}
    for r in rows:
        assert all(k in r for k in required),(r['id'],'missing fields')
        assert len(r['checklist'])>=9 and len(r['workflow'])==4 and len(r['objectives'])>=3,r['id']
        assert 2<=len(r['fields'])<=6,r['id']
        assert all(isinstance(g,int) and 6<=g<=12 for g in r['gradeLevels']),r['id']
        assert r['showcase']['type'] and r['showcase']['title'],r['id']
        assert len(r['sourceText'].strip())>160,r['id']
        assert not re.search(r'Lorem ipsum|TODO|TBD|placeholder',r['sourceText'],re.I),r['id']
        if r['showcase']['type']=='rubric':assert sum(c['weight'] for c in r['showcase']['criteria'])==100,r['id']
        if r['showcase']['type']=='matrix':assert abs(sum(c['points'] for c in r['showcase']['rows'])-10)<1e-6,r['id']
        r['category']=r['id'][:3];r['categoryTitle']=next(c[1] for c in CATEGORIES if c[0]==r['category']);r['flagship']=r['id'] in FLAGS
        r['gradeBasis']=source['gradeLabelRecommendation']['note'];r['thumbnail']='thumbnails/'+r['id']+('.webp' if (OUT/'thumbnails'/(r['id']+'.webp')).exists() else '.svg')
        assert all(k in registry for k in r['sourceReferences']),(r['id'],'nguồn không có trong registry')
        r['references']=[copy.deepcopy(registry[k]) for k in r['sourceReferences']]
        r['exportFormats']=['HTML tương tác','JSON chỉnh sửa','Bản đọc HTML của lượt thử','PDF bản mẫu và in lượt thử']
        if r['showcase']['type'] in ['dashboard','report']:r['exportFormats'].append('CSV dữ liệu mẫu')
        r['artifacts']={m:{'html':f'san-pham/{r["id"]}-{m}.html','json':f'san-pham/{r["id"]}-{m}.json','pdf':f'san-pham/{r["id"]}-{m}.pdf'} for m in ['giao-vien','hoc-sinh']}
    return sorted(rows,key=lambda r:expected.index(r['id'])),source

def build(draft=False):
    rows,sources=load(draft);(OUT/'data').mkdir(parents=True,exist_ok=True);(OUT/'san-pham').mkdir(exist_ok=True);(OUT/'thumbnails').mkdir(exist_ok=True);(OUT/'prompts').mkdir(exist_ok=True)
    metadata=[{k:v for k,v in r.items() if k not in ['prompt','fields','showcase']} for r in rows]
    (OUT/'data/catalog.js').write_text('window.NV_CATALOG='+js(metadata)+';\nwindow.NV_CATEGORIES='+js(CATEGORIES)+';\nwindow.NV_FLAGSHIPS='+js(FLAGS)+';\n')
    (OUT/'data/prompts.js').write_text('window.NV_PROMPTS='+js({r['id']:{'prompt':r['prompt'],'fields':r['fields']} for r in rows})+';\n')
    (OUT/'data/showcases.js').write_text('window.NV_SHOWCASES='+js({r['id']:r['showcase'] for r in rows})+';\n')
    (OUT/'data/sources.js').write_text('window.NV_SOURCES='+js(sources)+';\n')
    font=base64.b64encode((ROOT/'docs/assets/fonts/BeVietnamPro-Regular.ttf').read_bytes()).decode()
    font_css="@font-face{font-family:CourseUI;src:url(data:font/ttf;base64,"+font+") format('truetype');font-weight:400;font-display:swap}"
    css=font_css+(OUT/'assets/artifact.css').read_text();runtime='\n'.join((OUT/'assets'/name).read_text() for name in SCRIPTS).replace('</script','<\\/script')
    for r in rows:
        (OUT/'thumbnails'/(r['id']+'.svg')).write_text(svg_thumb(r))
        artifact={k:copy.deepcopy(r[k]) for k in ['id','title','description','work','author','sourceType','sourceText','references','showcase']}
        for mode,label in [('giao-vien','teacher'),('hoc-sinh','student')]:
            payload=artifact if label=='teacher' else student_payload(artifact)
            (OUT/r['artifacts'][mode]['json']).write_text(json.dumps(payload,ensure_ascii=False,indent=2))
            document=f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(r['id']+' · '+r['title'])}</title><style>{css}</style></head><body data-resource="{r['id']}" data-mode="{label}"><div id="artifact-root"></div><script>{runtime}\nwindow.LIT_ARTIFACT={js(payload)};window.LIT_ARTIFACT_MODE={js(label)};window.LitShowcase.mount(document.getElementById('artifact-root'),window.LIT_ARTIFACT,window.LIT_ARTIFACT_MODE);</script></body></html>'''
            (OUT/r['artifacts'][mode]['html']).write_text(document)
    head='''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Không gian sáng tạo học liệu số Ngữ văn</title><meta name="description" content="60 tài nguyên Ngữ văn: sản phẩm tương tác, Master Prompt chuyên biệt, studio tùy chỉnh và hướng dẫn sử dụng trên lớp."><meta name="theme-color" content="#153553"><meta property="og:title" content="Không gian sáng tạo Ngữ văn"><meta property="og:image" content="https://ktzung.github.io/thcs-ai-nghe-an-2026/assets/social-cover.jpg"><link rel="canonical" href="https://ktzung.github.io/thcs-ai-nghe-an-2026/mon-hoc/ngu-van/sang-tao/"><link rel="icon" href="../../../assets/favicon.svg"><link rel="stylesheet" href="../../../assets/style.css"><link rel="stylesheet" href="../../../assets/ui.css?v=ui3-20261128"><link rel="stylesheet" href="assets/literature.css?v=nv3-20261128"><script defer src="../../../assets/ui.js?v=ui3-20261128"></script><script defer src="data/catalog.js?v=nv3-20261128"></script><script defer src="data/prompts.js?v=nv3-20261128"></script><script defer src="data/showcases.js?v=nv3-20261128"></script><script defer src="data/sources.js?v=nv3-20261128"></script><script defer src="assets/prompt-engine.js?v=nv3-20261128"></script><script defer src="assets/gallery.js?v=nv3-20261128"></script></head>'''
    fallback='<noscript><section class="nv-noscript"><h1>Học liệu Ngữ văn</h1><p>Bật JavaScript để tìm và tùy chỉnh prompt. Các sản phẩm HTML/JSON vẫn tải và đọc độc lập:</p><ul>'+''.join(f'<li><a href="{r["artifacts"]["giao-vien"]["html"]}">{E(r["id"]+" · "+r["title"])}</a></li>' for r in rows)+'</ul></section></noscript>'
    (OUT/'index.html').write_text(head+'<body class="literature-app">'+header('../../../','subjects')+'<main id="main"><div id="literature-app"></div>'+fallback+'</main><div id="nv-toast" class="nv-toast" role="status" aria-live="polite"></div>'+footer('../../../')+'</body></html>')
    record={'resources':len(rows),'categories':{p:sum(r['category']==p for r in rows) for p,_,_ in CATEGORIES},'flagships':[r['id'] for r in rows if r['flagship']],'rendererTypes':sorted(set(r['showcase']['type'] for r in rows)),'sourcePolicy':'verified paraphrase or explicitly authored text; proposed grade labels','api':False}
    tmp=ROOT/'.build/literature';tmp.mkdir(parents=True,exist_ok=True);(tmp/'build-manifest.json').write_text(json.dumps(record,ensure_ascii=False,indent=2));(tmp/'resources.json').write_text(json.dumps(rows,ensure_ascii=False))
    from integrate_literature_lab import integrate
    integrate()
    print(json.dumps(record,ensure_ascii=False))
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--draft',action='store_true');build(parser.parse_args().draft)

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()
