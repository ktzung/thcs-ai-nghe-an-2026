#!/usr/bin/env python3
"""Compile the multi-subject Creative Studio: data, standalone artifacts, gallery page and site entries."""
import html,json,re,sys,copy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'docs';OUT=D/'studio'
sys.path.insert(0,str(ROOT/'scripts/studio_data'));sys.path.insert(0,str(ROOT/'scripts'))
from subjects import SUBJECTS,CATEGORIES,KIND,INTER,SOURCES
from upgrade_ui import header,footer
import importlib
E=lambda s:html.escape(str(s),quote=True)
V='st2-20261203'
def js(v):return json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
def unfrom(o):
    if isinstance(o,dict):return {('from' if k=='from_' else k):unfrom(v) for k,v in o.items()}
    if isinstance(o,list):return [unfrom(x) for x in o]
    return o
REQ=['id','t','en','g','topic','lv','min','stage','cog','prob','diff','reuse','obj','pre','mis','dfc','ped','evid','dom','concept','struct','visual','interact','out','cons','chk','refine','vars','before','during','after','var3','lim','show']
def load():
    rows=[];meta=[]
    for s in SUBJECTS:
        base=s['slug'].replace('-','_');pool=[]
        for pref,tier in [('s_','essential'),('c_','creative'),('a_','advanced')]:
            try:mod=importlib.import_module(pref+base)
            except ModuleNotFoundError:continue
            pool+=[(tier,x) for x in mod.RES]
        for tier,r in pool:
            r=copy.deepcopy(r);miss=[k for k in REQ if k not in r];assert not miss,(s['slug'],r.get('id'),miss)
            cat=r['id'][:3];assert cat in [c[0] for c in CATEGORIES],r['id']
            show=unfrom(r['show']);t=show['type'];assert t in KIND,r['id']
            assert len(r['obj'])>=3 and len(r['var3'])>=3 and len(r['chk'])>=2,r['id']
            if t=='rubric':assert sum(c['weight'] for c in show['criteria'])==100,r['id']
            if t=='matrix':assert all(o['id'] in show['scores'] and all(c['id'] in show['scores'][o['id']] for c in show['criteria']) for o in show['options']),r['id']
            if t=='sort':assert {i['bin'] for i in show['items']}<= {b['id'] for b in show['bins']},r['id']
            if t=='predict':assert all(0<=q['answer']<len(q['options']) for q in show['questions']),r['id']
            if t=='branch':
                nodes=show['nodes'];assert show['start'] in nodes
                for k,n in nodes.items():
                    for c in n.get('choices',[]):assert c['next'] in nodes,(r['id'],k,c['next'])
            full=f"{s['slug']}.{r['id']}"
            r['show']=show;r['tier']=tier;r['uid']=full;r['slug']=s['slug'];r['category']=cat;r['type']=t;r['kind']=KIND[t];r['interaction']=INTER[t]
            r['categoryTitle']=next(c[1] for c in CATEGORIES if c[0]==cat);r['flag']=bool(r.get('flag'))
            r['tools']='Trình duyệt web trên điện thoại, máy tính bảng hoặc máy tính'+('; cần loa hoặc tai nghe' if t=='sequencer' else '')
            r['src']=list(dict.fromkeys(s['src']+r.get('src',[])));r['thumb']=f'thumbnails/{full}.jpg'
            r['status']='Đã triển khai: sản phẩm tương tác chạy được, chưa kiểm chứng với học sinh'
            rows.append(r)
    ids=[r['uid'] for r in rows];assert len(ids)==len(set(ids)),'duplicate ids'
    return rows
def meta_of(r):
    keys=['uid','tier','slug','id','t','en','category','categoryTitle','g','topic','type','kind','interaction','lv','min','stage','cog','prob','flag','tools','thumb']
    m={k:r[k] for k in keys};m['title']=m.pop('t');return m
def full_of(r):
    o={k:v for k,v in r.items() if k not in ['thumb']}
    o['title']=o.pop('t');o['sources']=[SOURCES[k] for k in r['src']];return o
