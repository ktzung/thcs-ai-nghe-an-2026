import {SCHEMA,LEVELS,validateDataset,validateProfile,validateQuestion,defaultConfig,validateConfig,generatePapers,studentView,splitPoints,importSummary,mergeDataset,validatePaper} from './core.js?v=20261206.1';
const $=s=>document.querySelector(s),KEY='na-question-bank-app-v1',ROOT=$('#question-bank-app');
const fmt=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:2});
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
const uid=()=>crypto.randomUUID(),now=()=>new Date().toISOString();
let state,bankPage=0,generated=[],selected=0,kind='student',historyPaper=null,pendingImport=null,editingId=null,exportBusy=false,rawRecovery=null;
function node(tag,attrs={},children=[]){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='text')e.textContent=v;else if(k==='class')e.className=v;else if(k==='click')e.addEventListener('click',v);else if(v!==undefined)e.setAttribute(k,String(v));}for(const c of children)e.append(typeof c==='string'?document.createTextNode(c):c);return e;}
function message(t,error=false){$('#status').textContent=t;$('#status').className=error?'error':'success';}
function persist(){
 try{
  if(rawRecovery)throw Error('Dữ liệu lưu cũ chưa đọc được nên ứng dụng chưa ghi đè. Sao lưu bản dữ liệu gốc, rồi nhập lại tệp hợp lệ.');
  localStorage.setItem(KEY,JSON.stringify(state));$('#storage-status').replaceChildren(node('span',{text:'Đã lưu dữ liệu trên trình duyệt này.'}));$('#storage-status').className='storage-ok';return true;
 }catch(e){
  $('#storage-status').className='error';$('#storage-status').replaceChildren(node('span',{text:(rawRecovery?e.message:'Chưa lưu được: trình duyệt đang chặn hoặc hết dung lượng. Phần đang mở vẫn còn trong phiên này; hãy sao lưu JSON trước khi đóng trang.')}));
  if(rawRecovery)$('#storage-status').append(node('button',{'data-user-output':'',text:'Sao lưu dữ liệu gốc',click:()=>download(new TextEncoder().encode(rawRecovery),'du-lieu-goc-can-khoi-phuc.json','application/json')}));
  return false;
 }
}
function currentProfile(){return state.profiles.find(p=>p.id===state.selectedProfileId)||state.profiles[0];}
function activate(view){
 document.querySelectorAll('.view').forEach(e=>e.hidden=e.id!=='view-'+view);
 document.querySelectorAll('[data-view]').forEach(e=>{if(e.dataset.view===view)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current');});
 if(view==='history')renderHistory();
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>activate(b.dataset.view)));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.close).close()));
function selectOptions(select,items,value){select.replaceChildren(...items.map(x=>node('option',{value:x.id,text:x.title})));select.value=value;}
function renderProfiles(){
 selectOptions($('#profile-select'),state.profiles,state.selectedProfileId);
 selectOptions($('#filter-topic'),[{id:'',title:'Tất cả chủ đề'},...currentProfile().topics],'');
 renderMetrics();renderBank();fillConfig(state.configs[currentProfile().id]||defaultConfig(currentProfile()));
}
function renderMetrics(){
 const list=state.questions.filter(q=>q.profileId===currentProfile().id&&!q.archived),ready=list.filter(q=>q.reviewStatus==='reviewed');
 $('#metrics').replaceChildren(...[[list.length,'Câu đang dùng'],[ready.length,'Câu đã duyệt'],[ready.filter(q=>q.type==='TN').length,'Trắc nghiệm đã duyệt'],[ready.filter(q=>q.type==='TL').length,'Tự luận đã duyệt']].map(([n,t])=>node('div',{},[node('strong',{text:n}),node('span',{text:t})])));
}
function renderBank(){
 const search=normalize($('#search').value.trim()),topic=$('#filter-topic').value,type=$('#filter-type').value,level=$('#filter-level').value,filter=$('#filter-state').value;
 const rows=state.questions.filter(q=>q.profileId===currentProfile().id&&(!search||normalize(q.id+' '+q.text).includes(search))&&(!topic||topic===q.topicId)&&(!type||type===q.type)&&(!level||level===q.level)&&(filter==='all'||(filter==='archived'?q.archived:!q.archived&&(filter!=='draft'||q.reviewStatus==='draft'))));
 const pages=Math.max(1,Math.ceil(rows.length/15));bankPage=Math.min(bankPage,pages-1);
 $('#bank-count').textContent=rows.length+' câu phù hợp bộ lọc; '+state.profiles.length+' kho môn/lớp trên thiết bị.';
 $('#bank-rows').replaceChildren(...rows.slice(bankPage*15,(bankPage+1)*15).map(q=>{
  const tools=node('td',{},[node('button',{text:'Xem / sửa','aria-label':'Xem hoặc sửa '+q.id,click:()=>openQuestion(q.id)}),node('button',{text:q.archived?'Khôi phục':'Lưu trữ',click:()=>{q.archived=!q.archived;q.revision++;q.updatedAt=now();const saved=persist();refreshBank();message((q.archived?'Đã lưu trữ ':'Đã khôi phục ')+q.id+(saved?'.':' trong phiên đang mở; chưa xác nhận lưu.'));}})]);
  return node('tr',{},[node('td',{},[node('strong',{text:q.text.length>160?q.text.slice(0,160)+'…':q.text}),node('small',{text:q.id+' / v'+q.revision})]),node('td',{text:currentProfile().topics.find(t=>t.id===q.topicId)?.title||q.topicId}),node('td',{text:q.type+' / '+q.level}),node('td',{text:q.archived?'Lưu trữ':q.reviewStatus==='reviewed'?'Đã duyệt':'Nháp'}),tools]);
 }));
 if(!rows.length)$('#bank-rows').append(node('tr',{},[node('td',{colspan:5,text:'Chưa có câu phù hợp. Thêm câu mới hoặc điều chỉnh bộ lọc.'})]));
 $('#bank-page').textContent='Trang '+(bankPage+1)+'/'+pages;$('#bank-prev').disabled=bankPage===0;$('#bank-next').disabled=bankPage+1>=pages;
}
function refreshBank(){renderMetrics();renderBank();updateAvailable();}
for(const id of ['search','filter-topic','filter-type','filter-level','filter-state'])$('#'+id).addEventListener(id==='search'?'input':'change',()=>{bankPage=0;renderBank();});
$('#bank-prev').onclick=()=>{bankPage--;renderBank();};$('#bank-next').onclick=()=>{bankPage++;renderBank();};
$('#profile-select').onchange=()=>{state.selectedProfileId=$('#profile-select').value;bankPage=0;generated=[];$('#generated').hidden=true;persist();renderProfiles();};
$('#add-profile').onclick=()=>{$('#profile-form').reset();$('#profile-error').textContent='';$('#profile-dialog').showModal();};
$('#profile-form').onsubmit=e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
 try{
  if(state.profiles.length>=100)throw Error('Bản thực hành nhận tối đa 100 môn/lớp.');
  const id='custom-'+uid(),p=validateProfile({id,subject:d.subject,level:d.level,grade:d.grade,title:d.title,topics:String(d.topics).split('\n').map(t=>t.trim()).filter(Boolean).map((t,i)=>({id:id+'-t'+(i+1),title:t}))});
  state.profiles.push(p);state.selectedProfileId=p.id;const saved=persist();renderProfiles();$('#profile-dialog').close();activate('bank');message('Đã tạo kho '+p.title+'. Thêm câu hoặc nhập ngân hàng JSON.'+(saved?'':' Chưa lưu được vào thiết bị.'));
 }catch(error){$('#profile-error').textContent=error.message;}
};
function toggleQuestionFields(){const tn=$('#question-form [name=type]').value==='TN';$('#tn-fields').hidden=!tn;$('#tl-fields').hidden=tn;}
$('#question-form [name=type]').onchange=toggleQuestionFields;
function openQuestion(id=null){
 editingId=id;const q=state.questions.find(q=>q.id===id),f=$('#question-form');f.reset();$('#question-error').textContent='';
 selectOptions(f.elements.topicId,currentProfile().topics,q?.topicId||currentProfile().topics[0].id);
 const values=q||{id:'q-'+uid(),type:'TN',level:'NB',text:'',correctIndex:0,answer:'',explanation:'',source:'Tự biên soạn; cần giáo viên rà soát trước khi duyệt.',reviewStatus:'draft'};
 for(const[name,value]of Object.entries(values))if(f.elements.namedItem(name)&&typeof value!=='object')f.elements.namedItem(name).value=value??'';
 for(let i=0;i<4;i++)f.elements.namedItem('option'+i).value=q?.options?.[i]||'';
 f.elements.rubric.value=q?.rubric?.map(r=>r.criterion+' | '+r.weight).join('\n')||'Lập luận / cách thực hiện | 1\nKết quả | 1\nGiải thích, kiểm tra | 1';
 $('#question-heading').textContent=q?'Xem / sửa câu hỏi':'Thêm câu hỏi';toggleQuestionFields();$('#question-dialog').showModal();
}
$('#add-question').onclick=()=>openQuestion();
$('#question-form').onsubmit=e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target)),old=state.questions.find(q=>q.id===editingId);
 try{
  const rubric=d.type==='TL'?String(d.rubric).split('\n').filter(s=>s.trim()).map(line=>{const index=line.lastIndexOf('|');if(index<1)throw Error('Mỗi dòng rubric cần tiêu chí | trọng số.');return {criterion:line.slice(0,index).trim(),weight:Number(line.slice(index+1).trim())};}):[];
  const q=validateQuestion({...d,profileId:currentProfile().id,options:[d.option0,d.option1,d.option2,d.option3],correctIndex:Number(d.correctIndex),rubric,revision:(old?.revision||0)+1,archived:old?.archived||false,updatedAt:now()},state.profiles);
  if(old)state.questions[state.questions.indexOf(old)]=q;else {if(state.questions.length>=5000)throw Error('Kho thực hành đã đạt 5.000 câu.');state.questions.push(q);}
  const saved=persist();refreshBank();$('#question-dialog').close();message('Đã cập nhật '+q.id+(saved?'.':'; dữ liệu hiện chỉ ở phiên đang mở.'));
 }catch(error){$('#question-error').textContent=error.message;}
};
function fillConfig(c){
 const f=$('#config-form');
 for(const[name,value]of Object.entries(c)){const field=f.elements.namedItem(name);if(field){if(field.type==='checkbox')field.checked=value===true;else field.value=value;}}
 $('#matrix-rows').replaceChildren(...c.matrix.map((r,i)=>{
  const count=node('input',{type:'number',min:0,max:100,step:1,value:r.count,'data-matrix-count':i,'aria-label':'Số câu '+r.type+' '+r.level+' '+currentProfile().topics.find(t=>t.id===r.topicId)?.title});
  const points=node('input',{type:'number',min:.25,max:30,step:.25,value:r.points,'data-matrix-points':i,'aria-label':'Điểm mỗi câu '+r.type+' '+r.level});
  return node('tr',{'data-topic':r.topicId,'data-type':r.type,'data-level':r.level},[node('td',{text:currentProfile().topics.find(t=>t.id===r.topicId)?.title||r.topicId}),node('td',{text:r.type}),node('td',{text:r.level}),node('td',{'data-available':''}),node('td',{},[count]),node('td',{},[points])]);
 }));
 updateAvailable();updateMatrixSummary();
}
function readConfig(){
 const f=$('#config-form'),c=Object.fromEntries(new FormData(f));
 for(const k of ['showMotto','shuffleQuestions','shuffleOptions','keepEssayOrder','showPoints'])c[k]=f.elements.namedItem(k).checked;
 c.profileId=currentProfile().id;c.matrix=[...$('#matrix-rows').children].map(tr=>({topicId:tr.dataset.topic,type:tr.dataset.type,level:tr.dataset.level,count:tr.querySelector('[data-matrix-count]').value,points:tr.querySelector('[data-matrix-points]').value}));
 return c;
}
function updateAvailable(){for(const tr of $('#matrix-rows').children)tr.querySelector('[data-available]').textContent=state.questions.filter(q=>q.profileId===currentProfile().id&&q.topicId===tr.dataset.topic&&q.type===tr.dataset.type&&q.level===tr.dataset.level&&!q.archived&&q.reviewStatus==='reviewed').length;}
function updateMatrixSummary(){const c=readConfig();const total=c.matrix.reduce((n,r)=>n+Number(r.count||0),0),points=c.matrix.reduce((n,r)=>n+Number(r.count||0)*Number(r.points||0),0);$('#matrix-summary').textContent=total+' câu / mã; tổng theo ma trận '+fmt(points)+' điểm. Tổng khai báo: '+c.scale+'.';}
$('#config-form').addEventListener('input',()=>{updateMatrixSummary();generated=[];$('#generated').hidden=true;});
$('#config-form').addEventListener('change',()=>{updateMatrixSummary();generated=[];$('#generated').hidden=true;});
$('#reset-config').onclick=()=>{fillConfig(defaultConfig(currentProfile()));generated=[];$('#generated').hidden=true;message('Đã điền cấu hình mẫu. Chưa thay bản đề đã chốt.');};
$('#save-config').onclick=()=>{try{state.configs[currentProfile().id]=validateConfig(readConfig(),currentProfile());const saved=persist();message(saved?'Đã lưu cấu hình môn/lớp.':'Cấu hình hiện chỉ được giữ trong phiên đang mở.',!saved);}catch(e){message(e.message,true);}};
$('#config-form').onsubmit=e=>{
 e.preventDefault();
 try{
  generated=generatePapers(state.questions,currentProfile(),readConfig());selected=0;kind='student';state.configs[currentProfile().id]=generated[0].config;persist();
  $('#generated').hidden=false;$('#generated-summary').textContent=generated.length+' mã, '+generated[0].questions.length+' câu/mã, '+fmt(generated[0].totalPoints)+' điểm. Nội dung giữ tại thời điểm sinh; chốt để mở lại trong lịch sử.';
  renderPaperControls('generated');renderPaper('generated');message('Đã sinh đủ '+generated.length+' mã theo ma trận. Hãy đối chiếu trước khi chốt.');
  $('#generated').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(error){generated=[];$('#generated').hidden=true;message(error.message,true);}
};
$('#freeze').onclick=()=>{const fresh=generated.filter(p=>!state.history.some(h=>h.id===p.id));if(state.history.length+fresh.length>1000){message('Lịch sử tối đa 1.000 bản đề. Hãy sao lưu dữ liệu và xuất bộ vừa tạo; các bản đã chốt được giữ nguyên.',true);return;}state.history.push(...structuredClone(fresh));const saved=persist();message(fresh.length?(saved?'Đã chốt và lưu ':'Đã chốt trong phiên, chưa lưu được ')+fresh.length+' bản đề.':'Bộ này đã có trong lịch sử.',!saved);};
function activePapers(scope){return scope==='history'?[historyPaper]:generated;}
function renderPaperControls(scope){
 const container=$(scope==='history'?'#history-controls':'#paper-controls'),papers=activePapers(scope),paper=papers[selected]||papers[0];container.replaceChildren();
 const row=node('div',{class:'actions'});
 if(scope!=='history')papers.forEach((p,i)=>row.append(node('button',{'aria-pressed':String(i===selected),text:'Mã '+p.code,click:()=>{selected=i;renderPaperControls(scope);renderPaper(scope);}})));
 row.append(node('button',{'aria-pressed':String(kind==='teacher'),text:kind==='teacher'?'Xem đề học sinh':'Xem đáp án / rubric GV',click:()=>{kind=kind==='student'?'teacher':'student';renderPaperControls(scope);renderPaper(scope);}}));
 row.append(node('button',{'data-user-output':'',class:'export-control',text:'Xuất PDF bản đang xem',click:()=>exportOne(paper,'pdf')}));
 row.append(node('button',{'data-user-output':'',class:'export-control',text:'Xuất DOCX bản đang xem',click:()=>exportOne(paper,'docx')}));
 row.append(node('button',{'data-user-output':'',class:'export-control',text:'Mở hộp thoại in bản đang xem',click:()=>printPaper(paper)}));
 row.append(node('button',{'data-user-output':'',class:'export-control',text:scope==='history'?'Xuất bản này PDF + DOCX (ZIP)':'Xuất cả bộ PDF + DOCX (ZIP)',click:()=>exportAll(papers)}));
 container.append(row,node('p',{class:'muted',text:'Bản đang xem: '+(kind==='student'?'HS, không có đáp án':'GV, có đáp án và hướng dẫn chấm')+'. Chức năng xuất và in sử dụng đúng loại bản này.'}));
}
function paperNode(p,viewKind){
 const c=p.config,publicData=viewKind==='student'?studentView(p):p,wrap=node('article',{class:'paper',style:'font-size:'+c.fontSize+'pt;--paper-margin:'+c.margins+'mm'});
 const left=node('div',{},[node('p',{text:c.authority}),node('strong',{text:c.school})]),head=node('header',{class:'letterhead'+(c.showMotto?'':' no-motto')},[left]);
 if(c.showMotto)head.append(node('div',{},[node('strong',{text:c.nation}),node('p',{class:'motto',text:c.motto})]));
 wrap.append(head,node('section',{class:'paper-title'},[node('h3',{text:c.title}),node('p',{text:c.term+', năm học '+c.year}),node('p',{text:c.subject+', lớp/đối tượng: '+c.grade}),node('p',{text:'Thời gian: '+c.duration+' phút; tổng điểm: '+fmt(p.totalPoints)}),node('strong',{text:'MÃ ĐỀ '+p.code}),node('p',{text:viewKind==='student'?'BẢN DÀNH CHO HỌC SINH / NGƯỜI LÀM BÀI':'ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM'})]));
 if(viewKind==='student')wrap.append(node('p',{text:'Họ và tên: ................................................ Lớp: ..................'}));
 publicData.questions.forEach((q,i)=>{
  const section=node('section',{class:'paper-question'},[node('p',{},[node('strong',{text:'Câu '+(i+1)+(c.showPoints?' ('+fmt(q.points)+' điểm)':'')+'. '}),q.text])]);
  if(q.type==='TN')section.append(node('ol',{type:'A',class:'options'},q.options.map(o=>node('li',{text:o}))));
  if(viewKind==='teacher'){
   section.append(node('p',{class:'solution',text:q.type==='TN'?'Đáp án '+String.fromCharCode(65+q.correctIndex)+': '+q.options[q.correctIndex]:q.answer}));
   if(q.explanation)section.append(node('p',{text:q.explanation}));
   if(q.type==='TL'){const points=splitPoints(q.points,q.rubric);section.append(node('ul',{},q.rubric.map((r,j)=>node('li',{text:r.criterion+' — '+fmt(points[j])+' điểm'}))));}
   section.append(node('small',{text:'Mã câu '+q.id+', phiên bản '+q.revision+'. '+q.source}));
  }else if(q.type==='TL')section.append(node('div',{class:'essay-lines',style:'height:'+(c.essayLines*27)+'px','aria-label':'Khoảng trống trình bày'}));
  wrap.append(section);
 });
 if(viewKind==='teacher'){
  const mapping=node('table',{class:'answer-map'},[node('caption',{text:'Bảng đối chiếu mã đề '+p.code}),node('thead',{},[node('tr',{},['Vị trí','Mã câu / phiên bản','Khóa TN','Điểm'].map(text=>node('th',{scope:'col',text})))]),node('tbody',{},p.questions.map((q,i)=>node('tr',{},[node('td',{text:i+1}),node('td',{text:q.id+' / v'+q.revision}),node('td',{text:q.type==='TN'?String.fromCharCode(65+q.correctIndex):'TL: xem rubric'}),node('td',{text:fmt(q.points)})])))]);
  wrap.append(mapping);
 }
 wrap.append(node('p',{class:'paper-footer',text:c.footer+' Mã đề '+p.code}));return wrap;
}
function renderPaper(scope){const p=activePapers(scope)[scope==='history'?0:selected];$(scope==='history'?'#history-output':'#paper-output').replaceChildren(paperNode(p,kind));}
function renderHistory(){
 const items=state.history.slice().reverse();$('#history-list').replaceChildren(...items.map(p=>node('article',{class:'history-item'},[node('div',{},[node('h3',{text:p.config.subject+' '+p.config.grade+' / Mã '+p.code}),node('p',{text:p.questions.length+' câu, '+fmt(p.totalPoints)+' điểm. '+new Date(p.createdAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})})]),node('button',{text:'Mở bản đã chốt',click:()=>{historyPaper=p;selected=0;kind='student';$('#history-detail').hidden=false;renderPaperControls('history');renderPaper('history');$('#history-detail').scrollIntoView({behavior:'smooth'});}})])));
 if(!items.length)$('#history-list').append(node('p',{text:'Chưa có bản đề đã chốt. Sinh bộ đề và bấm Chốt và lưu bộ đề.'}));
}
function download(bytes,name,mime){
 const blob=bytes instanceof Blob?bytes:new Blob([bytes],{type:mime}),url=URL.createObjectURL(blob),a=node('a',{href:url,download:name,'data-user-output':''});ROOT.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
const safeName=s=>normalize(s).replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,80);
function filename(p,k,ext){return safeName(p.config.subject)+'_lop_'+safeName(p.config.grade)+'_ma_'+p.code+'_'+(k==='student'?'de_HS':'dap_an_GV')+'.'+ext;}
let exportersPromise=null,fontPromise=null;
async function exporters(){if(!exportersPromise)exportersPromise=import('./export-lib.js?v=20261206.1').catch(e=>{exportersPromise=null;throw e;});return exportersPromise;}
async function fonts(){if(!fontPromise)fontPromise=Promise.all(['Regular','Bold'].map(async weight=>{const r=await fetch('../assets/fonts/BeVietnamPro-'+weight+'.ttf');if(!r.ok)throw Error('Chưa nạp được phông PDF.');return new Uint8Array(await r.arrayBuffer());})).then(([regular,bold])=>({regular,bold})).catch(e=>{fontPromise=null;throw e;});return fontPromise;}
async function busyExport(task){
 if(exportBusy)return;exportBusy=true;document.querySelectorAll('.export-control').forEach(b=>b.disabled=true);
 try{await task();}catch(e){message('Chưa xuất được tệp: '+e.message+'. Dữ liệu đang mở được giữ nguyên.',true);}finally{exportBusy=false;document.querySelectorAll('.export-control').forEach(b=>b.disabled=false);}
}
function exportOne(p,format){const snapshot=structuredClone(p),k=kind;return busyExport(async()=>{message('Đang tạo '+format.toUpperCase()+' bản '+(k==='student'?'HS':'GV')+'...');const lib=await exporters();const bytes=format==='pdf'?await lib.exportPdf(snapshot,k,await fonts()):await lib.exportDocx(snapshot,k);download(bytes,filename(snapshot,k,format),format==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document');message('Đã tạo tệp '+filename(snapshot,k,format)+'. Hãy mở lại để kiểm trước khi dùng.');});}
function exportAll(papers){const snapshots=structuredClone(papers);return busyExport(async()=>{const lib=await exporters(),f=await fonts(),entries=[];for(const p of snapshots)for(const k of ['student','teacher'])for(const format of ['pdf','docx']){message('Đang tạo tệp '+(entries.length+1)+'/'+(snapshots.length*4)+'...');const bytes=format==='pdf'?await lib.exportPdf(p,k,f):await lib.exportDocx(p,k);entries.push({name:filename(p,k,format),bytes});}download(lib.exportZip(entries),'bo_de_'+Date.now()+'.zip','application/zip');message('Đã tạo ZIP gồm '+entries.length+' tệp PDF/DOCX của '+snapshots.length+' mã.');});}
function printPaper(p){
 const win=window.open('','_blank');if(!win){message('Trình duyệt chưa cho mở bản in. Hãy cho phép cửa sổ bật lên của ứng dụng rồi thử lại.',true);return;}
 win.document.open();win.document.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Bản in đề thi</title></head><body></body></html>');win.document.close();
 const style=win.document.createElement('link');style.rel='stylesheet';style.href=new URL('style.css?v=20261206.1',location.href).href;
 const setup=win.document.createElement('style');setup.textContent='@page{size:A4;margin:'+p.config.margins+'mm}body{margin:0;background:white}.paper{width:auto;max-width:none;border:0;padding:0;box-shadow:none;margin:0}.paper-question{break-inside:avoid}';win.document.head.append(setup);win.document.body.append(win.document.importNode(paperNode(p,kind),true));
 style.onload=async()=>{await win.document.fonts.ready;win.focus();win.print();message('Đã mở hộp thoại in. Người dùng chọn máy in và xác nhận; ứng dụng không xác nhận máy đã in xong.');};
 style.onerror=()=>message('Chưa nạp được kiểu bản in. Kiểm kết nối rồi mở lại bản in.',true);
 win.document.head.append(style);
}
$('#backup').onclick=()=>download(new TextEncoder().encode(JSON.stringify({...state,schemaVersion:SCHEMA},null,2)),'ngan_hang_cau_hoi_'+new Date().toISOString().slice(0,10)+'.json','application/json');
$('#import-file').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{
  if(file.size>16*1024*1024)throw Error('Tệp vượt giới hạn 16 MB.');
  prepareImport(JSON.parse(await file.text()));
 }catch(error){pendingImport=null;message('Chưa nhập: '+error.message,true);}
};
function prepareImport(raw){
 const summary=importSummary(state,raw),configs={};
  if(raw.configs&&typeof raw.configs==='object')for(const p of summary.parsed.profiles)if(raw.configs[p.id])configs[p.id]=validateConfig(raw.configs[p.id],p);
  const history=raw.history===undefined?[]:raw.history;if(!Array.isArray(history)||history.length>1000)throw Error('Lịch sử nhập tối đa 1.000 bản đề.');
  const frozen=history.map(p=>validatePaper(p,summary.parsed.profiles));
  pendingImport={...summary,configs,history:frozen};$('#import-replace').checked=false;
  $('#import-summary').textContent=summary.newProfiles+' kho mới, '+summary.newQuestions+' câu mới; '+summary.profileConflicts+' ID kho và '+summary.questionConflicts+' ID câu đang có. '+frozen.length+' bản đề trong tệp. Mặc định giữ dữ liệu hiện tại khi trùng.';
  $('#paste-dialog').close();$('#import-dialog').showModal();
}
$('#paste-import').onclick=()=>{$('#paste-json').value='';$('#paste-error').textContent='';$('#paste-dialog').showModal();};
$('#paste-form').onsubmit=e=>{e.preventDefault();try{if(new Blob([$('#paste-json').value]).size>16*1024*1024)throw Error('Nội dung vượt giới hạn 16 MB.');prepareImport(JSON.parse($('#paste-json').value));}catch(error){pendingImport=null;$('#paste-error').textContent='Chưa nhập: '+error.message;}};
$('#import-apply').onclick=()=>{
 try{
  const replace=$('#import-replace').checked,next=mergeDataset(state,pendingImport.parsed,replace);
  next.configs={...state.configs};for(const[k,v]of Object.entries(pendingImport.configs))if(replace||!next.configs[k])next.configs[k]=v;
  for(const p of next.profiles)if(next.configs[p.id])next.configs[p.id]=validateConfig(next.configs[p.id],p);
  const papers=new Map(state.history.map(p=>[p.id,p]));for(const p of pendingImport.history)if(!papers.has(p.id))papers.set(p.id,p);next.history=[...papers.values()];
  if(next.history.length>1000)throw Error('Sau khi nhập, lịch sử vượt 1.000 bản đề. Chưa thay đổi dữ liệu.');
  state=next;rawRecovery=null;const saved=persist();renderProfiles();$('#import-dialog').close();message('Đã áp dụng dữ liệu hợp lệ'+(saved?' và lưu trên thiết bị.':'; chưa lưu được, hãy sao lưu trước khi đóng.'));
 }catch(e){message('Chưa nhập: '+e.message,true);}
};
async function init(){
 let saved=null;
 try{const raw=localStorage.getItem(KEY);if(raw){try{const decoded=JSON.parse(raw),dataset=validateDataset(decoded),configs={};for(const p of dataset.profiles)if(decoded.configs?.[p.id])configs[p.id]=validateConfig(decoded.configs[p.id],p);if(decoded.history!==undefined&&!Array.isArray(decoded.history))throw Error('Lịch sử chưa hợp lệ.');saved={...dataset,configs,history:(decoded.history||[]).map(p=>validatePaper(p,dataset.profiles)),selectedProfileId:decoded.selectedProfileId};}catch{rawRecovery=raw;}}}catch{}
 try{
  const sample=saved||validateDataset(await fetch('bank.json?v=20261206.1').then(r=>{if(!r.ok)throw Error('Chưa nạp được ngân hàng mẫu.');return r.json();}));
  state={...sample,configs:sample.configs||{},history:sample.history||[],selectedProfileId:sample.selectedProfileId||sample.profiles[0]?.id};
  if(!state.profiles.length)throw Error('Cần có ít nhất một kho môn/lớp.');
  state.selectedProfileId=currentProfile().id;renderProfiles();persist();message('Ứng dụng sẵn sàng. '+state.profiles.length+' kho, '+state.questions.length+' câu. Chọn môn để bắt đầu.');
 }catch(e){message(e.message+' Hãy tải lại trang khi kết nối ổn định.',true);}
}
init();
