'use strict';
(() => {
 const $ = s => document.querySelector(s);
 const $$ = s => [...document.querySelectorAll(s)];
 const subject = $('[data-subject]')?.dataset.subject;
 const KEY = `de-thi-v3-${subject || 'index'}`;
 let state = {};
 let canStore = true;
 try { const raw = JSON.parse(localStorage.getItem(KEY) || '{}'); if(raw && typeof raw === 'object' && !Array.isArray(raw)) state = raw; } catch { canStore = false; }
 if(!['A','B','C'].includes(state.group))delete state.group;
 const validObject = x => x && typeof x === 'object' && !Array.isArray(x);
 for(const key of ['brief','checks','reviews']) if(!validObject(state[key])) state[key] = {};
 const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); canStore = true; } catch { canStore = false; }
  const msg = $('[data-draft-status]');
  if(msg) msg.textContent = canStore ? 'Bối cảnh và ghi chú đang lưu trên trình duyệt này.' : 'Trình duyệt không cho lưu. Hãy tải prompt và bản kiểm tra trước khi đóng trang.';
 };
 const download = (text,name) => {
  const url = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const a = document.createElement('a'); a.href=url; a.download=name; document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
 };
 async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
   const ta=document.createElement('textarea'); ta.value=text; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;left:-9999px;top:0'; document.body.append(ta); ta.select();
   let ok=false; try {ok=document.execCommand('copy');} catch {} ta.remove(); return ok;
  }
 }
 $$('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
  const box=document.getElementById(btn.dataset.copy); if(!box)return;
  btn.disabled=true;
  const ok=await copyText(box.textContent.trim());
  btn.disabled=false;
  if(!ok){box.focus();const range=document.createRange();range.selectNodeContents(box);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}
  const status=btn.closest('.prompt-actions').querySelector('.copy-status');
  btn.textContent=ok?'Đã sao chép':'Sao chép prompt';
  status.textContent=ok?'Đã sao chép. Đọc lại và thay các ô [NGOẶC VUÔNG] còn lại trước khi gửi agent.':'Đã chọn nội dung. Nhấn Ctrl+C hoặc ⌘C, hoặc dùng Tải prompt TXT.';
  setTimeout(()=>{btn.textContent='Sao chép prompt';},4000);
 }));
 $$('[data-download]').forEach(btn=>btn.addEventListener('click',()=>{
  const box=document.getElementById(btn.dataset.download);if(box)download(box.textContent.trim(),btn.dataset.name||'prompt.txt');
 }));
 $$('[data-print]').forEach(btn=>btn.addEventListener('click',()=>window.print()));
 const switcher=$('#mon-switch');if(switcher)switcher.addEventListener('change',()=>location.assign(switcher.value));
 let printState=[];let printHidden=[];
 window.addEventListener('beforeprint',()=>{
  printState=$$('main details').map(el=>[el,el.open]); printState.forEach(([el])=>el.open=true);
  printHidden=$$('.mon-card').map(el=>[el,el.hidden]);printHidden.forEach(([el])=>el.hidden=false);
 });
 window.addEventListener('afterprint',()=>{printState.forEach(([el,open])=>el.open=open);printHidden.forEach(([el,hidden])=>el.hidden=hidden);});
 // Accent-insensitive catalogue search is scoped to this module only.
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
 const search=$('#subject-search');let category='all';
 if(search){
  $('[data-search-controls]').hidden=false;
  const cards=$$('.mon-card');
  const update=()=>{
   const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);let count=0;
   cards.forEach(card=>{const match=(category==='all'||card.dataset.category===category)&&terms.every(t=>normalize(card.dataset.search).includes(t));card.hidden=!match;if(match)count++;});
   $('[data-result-count]').textContent=`${count}/${cards.length} môn học`;
   $('.empty-state').hidden=count!==0;
  };
  search.addEventListener('input',update);
  $$('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{category=btn.dataset.filter;$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));update();}));
  $('[data-clear-search]').addEventListener('click',()=>{category='all';search.value='';$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));update();search.focus();});
 }
 if(!subject)return;
 function choose(group,persist=true){
  if(!['A','B','C'].includes(group))return;
  state.group=group;
  $$('[data-group]').forEach(btn=>{const active=btn.dataset.group===group;btn.setAttribute('aria-pressed',String(active));btn.textContent=active?`Đã chọn nhóm ${group}`:`Chọn nhóm ${btn.dataset.group}`;btn.closest('[data-product]').classList.toggle('is-selected',active);});
  $$('[data-prompt-group]').forEach(el=>el.open=el.dataset.promptGroup===group);
  $('[data-selection]').textContent=`Đang chọn nhóm ${group}. Dùng prompt nhóm ${group}, tạo một sản phẩm và lưu minh chứng vào hồ sơ.`;
  if(persist)save();
 }
 $$('[data-group]').forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.group)));
 if(state.group)choose(state.group,false);
 const route=()=>{const m=location.hash.match(/^#prompt-([abc])$/i);if(m){choose(m[1].toUpperCase());const el=$(`[data-prompt-group="${m[1].toUpperCase()}"]`);el.scrollIntoView({block:'start'});}};
 window.addEventListener('hashchange',route);route();
 const originals=new Map($$('.prompt-text').map(el=>[el,el.textContent]));
 const aliases={TEN_BAI_DAY:'TEN_BAI_DAY',TEN_BAI:'TEN_BAI_DAY',TEN_CHU_DE:'TEN_BAI_DAY',CHU_DE:'TEN_BAI_DAY',TEN_HOAT_DONG:'TEN_BAI_DAY',TEN_UNIT:'TEN_BAI_DAY',LOP:'LOP',BO_SACH:'BO_SACH'};
 const updatePrompts=()=>{
  originals.forEach((text,el)=>{
   let result=text.replace(/\[([A-Z_]+)\]/g,(original,key)=>{const val=state.brief[aliases[key]||key];return typeof val==='string'&&val.trim()?val.trim():original;});
   const entries=$$('[data-brief]').map(input=>[input.closest('label').firstChild.textContent.trim(),input.value.trim()]).filter(([,value])=>value);
   if(entries.length)result+='\n\nBỐI CẢNH GIÁO VIÊN CUNG CẤP\n'+entries.map(([key,value])=>`${key}: ${value}`).join('\n')+'\nNếu dữ liệu trên chưa đủ, hãy hỏi lại trước khi tạo sản phẩm.';
   el.textContent=result;
   const unresolved=[...new Set(result.match(/\[[^\]\n]{1,80}\]/g)||[])];
   el.closest('.prompt-content').querySelector('[data-placeholder-status]').textContent=unresolved.length?`Còn ${unresolved.length} loại ô [NGOẶC VUÔNG] cần đọc và điền theo nhiệm vụ; một số ô là nhãn nhắc xác minh.`:'Đã điền các ô nhận diện được. Đọc lại yêu cầu và nguồn trước khi gửi.';
  });
 };
 $$('[data-brief]').forEach(input=>{
  if(typeof state.brief[input.dataset.brief]==='string')input.value=state.brief[input.dataset.brief].slice(0,input.maxLength);
  input.addEventListener('input',()=>{state.brief[input.dataset.brief]=input.value;updatePrompts();save();});
 });updatePrompts();
 const boxes=$$('.checklist input');
 const updateCount=()=>{const done=boxes.filter(b=>b.checked).length;$('[data-check-count]').textContent=`${done}/${boxes.length} mục đã kiểm tra`;$('progress').value=done;};
 boxes.forEach(box=>{
  box.checked=state.checks[box.dataset.kiem]===true;
  box.addEventListener('change',()=>{state.checks[box.dataset.kiem]=box.checked;save();updateCount();});
 });updateCount();
 $('[data-reset-check]').addEventListener('click',()=>{boxes.forEach(box=>{box.checked=false;delete state.checks[box.dataset.kiem];});save();updateCount();});
 $$('[data-review]').forEach(input=>{
  if(typeof state.reviews[input.dataset.review]==='string')input.value=state.reviews[input.dataset.review].slice(0,input.maxLength);
  input.addEventListener('input',()=>{state.reviews[input.dataset.review]=input.value;save();});
 });
 $('[data-export-check]').addEventListener('click',()=>{
  const reviews=$$('[data-review]');const checked=boxes.filter(b=>b.checked).length;const complete=checked===boxes.length&&reviews.every(r=>r.value.trim())&&state.group;
  let text=`# KẾT QUẢ TỰ KIỂM TRA · ${$('h1').textContent}\n\nNhóm: ${state.group||'[CHUA_CHON]'}\nThời điểm xuất: ${new Date().toLocaleString('vi-VN')}\nTrạng thái: ${complete?'Đã tự điền đủ bảng kiểm và 3 ghi chú; chờ giảng viên kiểm tra.':'BẢN ĐANG LÀM — còn mục chưa hoàn thành.'}\nĐây là tự khai của giáo viên, không phải điểm chấm hay xác nhận đã nộp bài.\n\n## Bối cảnh\n`;
  $$('[data-brief]').forEach(input=>{text+=`- ${input.closest('label').firstChild.textContent.trim()}: ${input.value.trim()||'[CHUA_DIEN]'}\n`;});
  text+='\n## Bảng kiểm\n'+boxes.map(box=>`- [${box.checked?'x':' '}] ${box.nextElementSibling.textContent}`).join('\n');
  text+='\n\n## Ba quyết định rà soát\n'+reviews.map((r,i)=>`\n### ${i+1}. ${r.closest('label').firstChild.textContent.replace(/^\d\. /,'').trim()}\n${r.value.trim()||'[CHUA_DIEN: nội dung kiểm tra, kết quả, minh chứng và lý do sửa/giữ nguyên]'}\n`).join('');
  download(text,'30-kiem-tra.md');
  $('[data-export-status]').textContent=complete?'Đã tải bản tự kiểm tra. Đặt vào hồ sơ ZIP rồi gửi qua kênh giảng viên thông báo.':'Đã tải bản đang làm; còn mục chưa hoàn thành, xem nhãn [CHUA_DIEN] trong tệp.';
 });
 // Report storage availability without assuming the browser supports persistence.
 save();
})();