def standalone(r,subj):
    aim=r['obj'][0]
    return f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(r['t'])} · {E(subj['name'])} · Studio học liệu</title><meta name="robots" content="noindex"><link rel="stylesheet" href="../../assets/ui.css?v={V}"><link rel="stylesheet" href="../assets/studio.css?v={V}"></head><body class="st-standalone" style="--accent:{subj['accent']};--soft:{subj['soft']};--deep:{subj['deep']}"><header><p class="eyebrow" style="margin:0;color:var(--accent);font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:.8rem">{E(subj['name'])} · {E(r['categoryTitle'])} · {E(r['uid'])}</p><h1>{E(r['t'])}</h1><p class="st-aim">Mục tiêu: {E(aim)}</p></header><main id="sx-root" class="sx" aria-label="Sản phẩm tương tác"></main><footer><p><b>Nguồn và giới hạn:</b> {E(r['lim'])}</p><p>Học liệu mẫu chạy hoàn toàn trên trình duyệt, không gọi dịch vụ AI và không gửi dữ liệu. Giáo viên cần thẩm định kiến thức, mục tiêu và điều kiện lớp học trước khi dùng. <a href="../index.html#/r/{E(r['uid'])}">Xem Master Prompt và hướng dẫn lớp học</a>.</p></footer><script src="../assets/engine.js?v={V}"></script><script src="../assets/engine-lab.js?v={V}"></script><script>StudioEngine.mount(document.getElementById('sx-root'),{js(r['show'])});</script></body></html>'''
def build():
    rows=load();(OUT/'data').mkdir(parents=True,exist_ok=True);(OUT/'san-pham').mkdir(exist_ok=True);(OUT/'thumbnails').mkdir(exist_ok=True)
    subjects=[]
    for s in SUBJECTS:
        n=sum(1 for r in rows if r['slug']==s['slug']);subjects.append({**{k:s[k] for k in ['slug','name','studio','style','accent','soft','deep','tagline','lead','thinking','role','qa']},'count':n,'sources':[SOURCES[k] for k in s['src']]})
    (OUT/'data/catalog.js').write_text('window.STUDIO={subjects:'+js(subjects)+',categories:'+js([[a,b,c] for a,b,c in CATEGORIES])+',resources:'+js([meta_of(r) for r in rows])+'};\n')
    for s in SUBJECTS:
        part={r['uid']:full_of(r) for r in rows if r['slug']==s['slug']}
        (OUT/f"data/r-{s['slug']}.js").write_text('window.STUDIO_RES=window.STUDIO_RES||{};Object.assign(window.STUDIO_RES,'+js(part)+');\n')
    by={s['slug']:s for s in SUBJECTS}
    for r in rows:(OUT/'san-pham'/(r['uid']+'.html')).write_text(standalone(r,by[r['slug']]))
    head=f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Studio học liệu sáng tạo theo môn · Sư phạm số THCS</title><meta name="description" content="{len(rows)} học liệu tương tác theo {len(SUBJECTS)} môn: mô phỏng, dòng thời gian, tình huống, trò chơi và phiếu đánh giá, kèm Master Prompt chuyên biệt, Prompt Builder và hướng dẫn tổ chức lớp học."><meta name="theme-color" content="#153553"><link rel="canonical" href="https://ktzung.github.io/thcs-ai-nghe-an-2026/studio/"><link rel="icon" href="../assets/favicon.svg"><link rel="stylesheet" href="../assets/style.css"><link rel="stylesheet" href="../assets/ui.css?v={V}"><link rel="stylesheet" href="assets/studio.css?v={V}"><script defer src="../assets/ui.js?v={V}"></script><script defer src="data/catalog.js?v={V}"></script><script defer src="assets/engine.js?v={V}"></script><script defer src="assets/engine-lab.js?v={V}"></script><script defer src="assets/app.js?v={V}"></script></head>'''
    fallback='<noscript><section class="st-noscript"><h1>Studio học liệu sáng tạo</h1><p>Bật JavaScript để xem thư viện và tùy chỉnh Prompt. Các sản phẩm vẫn mở độc lập:</p><ul>'+''.join(f'<li><a href="san-pham/{E(r["uid"])}.html">{E(by[r["slug"]]["name"])} · {E(r["t"])}</a></li>' for r in rows)+'</ul></section></noscript>'
    (OUT/'index.html').write_text(head+'<body>'+header('../','resources')+'<main id="main"><div id="studio-app" class="st-app" aria-live="polite"></div>'+fallback+'</main><div id="st-toast" class="st-toast" role="status" aria-live="polite" hidden></div>'+footer('../')+'</body></html>')
    tmp=ROOT/'.build/studio';tmp.mkdir(parents=True,exist_ok=True)
    (tmp/'resources.json').write_text(json.dumps([{'uid':r['uid'],'file':f'san-pham/{r["uid"]}.html','thumb':r['thumb'],'type':r['type']} for r in rows],ensure_ascii=False,indent=1))
    integrate(rows)
    rec={'resources':len(rows),'subjects':len(SUBJECTS),'tiers':{t:sum(1 for r in rows if r['tier']==t) for t in ['essential','creative','advanced']},'perSubject':{s['slug']:sum(1 for r in rows if r['slug']==s['slug']) for s in SUBJECTS},'types':sorted({r['type'] for r in rows}),'api':False}
    (tmp/'build-manifest.json').write_text(json.dumps(rec,ensure_ascii=False,indent=1));print(json.dumps(rec,ensure_ascii=False))
