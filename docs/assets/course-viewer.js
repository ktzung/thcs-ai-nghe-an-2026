"use strict";
(() => {
  const select=document.getElementById('primary-chapter'),frame=document.getElementById('primary-course-frame'),open=document.getElementById('primary-open'),files=document.getElementById('primary-files');
  let navigationObserver;
  if(!select||!frame||!open)return;
  function update(number){
    const chapter=(window.COURSE_MODULES||[]).find(m=>number>=m.webSlide&&number<m.webSlide+m.pages+1);
    if(files){files.hidden=!chapter?.downloads;if(chapter?.downloads){const pptx=files.querySelector('[data-format="pptx"]'),pdf=files.querySelector('[data-format="pdf"]');pptx.href=chapter.downloads.pptx;pdf.href=chapter.downloads.pdf;pptx.textContent='Tải PowerPoint '+chapter.id;pdf.textContent='Tải PDF '+chapter.id;}}
    if(chapter)select.value=String(chapter.webSlide);else select.value=String(number<=1?1:2);
    open.href='bai-giang/#'+number;
  }
  select.addEventListener('change',()=>{const number=Number(select.value);if(!Number.isInteger(number))return;frame.src='bai-giang/?v=primary-web-exports-20261203#'+number;update(number);});
  frame.addEventListener('load',()=>{navigationObserver?.disconnect();try{const win=frame.contentWindow;const sync=()=>update(Number(win.location.hash.slice(1))||1);win.addEventListener('hashchange',sync);
    // The slide renderer uses replaceState, which does not fire hashchange.
    const position=win.document.getElementById('pos');if(position){navigationObserver=new MutationObserver(sync);navigationObserver.observe(position,{childList:true,characterData:true,subtree:true});}sync();
  }catch{update(Number(select.value)||1);}});
  update(Number(select.value)||1);
})();
