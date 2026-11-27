'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 document.getElementById('sample-print')?.addEventListener('click',()=>window.print());
 if(document.body.dataset.kind==='kiem-tra'){
  const start=[...document.querySelectorAll('.sample-document h2')].find(e=>e.textContent.startsWith('Đáp án'));
  if(start){let node=start;const nodes=[];while(node){nodes.push(node);node=node.nextElementSibling;}const b=document.createElement('button');b.className='sh-button secondary';b.textContent='Hiện đáp án giảng viên';b.setAttribute('aria-pressed','false');document.querySelector('.sample-header').append(b);let shown=false;const update=()=>{nodes.forEach(n=>n.hidden=!shown);b.textContent=shown?'Ẩn đáp án khi in':'Hiện đáp án giảng viên';b.setAttribute('aria-pressed',String(shown));};b.onclick=()=>{shown=!shown;update();};update();}
 }
 if(window.renderMathInElement)window.renderMathInElement(document.querySelector('[data-math-content]'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,trust:false,maxExpand:500,maxSize:10});
});
