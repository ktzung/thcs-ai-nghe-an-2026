'use strict';
(() => {
function boot(){
 const data=window.OFFICE_SAMPLES,root=document.getElementById('teacher-workspace-root');if(!data||!root)return;
 const mount=document.createElement('section');mount.id='office-samples';mount.className='office-samples';mount.setAttribute('aria-label','Tệp Word, PowerPoint và PDF');
 document.getElementById('job-sample').prepend(mount);
 let job='',selected=0,page=0;
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB';
 function render(){
  const items=data.jobs[job];if(!items?.length){mount.hidden=true;return;}mount.hidden=false;
  const item=items[selected],slide=item.kind==='bai-giang',unit=slide?'Slide':'Trang';
  mount.innerHTML=`<div class="office-heading"><div><p class="eyebrow">TỆP HOÀN CHỈNH · CHỈNH SỬA ĐƯỢC</p><h4>${esc(item.label)}</h4><p>${esc(item.note)}</p></div><a class="office-pack" href="${esc(data.pack.href)}" download="${esc(data.pack.filename)}">Tải trọn bộ môn · ZIP<span>${size(data.pack.bytes)} · Word, PowerPoint, PDF</span></a></div>${items.length>1?`<div class="office-choices" role="group" aria-label="Chọn tài liệu kiểm tra">${items.map((x,i)=>`<button type="button" data-office-item="${i}" aria-pressed="${i===selected}">${esc(x.label)}</button>`).join('')}</div>`:''}<div class="office-filebar"><a class="office-edit" href="${esc(item.edit.href)}" download="${esc(item.edit.filename)}"><svg viewBox="0 0 28 32" aria-hidden="true"><path d="M5 1h12l7 7v23H5Z M17 1v8h7 M10 16h9 M10 22h9"/></svg><span>Tải ${item.edit.ext==='pptx'?'PowerPoint':'Word'}<small>${item.edit.ext.toUpperCase()} · ${size(item.edit.bytes)} · có thể sửa</small></span></a><a href="${esc(item.pdf.href)}" download="${esc(item.pdf.filename)}">Tải PDF<small>${size(item.pdf.bytes)} · ${item.pages} ${slide?'slide':'trang'}</small></a><a href="${esc(item.pdf.href)}" target="_blank" rel="noopener">Mở PDF đầy đủ<small>Xem lớn hoặc in tài liệu</small></a></div><figure class="office-preview ${slide?'is-slide':'is-document'}"><a id="office-enlarge" href="${esc(item.images[page])}" target="_blank" rel="noopener" aria-label="Mở ảnh ${unit.toLowerCase()} ${page+1} kích thước đầy đủ"><img id="office-image" src="${esc(item.images[page])}" alt="${esc(item.label)} · ${unit.toLowerCase()} ${page+1} trên ${item.pages}" decoding="async" width="${slide?1280:1123}" height="${slide?720:1588}"></a><figcaption id="office-caption">${unit} ${page+1} / ${item.pages} · Bản xem trước từ PDF của tệp tải về</figcaption></figure><div class="office-controls"><button type="button" id="office-prev" ${page===0?'disabled':''}>${unit} trước</button><label for="office-page">${unit}<select id="office-page">${item.images.map((_,i)=>`<option value="${i}" ${i===page?'selected':''}>${i+1} / ${item.pages}</option>`).join('')}</select></label><button type="button" id="office-next" ${page===item.pages-1?'disabled':''}>${unit} tiếp</button><span id="office-status" role="status" aria-live="polite">${unit} ${page+1} trên ${item.pages}</span></div>`;
  mount.querySelectorAll('[data-office-item]').forEach(b=>b.onclick=()=>{selected=+b.dataset.officeItem;page=0;render();});
  const move=n=>{page=n;render();document.getElementById('office-page').focus({preventScroll:true});};
  document.getElementById('office-prev').onclick=()=>move(page-1);document.getElementById('office-next').onclick=()=>move(page+1);document.getElementById('office-page').onchange=e=>move(+e.target.value);
 }
 function choose(id){job=id;selected=0;page=0;render();}
 document.addEventListener('teacher-job-change',e=>choose(e.detail.job));
 choose(root.querySelector('[data-job][aria-pressed="true"]')?.dataset.job||'giao-an');
}
if(document.readyState==='complete')boot();else document.addEventListener('DOMContentLoaded',boot);
})();