def integrate(rows):
    marker='STUDIO-ENTRY';n=len(rows)
    card=lambda href,title,text,btn:f'<!--{marker}:START--><aside class="visual-entry wrap"><div><p class="eyebrow">STUDIO HỌC LIỆU SÁNG TẠO</p><h2>{title}</h2><p>{text}</p></div><a class="button primary sh-button" href="{href}">{btn}</a></aside><!--{marker}:END-->'
    p=D/'hoc-lieu.html';s=p.read_text();s=re.sub(r'<!--'+marker+r':START-->.*?<!--'+marker+r':END-->','',s,flags=re.S);s=s.replace('<div data-library-area="find">',card('studio/',f'{n} học liệu tương tác cho {len(SUBJECTS)} môn.','Mô phỏng, dòng thời gian, tình huống, trò chơi và phiếu đánh giá; mỗi sản phẩm có Master Prompt, Prompt Builder và hướng dẫn tổ chức lớp.','Mở Studio học liệu')+'<div data-library-area="find">',1);p.write_text(s)
    p=D/'index.html';s=p.read_text();s=re.sub(r'<!--'+marker+r':START-->.*?<!--'+marker+r':END-->','',s,flags=re.S);s=s.replace('</main>',card('studio/',f'Studio học liệu: {n} sản phẩm cho {len(SUBJECTS)} môn.','Xem, thử và tạo biến thể bằng Master Prompt chuyên biệt.','Mở Studio')+'</main>',1);p.write_text(s)
    p=D/'mon-hoc/index.html';s=p.read_text();s=re.sub(r'<!--'+marker+r':START-->.*?<!--'+marker+r':END-->','',s,flags=re.S)
    ent=f'<!--{marker}:START--><aside class="visual-entry"><div><b>Studio học liệu sáng tạo theo môn</b><p>{n} sản phẩm tương tác, Master Prompt và Prompt Builder cho {len(SUBJECTS)} môn.</p></div><a class="sh-button secondary" href="../studio/">Mở Studio</a></aside><!--{marker}:END-->'
    s=s.replace('</section>','</section>'+ent,1);p.write_text(s)
    for sub in SUBJECTS+[dict(slug='ngu-van',name='Ngữ văn')]:
        slug=sub['slug'];p=D/'mon-hoc'/slug/'index.html'
        if not p.exists():continue
        s=p.read_text();s=re.sub(r'<!--'+marker+r':START-->.*?<!--'+marker+r':END-->','',s,flags=re.S)
        if slug=='ngu-van':block=f'<!--{marker}:START--><aside class="visual-entry"><div><b>Studio học liệu sáng tạo Ngữ văn</b><p>60 sản phẩm có Master Prompt, studio tùy chỉnh và hướng dẫn lớp.</p></div><a class="sh-button secondary" href="sang-tao/">Mở Không gian sáng tạo Ngữ văn</a></aside><!--{marker}:END-->'
        else:
            c=sum(1 for r in rows if r['slug']==slug);block=f'<!--{marker}:START--><aside class="visual-entry"><div><b>Studio học liệu {E(sub["name"])}</b><p>{c} sản phẩm tương tác, Master Prompt chuyên biệt và hướng dẫn lớp học.</p></div><a class="sh-button secondary" href="../../studio/#/mon/{slug}">Mở Studio môn này</a></aside><!--{marker}:END-->'
        s=s.replace('<section class="subject-sources"',block+'<section class="subject-sources"',1) if '<section class="subject-sources"' in s else s.replace('</main>',block+'</main>',1)
        if 'visual-entry.css' not in s:s=s.replace('</head>','<link rel="stylesheet" href="../../assets/visual-entry.css?v=20261203"></head>')
        p.write_text(s)
    p=D/'sitemap.xml';s=p.read_text();url='https://ktzung.github.io/thcs-ai-nghe-an-2026/studio/'
    if url not in s:s=s.replace('</urlset>','<url><loc>'+url+'</loc></url></urlset>')
    p.write_text(s)
if __name__=='__main__':build()

# Instructor policy: keep web resources online and omit offline copies.
if __name__ == "__main__":
    from enforce_online_only import enforce
    enforce()
