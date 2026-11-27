'use strict';
(() => {
 document.documentElement.classList.add('ui-ready');
 const menu=document.querySelector('.app-menu-toggle'),nav=document.getElementById('app-nav');
 function closeMenu(){if(!menu||!nav)return;menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}
 if(menu&&nav){menu.onclick=()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);};nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});}
 if(location.protocol==='file:'){
  document.querySelectorAll('[data-online]:not([data-local-subjects])').forEach(a=>{a.href=a.dataset.online;});
  const subjects=document.querySelector('[data-local-subjects]');if(subjects)document.querySelectorAll('[data-home]').forEach(a=>a.href=subjects.href);
 }
 if(document.body.hasAttribute('data-homepage')){
  const aliases={'#xem-slide':'khoa-hoc.html#xem-slide','#hoc-lieu':'hoc-lieu.html','#master-prompt':'prompts.html','#san-pham':'hoc-lieu.html#san-pham','#trai-nghiem':'hoc-lieu.html#trai-nghiem','#huong-dan':'hoc-lieu.html#huong-dan','#gioi-thieu':'khoa-hoc.html#gioi-thieu','#chuyen-hoa':'hoc-lieu.html#chuyen-hoa','#giang-vien':'khoa-hoc.html#giang-vien'};
  function alias(){const target=aliases[location.hash]||(/^#cd0[1-6]$/.test(location.hash)?'khoa-hoc.html'+location.hash:null);if(target)location.replace(new URL(target,location.href).href);}
  alias();window.addEventListener('hashchange',alias);
 }
 const change=document.getElementById('subject-switch');if(change)change.onchange=()=>{location.href=new URL('../'+change.value+'/index.html',location.href).href;};
 const areas=[...document.querySelectorAll('[data-library-area]')];
 if(areas.length){
  function library(move=false){const hash=location.hash.slice(1),area=['san-pham','trai-nghiem'].includes(hash)?'examples':['tai-ve','huong-dan','chuyen-hoa'].includes(hash)?'downloads':'find';areas.forEach(el=>el.hidden=el.dataset.libraryArea!==area);document.querySelectorAll('[data-library-mode]').forEach(a=>{if(a.dataset.libraryMode===area)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});const target=document.getElementById(hash);if(target){for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;if(move)target.scrollIntoView({block:'start',behavior:'instant'});}}
  library();if(location.hash)document.fonts.ready.then(()=>library(true));window.addEventListener('hashchange',()=>library(true));
 }
})();
