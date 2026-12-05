/** End-to-end acceptance checks for the online, all-level visual learning workbench. */
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
let playwright;
try{playwright=process.env.PLAYWRIGHT_MODULE?await import(process.env.PLAYWRIGHT_MODULE):require('playwright')}
catch(error){if(process.env.PLAYWRIGHT_MODULE)throw error;playwright=require('/Users/ktdung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')}
const {chromium}=playwright;
const root=path.resolve(import.meta.dirname,'..');
const site=path.join(root,'docs');
const base=(process.env.BASE_URL||'http://127.0.0.1:8850/').replace(/\/?$/,'/');
const studio=base.endsWith('/studio/')?base:base+'studio/';
const website=new URL('../',studio).href;
const edgeFocused=process.env.QA_FOCUS==='edges';
const focused=edgeFocused||process.env.QA_FOCUS==='workbench';
const out=path.join(root,'.build/studio');await fs.mkdir(out,{recursive:true});
const problems=[],checks=[],events={downloads:[],pageErrors:[],failedLocalAssets:[]};
function check(condition,label,detail){checks.push(label);if(!condition)problems.push({label,...(detail===undefined?{}:{detail})});}
function assert(condition,label,detail){check(condition,label,detail);if(!condition)throw new Error(label+(detail===undefined?'':' '+JSON.stringify(detail)));}
const payload={window:{}};vm.createContext(payload);
vm.runInContext(await fs.readFile(path.join(site,'studio/data/catalog.js'),'utf8'),payload);
const catalog=JSON.parse(JSON.stringify(payload.window.STUDIO));
for(const name of await fs.readdir(path.join(site,'studio/data'))){if(/^r-.*\.js$/.test(name))vm.runInContext(await fs.readFile(path.join(site,'studio/data',name),'utf8'),payload);}
const full=JSON.parse(JSON.stringify(payload.window.STUDIO_RES||{}));
const resources=catalog.resources,subjects=catalog.subjects;
const levels={mn:8,th:14,thcs:124,thpt:15};
const typeRepresentatives=[...new Map(resources.map(r=>[r.type,r])).values()];
let label='schema';
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const context=await browser.newContext({viewport:{width:1366,height:960},acceptDownloads:true,reducedMotion:'reduce'});
const page=await context.newPage();
function watch(p){
 p.on('download',d=>events.downloads.push({label,name:d.suggestedFilename()}));
 p.on('pageerror',error=>events.pageErrors.push({label,error:error.message}));
 p.on('response',response=>{if(response.status()>=400&&response.url().startsWith(website))events.failedLocalAssets.push({label,url:response.url(),status:response.status()});});
}
watch(page);
const visibleExports=()=>[...document.querySelectorAll('a,button,input[type=button],input[type=submit]')].filter(e=>!e.closest('[hidden]')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&!!e.getClientRects().length).filter(e=>{const text=(e.textContent||e.value||e.getAttribute('aria-label')||'').trim();return e.hasAttribute('download')||(/^(tải|xuất|in|download|export|print)(?:\s|\/|$)/i.test(text)&&!/^tải lại(?:\s|$)/i.test(text))||/\.(zip|pdf|pptx?|docx?|xlsx?|md|txt|json|csv)(?:[?#]|$)/i.test(e.getAttribute('href')||'');}).map(e=>({text:(e.textContent||e.value||'').trim(),href:e.getAttribute('href')}));
async function onlineOnly(p=page){await p.waitForFunction(()=>window.LearningSharing?.mode==='online-only');const found=await p.evaluate(visibleExports);check(found.length===0,label+' has no learner file exports',found);}
async function detail(resource,p=page){await p.goto(studio+'#/r/'+resource.uid);await p.locator('.st-dh').waitFor();await p.waitForFunction(uid=>window.STUDIO_RES?.[uid],resource.uid);}
async function tab(id,p=page){await p.locator('#tab-'+id).click();await p.locator('#panel-'+id).waitFor({state:'visible'});}
async function noOverflow(p=page){const dimensions=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));check(dimensions.scroll<=dimensions.width+1,label+' fits viewport',dimensions);}
// Capture only actual model state: demo instructions/status outside .st-stage cannot pass this check.
async function modelState(p=page){return p.locator('.st-stage').evaluate(root=>JSON.stringify({text:root.innerText,controls:[...root.querySelectorAll('input,select,textarea')].map(e=>({tag:e.tagName,type:e.type,value:e.value,checked:e.checked})),pressed:[...root.querySelectorAll('[aria-pressed]')].map(e=>e.getAttribute('aria-pressed')),geometry:[...root.querySelectorAll('svg path,svg circle,svg polygon,svg line')].map(e=>['d','cx','cy','points','x1','y1','x2','y2','fill'].map(a=>e.getAttribute(a)))}));}
try{
 if(!focused){
 check(resources.length===161,'161 authored Studio resources',{actual:resources.length});
 check(subjects.length===14,'14 subject/activity groups',{actual:subjects.length});
 check(new Set(resources.map(r=>r.uid)).size===resources.length,'resource IDs unique');
 check(typeRepresentatives.length===21,'21 interactive engine types',{actual:typeRepresentatives.length});
 for(const [level,total] of Object.entries(levels))check(resources.filter(r=>r.level===level).length===total,level+' authentic level coverage',{expected:total,actual:resources.filter(r=>r.level===level).length});
 for(const level of ['th','thpt'])check(new Set(resources.filter(r=>r.level===level).map(r=>r.slug)).size===13,level+' covers every subject group');
 for(const r of resources){
  const item=full[r.uid];check(!!item,r.uid+' full authored data exists');if(!item)continue;
  check(item.level===r.level,r.uid+' consistent level metadata');
  check(item.practice&&['input','output','reference'].every(k=>typeof item.practice[k]==='string'&&item.practice[k].trim().length>0)&&Array.isArray(item.practice.criteria)&&item.practice.criteria.length>=3,r.uid+' concrete input/output/reference/comparison criteria');
  check(Array.isArray(item.g),r.uid+' grade array');
  if(item.level==='mn')check(item.g.length===0&&typeof item.ageBand==='string'&&/tuổi/.test(item.ageBand),r.uid+' preschool age language');
  if(item.level==='th')check(item.g.length>0&&item.g.every(g=>g>=1&&g<=5),r.uid+' primary grade range');
  if(item.level==='thcs')check(item.g.length>0&&item.g.every(g=>g>=6&&g<=9),r.uid+' lower-secondary grade range');
  if(item.level==='thpt')check(item.g.length>0&&item.g.every(g=>g>=10&&g<=12),r.uid+' upper-secondary grade range');
  check(typeof item.subjectLabel==='string'&&item.subjectLabel.length>1,r.uid+' age-appropriate subject/activity label');
 }
 // Existing course artifacts are a regression boundary, rather than re-generated test fixtures.
 const baseline=process.env.BASELINE_COMMIT||'a68fcc1';
 const untouched=execFileSync('/opt/homebrew/bin/git',['diff','--name-only',baseline,'--','docs/bai-giang'],{cwd:root,encoding:'utf8'}).trim();
 check(!untouched,'canonical six-module slides preserved',untouched);
 for(const d of(await fs.readdir(path.join(site,'resources/readers'),{withFileTypes:true})).filter(d=>d.isDirectory())){const rel='docs/resources/readers/'+d.name+'/index.html',original=execFileSync('/opt/homebrew/bin/git',['show',baseline+':'+rel],{cwd:root,encoding:'utf8'}),now=await fs.readFile(path.join(root,rel),'utf8');const main=s=>s.slice(s.indexOf('<main'),s.indexOf('</main>')+7);check(main(now)===main(original),'canonical reader '+d.name+' content preserved');}
 const deckText=await fs.readFile(path.join(site,'bai-giang/assets/deck.js'),'utf8');const deck=JSON.parse(deckText.slice(deckText.indexOf('=')+1).trim().replace(/;$/,''));check(deck.chapters.length===6&&deck.slides.length===132,'six modules and132 content slides preserved');
 const readerDirs=(await fs.readdir(path.join(site,'resources/readers'),{withFileTypes:true})).filter(d=>d.isDirectory());check(readerDirs.length===13,'thirteen read-online document readers preserved');
 for(const reader of readerDirs){const response=await context.request.get(website+'resources/readers/'+reader.name+'/');check(response.ok(),'existing reader '+reader.name+' available',response.status());}
 // Homepage entries must go to this exact GitHub Pages path, not another hosting service.
 for(const file of ['index.html','hoc-lieu.html','truc-quan/index.html','mon-hoc/index.html']){
  label='entry '+file;await page.goto(website+file);const entry=await page.locator('a[href*="studio/"]').evaluateAll(es=>es.filter(e=>!!e.getClientRects().length&&!e.closest('[hidden]')).map(e=>e.href));check(entry.some(href=>href.startsWith(studio)),label+' opens the same-site Studio',entry);await onlineOnly();
 }
 // Gallery contracts filled in with the UI's semantic selectors below.
 label='gallery';await page.goto(studio);await page.locator('.st-grid .st-card').first().waitFor();
 const policy=await page.evaluate(()=>{const nodes=['Tài liệu','Tải lại ảnh','Tải TXT'].map(text=>{const b=document.createElement('button');b.textContent=text;document.body.appendChild(b);return b;});window.LearningSharing.apply();const result=nodes.map(e=>({text:e.textContent,visible:!e.hidden&&getComputedStyle(e).display!=='none'}));nodes.forEach(e=>e.remove());return result;});
 check(policy[0].visible&&policy[1].visible&&!policy[2].visible,'online-only policy preserves document navigation and image retry',policy);
 const levelButtons=page.locator('[data-level]');
 await levelButtons.first().waitFor();
 for(const [level,total] of Object.entries(levels)){
  label='filter '+level;await page.locator('[data-level="'+level+'"]').click();
  const expected=resources.filter(r=>r.level===level).map(r=>r.uid).sort();
  const ids=await page.locator('.st-grid .st-card').evaluateAll(es=>es.map(e=>decodeURIComponent((e.getAttribute('href')||'').split('/r/')[1]||'').split('?')[0]).sort());check(JSON.stringify(ids)===JSON.stringify(expected),label+' displays only the correct authored resources',{expected:total,actual:ids.length});
  const savedUrl=page.url();await page.reload();await page.locator('[data-level="'+level+'"]').waitFor();check(await page.locator('[data-level="'+level+'"]').getAttribute('aria-pressed')==='true',label+' survives shared URL/reload',savedUrl);
 }
 await page.locator('[data-level="th"]').click();
 const subjectSelect=page.locator('[data-filter="subject"]');await subjectSelect.selectOption({value:'toan'});
 const mathPrimary=resources.filter(r=>r.level==='th'&&r.slug==='toan');check(await page.locator('.st-grid .st-card').count()===mathPrimary.length,'level and subject filters compose');
 const search=page.getByRole('searchbox',{name:'Tìm kiếm',exact:true});await search.fill('qa-khong-co-hoc-lieu-nay');check(await page.locator('.st-grid .st-card').count()===0,'empty search contains no cards');check((await page.locator('.st-grid').innerText()).length>15||await page.getByText(/không tìm thấy|chưa có học liệu/i).count()>0,'empty search explains recovery');
 await page.getByRole('button',{name:/đặt lại|xóa bộ lọc|bỏ bộ lọc/i}).click();check(await page.locator('.st-grid .st-card').count()===resources.length,'reset restores all resources');
 // Validate level context and five prompt modes at a concrete example from each level.
 for(const level of Object.keys(levels)){
  const r=resources.find(x=>x.level===level);label='prompt '+r.uid;await detail(r);await tab('prompt');
  const types=page.locator('#panel-prompt .chip');check(await types.count()===5,label+' has five prompt modes');
  await types.filter({hasText:'Filled Prompt'}).click();const prompt=await page.locator('#panel-prompt .st-prompt').innerText();check(!/undefined|\[object Object\]|CHƯA ĐIỀN|\{\{/.test(prompt),label+' filled prompt has no missing fields');
  if(level==='mn')check(/tuổi/.test(prompt)&&!/giáo viên THCS|Lớp undefined/.test(prompt),label+' uses preschool learner context');
  if(level==='th')check(!/giáo viên THCS/.test(prompt),label+' uses primary learner context');
  if(level==='thpt')check(!/giáo viên THCS/.test(prompt),label+' uses upper-secondary learner context');
  await tab('trai-nghiem');const original=await modelState();
  await tab('tuy-chinh');await page.locator('#f-bai').fill('Bài thực hành mới: đối chiếu hai phương án');
  const edited=await page.locator('#panel-tuy-chinh .st-prompt').innerText();check(edited.includes('Bài thực hành mới'),label+' changing context updates the prompt');check(/mẫu.*(?:giữ|không)|không.*(?:đổi|thay)|dữ kiện gốc|tham chiếu/i.test(await page.locator('#panel-tuy-chinh').innerText()),label+' explains that prompt edits do not regenerate the reference product');
  await tab('trai-nghiem');check(await modelState()===original,label+' authored reference is unchanged by prompt edits');
  await onlineOnly();
 }
 }
 // Regression: removing the only weighted criterion cannot produce a sensitivity winner.
 label='matrix zero-weight sensitivity';await detail(resources.find(r=>r.uid==='giao-duc-cong-dan.LAB21'));
 const weights=page.locator('.st-stage .sx-controls input[type=range]');check(await weights.count()===4,'matrix regression exposes all four criteria');
 await weights.evaluateAll(es=>es.forEach((e,i)=>{e.value=i===0?'1':'0';e.dispatchEvent(new Event('input',{bubbles:true}));}));
 check(/Phương án dẫn đầu/.test(await page.locator('.st-stage > .sx-res').innerText()),'one nonzero criterion still permits the main ranking');
 const removedOnlyWeight=await page.locator('.st-stage .sx-sens li').first().innerText();check(/tổng trọng số bằng 0.*chưa thể xếp hạng/.test(removedOnlyWeight)&&!/dẫn đầu/.test(removedOnlyWeight),'sensitivity with zero remaining weight does not invent a winner',removedOnlyWeight);
 await weights.evaluateAll(es=>es.forEach(e=>{e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}));}));
 const noWeights=await page.locator('.st-stage > .sx-res').innerText();check(/chưa thể xếp hạng/.test(noWeights)&&!/Phương án dẫn đầu/.test(noWeights),'all-zero weights do not invent a main winner',noWeights);
 // Regression: completion counts current correct answers rather than historical success.
 label='comic current-answer tally';const comic=resources.find(r=>r.uid==='toan.STO11');await detail(comic);
 const blanks=full[comic.uid].show.panels.flatMap(p=>(p.bubbles||[]).filter(b=>b.blank).map(b=>b.blank));const comicSelects=page.locator('.st-stage .cm-bubble select');check(await comicSelects.count()===2&&blanks.length===2,'comic regression has two authored answer fields');
 for(let i=0;i<blanks.length;i++)await comicSelects.nth(i).selectOption({value:String(blanks[i].answer)});
 check(/2\/2/.test(await page.locator('.st-stage > .sx-res').first().innerText()),'two correct current comic answers report2/2');
 for(let i=0;i<blanks.length;i++)await comicSelects.nth(i).selectOption({value:String((blanks[i].answer+1)%blanks[i].options.length)});
 check(/0\/2/.test(await page.locator('.st-stage > .sx-res').first().innerText()),'changing correct comic answers to wrong reports0/2');
 await comicSelects.first().selectOption({value:String(blanks[0].answer)});check(/1\/2/.test(await page.locator('.st-stage > .sx-res').first().innerText()),'correcting one current comic answer restores1/2');
 await comicSelects.first().selectOption({value:''});check(/0\/2/.test(await page.locator('.st-stage > .sx-res').first().innerText()),'clearing a correct comic answer restores0/2');
 // Regression: every builder mode follows the teacher's new class, topic, goals and data.
 label='prompt context priority';const math=resources.find(r=>r.uid==='toan.SIM01');await detail(math);const mathReference=await modelState();await tab('tuy-chinh');
 const newContext={topic:'Nhân hai số có hai chữ số',className:'Lớp 3',goal:'Nhân 12 và 15 bằng tách số; giải thích vì sao được180.',source:'Dữ kiện giáo viên xác nhận:12hộp, mỗi hộp15bút. Tìm tổng số bút.'};
 await page.locator('#f-bai').fill(newContext.topic);await page.locator('#f-lop').fill(newContext.className);await page.locator('#f-muctieu').fill(newContext.goal);await page.locator('#f-ngulieu').fill(newContext.source);
 for(const mode of ['Quick','Master','Cải tiến','Kiểm chứng']){
  await page.locator('#panel-tuy-chinh .sx-filters .chip').filter({hasText:mode}).click();const prompt=await page.locator('#panel-tuy-chinh .st-prompt').innerText();
  check(prompt.includes(newContext.topic)&&prompt.includes(newContext.className),mode+' follows the edited topic and class');
  check(prompt.includes(newContext.goal)&&prompt.includes(newContext.source),mode+' prioritizes the edited goals and source data');
  check(!/THCS|lớp\s*(?:8|9)/i.test(prompt.slice(0,250)),mode+' does not impose the old learner role');
  check(/tham chiếu[\s\S]*(?:tùy chọn|chỉ|nếu|phù hợp)/i.test(prompt),mode+' labels old example knowledge as conditional reference');
 }
 await tab('trai-nghiem');check(await modelState()===mathReference,'editing all prompt modes preserves the authored linear-function product');
 // Regression: coded readout values must use their human-readable map in expected demo states.
 label='mapped simulation readout';await detail(resources.find(r=>r.uid==='khoa-hoc-tu-nhien.SIM02'));await page.locator('[data-demo-start]').click();
 const afloatExpected=await page.locator('[data-demo-expected]').innerText();check(/Trạng thái[^;]*Nổi/.test(afloatExpected)&&!/Trạng thái:\s*0(?:;|$)/.test(afloatExpected),'buoyancy demo expects the named Nổi state instead of code0',afloatExpected);
 await page.locator('[data-demo-execute]').click();check(/Nổi/.test(await page.locator('.st-stage .sx-read').innerText()),'buoyancy first action shows the actual Nổi state');
 await page.locator('[data-demo-next]').click();const sunkExpected=await page.locator('[data-demo-expected]').innerText();check(/Trạng thái[^;]*Chìm/.test(sunkExpected)&&!/Trạng thái:\s*2(?:;|$)/.test(sunkExpected),'buoyancy demo expects the named Chìm state instead of code2',sunkExpected);
 await page.locator('[data-demo-execute]').click();check(/Chìm/.test(await page.locator('.st-stage .sx-read').innerText()),'buoyancy second action shows the actual Chìm state');
 if(!edgeFocused){
 // Real step demos: at least one actual model mutation per supported engine type.
 for(const r of typeRepresentatives){
  label='demo '+r.type+' '+r.uid;console.log(label);await detail(r);await page.locator('[data-demo-start]').click();
  const before=await modelState();let changed=false,steps=0;
  for(let i=0;i<8;i++){
   const execute=page.locator('[data-demo-execute]');if(await execute.isVisible()&&!await execute.isDisabled()){await execute.click();steps++;const after=await modelState();changed ||= after!==before;}
   const next=page.locator('[data-demo-next]');if(!await next.isVisible()||await next.isDisabled())break;await next.click();
  }
  check(steps>=1,label+' includes an executable model action',{steps});const stepLabel=await page.locator('[data-demo-step]').innerText();const stepCount=/\d+\s*\/\s*(\d+)/.exec(stepLabel);check(!!stepCount&&+stepCount[1]>=3,label+' supplies a clear sequence of at least three steps',stepLabel);check(changed,label+' changes actual product controls/feedback, not just instructions');
  const expected=await page.locator('[data-demo-expected]').innerText();check(expected.trim().length>20,label+' names an observable expected result');
  await page.locator('[data-demo-reset]').click();check(await modelState()===before,label+' reset restores initial product state');
  await onlineOnly();
 }
 // Personal worksheet isolation, persistence and escaping; reference stays authored/read-only.
 const a=resources.find(r=>r.level==='th')||resources[0],b=resources.find(r=>r.level==='mn')||resources[1];label='practice persistence';await detail(a);await tab('tuy-chinh');
 const notes=page.locator('[data-practice-field]');check(await notes.count()>=4,'worksheet has prediction/observation/explanation/revision fields');
 const token='QA ghi nhận dữ kiện và một điều cần sửa';await notes.first().fill(token);await page.waitForFunction(({uid,value})=>(localStorage.getItem('studio.practice.v3.'+uid)||'').includes(value),{uid:a.uid,value:token});await page.reload();await page.locator('.st-dh').waitFor();await tab('tuy-chinh');await page.waitForFunction(value=>document.querySelector('[data-practice-field]')?.value===value,token);check(await page.locator('[data-practice-field]').first().inputValue()===token,'worksheet restores after reload');
 check(await page.locator('[data-practice-check]').count()>=3,'worksheet has at least three comparison criteria');
 await detail(b);await tab('tuy-chinh');check((await page.locator('[data-practice-field]').first().inputValue())!==token,'worksheet does not leak across resources');
 const injection='<img src=x onerror="window.__qaInjected=true">';await page.locator('[data-practice-field]').first().fill(injection);check(await page.evaluate(()=>window.__qaInjected!==true&&!document.querySelector('.st-practice img[src="x"]')),'worksheet user text is never inserted as HTML');
 const largePrefix='<script>window.__qaInjected=true</script><h1>Ngữ liệu kiểm thử</h1>\n';const large=largePrefix+'A'.repeat(100000-largePrefix.length);
 const product=page.locator('[data-practice-field="product"]');await product.fill(large);await page.waitForFunction(uid=>(localStorage.getItem('studio.practice.v3.'+uid)||'').includes('A'.repeat(1000)),b.uid);check((await product.inputValue()).length===100000,'worksheet accepts a100k text artifact without silent truncation');await page.locator('[data-product-preview-button]').click();await page.locator('[data-product-preview]').waitFor({state:'visible'});check(await page.locator('[data-product-preview]').textContent()===large,'100k artifact preview displays the exact source as text');
 check(await page.evaluate(()=>window.__qaInjected!==true&&!document.querySelector('[data-practice] script')),'pasted script remains inert text');
 await page.reload();await page.locator('.st-dh').waitFor();await tab('tuy-chinh');await page.waitForFunction(()=>document.querySelector('[data-practice-field="product"]')?.value.length===100000);check(await page.locator('[data-practice-field="product"]').inputValue()===large,'100k text artifact persists exactly after reload');
 // Self-check drafts: reload, standalone/detail sharing, UID isolation and hostile storage.
 label='assessment draft persistence';await detail(a);await tab('tu-kiem');
 const assessmentKey='studio.assessment.sa1.'+a.uid;
 const answer=await page.evaluate(uid=>{const q=window.StudioAssessment.bank(window.STUDIO_RES[uid]),box=document.querySelector('.sa-question'),id=box.dataset.questionId,correct=q.find(x=>x.id===id).answer;box.querySelector('input[value="'+correct+'"]').click();return{id,correct}},a.uid);
 const assessed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),assessmentKey);check(assessed.selected[answer.id]===answer.correct,'self-check stores the current original answer index');check(Object.values(assessed.orders).some(v=>v.some((n,i)=>n!==i)),'self-check shuffles answer positions');
 await page.reload();await page.locator('.st-dh').waitFor();await tab('tu-kiem');check(await page.locator('.sa-question input:checked').count()===1&&await page.locator('.sa-feedback.ok').count()===1,'self-check restores choice and explanation after reload');check(JSON.stringify(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),assessmentKey))===JSON.stringify(assessed),'self-check reload preserves exact question and answer order');
 await page.goto(studio+'san-pham/'+a.uid+'.html');await page.locator('.sa-question').first().waitFor();check(await page.locator('.sa-question input:checked').count()===1,'same-UID standalone shares its saved self-check');
 await detail(b);await tab('tu-kiem');check(await page.locator('.sa-question input:checked').count()===0,'another UID starts with independent self-check choices');await page.locator('.sa-question input').first().check();const otherKey='studio.assessment.sa1.'+b.uid,otherDraft=await page.evaluate(k=>localStorage.getItem(k),otherKey);
 await detail(a);await tab('tu-kiem');await page.locator('[data-assessment-clear]').click();check(await page.evaluate(k=>localStorage.getItem(k)===null,assessmentKey),'clear removes only the current self-check draft');check(await page.evaluate(({k,v})=>localStorage.getItem(k)===v,{k:otherKey,v:otherDraft}),'clear preserves other UID draft');check(await page.locator('.sa-question').count()===0&&await page.locator('[data-assessment-start]').isVisible(),'clear offers a fresh start with no stale answers');await page.locator('[data-assessment-start]').click();check(await page.locator('.sa-question').count()===8,'fresh start after clear is usable');
 const malformed=[['bad JSON','{broken'],['duplicate IDs',JSON.stringify({...assessed,ids:Array(8).fill(assessed.ids[0])})],['array selected',JSON.stringify({...assessed,selected:[]})],['invalid selected',JSON.stringify({...assessed,selected:{[assessed.ids[0]]:99}})],['duplicate order',JSON.stringify({...assessed,orders:{...assessed.orders,[assessed.ids[0]]:[0,0,1,2]}})],['oversized state','A'.repeat(100001)]];
 for(const [name,raw]of malformed){label='assessment corrupt '+name;await page.evaluate(({k,v})=>localStorage.setItem(k,v),{k:assessmentKey,v:raw});await page.reload();await page.locator('.st-dh').waitFor();await tab('tu-kiem');const result=await page.evaluate(k=>({count:document.querySelectorAll('.sa-question').length,state:JSON.parse(localStorage.getItem(k)),text:document.querySelector('[data-assessment-storage]').textContent}),assessmentKey);check(result.count===8&&new Set(result.state.ids).size===8&&Object.keys(result.state.selected).length===0,name+' rejected with a clean eight-question round');check(/mới|thay đổi|không đọc/.test(result.text),name+' explains recovery',result.text);}
 // Simulate browser limitations without changing application/backend behavior.
 label='storage blocked';const blocked=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await blocked.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{configurable:true,value(){throw new DOMException('QA blocked storage','SecurityError')}});Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value(){throw new DOMException('QA blocked storage','QuotaExceededError')}});});const blockedPage=await blocked.newPage();watch(blockedPage);await detail(a,blockedPage);await tab('tuy-chinh',blockedPage);await blockedPage.locator('[data-practice-field]').first().fill('Vẫn nhập được khi trình duyệt chặn lưu');const storageMessage=await blockedPage.locator('[data-practice-status]').innerText();check(/không.*lưu|trong phiên|tạm.*phiên|chặn/i.test(storageMessage),'blocked storage gives a truthful recovery message',storageMessage);await noOverflow(blockedPage);await tab('tu-kiem',blockedPage);await blockedPage.locator('.sa-question input').first().check();check(await blockedPage.locator('.sa-feedback:not([hidden])').count()===1,'self-check works with blocked storage');check(/chưa.*lưu|chưa cho lưu|trang mở|giữ trang/i.test(await blockedPage.locator('[data-assessment-storage]').innerText()),'self-check reports blocked persistence truthfully');await noOverflow(blockedPage);await onlineOnly(blockedPage);await blocked.close();
 label='copy fallback';await detail(a);await tab('prompt');await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText(){return Promise.reject(new DOMException('QA clipboard blocked','NotAllowedError'))}}});document.execCommand=()=>false;});await page.getByRole('button',{name:/^Sao chép/}).first().click();const manual=page.locator('textarea[data-manual-copy], [data-manual-copy] textarea');await manual.waitFor({state:'visible'});check((await manual.inputValue()).length>100,'clipboard failure opens the actual prompt for manual copy');check(!/đã sao chép/i.test(await page.locator('#st-toast').innerText()),'clipboard failure does not claim success');await page.keyboard.press('Escape');
 // Keyboard tab navigation and small-screen product/demo/practice layout.
 label='keyboard tabs';await page.locator('#tab-prompt').focus();await page.keyboard.press('ArrowRight');check(await page.locator('#tab-tuy-chinh').getAttribute('aria-selected')==='true','ArrowRight changes active tab and selected state');check(await page.locator('#tab-tuy-chinh').evaluate(e=>e===document.activeElement),'keyboard tab focus follows active tab');
 await page.setViewportSize({width:390,height:844});
 for(const r of typeRepresentatives){label='mobile '+r.type;await detail(r);await noOverflow();await tab('tuy-chinh');await noOverflow();await tab('tu-kiem');await noOverflow();await onlineOnly();const missingLabels=await page.locator('input:visible:not([type=hidden]),select:visible,textarea:visible').evaluateAll(es=>es.filter(e=>!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>({tag:e.tagName,type:e.type,id:e.id})));check(missingLabels.length===0,label+' form controls have accessible names',missingLabels);}
 }
 check(events.downloads.length===0,'no learner downloads occurred',events.downloads);check(events.pageErrors.length===0,'no JavaScript page errors',events.pageErrors);check(events.failedLocalAssets.length===0,'no broken same-site assets',events.failedLocalAssets);
}catch(error){problems.push({label:label+' fatal',error:error.stack||String(error)});}
finally{await browser.close();}
const report={passed:problems.length===0,mode:edgeFocused?'edge-regressions':focused?'workbench-targeted':'full',checks:checks.length,resources:resources.length,levels:Object.fromEntries(Object.keys(levels).map(l=>[l,resources.filter(r=>r.level===l).length])),subjects:subjects.length,engineTypes:typeRepresentatives.length,...events,problems};await fs.writeFile(path.join(out,edgeFocused?'edge-regressions-report.json':focused?'workbench-targeted-report.json':'all-levels-report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));process.exitCode=report.passed?0:1;
