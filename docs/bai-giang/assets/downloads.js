/* Current, verified download files. Kept separate from the slide renderer. */
(() => {
  const data=window.COURSE_DOWNLOADS;if(!data?.chapters?.length)return;
  const base=location.protocol==='file:'?'https://ktzung.github.io/thcs-ai-nghe-an-2026/':new URL('../',location.href).href;
  const url=file=>new URL(data.base+file,base).href;
  const button=document.createElement('button');button.id='exportsBtn';button.className='dock-btn icon';button.title='Tải PowerPoint và PDF';button.setAttribute('aria-label','Tải PowerPoint và PDF theo chuyên đề');button.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5"/></svg>';
  document.getElementById('dock')?.appendChild(button);
  const dialog=document.createElement('dialog');dialog.id='exportsDialog';dialog.setAttribute('aria-labelledby','exportsHeading');
  const head=document.createElement('header'),heading=document.createElement('h2');heading.id='exportsHeading';heading.textContent='Tải bài giảng theo chuyên đề';head.appendChild(heading);
  const close=document.createElement('button');close.type='button';close.className='ghost-btn';close.setAttribute('aria-label','Đóng danh sách tải');close.textContent='✕';close.onclick=()=>dialog.close();head.appendChild(close);dialog.appendChild(head);
  const note=document.createElement('p');note.className='exports-note';note.textContent='Mỗi tệp gồm bìa chuyên đề và các slide nội dung, đồng bộ với bản Web đang sử dụng.'+(location.protocol==='file:'?' Cần kết nối mạng để tải tệp.':'');dialog.appendChild(note);
  const grid=document.createElement('div');grid.className='exports-grid';
  for(const ch of data.chapters){
    const card=document.createElement('article');card.dataset.chapter=ch.id;
    const code=document.createElement('span');code.className='exports-code';code.textContent=ch.id;
    const title=document.createElement('h3');title.textContent=ch.title;
    const count=document.createElement('p');count.textContent=`${ch.contentSlides} slide nội dung · ${ch.pages} trang gồm bìa`;
    const links=document.createElement('div');links.className='exports-links';
    for(const [label,file] of [['Tải PowerPoint',ch.pptx],['Tải PDF',ch.pdf]]){const a=document.createElement('a');a.href=url(file);a.download=file;a.textContent=label;links.appendChild(a);}
    card.append(code,title,count,links);grid.appendChild(card);
  }
  dialog.appendChild(grid);
  const bundle=document.createElement('a');bundle.className='exports-bundle';bundle.href=url(data.bundle);bundle.download=data.bundle;bundle.textContent='Tải cả 6 chuyên đề · PowerPoint + PDF · ZIP';dialog.appendChild(bundle);
  document.body.appendChild(dialog);
  function current(){const n=Number(location.hash.slice(1))||1;let active=null;for(const ch of data.chapters)if(n>=ch.webStart&&n<ch.webStart+ch.pages)active=ch.id;for(const card of grid.children){card.classList.toggle('current',card.dataset.chapter===active);card.setAttribute('aria-current',String(card.dataset.chapter===active));}}
  button.onclick=()=>{current();dialog.showModal();};dialog.addEventListener('keydown',e=>e.stopPropagation());dialog.addEventListener('close',()=>button.focus());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});window.addEventListener('hashchange',current);
})();
