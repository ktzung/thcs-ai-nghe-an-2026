#!/usr/bin/env python3
"""Exercise the visual gallery, models and portable outputs through agent-browser."""
import json,os,subprocess,sys
from pathlib import Path
from visual_content import SAMPLES
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'.build/visual-web';OUT.mkdir(parents=True,exist_ok=True)
BIN='/Users/ktdung/.npm-global/bin/agent-browser';SESSION=os.environ.get('VISUAL_QA_SESSION','visual-web-f77aea8d6434');BASE=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8768/'
checks=0

def call(*args,input=None):
 r=subprocess.run([BIN,'--session',SESSION,*args],input=input,text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True)
 return r.stdout

def js(code):
 text=call('eval','--stdin',input=code).strip()
 return json.loads(text)

def test(condition,detail):
 global checks
 assert condition,detail;checks+=1

call('set','viewport','1280','900');call('open',BASE+'truc-quan/');call('snapshot','-i')
test(js('document.querySelectorAll(".visual-card").length')==21,'gallery count')
call('select','#visual-level','Mầm non');test(js('document.querySelectorAll(".visual-card").length')==3,'level filtering')
call('select','#visual-level','');call('fill','#visual-search','khong-tu-khoa-nao');test(js('!document.getElementById("visual-empty").hidden'),'empty search')
call('click','#clear-search');call('wait','--fn','document.querySelectorAll(".visual-card").length === 21');test(js('document.querySelectorAll(".visual-card").length')==21,'reset filters')
for width in [1280,390]:
 call('set','viewport',str(width),'900')
 for c in SAMPLES:
  call('open',BASE+'truc-quan/#'+c['id']);call('wait','--fn','document.getElementById("sample-title")?.textContent === '+json.dumps(c['title'],ensure_ascii=False));call('snapshot','-i')
  data=js('JSON.stringify({title:document.getElementById("sample-title").textContent,summary:document.querySelector("#interactive-model .vm-summary").textContent,svg:document.querySelectorAll("#interactive-model svg").length,overflow:document.documentElement.scrollWidth>innerWidth+1,controls:document.querySelectorAll("#interactive-model [data-key]").length})')
  if isinstance(data,str):data=json.loads(data)
  test(data['title']==c['title'] and len(data['summary'])>12 and data['svg']==1 and data['controls']>0,(width,c['id'],data))
  test(not data['overflow'],('overflow',width,c['id']))
  if width==1280 and not os.environ.get('SKIP_SCREENSHOTS'):
   call('screenshot','#interactive-model .vm-svg',str(OUT/(c['id']+'.png')))
# Actual UI persistence, tabs, prompt provenance, and reset-to-export behavior.
call('open',BASE+'truc-quan/#phan-so');call('fill','#prediction','Đã kiểm tra hai trạng thái 3/4 và 2/4.');call('check','#self-criteria input');call('open',BASE+'truc-quan/#mach-dien');call('open',BASE+'truc-quan/#phan-so')
test('Đã kiểm tra' in call('get','value','#prediction'),'local note persistence')
call('click','#clear-work');test(call('get','value','#prediction').strip()=='','clear local note')
for name in ['teaching','create','experience']:
 call('scroll','up','10000');call('wait','--fn','scrollY < 10');call('click','#tab-'+name)
 test(js(f'!document.getElementById("pane-{name}").hidden && document.getElementById("tab-{name}").getAttribute("aria-selected")==="true"'),('tab',name))
call('scroll','up','10000');call('wait','--fn','scrollY < 10');call('click','#tab-create');call('fill','#new-title','Đồ thị nhiệt độ mới')
prompt=call('get','value','#prompt-preview');test('ĐÃ ĐỔI ĐỀ BÀI' in prompt and '3/4 là 3' not in prompt,'prompt must not inherit unrelated knowledge')
call('fill','#new-source','Dữ liệu minh họa: 10, 15, 12.');test('Dữ liệu minh họa: 10, 15, 12.' in call('get','value','#prompt-preview'),'custom prompt source')
test(js('document.getElementById("download-prompt").hidden && document.getElementById("download-prompt").disabled'),'prompt file export hidden');test(js('!document.getElementById("copy-prompt").hidden'),'prompt copy available')
call('scroll','up','10000');call('wait','--fn','scrollY < 10');call('click','#tab-experience')
test(js('document.getElementById("download-model").hidden && document.getElementById("download-model").disabled'),'resource HTML download hidden')
test(not (ROOT/'docs/resources/visual-web/Khong_gian_truc_quan_Web.zip').exists(),'offline pack withdrawn')
call('set','viewport','1280','900')
report={'passed':True,'checks':checks,'samples':21,'widths':[390,1280],'resourceDownloadsHidden':True,'offlineZipPublished':False};(OUT/'browser-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
