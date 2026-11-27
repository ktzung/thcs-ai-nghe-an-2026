'use strict';
(() => {
function boot(){
 const data=window.OFFICE_SAMPLES,root=document.getElementById('teacher-workspace-root');if(!data||!root)return;
 const $=id=>document.getElementById(id),escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const mount=document.createElement('section');mount.id='office-samples';mount.className='office-samples';mount.setAttribute('aria-label','Tệp thực tế để xem và tải');$('job-sample').insertBefore(mount,$('job-sample-content'));
 const key='thcs-office-viewer-v1-'+data.slug;let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
 let job='',selected=0,page=0,zoom=100;
 const size=n=>n>=1048576?(n/1048576).toLocaleString('vi-VN',{maximumFractionDigits:1})+' MB':Math.ceil(n/1024)+' KB';
 mount.innerHTML=`<div class="office-heading"><h4 id="office-title"></h4><p id="office-note"></p></div><div class="office-choices" role="group" aria-label="Chọn tài liệu kiểm tra"></div><div class="office-controls"><button type="button" id="office-prev" aria-label="Trang trước">‹</button><label for="office-page">Trang<select id="office-page"></select></label><button type="button" id="office-next" aria-label="Trang tiếp">›</button><button type="button" id="office-zoom">Phóng to</button><span id="office-status" role="status" aria-live="polite"></span></div><figure class="office-preview"><button type="button" id="office-enlarge" aria-label="Phóng to trang đang xem"><img id="office-image" alt="" decoding="async" width="1123" height="1588"></button><figcaption id="office-caption"></figcaption></figure><p id="office-loading" class="office-loading" role="status"></p><div id="office-error" class="office-error" hidden><p>Chưa tải được ảnh xem trước. Thử lại hoặc mở bản PDF bằng nút phía trên.</p><button type="button" id="office-retry">Tải lại ảnh</button></div><dialog id="office-dialog" aria-labelledby="office-dialog-title"><div class="office-dialog-header"><h4 id="office-dialog-title"></h4><button type="button" id="office-close" aria-label="Đóng bản xem lớn">Đóng</button></div><div class="office-dialog-toolbar"><button type="button" id="office-dialog-prev" aria-label="Trang trước trong bản xem lớn">‹</button><label for="office-dialog-page">Trang<select id="office-dialog-page"></select></label><button type="button" id="office-dialog-next" aria-label="Trang tiếp trong bản xem lớn">›</button><button type="button" id="office-minus" aria-label="Thu nhỏ ảnh">−</button><output id="office-zoom-value">100%</output><button type="button" id="office-plus" aria-label="Phóng lớn ảnh">+</button><button type="button" id="office-fit">Vừa khung</button><button type="button" id="office-fullscreen">Toàn màn hình</button></div><div class="office-dialog-scroll"><img id="office-dialog-image" alt=""></div><p id="office-dialog-status" role="status" aria-live="polite"></p></dialog>`;
 const item=()=>data.jobs[job]?.[selected];
 function remember(){saved[job]={selected,page};try{localStorage.setItem(key,JSON.stringify(saved));}catch{}}
 function setZoom(value){zoom=Math.max(75,Math.min(250,value));$('office-dialog-image').style.width=zoom+'%';$('office-zoom-value').textContent=zoom+'%';$('office-minus').disabled=zoom===75;$('office-plus').disabled=zoom===250;}
 function render(){
  const items=data.jobs[job],record=item();if(!record)return;
  $('office-title').textContent=record.label;$('office-note').textContent=record.note;
  const choices=mount.querySelector('.office-choices');choices.hidden=items.length<2;choices.innerHTML=items.length>1?items.map((r,i)=>`<button type="button" data-office-item="${i}" aria-pressed="${i===selected}">${escape(r.label)}</button>`).join(''):'';
  const title=record.edit.ext==='pptx'?'PowerPoint':'Word';
  const actions=$('job-file-actions');if(actions.dataset.kind!==record.kind){actions.innerHTML=`<a class="office-edit sh-button" href="${escape(record.edit.href)}" download="${escape(record.edit.filename)}">Tải ${title}<small>${record.edit.ext.toUpperCase()} · ${size(record.edit.bytes)}</small></a><a class="office-pdf-open" href="${escape(record.pdf.href)}" target="_blank" rel="noopener">Xem PDF</a>`;actions.dataset.kind=record.kind;}
  $('office-extra-links').innerHTML=`<a class="office-pdf-download" href="${escape(record.pdf.href)}" download="${escape(record.pdf.filename)}">Tải PDF · ${size(record.pdf.bytes)}</a><a class="office-pack" href="${escape(data.pack.href)}" download="${escape(data.pack.filename)}">Bộ ${escape(data.subject)} · ZIP · ${size(data.pack.bytes)}</a>`;
  for(const id of ['office-page','office-dialog-page']){const select=$(id);if(select.dataset.kind!==record.kind){select.innerHTML=record.images.map((_,i)=>`<option value="${i}">${i+1} / ${record.pages}</option>`).join('');select.dataset.kind=record.kind;}select.value=String(page);}
  for(const prefix of ['office','office-dialog']){$(prefix+'-prev').disabled=page===0;$(prefix+'-next').disabled=page===record.pages-1;}
  const unit=record.kind==='bai-giang'?'Slide':'Trang',caption=`${unit} ${page+1} / ${record.pages}`;
  const image=$('office-image'),src=record.images[page];if(image.getAttribute('src')!==src){$('office-loading').textContent='Đang tải bản xem trước…';$('office-error').hidden=true;image.width=record.kind==='bai-giang'?1280:1123;image.height=record.kind==='bai-giang'?720:1588;image.src=src;}
  image.alt=record.label+' · '+caption;mount.querySelector('.office-preview').classList.toggle('is-slide',record.kind==='bai-giang');$('office-caption').textContent=caption+' · Bản xem trước từ PDF của tệp tải về';$('office-status').textContent=caption;
  $('office-dialog-title').textContent=record.label;$('office-dialog-image').src=src;$('office-dialog-image').alt=image.alt;$('office-dialog-status').textContent=caption;
  remember();
 }
 function choose(state){
  if(!data.jobs[state.job])return;const changed=job!==state.job;job=state.job;const restored=state.view||saved[job]||{selected:0,page:0};
  selected=Math.max(0,Math.min(data.jobs[job].length-1,restored.selected||0));page=Math.max(0,Math.min(item().pages-1,restored.page||0));
  render();if(changed)setZoom(100);
 }
 function move(next,doc=selected){const record=data.jobs[job]?.[doc];if(!record)return;const view={selected:doc,page:Math.max(0,Math.min(record.pages-1,next))};if(window.TEACHER_NAV)window.TEACHER_NAV.navigate({view},{move:false});else{selected=view.selected;page=view.page;render();}}
 $('office-prev').onclick=()=>move(page-1);$('office-next').onclick=()=>{move(page+1);if($('office-next').disabled)$('office-page').focus({preventScroll:true});};$('office-page').onchange=e=>move(+e.target.value);
 $('office-dialog-prev').onclick=()=>move(page-1);$('office-dialog-next').onclick=()=>{move(page+1);if($('office-dialog-next').disabled)$('office-dialog-page').focus({preventScroll:true});};$('office-dialog-page').onchange=e=>move(+e.target.value);
 mount.addEventListener('click',e=>{const choice=e.target.closest('[data-office-item]');if(choice){const index=+choice.dataset.officeItem;move(0,index);mount.querySelector(`[data-office-item="${index}"]`)?.focus({preventScroll:true});}});
 const dialog=$('office-dialog');function open(){setZoom(100);dialog.showModal();$('office-close').focus();}
 $('office-zoom').onclick=open;$('office-enlarge').onclick=open;$('office-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{if(document.fullscreenElement===dialog)document.exitFullscreen().catch(()=>{});$('office-zoom').focus({preventScroll:true});});
 $('office-minus').onclick=()=>setZoom(zoom-25);$('office-plus').onclick=()=>setZoom(zoom+25);$('office-fit').onclick=()=>setZoom(100);
 $('office-fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await dialog.requestFullscreen();}catch{$('office-dialog-status').textContent='Trình duyệt chưa cho toàn màn hình. Có thể tiếp tục phóng to trong khung này.';}};
 document.addEventListener('fullscreenchange',()=>{$('office-fullscreen').textContent=document.fullscreenElement===dialog?'Thoát toàn màn hình':'Toàn màn hình';});
 $('office-image').onload=()=>{$('office-loading').textContent='';$('office-error').hidden=true;};$('office-image').onerror=()=>{$('office-loading').textContent='';$('office-error').hidden=false;};$('office-retry').onclick=()=>{const src=$('office-image').getAttribute('src');$('office-image').removeAttribute('src');$('office-image').src=src;};
 document.addEventListener('teacher-route-change',e=>choose(e.detail));
 choose(window.TEACHER_NAV?.getState()||{job:root.querySelector('[data-job][aria-pressed="true"]')?.dataset.job||'giao-an'});
}
if(document.readyState==='complete')boot();else document.addEventListener('DOMContentLoaded',boot);
})();
