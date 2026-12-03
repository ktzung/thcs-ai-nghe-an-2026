'use strict';
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const sizeLabel = bytes => bytes >= 1e6 ? (bytes / 1e6).toFixed(1).replace('.',',')+' MB' : bytes ? Math.ceil(bytes / 1000)+' KB' : '';
const menu = document.querySelector('.menu-toggle');
if (menu) {
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded',String(open));document.getElementById('main-nav').classList.toggle('open',open); });
  document.querySelectorAll('#main-nav a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');document.getElementById('main-nav').classList.remove('open');}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){menu.setAttribute('aria-expanded','false');document.getElementById('main-nav').classList.remove('open');}});
}
if (document.getElementById('module-grid') && window.COURSE_MODULES) {
  document.getElementById('module-grid').innerHTML = COURSE_MODULES.map(m=>`<article class="module" id="${m.id.toLowerCase()}"><img src="${m.image}" alt="Minh họa nội dung ${esc(m.title)}" width="800" height="533" loading="lazy"><div><p class="eyebrow">${m.id} · BUỔI ${m.session} · ${m.pages} SLIDE</p><h3>${esc(m.title)}</h3><p>${esc(m.description)}</p><div class="module-links">${m.web?`<a href="${esc(m.web)}" aria-label="Mở chuyên đề ${esc(m.title)}">Mở chuyên đề</a>${m.downloads?`<a href="${esc(m.downloads.pptx)}" download>Tải PowerPoint</a><a href="${esc(m.downloads.pdf)}" download>Tải PDF</a>`:""}`:`<a href="#xem-slide" data-preview="${m.id}">Xem slide</a><a href="${m.pdf}" aria-label="Đọc PDF ${esc(m.title)}">PDF</a><a href="${m.pptx}" aria-label="Tải PowerPoint ${esc(m.title)}">Tải PPTX</a>`}<a href="prompts.html?bank=${m.bank}">Kho mẫu</a></div>${m.downloads?`<p class="module-file-note">PowerPoint/PDF: ${m.downloads.pages} trang, gồm bìa chuyên đề.</p>`:""}<p class="module-outcome"><b>Sản phẩm:</b> ${esc(m.outcome)}</p></div></article>`).join('');
}
if (document.getElementById('resource-list') && window.COURSE_RESOURCES) {
  const search=document.getElementById('resource-search'), theme=document.getElementById('resource-theme'), list=document.getElementById('resource-list'), more=document.getElementById('resource-more'), reset=document.getElementById('resource-reset');
  let kind='', limit=8;
  function remember(push=false){const url=new URL(location.href);for(const name of ['q','chuyen-de','loai','n'])url.searchParams.delete(name);if(search.value.trim())url.searchParams.set('q',search.value.trim());if(theme.value)url.searchParams.set('chuyen-de',theme.value);if(kind)url.searchParams.set('loai',kind);if(limit>8)url.searchParams.set('n',String(limit));try{history[push?'pushState':'replaceState'](null,'',url);}catch{}}
  function restore(){const params=new URLSearchParams(location.search);search.value=params.get('q')||'';theme.value=params.get('chuyen-de')||'';kind=params.get('loai')||'';if(![...document.querySelectorAll('.filter')].some(b=>b.dataset.kind===kind))kind='';limit=Math.max(8,Math.min(COURSE_RESOURCES.length,Number(params.get('n'))||8));document.querySelectorAll('.filter').forEach(b=>{b.classList.toggle('active',b.dataset.kind===kind);b.setAttribute('aria-pressed',String(b.dataset.kind===kind));});render();}

  function render() {
    const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const items=COURSE_RESOURCES.filter(r=>(!kind || r.kind===kind) && (!theme.value || !r.themes.length || r.themes.includes(theme.value)) && terms.every(t=>normalize([r.title,r.description,r.kind,...r.themes].join(' ')).includes(t)));
    list.innerHTML=items.slice(0,limit).map(r=>`<article class="resource-item"><p class="resource-kind">${esc(r.kind.toUpperCase())}${r.themes.length?' · '+r.themes.join(' / '):' · DÙNG CHUNG'}</p><h3>${esc(r.title)}</h3><p>${esc(r.description)}</p><div class="resource-links">${r.links.map(l=>`<a href="${esc(l.href)}"${l.download?" download":""} aria-label="${esc(l.label+' · '+r.title)}">${esc(l.label)}${l.bytes?`<span class="file-size">${sizeLabel(l.bytes)}</span>`:''}</a>`).join('')}</div></article>`).join('');
    if(!items.length)list.innerHTML='<div class="empty-state"><h3>Chưa có học liệu phù hợp</h3><p>Thử từ khóa ngắn hơn hoặc xóa bộ lọc để xem toàn bộ thư viện.</p><button class="button outline" id="empty-reset">Xem tất cả học liệu</button></div>';
    document.getElementById('resource-count').textContent=`${items.length} bộ tài nguyên${items.length>limit?' · Đang hiển thị '+limit+' bộ':''}`;
    more.hidden=items.length<=limit;more.textContent='Xem thêm '+Math.min(8,Math.max(0,items.length-limit))+' bộ học liệu';reset.hidden=!kind&&!theme.value&&!search.value;
    document.getElementById('empty-reset')?.addEventListener('click',clear);
  }
  function clear(){search.value='';theme.value='';kind='';limit=8;document.querySelectorAll('.filter').forEach(b=>{b.classList.toggle('active',b.dataset.kind==='');b.setAttribute('aria-pressed',String(b.dataset.kind===''));});render();remember(true);}
  search.addEventListener('input',()=>{limit=8;render();remember();});theme.addEventListener('change',()=>{limit=8;render();remember(true);});
  document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.kind;limit=8;document.querySelectorAll('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});render();remember(true);}));
  more.addEventListener('click',()=>{const old=limit;limit+=8;render();remember(true);list.children[old]?.querySelector('a')?.focus({preventScroll:true});});reset.addEventListener('click',clear);window.addEventListener('popstate',restore);restore();
}
