#!/usr/bin/env python3
"""Build the all-level visual Studio and integrate it with the current Pages website."""
import ast, copy, hashlib, html, importlib, json, math, operator, re, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'docs'; OUT=D/'studio'; V='st4-20261206'
sys.path[:0]=[str(ROOT/'scripts/studio_data'),str(ROOT/'scripts')]
from subjects import SUBJECTS,CATEGORIES,KIND,INTER,SOURCES
from upgrade_ui import header,footer
from promote_web_slides import assignment,replace_assignment
E=lambda s:html.escape(str(s),quote=True)
LEVELS=[{'id':'mn','label':'Mầm non'},{'id':'th','label':'Tiểu học'},{'id':'thcs','label':'THCS'},{'id':'thpt','label':'THPT'}]
REQ=['id','t','en','g','topic','lv','min','stage','cog','prob','diff','reuse','obj','pre','mis','dfc','ped','evid','dom','concept','struct','visual','interact','out','cons','chk','refine','vars','before','during','after','var3','lim','show']
def js(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
def unfrom(value):
    if isinstance(value,dict):return {('from' if k=='from_' else k):unfrom(v) for k,v in value.items()}
    if isinstance(value,list):return [unfrom(v) for v in value]
    return value

def numeric(expr,values):
    """Evaluate only the numeric expression subset used by authored model readouts."""
    ops={ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv,ast.Pow:operator.pow,ast.Mod:operator.mod}
    funcs={'sqrt':math.sqrt,'abs':abs,'min':min,'max':max,'sin':math.sin,'cos':math.cos,'tan':math.tan,'exp':math.exp,'log':math.log,'pow':pow}
    def visit(node):
        if isinstance(node,ast.Constant) and isinstance(node.value,(int,float)):return node.value
        if isinstance(node,ast.Name):return values[node.id]
        if isinstance(node,ast.BinOp) and type(node.op) in ops:return ops[type(node.op)](visit(node.left),visit(node.right))
        if isinstance(node,ast.UnaryOp) and isinstance(node.op,(ast.USub,ast.UAdd)):return (-1 if isinstance(node.op,ast.USub) else 1)*visit(node.operand)
        if isinstance(node,ast.Call) and isinstance(node.func,ast.Name) and node.func.id in funcs:return funcs[node.func.id](*[visit(a) for a in node.args])
        raise ValueError('Unsupported numeric expression')
    result=visit(ast.parse(expr.replace('Math.',''),mode='eval').body)
    if not math.isfinite(result):raise ValueError('Non-finite result')
    return result

def practice_for(r,subject):
    show=r['show']; refs=[]; inputs=[r['topic'],r['pre']]
    if show.get('predict'):inputs.append(show['predict'])
    values={p['id']:p['value'] for p in show.get('params',[])}
    if isinstance(show.get('x'),dict):values[show['x'].get('id','x')]=show['x'].get('value',0)
    if values:inputs.append('Dữ kiện ban đầu: '+', '.join(f'{k} = {v}' for k,v in values.items())+'.')
    if show['type']=='sim':
        for item in show.get('readouts',[]):
            try:refs.append(item['label']+': '+format(numeric(item['expr'],values),'.5g')+(' '+item['unit'] if item.get('unit') else ''))
            except (ValueError,KeyError,ZeroDivisionError,OverflowError,SyntaxError,TypeError):pass
    elif show['type']=='sort':
        bins={b['id']:b['label'] for b in show['bins']}
        refs=[i['text']+' → '+bins[i['bin']]+'. '+i.get('why','') for i in show['items']]
    elif show['type']=='predict':
        refs=[q['q']+'\nTham chiếu: '+q['options'][q['answer']]+'. '+q.get('why','') for q in show['questions']]
    elif show['type']=='cards':refs=[c['front']+' → '+c['back']+'. '+c.get('example','') for c in show['cards']]
    elif show['type']=='steps':refs=[s['title']+': '+s['text'] for s in show['steps']]
    elif show['type']=='timeline':refs=[e['y']+': '+e['title'] for e in sorted(show['events'],key=lambda e:e['sort'])]
    elif show['type']=='diagram':refs=[n['label']+': '+n.get('detail','') for n in show['nodes']]
    elif show['type']=='algo':refs=['Dãy ban đầu: '+', '.join(map(str,show['data'])), 'Dãy tăng dần tham chiếu: '+', '.join(map(str,sorted(show['data']))) ]
    if not refs:refs=[r['dom']]
    return {'input':'\n'.join(inputs),'output':r['evid'],'reference':'\n\n'.join(refs)+'\n\nPhạm vi kiến thức: '+r['dom'],
            'criteria':list(dict.fromkeys(r['chk']+subject['qa']))[:5]}

def load():
    from all_levels import RES as extra
    rows=[]
    for subject in SUBJECTS:
        pool=[]
        for prefix,tier in [('s_','essential'),('c_','creative'),('a_','advanced')]:
            name=prefix+subject['slug'].replace('-','_')
            try:module=importlib.import_module(name)
            except ModuleNotFoundError as err:
                if err.name!=name:raise
                continue
            pool.extend((tier,item) for item in module.RES)
        pool.extend(('essential',item) for item in extra if item['slug']==subject['slug'])
        for tier,item in pool:
            r=copy.deepcopy(item);missing=[key for key in REQ if key not in r]
            assert not missing,(subject['slug'],r.get('id'),missing)
            category=r['id'][:3];assert category in {c[0] for c in CATEGORIES},r['id']
            show=unfrom(r['show']);kind=show['type'];assert kind in KIND,r['id']
            level=r.get('level','thcs');assert level in {'mn','th','thcs','thpt'},r['id']
            if level=='mn':assert not r['g'] and r.get('ageBand'),r['id']
            else:
                lo,hi={'th':(1,5),'thcs':(6,9),'thpt':(10,12)}[level]
                assert r['g'] and all(lo<=grade<=hi for grade in r['g']),r['id']
            assert len(r['obj'])>=3 and len(r['var3'])>=3 and len(r['chk'])>=2,r['id']
            if kind=='rubric':assert sum(c['weight'] for c in show['criteria'])==100,r['id']
            if kind=='matrix':assert all(o['id'] in show['scores'] and all(c['id'] in show['scores'][o['id']] for c in show['criteria']) for o in show['options']),r['id']
            if kind=='sort':assert {i['bin'] for i in show['items']}<={b['id'] for b in show['bins']},r['id']
            if kind=='predict':assert all(0<=q['answer']<len(q['options']) and q.get('why') for q in show['questions']),r['id']
            if kind=='branch':
                assert show['start'] in show['nodes'],r['id']
                assert all(c['next'] in show['nodes'] for n in show['nodes'].values() for c in n.get('choices',[])),r['id']
            r.update(show=show,tier=tier,uid=subject['slug']+'.'+r['id'],slug=subject['slug'],category=category,type=kind,kind=KIND[kind],interaction=INTER[kind],level=level,ageBand=r.get('ageBand',''),subjectLabel=r.get('subjectLabel',subject['name']))
            r['categoryTitle']=next(c[1] for c in CATEGORIES if c[0]==category);r['flag']=bool(r.get('flag'))
            r['tools']='Trình duyệt web trên điện thoại, máy tính bảng hoặc máy tính'+('; cần loa hoặc tai nghe để thử âm thanh' if kind=='sequencer' else '')
            r['src']=r.get('src',['SELF']) if level=='mn' else list(dict.fromkeys(subject['src']+r.get('src',[])))
            r['thumb']='thumbnails/'+r['uid']+'.jpg'
            r['status']='Mẫu tương tác đã biên soạn; giáo viên đối chiếu mục tiêu và điều kiện lớp trước khi dùng.'
            r['practice']=r.get('practice') or practice_for(r,subject)
            assert all(isinstance(r['practice'].get(k),str) and r['practice'][k].strip() for k in ['input','output','reference']),r['uid']
            assert len(r['practice']['criteria'])>=3,r['uid']
            rows.append(r)
    assert len({r['uid'] for r in rows})==len(rows),'Duplicate resource IDs'
    return rows

def meta_of(r):
    keys=['uid','tier','slug','id','en','category','categoryTitle','g','topic','type','kind','interaction','lv','min','stage','cog','prob','flag','tools','thumb','level','ageBand','subjectLabel']
    return {**{k:r[k] for k in keys},'title':r['t']}
def full_of(r):
    result={k:v for k,v in r.items() if k not in ['thumb','t']}
    result.update(title=r['t'],sources=[SOURCES[k] for k in r['src']]);return result

def standalone(r,subject):
    return f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(r['t'])} · {E(r['subjectLabel'])}</title><meta name="robots" content="noindex"><link rel="stylesheet" href="../../assets/ui.css?v={V}"><link rel="stylesheet" href="../assets/studio.css?v={V}"></head><body class="st-standalone" style="--accent:{subject['accent']};--soft:{subject['soft']};--deep:{subject['deep']}"><header><p class="eyebrow">{E(r['subjectLabel'])} · {E(next(l['label'] for l in LEVELS if l['id']==r['level']))}</p><h1>{E(r['t'])}</h1><p class="st-aim">Mục tiêu: {E(r['obj'][0])}</p></header><main id="sx-root" class="sx" aria-label="Sản phẩm tương tác"></main><section id="sx-assessment" class="sa-standalone" aria-label="Tự kiểm vận dụng dành cho giáo viên, học viên tập huấn"></section><footer><p><b>Nguồn và giới hạn:</b> {E(r['lim'])}</p><p>Mẫu chạy trong trình duyệt, không gọi dịch vụ AI và không gửi bài thực hành lên máy chủ. <a href="../index.html#/r/{E(r['uid'])}">Mở demo từng bước, prompt và phiếu đối chiếu</a>.</p></footer><script src="../assets/engine.js?v={V}"></script><script src="../assets/engine-lab.js?v={V}"></script><script src="../assets/assessment.js?v={V}"></script><script>StudioEngine.mount(document.getElementById('sx-root'),{js(r['show'])});StudioAssessment.mount(document.getElementById('sx-assessment'),{js(full_of(r))});</script></body></html>'''

def integrate(rows):
    marker='STUDIO-ENTRY';n=len(rows)
    for name in ['hoc-lieu.html','index.html','mon-hoc/index.html']:
        p=D/name;s=p.read_text();s=re.sub(r'<!--'+marker+r':START-->.*?<!--'+marker+r':END-->','',s,flags=re.S);p.write_text(s)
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

def build():
    rows=load();by={s['slug']:s for s in SUBJECTS}
    for name in ['data','san-pham','thumbnails']:(OUT/name).mkdir(parents=True,exist_ok=True)
    subjects=[]
    for s in SUBJECTS:
        subjects.append({**{k:s[k] for k in ['slug','name','studio','style','accent','soft','deep','tagline','lead','thinking','role','qa']},'count':sum(r['slug']==s['slug'] for r in rows),'sources':[SOURCES[k] for k in s['src']]})
    levels=[{**l,'count':sum(r['level']==l['id'] for r in rows)} for l in LEVELS]
    (OUT/'data/catalog.js').write_text('window.STUDIO='+js({'subjects':subjects,'levels':levels,'categories':CATEGORIES,'resources':[meta_of(r) for r in rows]})+';\n')
    for s in SUBJECTS:
        part={r['uid']:full_of(r) for r in rows if r['slug']==s['slug']}
        (OUT/f'data/r-{s["slug"]}.js').write_text('window.STUDIO_RES=window.STUDIO_RES||{};Object.assign(window.STUDIO_RES,'+js(part)+');\n')
    for r in rows:(OUT/'san-pham'/(r['uid']+'.html')).write_text(standalone(r,by[r['slug']]))
    head=f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kho học liệu trực quan · Mầm non đến THPT</title><meta name="description" content="{len(rows)} mẫu học liệu đa môn cho Mầm non, Tiểu học, THCS và THPT: demo từng bước, quy trình, prompt, thực hành và đối chiếu sản phẩm."><meta name="theme-color" content="#153553"><link rel="canonical" href="https://ktzung.github.io/thcs-ai-nghe-an-2026/studio/"><link rel="icon" href="../assets/favicon.svg"><link rel="stylesheet" href="../assets/style.css"><link rel="stylesheet" href="../assets/ui.css?v={V}"><link rel="stylesheet" href="assets/studio.css?v={V}"><script defer src="../assets/ui.js?v={V}"></script><script defer src="data/catalog.js?v={V}"></script><script defer src="assets/engine.js?v={V}"></script><script defer src="assets/engine-lab.js?v={V}"></script><script defer src="assets/workbench.js?v={V}"></script><script defer src="assets/assessment.js?v={V}"></script><script defer src="assets/app.js?v={V}"></script></head>'''
    fallback='<noscript><section class="st-noscript"><h1>Kho học liệu trực quan</h1><p>Bật JavaScript để xem demo và thực hành. Có thể mở riêng các mẫu:</p><ul>'+''.join(f'<li><a href="san-pham/{E(r["uid"])}.html">{E(r["subjectLabel"])} · {E(r["t"])}</a></li>' for r in rows)+'</ul></section></noscript>'
    nav=header('../','studio').replace('THCS · NGHỆ AN 2026','TẬP HUẤN · NGHỆ AN 2026')

    (OUT/'index.html').write_text(head+'<body>'+nav+'<main id="main"><div id="studio-app" class="st-app"></div>'+fallback+'</main><div id="st-toast" class="st-toast" role="status" aria-live="polite" hidden></div>'+footer('../')+'</body></html>')
    temp=ROOT/'.build/studio';temp.mkdir(parents=True,exist_ok=True)
    (temp/'resources.json').write_text(json.dumps([{'uid':r['uid'],'file':'san-pham/'+r['uid']+'.html','thumb':r['thumb'],'type':r['type'],'level':r['level']} for r in rows],ensure_ascii=False,indent=1))
    integrate(rows)
    manifest={'resources':len(rows),'subjects':len(SUBJECTS),'levels':{l['id']:l['count'] for l in levels},'tiers':{t:sum(r['tier']==t for r in rows) for t in ['essential','creative','advanced']},'perSubject':{s['slug']:sum(r['slug']==s['slug'] for r in rows) for s in SUBJECTS},'types':sorted({r['type'] for r in rows}),'api':False}
    (temp/'build-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');print(json.dumps(manifest,ensure_ascii=False))
    from enforce_online_only import enforce
    enforce()
if __name__=='__main__':build()
