#!/usr/bin/env python3
"""Audit rendered learner pages and dynamically inserted export controls."""
import json,subprocess,os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'.build/full-audit';OUT.mkdir(parents=True,exist_ok=True)
BIN='/Users/ktdung/.npm-global/bin/agent-browser';SESSION=os.environ.get('ONLINE_QA_SESSION','full-audit-c63603f98c5e');BASE=os.environ.get('ONLINE_QA_BASE','http://127.0.0.1:8826/')
def call(*a,input=None):return subprocess.run([BIN,'--session',SESSION,*a],input=input,text=True,capture_output=True,check=True).stdout
def js(code):return json.loads(call('eval','--stdin',input=code))
SCAN=r'''doc=>{const w=doc.defaultView,norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().trim(),visible=e=>!e.closest('[hidden]')&&w.getComputedStyle(e).display!=='none'&&w.getComputedStyle(e).visibility!=='hidden'&&!!e.getClientRects().length;return [...doc.querySelectorAll('a,button,summary')].filter(visible).filter(e=>!e.closest('[data-instructor-statistics]')).filter(e=>e.hasAttribute('download')||/\.(zip|pptx?|pdf|docx?|xlsx?|md|txt|json|csv)(?:[?#]|$)/i.test(e.getAttribute('href')||'')||(/^(tải|xuất|download|export|print)(?:\s|\/|$)/.test(e.textContent.toLowerCase().trim())&&!/^tải lại(?:\s|$)/.test(e.textContent.toLowerCase().trim()))||/^(in|mo ban in)(?:\s|\/|$)|^luu\b.*\b(pdf|txt|json|csv|html|svg|tex)\b/.test(norm(e.textContent||e.getAttribute('aria-label')))).map(e=>({text:e.textContent.trim().slice(0,100),href:e.getAttribute('href'),id:e.id}));}'''
paths=[p.relative_to(ROOT/'docs').as_posix() for p in (ROOT/'docs').rglob('*.html') if p.name!='khao-sat-ngoai-tuyen.html']
call('open',BASE+'hoc-lieu.html');results=[]
for i in range(0,len(paths),16):
 chunk=paths[i:i+16]
 code='''async()=>{const paths=PATHS,results=[];const scan=SCAN;let cursor=0;await Promise.all(Array.from({length:4},async()=>{while(cursor<paths.length){const path=paths[cursor++],frame=document.createElement('iframe');frame.style.cssText='position:absolute;left:-2200px;top:0;width:1280px;height:900px';document.body.append(frame);let loaded=false;await new Promise(resolve=>{frame.onload=()=>{loaded=true;resolve();};frame.src=BASE+path;setTimeout(resolve,12000);});await new Promise(r=>setTimeout(r,160));try{const doc=frame.contentDocument;results.push({path,loaded,policy:!!frame.contentWindow.LearningSharing||path.startsWith('bai-giang/'),leaks:scan(doc)});}catch(e){results.push({path,error:String(e)});}frame.remove();}}));return results;}'''.replace('PATHS',json.dumps(chunk)).replace('SCAN',SCAN).replace('BASE',json.dumps(BASE))
 results+=js('('+code+')()');print(json.dumps({'scanned':len(results),'total':len(paths)},ensure_ascii=False),flush=True)
report={'pages':len(results),'failed':[r for r in results if r.get('error') or not r.get('loaded') or not r.get('policy') or r.get('leaks')], 'results':results}
(OUT/'all-pages.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in report.items() if k!='results'},ensure_ascii=False))
if report['failed']:raise SystemExit(1)
