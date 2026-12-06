import {demoBank,generateDemo,rubricPoints} from './question-bank-core.mjs?v=20261206.1';
const $=selector=>document.querySelector(selector),key='na-question-bank-assignment-context-v1';
const context=$('#qb-context'),draftStatus=$('#qb-draft-status');
const limits={subject:100,level:100,grade:80,school:160,goals:1800,sources:1500,matrix:1800,heading:1200,runtime:180};
const aliases={MON:'subject',CAP:'level',LOP:'grade',TRUONG:'school',MUC_TIEU:'goals',NGUON:'sources',MA_TRAN:'matrix',TIEU_DE:'heading',MOI_TRUONG:'runtime'};
const originals=new Map([...document.querySelectorAll('.qb-prompt pre')].map(p=>[p,p.textContent]));
let canStore=true;
function contextValues(){return Object.fromEntries(Object.entries(limits).map(([name,max])=>[name,String(context.elements.namedItem(name).value||'').slice(0,max).trim()]));}
try{
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 if(saved&&typeof saved==='object'&&!Array.isArray(saved))for(const [name,max]of Object.entries(limits)){
  if(typeof saved[name]==='string')context.elements.namedItem(name).value=saved[name].slice(0,max);
 }
}catch{canStore=false;}
function refreshPrompts(save=false){
 const values=contextValues();
 for(const [pre,original]of originals)pre.textContent=original.replace(/\[([A-Z_]+)\]/g,(token,name)=>values[aliases[name]]||token);
 if(save)try{localStorage.setItem(key,JSON.stringify(values));canStore=true;}catch{canStore=false;}
 const missing=Object.values(values).filter(v=>!v).length;
 draftStatus.textContent=(canStore?'Bối cảnh đang được giữ trên trình duyệt này.':'Trình duyệt không cho lưu nháp; giữ trang và sao chép prompt trước khi đóng.')+' '+(missing?'Còn '+missing+' ô bối cảnh chưa điền; đọc và bổ sung trước khi giao việc.':'Đã điền các ô; kiểm lại nội dung và nguồn trước khi giao việc.');
}
context.addEventListener('submit',e=>e.preventDefault());
context.addEventListener('input',()=>refreshPrompts(true));context.addEventListener('change',()=>refreshPrompts(true));
refreshPrompts();
async function copy(text){
 try{await navigator.clipboard.writeText(text);return true;}catch{return false;}
}
document.querySelectorAll('[data-qb-copy]').forEach(button=>button.addEventListener('click',async()=>{
 const pre=document.getElementById(button.dataset.qbCopy),status=button.parentElement.querySelector('.qb-copy-status');
 button.disabled=true;const ok=await copy(pre.textContent);button.disabled=false;
 status.textContent=ok?'Đã sao chép nội dung đang hiển thị. Hãy đọc lại trước khi gửi.':'Đã chọn prompt. Nhấn Ctrl+C hoặc ⌘C để sao chép.';
 if(!ok){pre.focus();const range=document.createRange();range.selectNodeContents(pre);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}
}));

