#!/usr/bin/env python3
"""Publish browser readers of native course resources without file-export controls."""
import html,json,subprocess,tempfile,hashlib,re,os,shutil
from pathlib import Path
from PIL import Image
from pypdf import PdfReader
from openpyxl import load_workbook
from promote_web_slides import assignment,replace_assignment
R=Path(__file__).resolve().parents[1];D=R/'docs';E=lambda s:html.escape(str('' if s is None else s),quote=True)
POPPLER=os.environ.get('PDFTOPPM') or shutil.which('pdftoppm') or '/Users/ktdung/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/pdftoppm'
CSS='''body{margin:0;background:#edf4f6;color:#17334d;font:16px/1.65 system-ui,sans-serif}header,main{max-width:1100px;margin:auto;padding:20px}header a{color:#12685f}h1{font-size:clamp(1.5rem,4vw,2.2rem)}.toolbar{position:sticky;top:0;z-index:2;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#fff;padding:12px;border-radius:12px;box-shadow:0 2px 12px #18334d18}button,select,input,textarea{font:inherit;padding:8px;border:1px solid #a5b8c1;border-radius:6px}button{cursor:pointer;background:#fff;color:#17334d}button:disabled{opacity:.45}label{display:inline-flex;gap:8px;align-items:center}.page{margin:24px 0}.page img{display:block;width:100%;height:auto;background:white;box-shadow:0 2px 12px #18334d18}.text{white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:24px}textarea{box-sizing:border-box;width:100%;min-height:130px;background:white}.table-wrap{overflow:auto;background:white;margin:20px 0}table{border-collapse:collapse;font-size:1rem;min-width:100%;white-space:pre-wrap}th,td{border:1px solid #d6e0e5;padding:10px;min-width:90px;vertical-align:top}th{background:#e8f2f1}code{white-space:pre-wrap}.note{color:#425a6a}.empty{padding:24px;background:white}[hidden]{display:none!important}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #007d72;outline-offset:3px}'''
JS='''(()=>{const pages=[...document.querySelectorAll('[data-page]')],select=document.querySelector('#page'),status=document.querySelector('#status');let current=0;function show(i){current=Math.max(0,Math.min(pages.length-1,i));pages.forEach((p,n)=>p.hidden=n!==current);select.value=current;document.querySelector('#prev').disabled=current===0;document.querySelector('#next').disabled=current===pages.length-1;status.textContent='Trang '+(current+1)+' / '+pages.length;}if(select){select.onchange=()=>show(+select.value);document.querySelector('#prev').onclick=()=>show(current-1);document.querySelector('#next').onclick=()=>show(current+1);document.querySelector('#mode').onchange=e=>pages.forEach(p=>{p.querySelector('img').hidden=e.target.value==='text';p.querySelector('.text').hidden=e.target.value!=='text';});document.querySelector('#search').oninput=e=>{const q=e.target.value.toLocaleLowerCase('vi').trim(),matches=pages.map((p,i)=>p.textContent.toLocaleLowerCase('vi').includes(q)?i:-1).filter(i=>i>=0);[...select.options].forEach((o,i)=>o.disabled=!!q&&!matches.includes(i));if(matches.length)show(matches[0]);status.textContent=q?(matches.length+' trang khớp từ khóa'):'Trang '+(current+1)+' / '+pages.length;};show(0);}const sheet=document.querySelector('#sheet');if(sheet)sheet.onchange=()=>document.querySelectorAll('[data-sheet]').forEach((s,i)=>s.hidden=i!==+sheet.value);const notes=document.querySelector('#notes');try{notes.value=localStorage.getItem('reader-note:'+location.pathname)||'';}catch{}notes.oninput=()=>{try{localStorage.setItem('reader-note:'+location.pathname,notes.value);document.querySelector('#note-status').textContent='Đã lưu ghi chú trên trình duyệt này.';}catch{document.querySelector('#note-status').textContent='Trình duyệt không cho lưu nháp. Giữ trang đang mở để tiếp tục ghi chú.';}};})();'''
def page(title,desc,body):return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+'</title><link rel="stylesheet" href="../reader.css"><script defer src="../reader.js"></script></head><body><header><a href="../../../hoc-lieu.html">Kho học liệu</a><h1>'+E(title)+'</h1><p>'+E(desc)+'</p></header><main>'+body+'<section><h2>Ghi chú thực hành</h2><label for="notes">Nhận xét, điều chỉnh cho lớp học của thầy cô</label><textarea id="notes" aria-describedby="note-status"></textarea><p id="note-status" role="status" class="note">Ghi chú chỉ lưu trong trình duyệt đang dùng.</p></section></main></body></html>'
def build():
 cat=D/'data/catalog.js';s=cat.read_text();rs=assignment(s,'COURSE_RESOURCES')[0];out=D/'resources/readers';out.mkdir(parents=True,exist_ok=True);(out/'reader.css').write_text(CSS);(out/'reader.js').write_text(JS);result=[]
 for source in json.loads((R/'scripts/resource_readers.json').read_text()):
  r=next((item for item in rs if item['id']==source['id']),None)
  if r is None:r={k:v for k,v in source.items() if k!='source'};rs.append(r)
  src=D/source['source'];dest=out/r['id'];dest.mkdir(exist_ok=True)
  digest=hashlib.sha256(src.read_bytes()).hexdigest()
  old=(dest/'index.html').read_text() if (dest/'index.html').exists() else ''
  if src.suffix=='.pdf':
   pdf=PdfReader(src);blocks=[]
   if len(list(dest.glob('page-*.webp')))!=len(pdf.pages) or ('content="'+digest+'"') not in old:
    with tempfile.TemporaryDirectory() as tmp:
     subprocess.run([POPPLER,'-scale-to','1500','-png',str(src),tmp+'/page'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
     for f in Path(tmp).glob('page-*.png'):
      n=int(f.stem.split('-')[-1]);Image.open(f).convert('RGB').save(dest/f'page-{n}.webp',quality=78)
   for i,p in enumerate(pdf.pages,1):
    pdf_text='\n'.join(line.rstrip() for line in (p.extract_text() or '').splitlines())
    width,height=Image.open(dest/f'page-{i}.webp').size
    blocks.append(f'<section class="page" data-page {"hidden" if i>1 else ""} aria-label="Trang {i}"><img src="page-{i}.webp" alt="Trang {i} của {E(r["title"])}" width="{width}" height="{height}" loading="lazy"><div class="text" hidden>{E(pdf_text)}</div></section>')
   body='<nav class="toolbar" aria-label="Điều khiển tài liệu"><button id="prev">Trang trước</button><label>Trang<select id="page">'+''.join(f'<option value="{i-1}">{i}</option>' for i in range(1,len(pdf.pages)+1))+'</select></label><button id="next">Trang sau</button><label>Cách xem<select id="mode"><option value="image">Bản trình bày</option><option value="text">Văn bản</option></select></label><label>Tìm nội dung<input id="search" type="search"></label><span id="status" role="status"></span></nav>'+''.join(blocks)
   count=len(pdf.pages)
  else:
   wb=load_workbook(src,read_only=True,data_only=False);blocks=[]
   for n,ws in enumerate(wb):
    rows=list(ws.values);table='<thead><tr><th scope="col">Dòng</th>'+''.join(f'<th scope="col">{E(chr(65+i))}</th>' for i in range(max((len(row) for row in rows),default=0)))+'</tr></thead><tbody>'
    for i,row in enumerate(rows,1):table+='<tr><th scope="row">'+str(i)+'</th>'+''.join('<td>'+('<code>'+E(v)+'</code>' if isinstance(v,str) and v.startswith('=') else E(v))+'</td>' for v in row)+'</tr>'
    blocks.append(f'<section data-sheet {"hidden" if n else ""}><h2>{E(ws.title)}</h2><div class="table-wrap"><table>{table}</tbody></table></div></section>')
   body='<nav class="toolbar"><label>Bảng tính<select id="sheet">'+''.join(f'<option value="{i}">{E(ws.title)}</option>' for i,ws in enumerate(wb))+'</select></label></nav><p class="note">Bảng mẫu để đọc và đối chiếu. Dữ liệu minh họa; các ô công thức hiển thị mã để tham khảo. Ghi nội dung vận dụng tại ô ghi chú bên dưới.</p>'+''.join(blocks);count=len(wb.sheetnames);wb.close()
  rendered=page(r['title'],r['description'].replace('Tệp Excel có thể tải về và điều chỉnh;','Bảng mẫu đọc trực tuyến;'),body).replace('</head>','<meta name="resource-source-sha256" content="'+digest+'"></head>',1)
  (dest/'index.html').write_text(rendered)
  r['links']=[{'label':'Xem trên Web','href':f'resources/readers/{r["id"]}/','bytes':0}];r['description']=r['description'].replace('Tệp Excel có thể tải về và điều chỉnh;','Bảng mẫu xem trực tuyến;');result.append({'id':r['id'],'parts':count})
 cat.write_text(replace_assignment(s,'COURSE_RESOURCES',rs));print(json.dumps(result,ensure_ascii=False))
if __name__=='__main__':
 build()
 from enforce_online_only import enforce
 enforce()
