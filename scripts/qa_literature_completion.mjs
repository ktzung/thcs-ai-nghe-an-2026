/** Completion/regression gates for the literature module; no product files are mutated. */
import fs from 'node:fs/promises';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createContext,runInContext} from 'node:vm';
import {inflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const site=path.join(repo,'docs/mon-hoc/ngu-van/sang-tao');
const out=path.join(repo,'.build/literature/completion');
const base=process.env.BASE_URL||'http://127.0.0.1:8769/mon-hoc/ngu-van/sang-tao/';
const promptOnly=process.argv.includes('--prompt-only');
const requirePDF=process.env.REQUIRE_PDF==='1';
await fs.mkdir(out,{recursive:true});
const result={passed:false,base,checks:[],failures:[],errors:[],mounts:0,downloads:0,offline:[]};
function check(value,label,details){result.checks.push(label);if(!value)result.failures.push({label,...(details===undefined?{}:{details})});return !!value;}
async function phase(name,fn){try{await fn();}catch(e){result.failures.push({label:name,error:e.stack||String(e)});}}
const sha=b=>createHash('sha256').update(b).digest('hex');
const vm=createContext({window:{}});
for(const file of ['data/catalog.js','data/prompts.js','data/showcases.js','data/sources.js','assets/prompt-engine.js'])runInContext(readFileSync(path.join(site,file),'utf8'),vm,{filename:file});
const W=vm.window,P=W.LitPrompt;
const resources=W.NV_CATALOG.map(r=>({...r,...W.NV_PROMPTS[r.id],showcase:W.NV_SHOWCASES[r.id]}));
const byId=id=>resources.find(r=>r.id===id);
const headers=t=>[...t.matchAll(/^\d+\. ([A-Z ]+) —/gm)].map(m=>m[1]);
const inputBlock=t=>t.split(/^3\. INPUT DATA[^\n]*\n/m)[1]?.split(/^4\. LEARNING OBJECTIVES/m)[0]||'';
const taskBlocks=t=>t.split(/^5\. TASK[^\n]*\n/m)[1]||'';
function forbiddenKeys(v,p=''){
 const found=[];
 if(Array.isArray(v))v.forEach((x,i)=>found.push(...forbiddenKeys(x,p+'['+i+']')));
 else if(v&&typeof v==='object')for(const[k,x]of Object.entries(v)){
  const next=p+'.'+k;
  if(k.toLowerCase().startsWith('teacher')||['reference','referenceAnswers','answerKey','solution','expected','hypotheses','decisionRules','analyses'].includes(k))found.push(next);
  found.push(...forbiddenKeys(x,next));
 }
 return found;
}
await phase('Prompt engine: source provenance and context changes',async()=>{
 check(resources.length===60,'60 resources available for completion gates');
 for(const r of resources){
  const d=P.defaults(r),filled=P.generate(r,d,'basic'),template=P.generate(r,d,'basic',true);
  check(headers(filled).length===12,r.id+' filled prompt has 12 ordered parts');
  check(template.includes('{{source_reference}}'),r.id+' template exposes source_reference');
  const urls=(r.references||[]).map(x=>x.url).filter(Boolean);
  check(urls.every(url=>filled.includes(url)),r.id+' filled prompt contains its verified source URLs',{missing:urls.filter(u=>!filled.includes(u))});
  const publishedFilled=await fs.readFile(path.join(site,'prompts',r.id+'-mau-da-dien.txt'),'utf8');
  const publishedBasic=await fs.readFile(path.join(site,'prompts',r.id+'-co-ban.txt'),'utf8');
  check(publishedFilled.trim()===filled.trim(),r.id+' downloaded filled TXT matches the current prompt engine');
  check(publishedBasic.includes('{{source_reference}}'),r.id+' downloaded basic TXT exposes source provenance');
 }
 for(const id of ['LIT01','LIT02','REA05']){
  const r=byId(id),d=P.defaults(r),common={...d,literary_work:'Văn bản mới về thư viện',author:'Nhóm tác giả mới',source_text:'Ngữ liệu mới tự biên soạn về một cuộc trao đổi ở thư viện lớp.',source_kind:'Tự biên soạn',source_reference:'Nguồn mới do giáo viên cung cấp',learning_objectives:'Giải thích một lựa chọn bằng căn cứ trong đoạn mới.',visual_style:'Bố cục đơn giản theo dữ liệu mới',assessment_criteria:'Có căn cứ phù hợp và nêu giới hạn.'};
  for(const f of r.fields)common[f.key]='Tham số đã xác nhận cho ngữ liệu mới';
  const changed=P.generate(r,common);
  check(!changed.includes(r.sourceText),id+' new work never reuses original passage');
  const oldNames=id==='LIT01'?['Thánh Gióng','Phù Đổng','GIONG_DSVH']:['Lão Hạc','cậu Vàng','Binh Tư','ông giáo'];
  check(oldNames.every(n=>!changed.toLocaleLowerCase('vi').includes(n.toLocaleLowerCase('vi'))),id+' new work drops named sample facts',{found:oldNames.filter(n=>changed.toLocaleLowerCase('vi').includes(n.toLocaleLowerCase('vi')))});
  for(const [scenario,values] of [['source-only',{...d,source_text:'Một văn bản mới không có các nhân vật và ngôi kể của mẫu.'}],['author-only',{...d,author:'Tác giả khác đã được giáo viên xác nhận'}]]){
   const text=P.generate(r,values),tail=taskBlocks(text);
   check(tail.includes(P.portable[r.showcase.type]),id+' '+scenario+' takes the source-neutral method');
   check(!tail.includes(r.prompt.task),id+' '+scenario+' does not reuse the authored task');
   check(!r.prompt.pedagogicalRequirements.some(t=>tail.includes(t)),id+' '+scenario+' does not retain sample-specific pedagogical constraints');
   check(!(r.references||[]).map(x=>x.url).filter(Boolean).some(u=>inputBlock(text).includes(u)),id+' '+scenario+' does not inherit old provenance links');
  }
 }
});

if(!promptOnly){
 const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true});
 const page=await context.newPage();let current='';
 page.on('pageerror',e=>result.errors.push({resource:current,error:e.message}));
 const open=async hash=>{await page.goto(base+hash,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#literature-app')?.children.length>0);await page.evaluate(()=>document.fonts.ready);};
 const downloadText=async selector=>{const event=page.waitForEvent('download');await page.locator(selector).click();const d=await event,target=path.join(out,d.suggestedFilename());await d.saveAs(target);return fs.readFile(target,'utf8');};
 await phase('All 120 authored artifact editions mount and expose honest downloads',async()=>{
  let pdfs=0;
  for(const r of resources)for(const edition of ['giao-vien','hoc-sinh']){
   current=r.id+' '+edition;const artifact=r.artifacts[edition];const response=await page.goto(new URL(artifact.html,base).href,{waitUntil:'load'});
   check(response?.ok(),current+' HTML served');
   await page.locator('.artifact-main').waitFor();await page.evaluate(()=>document.fonts.ready);
   check((await page.locator('.artifact-main').innerText()).trim().length>80,current+' contains a substantive rendered artifact');
   check(await page.locator('body').getAttribute('data-mode')===(edition==='giao-vien'?'teacher':'student'),current+' mode is correct');
   const payload=await page.evaluate(()=>window.LIT_ARTIFACT);
   check(payload?.id===r.id,current+' mounts its own data rather than another example');
   if(edition==='hoc-sinh')check(!forbiddenKeys(payload).length,current+' HTML data omits teacher-only fields',{found:forbiddenKeys(payload)});
   const jsonResponse=await context.request.get(new URL(artifact.json,base).href);check(jsonResponse.ok(),current+' editable JSON downloads');
   const json=await jsonResponse.json();check(json.id===r.id,current+' editable JSON is the selected resource');
   if(edition==='hoc-sinh')check(!forbiddenKeys(json).length,current+' JSON omits teacher-only fields',{found:forbiddenKeys(json)});
   if(edition==='hoc-sinh'&&['escape','clue-hunt','quest','metaphor-game'].includes(r.showcase.type))check(json.showcase.puzzles.every(q=>Number.isInteger(q.correct)&&q.feedback?.length===q.options.length),current+' self-check game keeps its functional response data');
   if(artifact.pdf){const pdf=await context.request.get(new URL(artifact.pdf,base).href);const bytes=await pdf.body();check(pdf.ok()&&bytes.subarray(0,5).toString()==='%PDF-'&&bytes.length>1000,current+' PDF is a real nonempty PDF');pdfs++;}
   result.mounts++;result.downloads+=artifact.pdf?3:2;
  }
  check(pdfs===0||pdfs===120,'PDF manifest coverage is complete, rather than partial',{pdfs});
  if(requirePDF)check(pdfs===120,'120 real PDF files required by final build',{pdfs});
  result.pdfs=pdfs;
  const hashes=[];for(const r of resources){const res=await context.request.get(new URL(r.thumbnail,base).href);const bytes=await res.body();check(res.ok()&&bytes.length>100,r.id+' current thumbnail is downloadable');hashes.push(sha(bytes));}
  check(new Set(hashes).size===60,'60 thumbnails have distinct actual file contents');
 });
 await phase('Preview toolbar links follow the selected resource and edition',async()=>{
  for(const r of resources){
   current=r.id+' toolbar';await open('#tai-nguyen/'+r.id+'/san-pham');
   for(const edition of ['giao-vien','hoc-sinh']){
    await page.locator('#nv-preview-mode').selectOption(edition);
    const paths=r.artifacts[edition];
    for(const [selector,key] of [['#nv-artifact-html','html'],['#nv-artifact-json','json'],...(paths.pdf?[['#nv-artifact-pdf','pdf']]:[])])check(await page.locator(selector).getAttribute('href')===paths[key],r.id+' '+edition+' preview links its own '+key);
    check(await page.locator('#nv-artifact-frame').getAttribute('src')===paths.html,r.id+' '+edition+' preview opens its own interactive artifact');
   }
  }
 });
 await phase('Prompt Builder prevents stale context, preserves manual work and escapes source input',async()=>{
  current='builder';await open('#tai-nguyen/LIT02/tuy-chinh');
  const r=byId('LIT02');
  await page.locator('#nv-field-literary_work').fill('Câu chuyện mới ở thư viện');
  for(const key of ['source_text','author','source_reference','learning_objectives',...r.fields.map(f=>f.key)])check((await page.locator('#nv-field-'+key).inputValue())==='', 'work change clears '+key);
  const source='Ngữ liệu mới tự biên soạn: Mai đưa sách cho Tú, hai bạn cùng xác nhận lịch trả.';
  await page.locator('#nv-field-source_text').fill(source);
  await page.locator('#nv-field-author').fill('Tổ Ngữ văn tự biên soạn');
  await page.locator('#nv-field-source_reference').fill('Bản tự biên soạn được phép dùng trong lớp');
  await page.locator('#nv-field-learning_objectives').fill('Nêu một quan hệ và dẫn chứng từ nguồn mới.');
  for(const f of r.fields){const input=page.locator('#nv-field-'+f.key);if(await input.evaluate(e=>e.tagName)==='SELECT'){const options=await input.locator('option').allTextContents();await input.selectOption({label:options.at(-1)});}else await input.fill('Thông số mới cho '+f.key);}
  const prompt=await page.locator('#nv-builder-prompt').inputValue();
  check(prompt.includes(source)&&!prompt.includes('cậu Vàng')&&!prompt.includes('Binh Tư'),'builder uses the supplied new source');
  await page.locator('#nv-manual').check();const marker='GHI CHÚ RIÊNG KHÔNG ĐƯỢC MẤT '+Date.now(),manualText=prompt+'\n'+marker;await page.locator('#nv-builder-prompt').fill(manualText);await page.locator('#nv-manual').uncheck();
  const versions=JSON.parse(await downloadText('#nv-export-versions'));
  check(versions.versions.some(v=>v.prompt===manualText),'turning manual editing off snapshots the exact prior manual text');
  const snapshot=versions.versions.findIndex(v=>v.prompt===manualText);
  if(snapshot>=0){await page.locator('[data-restore-version="'+snapshot+'"]').click();check((await page.locator('#nv-builder-prompt').inputValue())===manualText,'saved manual text can be restored exactly');}
  await page.locator('#nv-manual').uncheck();
  const malicious='</textarea><img src=x onerror="window.__nvCompletionXss=1"><script>window.__nvCompletionXss=2</script> Ngữ liệu do giáo viên kiểm tra.';
  await page.evaluate(()=>window.__nvCompletionXss=0);await page.locator('#nv-field-source_text').fill(malicious);await page.reload({waitUntil:'load'});await page.locator('#nv-builder-prompt').waitFor();
  check((await page.locator('#nv-field-source_text').inputValue())===malicious,'arbitrary source text survives draft restore literally');
  check(await page.evaluate(()=>!window.__nvCompletionXss&&!document.querySelector('img[src="x"]')),'source HTML/script content never executes in the application');
 });
 await phase('Storage failure is reported truthfully',async()=>{
  const limited=await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true});await limited.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Completion test quota','QuotaExceededError');};});
  const p=await limited.newPage();await p.goto(base+'#tai-nguyen/WRI01/tuy-chinh',{waitUntil:'load'});await p.locator('#nv-builder-prompt').waitFor();await p.locator('#nv-field-literary_work').fill('Một ngữ liệu mới');
  const status=await p.locator('#nv-builder-status').innerText();check(/chưa cho lưu|tải TXT|tải.*JSON/i.test(status)&&!status.includes('được lưu trên thiết bị'),'blocked storage does not claim the prompt draft is saved',{status});
  await p.locator('#nv-save-version').click();check((await p.locator('#nv-toast').innerText()).includes('chưa cho lưu'),'blocked storage saving a version gives an export fallback');await limited.close();
 });
 await phase('Seven tabs, browser history and discoverable entry points',async()=>{
  await open('#thu-vien');await page.locator('[data-category="REA"]').click();await page.locator('#nv-search').fill('doc');const filter=page.url();const first=page.locator('.nv-resource-grid .nv-card h3 a').first();await first.click();await page.locator('#nv-detail-select').waitFor({state:'attached'});await page.goBack();await page.locator('#nv-search').waitFor();check(page.url()===filter&&(await page.locator('#nv-search').inputValue())==='doc','Back restores the gallery filter context');
  const tabs=['san-pham','tong-quan','master-prompt','tuy-chinh','huong-dan','tren-lop','kiem-tra'];
  for(const tab of tabs){await open('#tai-nguyen/PRO06/'+tab);check((await page.locator('#nv-detail-select').inputValue())===tab,'PRO06 deep link opens '+tab);}
  await page.setViewportSize({width:390,height:900});await open('#tai-nguyen/REA02/san-pham');check(await page.locator('#nv-detail-select').isVisible(),'mobile has a labeled section selector');await page.locator('#nv-detail-select').selectOption('tuy-chinh');await page.locator('#nv-builder-prompt').waitFor();check(page.url().endsWith('/tuy-chinh'),'mobile section selector updates the shareable route');
  const origin=new URL('../../../',base).href;
  for(const [name,url] of [['Ngữ văn',new URL('../',base).href],['Trang chủ',origin],['Danh mục môn',new URL('mon-hoc/',origin).href]]){await page.goto(url,{waitUntil:'load'});const entries=await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.href));check(entries.some(u=>u.startsWith(base)),name+' has a real entry into the creative literature module');}
 });
 // ZIP central-directory reader avoids a new dependency and extracts only the module/shared assets.
 function zipEntries(buffer){let end=-1;for(let i=buffer.length-22;i>=Math.max(0,buffer.length-65557);i--)if(buffer.readUInt32LE(i)===0x06054b50){end=i;break;}if(end<0)throw Error('No ZIP directory');let p=buffer.readUInt32LE(end+16),count=buffer.readUInt16LE(end+10);const entries=[];for(let i=0;i<count;i++){if(buffer.readUInt32LE(p)!==0x02014b50)throw Error('Bad ZIP central header');const method=buffer.readUInt16LE(p+10),size=buffer.readUInt32LE(p+20),nameLength=buffer.readUInt16LE(p+28),extraLength=buffer.readUInt16LE(p+30),commentLength=buffer.readUInt16LE(p+32),offset=buffer.readUInt32LE(p+42),name=buffer.subarray(p+46,p+46+nameLength).toString('utf8');entries.push({name,method,size,offset});p+=46+nameLength+extraLength+commentLength;}return entries;}
 async function extractZip(file,dest){const bytes=await fs.readFile(file),entries=zipEntries(bytes);await fs.rm(dest,{recursive:true,force:true});await fs.mkdir(dest,{recursive:true});for(const e of entries){if(e.name.endsWith('/'))continue;if(!(['mon-hoc/ngu-van/','mon-hoc/assets/','assets/'].some(prefix=>e.name.startsWith(prefix))||['mon-hoc/index.html','BAT_DAU.html','HUONG_DAN.txt'].includes(e.name)))continue;const target=path.resolve(dest,e.name);if(!target.startsWith(dest+path.sep))throw Error('ZIP path escapes test directory');const local=e.offset;if(bytes.readUInt32LE(local)!==0x04034b50)throw Error('Bad local ZIP header');const start=local+30+bytes.readUInt16LE(local+26)+bytes.readUInt16LE(local+28),compressed=bytes.subarray(start,start+e.size),content=e.method===0?compressed:e.method===8?inflateRawSync(compressed):null;if(!content)throw Error('Unsupported ZIP method '+e.method);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,content);}return entries;}
 await phase('Both ZIPs contain the actual module and run without network',async()=>{
  for(const [name,file] of [['dedicated','Ngu_van_sang_tao.zip'],['global','Bo_san_pham_13_mon.zip']]){
   const dest=path.join(out,'offline-'+name),entries=await extractZip(path.join(repo,'docs/resources/subject-studio',file),dest),entryNames=new Set(entries.map(e=>e.name)),modulePrefix='mon-hoc/ngu-van/sang-tao/';
   check(resources.every(r=>['giao-vien','hoc-sinh'].every(m=>entryNames.has(modulePrefix+r.artifacts[m].html)&&entryNames.has(modulePrefix+r.artifacts[m].json))),name+' ZIP contains all 120 HTML and 120 JSON artifact files');
   if(requirePDF)check(resources.every(r=>['giao-vien','hoc-sinh'].every(m=>entryNames.has(modulePrefix+r.artifacts[m].pdf))),name+' ZIP contains all PDF files');
   const synced=['index.html','data/catalog.js','data/prompts.js','data/showcases.js','assets/gallery.js','assets/prompt-engine.js',...resources.flatMap(r=>[r.thumbnail,...['giao-vien','hoc-sinh'].flatMap(m=>Object.values(r.artifacts[m]))])],different=[];
   for(const relative of new Set(synced)){const extracted=path.join(dest,modulePrefix,relative),original=path.join(site,relative);if(!existsSync(extracted)||sha(await fs.readFile(extracted))!==sha(await fs.readFile(original)))different.push(relative);}
   check(!different.length,name+' ZIP ships the current artifacts, PDFs, thumbnails and prompt runtime',{different});
   const offline=await browser.newContext({viewport:{width:390,height:900},acceptDownloads:true}),op=await offline.newPage(),online=[],offlineErrors=[];await offline.route('**/*',r=>{if(/^https?:/.test(r.request().url())){online.push(r.request().url());return r.abort();}return r.continue();});op.on('pageerror',e=>offlineErrors.push(e.message));
   const entry=pathToFileURL(path.join(dest,modulePrefix,'index.html')).href;await op.goto(entry+'#thu-vien',{waitUntil:'load'});await op.locator('#nv-search').waitFor();check(await op.locator('.nv-resource-grid .nv-card').count()===18,name+' offline gallery runs');
   await op.locator('.nv-breadcrumb a').first().click();await op.locator('#office-image').waitFor();
   check(new URL(op.url()).pathname.endsWith('/mon-hoc/ngu-van/index.html'),name+' module breadcrumb reaches the legacy Ngữ văn studio offline');
   await op.waitForFunction(()=>document.querySelector('#office-image')?.naturalWidth>0);check(await op.locator('#office-image').evaluate(e=>e.naturalWidth>0),name+' legacy Word preview loads offline');
   const manifest=await op.evaluate(()=>window.OFFICE_SAMPLES),legacyPrefix='mon-hoc/ngu-van/',legacyFiles=[];
   for(const record of Object.values(manifest.jobs).flat())for(const item of [record.edit,record.pdf,...record.images.map(href=>({href}))]){
    const relative=legacyPrefix+item.href,target=path.join(dest,relative);legacyFiles.push(relative);
    check(entryNames.has(relative)&&existsSync(target),name+' legacy file packaged: '+item.href);
    if(item.sha256&&existsSync(target))check(sha(await fs.readFile(target))===item.sha256,name+' legacy file retains its published hash: '+item.href);
   }
   for(const [job,selector,magic] of [['giao-an','.office-edit','PK'],['bai-giang','.office-edit','PK'],['bai-giang','.office-pdf-download','%PDF-']]){
    await op.goto(pathToFileURL(path.join(dest,legacyPrefix,'index.html')).href+'#viec-'+job,{waitUntil:'load'});if(selector==='.office-pdf-download')await op.locator('#job-download-extra summary').click();await op.locator(selector).waitFor();
    const pending=op.waitForEvent('download');await op.locator(selector).click();const download=await pending,target=path.join(out,name+'-'+download.suggestedFilename());await download.saveAs(target);const bytes=await fs.readFile(target);check(bytes.subarray(0,magic.length).toString()===magic,name+' legacy '+job+' '+(magic==='PK'?'editable Office':'PDF')+' downloads offline');
   }
   await op.locator('.breadcrumb a').first().click();check(new URL(op.url()).pathname.endsWith('/mon-hoc/index.html'),name+' legacy breadcrumb reaches the local subject hub');
   check(await op.locator('a[href*="ngu-van"]').count()>0,name+' local subject hub links back into Ngữ văn');
   await op.goto(entry+'#tai-nguyen/WRI01/tuy-chinh',{waitUntil:'load'});await op.locator('#nv-builder-prompt').waitFor();await op.locator('#nv-field-literary_work').fill('Ngữ liệu ngoại tuyến');check((await op.locator('#nv-builder-prompt').inputValue()).includes('Ngữ liệu ngoại tuyến'),name+' offline prompt studio works');
   await op.goto(entry+'#tai-nguyen/MED01/san-pham',{waitUntil:'load'});await op.frameLocator('#nv-artifact-frame').locator('.artifact-main').waitFor();check(await op.frameLocator('#nv-artifact-frame').locator('.a-story-panel').count()>=1,name+' offline interactive artifact mounts');
   check(!offlineErrors.length,name+' offline has no uncaught errors',offlineErrors);check(!online.length,name+' core workflows make no network requests',online);result.offline.push({name,entries:entries.length,legacyFiles:legacyFiles.length,errors:offlineErrors,online});await offline.close();
  }
 });
 check(!result.errors.length,'no uncaught browser errors across completion run',result.errors);
 await context.close();await browser.close();
}
result.passed=!result.failures.length;result.checkCount=result.checks.length;
await fs.writeFile(path.join(out,'qa-completion.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({passed:result.passed,checks:result.checkCount,mounts:result.mounts,downloads:result.downloads,pdfs:result.pdfs,failures:result.failures.length}));
if(result.failures.length){console.log(JSON.stringify(result.failures.slice(0,15),null,2));process.exitCode=1;}