function el(tag,properties={},children=[]){
 const n=document.createElement(tag);
 for(const [key,value]of Object.entries(properties)){if(key==='text')n.textContent=value;else if(key==='class')n.className=value;else if(key==='click')n.addEventListener('click',value);else n.setAttribute(key,value);}
 for(const c of children)n.append(typeof c==='string'?document.createTextNode(c):c);
 return n;
}
const form=$('#qb-demo-form'),status=$('#qb-demo-status'),output=$('#qb-demo-output');
const fmt=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:2});
let result=null,selectedPaper=0,showAnswers=false;
function readConfig(){
 const values=Object.fromEntries(new FormData(form));
 for(const name of ['showMotto','disjoint','shuffleOptions'])values[name]=form.elements.namedItem(name).checked;
 return values;
}
function header(config,paper){
 const left=el('div',{},[el('p',{text:config.authority}),el('p',{text:config.school})]);
 const letterhead=el('div',{class:'qb-letterhead'+(config.showMotto?'':' qb-no-motto')},[left]);
 if(config.showMotto)letterhead.append(el('div',{},[el('p',{text:config.nation}),el('p',{class:'qb-motto',text:config.motto})]));
 return [
  letterhead,
  el('div',{class:'qb-paper-title'},[
   el('h3',{text:config.examTitle}),el('p',{text:'Năm học '+config.year+' · TOÁN · LỚP 8'}),
   el('p',{text:'Thời gian: '+config.minutes+' phút · Tổng điểm: '+fmt(result.points)}),
   el('strong',{class:'qb-code',text:'MÃ ĐỀ '+paper.code}),
   el('p',{text:showAnswers?'ĐỐI CHIẾU ĐÁP ÁN MINH HỌA · DÀNH CHO GIÁO VIÊN':'ĐỀ MINH HỌA · BẢN DÀNH CHO HỌC SINH'})
  ])
 ];
}
function render(){
 const paper=result.papers[selectedPaper],config=result.config;
 output.replaceChildren();
 const toolbar=el('div',{class:'qb-preview-toolbar','aria-label':'Chọn bản đề minh họa'},[el('span',{text:'Xem '+result.papers.length+' mã · seed '+config.seed})]);
 result.papers.forEach((p,i)=>toolbar.append(el('button',{type:'button',class:'btn ghost','aria-pressed':String(i===selectedPaper),text:'Mã '+p.code,click:()=>{selectedPaper=i;render();}})));
 toolbar.append(el('button',{type:'button',class:'btn ghost','aria-pressed':String(showAnswers),text:showAnswers?'Xem bản đề học sinh':'Đối chiếu đáp án mẫu',click:()=>{showAnswers=!showAnswers;render();}}));
 const sheet=el('article',{class:'qb-paper','aria-label':showAnswers?'Đáp án minh họa':'Đề minh họa'},header(config,paper));
 if(!showAnswers)sheet.append(el('p',{class:'qb-student-line',text:'Họ và tên: .......................................................... Lớp: ...............'}));
 paper.questions.forEach((q,i)=>{
  if(showAnswers){
   const card=el('section',{class:'qb-answer-card'},[el('strong',{text:'Câu '+(i+1)+' · '+q.id+' · '+fmt(q.points)+' điểm'}),el('p',{text:q.text})]);
   if(q.type==='TN')card.append(el('p',{text:'Đáp án '+String.fromCharCode(65+q.correct)+': '+q.options[q.correct]}),el('p',{text:q.explanation}));
   else{
    card.append(el('p',{text:q.answer}));
    const points=rubricPoints(q.points,q.rubric.length),rubric=el('ul');
    q.rubric.forEach((line,j)=>rubric.append(el('li',{text:line+' ('+fmt(points[j])+' điểm)'})));
    card.append(rubric,el('small',{text:'Chấp nhận cách giải tương đương đúng; giáo viên duyệt hướng dẫn chấm trước khi dùng.'}));
   }
   sheet.append(card);
  }else{
   const question=el('section',{class:'qb-exam-question'},[el('p',{},[el('strong',{text:'Câu '+(i+1)+' ('+fmt(q.points)+' điểm). '}),q.text])]);
   if(q.type==='TN')question.append(el('ol',{class:'qb-options'},q.options.map(option=>el('li',{text:option}))));
   else question.append(el('div',{class:'qb-answer-space','aria-label':'Khoảng trống trình bày lời giải'}));
   sheet.append(question);
  }
 });
 sheet.append(el('p',{class:'qb-source',text:'Câu hỏi tự biên soạn để minh họa phần mềm. Bộ này không thay đề và ma trận do nhà trường duyệt.'}));
 output.append(toolbar,sheet);
}
function generate(){
 output.replaceChildren();status.classList.remove('qb-error');
 try{
  result=generateDemo(readConfig());selectedPaper=0;showAnswers=false;
  status.textContent='Đã sinh '+result.papers.length+' mã · '+result.total+' câu/mã · '+fmt(result.points)+' điểm/mã · '+result.uniqueCount+' ID khác nhau. '+(result.config.disjoint?'Không có câu trùng giữa các mã.':'Cho phép trùng câu giữa các mã theo cấu hình.');
  render();
 }catch(e){result=null;status.classList.add('qb-error');status.textContent=e.message;}
}
form.noValidate=true;
form.addEventListener('submit',e=>{e.preventDefault();generate();});
form.addEventListener('input',()=>{result=null;output.replaceChildren();status.classList.remove('qb-error');status.textContent='Cấu hình đã đổi. Bấm “Sinh đề minh họa” để xem bản theo cấu hình mới.';});
form.addEventListener('change',()=>{result=null;output.replaceChildren();status.classList.remove('qb-error');status.textContent='Cấu hình đã đổi. Bấm “Sinh đề minh họa” để áp dụng.';});
$('#qb-demo-reset').addEventListener('click',()=>{form.reset();generate();});
const bankList=el('ol');
demoBank.forEach(q=>bankList.append(el('li',{},[el('strong',{text:q.id+' · '+q.type+' · '+q.level+' — '}),q.text])));
$('#qb-demo-bank').append(bankList);
document.querySelectorAll('[data-qb-ready]').forEach(n=>n.hidden=false);
generate();
