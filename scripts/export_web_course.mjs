/** Export the authored Web slides to editable PPTX and matching PDF download files.
 * Chromium is used only as a local document layout engine, not for external UI automation.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import {Presentation,PresentationFile} from '@oai/artifact-tool';
const ROOT=process.cwd(),WEB=path.join(ROOT,'docs/bai-giang'),BUILD=path.join(ROOT,'.build/course-exports');
const SKILL=process.env.PRESENTATIONS_SKILL_DIR||'/Users/ktdung/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.10127/skills/presentations';
const PYTHON=process.env.RUNTIME_PYTHON||'/Users/ktdung/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3';
process.env.RUNTIME_NODE=process.execPath;
process.env.RUNTIME_NODE_MODULES||='/Users/ktdung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
process.env.RUNTIME_PYTHON||=PYTHON;
const {finalizePresentation}=await import(pathToFileURL(path.join(SKILL,'container_tools/artifact_tool_utils.mjs')).href);
const {makeSpeakerNotesParagraphs}=await import(pathToFileURL(path.join(SKILL,'container_tools/artifact_tool_utils.mjs')).href);
const deck=JSON.parse((await fs.readFile(path.join(WEB,'assets/deck.js'),'utf8')).split('=').slice(1).join('=').trim().replace(/;$/,''));
const run=process.env.EXPORT_REVISION||new Date().toISOString().replace(/[^0-9]/g,'');
const OUT=path.join(BUILD,'final',run);await fs.mkdir(OUT,{recursive:true});await fs.mkdir(path.join(BUILD,'layout'),{recursive:true});await fs.mkdir(path.join(BUILD,'reference'),{recursive:true});await fs.mkdir(path.join(BUILD,'drafts'),{recursive:true});
const fingerprint=crypto.createHash('sha256');for(const f of ['assets/deck.js','assets/app.js','assets/style.css'])fingerprint.update(await fs.readFile(path.join(WEB,f)));
const sourceHash=fingerprint.digest('hex');
const presenterNotes=JSON.parse(await fs.readFile(path.join(ROOT,'scripts/course_presenter_notes.json'),'utf8').catch(()=>'{}'));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--allow-file-access-from-files','--disable-gpu','--no-sandbox']});
const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
await page.goto(pathToFileURL(path.join(WEB,'index.html')).href);await page.evaluate(()=>document.fonts.ready);
await page.addStyleTag({content:'html,body,#app{width:1280px!important;height:720px!important;margin:0!important;padding:0!important;overflow:hidden!important}#stagewrap{position:static!important;display:block!important;padding:0!important}#stage{transform:none!important;border-radius:0!important;box-shadow:none!important;margin:0!important}#dock,#brand,#progress,#rotateTip,#menu,#help,#scrim{display:none!important}.sl,.sl-fade{animation:none!important;transition:none!important;opacity:1!important}'});
function color(value){return !value||value==='rgba(0, 0, 0, 0)'?'none':value;}
function shape(sl,e){
 const border=e.bw?color(e.border):'none',fill=color(e.fill);
 const box={left:e.x,top:e.y,width:e.w,height:e.h};
 if(e.clip&&e.clip!=='none'){
  const tip=e.tip||e.h/2;const pts=[{x:0,y:0},{x:e.w-tip,y:0},{x:e.w,y:e.h/2},{x:e.w-tip,y:e.h},{x:0,y:e.h}];
  if(pts.length>=3)return sl.shapes.add({geometry:'custom',position:box,fill,line:{fill:border,width:e.bw||0,style:'solid'},customPaths:[{width:e.w,height:e.h,commands:[{moveTo:pts[0]},...pts.slice(1).map(p=>({lineTo:p})),{close:{}}]}]});
 }
 const geometry=e.ellipse?'ellipse':e.radius?'roundRect':'rect';
 const s=sl.shapes.add({geometry,position:box,fill,line:{fill:border,width:e.bw||0,style:'solid'},...(e.radius&&geometry!=='ellipse'?{borderRadius:e.radius}:{})});
 if(e.gradient&&e.gradient!=='none'&&e.gradient.startsWith('linear-gradient')){
  // Preserve the Web's faint section-header sheen as a separate editable wash.
  sl.shapes.add({geometry:e.radius?'roundRect':'rect',position:box,fill:'linear(90deg, #ffffff/15 0%, #ffffff/0 60%)',line:{fill:'none',width:0},...(e.radius?{borderRadius:e.radius}:{})});
 }
 return s;
}
function text(sl,e,title){
 const size=Math.round(e.font*0.75*2)/2;
 const width=Math.min(1280-e.x,Math.max(e.w+7,8));
 const b=sl.shapes.add({name:e.title?'Title':e.text.startsWith('Nguồn:')?'Source note':'Web text',geometry:'textbox',position:{left:e.x,top:e.y-Number(process.env.TEXT_Y_OFFSET||0),width,height:Math.min(720-e.y,Math.max(e.h+10,e.font*1.5))},fill:'none',line:{fill:'none',width:0}});
 b.text=e.text;b.text.style={typeface:'Noto Sans',fontSize:size+'pt',color:e.color,bold:e.bold,italic:e.italic,alignment:'left',verticalAlignment:'top',wrap:'none',autoFit:'none',lineSpacing:1};b.text.insets=0;
 return b;
}
async function capture(n,ch,isCover){
 const file=path.join(BUILD,'layout',String(n).padStart(3,'0')+'.json');
 if(process.env.REUSE_LAYOUT==='1'&&await fs.stat(file).catch(()=>null)){const result=JSON.parse(await fs.readFile(file,'utf8'));return result;}
 await page.evaluate(n=>{location.hash=String(n);},n);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const data=await page.evaluate(({title,isCover})=>{
  const stage=document.querySelector('#stage'),sl=stage.firstElementChild,sr=stage.getBoundingClientRect();
  const elements=[];
  const rect=e=>{const r=e.getBoundingClientRect();return {x:r.left-sr.left,y:r.top-sr.top,w:r.width,h:r.height};};
  if(!isCover){
   for(const e of sl.children){
    const c=getComputedStyle(e),r=rect(e);
    if(e.classList.contains('sh'))elements.push({kind:'shape',...r,fill:c.backgroundColor,border:c.borderColor,bw:parseFloat(c.borderWidth)||0,radius:parseFloat(c.borderTopLeftRadius)||0,clip:c.clipPath,gradient:c.backgroundImage,ellipse:e.classList.contains('ov'),tip:parseFloat(c.getPropertyValue('--tip'))||0});
    else if(e.classList.contains('hd-ic')){const svg=e.querySelector('svg');if(svg)elements.push({kind:'svg',...rect(svg),svg:new XMLSerializer().serializeToString(svg).replace(/currentColor/g,c.color)});}
    if(!e.classList.contains('tb'))continue;
    appendText(e);
   }
  }else appendText(sl);
  function appendText(root){
   const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   for(let node;node=walk.nextNode();){
    const parent=node.parentElement;if(!parent||parent.closest('svg,.div-num'))continue;
    const c=getComputedStyle(parent);if(c.display==='none'||c.visibility==='hidden'||Number(c.opacity)===0)continue;
    if(!node.textContent.trim())continue;
    const range=document.createRange(),groups=[];let offset=0,g=null;
    for(const char of node.textContent){
     range.setStart(node,offset);offset+=char.length;range.setEnd(node,offset);
     const r=range.getBoundingClientRect();if(r.width<.001||r.height<.001)continue;
     const x=r.left-sr.left,y=r.top-sr.top;
     const shown=c.textTransform==='uppercase'?char.toLocaleUpperCase('vi-VN'):char;
     if(g&&Math.abs(g.y-y)<.8){g.text+=shown;g.w=Math.max(g.w,x+r.width-g.x);}
     else{g={kind:'text',text:shown,x,y,w:r.width,h:r.height,font:parseFloat(c.fontSize),color:c.color,bold:Number(c.fontWeight)>=600,italic:c.fontStyle==='italic',title:(parent.closest('.tb')?.textContent.trim()===title)||!!parent.closest('h1,h2')};groups.push(g);}
    }
    elements.push(...groups.filter(g=>g.text.trim()));
   }
  }
  return {elements,visibleText:sl.innerText,title,background:getComputedStyle(sl).backgroundColor};
 },{title:ch?.title||'',isCover});
 await fs.writeFile(file,JSON.stringify(data));
 const image=path.join(BUILD,'reference',String(n).padStart(3,'0')+'.png');await page.locator('#stage').screenshot({path:image});
 if(isCover){
  await page.evaluate(()=>{const root=document.querySelector('#stage');const nodes=[],walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);for(let n;n=walk.nextNode();)if(n.textContent.trim()&&!n.parentElement.closest('svg,.div-num'))nodes.push(n);window.__exportHidden=nodes.map(n=>{const s=document.createElement('span');s.style.visibility='hidden';n.replaceWith(s);s.appendChild(n);return s;});});
  await page.locator('#stage').screenshot({path:path.join(BUILD,'reference',String(n).padStart(3,'0')+'-background.png')});
  await page.evaluate(()=>{for(const s of window.__exportHidden||[])s.replaceWith(...s.childNodes);delete window.__exportHidden;});
 }
 return data;
}
let n=3;const manifests=JSON.parse(await fs.readFile(path.join(OUT,'manifest.json'),'utf8').catch(()=>'{"chapters":[]}')).chapters;
try{
 for(const ch of deck.chapters){
  const count=deck.slides.filter(s=>s.ch===ch.id).length,start=n;n+=count+1;
  if(process.env.EXPORT_CHAPTER&&process.env.EXPORT_CHAPTER!==ch.id)continue;
  const p=Presentation.create({slideSize:{width:1280,height:720}});
  const indices=process.env.PILOT==='1'?[start,start+1,start+2]:Array.from({length:count+1},(_,i)=>start+i);
  for(const index of indices){
   const isCover=index===start,body=deck.slides.find(s=>s.ch===ch.id&&s.n===index-start);
   const data=await capture(index,{title:isCover?ch.title:body?.title},isCover);
   const sl=p.slides.add();sl.background.fill=isCover?ch.color:'#FFFFFF';
   if(isCover){const png=await fs.readFile(path.join(BUILD,'reference',String(index).padStart(3,'0')+'-background.png'));sl.images.add({blob:png.buffer.slice(png.byteOffset,png.byteOffset+png.byteLength),contentType:'image/png',position:{left:0,top:0,width:1280,height:720},alt:'Nền trang chuyên đề'});}
   for(const e of data.elements){if(e.kind==='shape')shape(sl,e);else if(e.kind==='text')text(sl,e,data.title);else if(e.kind==='svg'){const b=Buffer.from(e.svg);sl.images.add({blob:b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),contentType:'image/svg+xml',position:{left:e.x,top:e.y,width:e.w,height:e.h},alt:'Biểu tượng minh họa'});}}
   sl.speakerNotes.text=makeSpeakerNotesParagraphs({cues:presenterNotes[ch.id]?.[String(index-start)]?[presenterNotes[ch.id][String(index-start)]]:[],sources:[`Bài giảng Web hiện hành, ${ch.id}${isCover?'':`-${String(index-start).padStart(2,'0')}`}: https://ktzung.github.io/thcs-ai-nghe-an-2026/bai-giang/#${index}`,data.visibleText]});
   console.log('Prepared',ch.id,index);
  }
  const draft=path.join(BUILD,'drafts',ch.id+'-'+run+'.pptx');await(await PresentationFile.exportPptx(p)).save(draft);
  const final=path.join(OUT,ch.id+'_Web_2026.pptx');
  if(process.env.PILOT==='1'){await fs.copyFile(draft,final);}else await finalizePresentation({workspaceDir:ROOT,candidatePath:draft,finalPath:final,pythonExecutable:PYTHON,integrityValidatorPath:path.join(SKILL,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(SKILL,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','12192000,6858000','--cover-role','cover'],approvedFixedTemplateSlideCount:count+1,fontPolicy:{basis:'design',families:['Noto Sans']},verifyArtifactToolImport:true,receiptPath:path.join(BUILD,ch.id+'-'+run+'.validation.json')});
  const pdfPath=final.replace(/\.pptx$/,'.pdf');
  // Convert the validated, editable PowerPoint itself so both formats have one source.
  execFileSync('/Applications/LibreOffice.app/Contents/MacOS/soffice',['-env:UserInstallation=file:///tmp/na-web-export-lo','--headless','--convert-to','pdf','--outdir',OUT,final],{stdio:'pipe',timeout:180000});
  if(!await fs.stat(pdfPath).catch(()=>null))throw Error('PDF conversion did not produce '+ch.id);
  const previous=manifests.findIndex(m=>m.id===ch.id);if(previous>=0)manifests.splice(previous,1);
  manifests.push({id:ch.id,title:ch.title,contentSlides:count,pages:indices.length,webStart:start,pptx:path.basename(final),pdf:path.basename(pdfPath),sourceHash});
  await fs.writeFile(path.join(OUT,'manifest.json'),JSON.stringify({version:'2026.12.03',sourceHash,chapters:manifests.sort((a,b)=>a.id.localeCompare(b.id))},null,2));
  console.log('Exported',final);
 }
}finally{await browser.close();}
