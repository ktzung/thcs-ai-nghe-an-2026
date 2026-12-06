/* Instructor sharing policy: use existing learning resources on the Web. */
(() => {
 'use strict';
 const script=document.currentScript,base=script?new URL('../',script.src):new URL('./',location.href);
 const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,' ').trim();
 const asset=/\.(?:zip|rar|7z|pptx?|pdf|docx?|xlsx?|md|txt|json|csv)$/i;
 const copyFile=/\.(?:html?|zip|rar|7z|pptx?|pdf|docx?|xlsx?|md|txt|json|csv|svg|tex)$/i;
 function resourceCopy(href,download=''){
  if(copyFile.test(download))return true;
  let u;try{u=new URL(href,location.href);}catch{return false;}
  if(asset.test(u.pathname))return true;
  if(u.origin!==base.origin)return false;
  const relative=u.pathname.startsWith(base.pathname)?u.pathname.slice(base.pathname.length):u.pathname;
  if(/^versions\//.test(relative))return true;
  if(/(?:^|\/)hoc-lieu\.html$/.test(u.pathname)&&u.hash==='#tai-ve')return true;
  return /^(?:mon-hoc\/|resources\/(?:slides|visual-web|subject-studio|master-prompts)\/)/.test(relative)&&asset.test(u.pathname);
 }
 function blocked(el){
  if(el.hasAttribute('data-learning-download-hidden'))return true;
  if(el.closest('[data-instructor-statistics]'))return false;
  // The instructor requested real exports from the question-bank application.
  // This exception covers its generated work only, not copies of course resources.
  if(el.hasAttribute('data-user-output')&&el.closest('[data-question-bank-app]')&&/\/ngan-hang-cau-hoi(?:\/index\.html)?\/?$/.test(location.pathname))return false;
  if(el.matches('[download],[data-export],[data-print],[data-download-version],#print-work,#formula-export'))return true;
  if(el.matches('[data-export="html"],[data-export="pdf"],button[data-print],#nv-artifact-print,#download-model'))return true;
  if(el.matches('.app-download,.download-section,.download-choices,.home-download,.office-more,#tai-ve'))return true;
  const rawText=String(el.textContent||el.getAttribute('aria-label')||'').toLocaleLowerCase('vi').replace(/\s+/g,' ').trim(),text=normalize(rawText);
  if(el.matches('a,button,summary')){
   if((/^(?:tải|xuất|download|export|print)(?:\s|\/|$)/.test(rawText)&&!/^tải lại(?:\s|$)/.test(rawText))||/^(?:in|mo ban in)(?:\s|\/|$)/.test(text)||/^luu\b.*\b(?:pdf|txt|json|csv|html|svg|tex)\b/.test(text))return true;
   if(/^(?:tai|xuat|luu)\b.*\bpdf\b/.test(text)&&el.closest('#teacher-workspace-root,.nv-root,#nv-app,.artifact-root,#sample-view'))return true;
   if(/^(?:tai|dung|goi)\b.*ngoai tuyen/.test(text)||text==='tai them')return true;
  }
  if(el.tagName==='A'&&el.hasAttribute('download')){try{if(copyFile.test(new URL(el.getAttribute('href')||'',location.href).pathname))return true;}catch{}}
  if(el.tagName==='A'&&/^(?:blob:|data:)/.test(el.getAttribute('href')||''))return true;
  if(el.tagName==='A')return resourceCopy(el.getAttribute('href')||'',el.getAttribute('download')||'')||(el.getAttribute('href')==='#tai-ve'&&!el.hasAttribute('data-library-mode'));
  return false;
 }
 function hide(el){
  if(!el.hasAttribute('data-learning-download-hidden'))el.setAttribute('data-learning-download-hidden','');
  if(!el.hidden)el.hidden=true;
  if(el.tagName==='BUTTON')el.disabled=true;
  if(el.tagName==='A'){el.removeAttribute('href');el.removeAttribute('download');}
 }
 function apply(root=document){
  const selector='a,button,summary,.download-section,.download-choices,.home-download,.office-more,#tai-ve';
  if(root instanceof Element&&root.matches(selector)&&blocked(root))hide(root);
  root.querySelectorAll?.(selector).forEach(el=>{if(blocked(el))hide(el);});
 }
 const style=document.createElement('style');style.textContent='[data-learning-download-hidden]{display:none!important}';document.head.appendChild(style);
 apply();
 const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')apply(r.target);else for(const n of r.addedNodes)if(n.nodeType===1)apply(n);}});
 observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['href','download','hidden','aria-label']});
 document.addEventListener('click',e=>{const el=e.target.closest?.('a,button,summary');if(el&&blocked(el)){e.preventDefault();e.stopImmediatePropagation();hide(el);}},true);
 window.LearningSharing={mode:'online-only',resourceCopy,apply};
})();
