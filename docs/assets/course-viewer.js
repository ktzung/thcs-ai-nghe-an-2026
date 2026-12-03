'use strict';
(() => {
  const select=document.getElementById('primary-chapter'),frame=document.getElementById('primary-course-frame'),open=document.getElementById('primary-open');
  if(!select||!frame||!open)return;
  select.addEventListener('change',()=>{
    const page=select.value;
    if(!/^\d+$/.test(page))return;
    const target='bai-giang/#'+page;
    frame.src=target;
    open.href=target;
  });
})();
