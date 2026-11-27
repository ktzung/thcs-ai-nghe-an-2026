import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const options={headless:true};if(process.env.BROWSER_EXECUTABLE)options.executablePath=process.env.BROWSER_EXECUTABLE;
const browser=await chromium.launch(options);
const context=await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.env.BASE_URL||'http://127.0.0.1:8765/';
const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
const out='.build';await fs.mkdir(out,{recursive:true});
// Real product previews, captured from the pages that visitors can open.
if(!process.env.BASE_URL){
 await page.setViewportSize({width:1150,height:760});
 await page.goto(base+'resources/master-prompts/02_PRODUCTS/K09/Tro_choi_6_cau.html');await page.screenshot({path:out+'/game-preview.png'});
 await page.goto(base+'resources/master-prompts/02_PRODUCTS/K08/Sach_lat.html');await page.screenshot({path:out+'/book-preview.png'});
}
await page.setViewportSize({width:1440,height:1000});
await page.goto(base);await page.evaluate(()=>document.fonts.ready);
await page.evaluate(async()=>{await Promise.all([...document.images].map(async im=>{im.loading='eager';try{await im.decode()}catch{}}));});
assert(await page.evaluate(()=>[...document.images].every(im=>im.complete&&im.naturalWidth>0)),'all home images load');
assert(await page.locator('.module').count()===6,'6 modules');
assert((await page.locator('#resource-count').innerText()).includes('32'),'32 resources');
await page.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0);});await page.screenshot({path:out+'/home-desktop.png',fullPage:true});
await page.locator('#resource-search').fill('PHAN HOA');assert(await page.locator('.resource-item').count()>=2,'accent insensitive resource search');
await page.locator('#resource-search').fill('zzz-no-resource');assert(await page.locator('.empty-state').count()===1,'empty resources');
await page.locator('#empty-reset').click();assert(await page.locator('.resource-item').count()===8,'resource reset');
await page.locator('[data-kind="Master Prompt"]').click();assert((await page.locator('#resource-count').innerText()).includes('13'),'12 banks and foundation library');
await page.locator('#resource-more').click();assert(await page.locator('.resource-item').count()===13,'show more');assert(await page.locator('#resource-more').isHidden(),'hide more');
await page.locator('#resource-reset').click();await page.selectOption('#resource-theme','CD04');assert(await page.locator('.resource-item').count()>0,'module filter');
await page.goto(base+'prompts.html?bank=K01#MP-011');await page.evaluate(()=>document.fonts.ready);
assert(await page.locator('.prompt-result').count()===3,'bank deep link');
await page.locator('.prompt-work summary').click();await page.locator('#field-MUC_TIEU').fill('MỤC TIÊU KIỂM TRA CỦA GIÁO VIÊN');await page.locator('#apply-fields').click();
assert((await page.locator('#prompt-editor').inputValue()).includes('MỤC TIÊU KIỂM TRA'),'fill fields');
await page.locator('#copy-prompt').click();assert((await page.evaluate(()=>navigator.clipboard.readText())).includes('MỤC TIÊU KIỂM TRA'),'copy prompt');
const download=page.waitForEvent('download');await page.locator('#download-prompt').click();assert((await download).suggestedFilename()==='MP-011.txt','download TXT');
await page.locator('[data-tab="example"]').click();assert(await page.locator('.sample-output').innerText(),'sample example');
await page.locator('[data-tab="filled"]').click();assert((await page.locator('#prompt-editor').inputValue()).includes('MỤC TIÊU KIỂM TRA'),'keep draft');
await page.selectOption('#prompt-bank','');await page.locator('#prompt-search').fill('kiem chung');assert(await page.locator('.prompt-result').count()>0,'accent insensitive prompts');
await page.locator('#prompt-search').fill('zzzz-no-prompt');assert(await page.locator('#prompt-detail').isHidden(),'prompt empty state');await page.locator('#clear-prompt-search').click();assert(await page.locator('.prompt-result').count()===36,'prompt reset');
// Every prompt: deep link, worked example and editor are available.
for(const id of await page.evaluate(()=>COURSE_LIBRARY.prompts.map(p=>p.id))){await page.evaluate(id=>{location.hash=id},id);await page.waitForFunction(id=>document.querySelector('.prompt-detail>.eyebrow').textContent.includes(id),id);await page.locator('[data-tab="example"]').click();assert((await page.locator('.sample-output').innerText()).length>100,'sample '+id);await page.locator('[data-tab="template"]').click();assert((await page.locator('#prompt-editor').inputValue()).includes('{{MUC_TIEU}}'),'template '+id);}
await page.goto(base+'prompts.html?bank=K03#MP-031');await page.screenshot({path:out+'/prompts-desktop.png',fullPage:true});
// Viewport overflow checks apply to every top-level screen, including examples.
const overflows=[];
for(const width of [360,390,768,1024,1440]){await page.setViewportSize({width,height:900});for(const path of ['', 'prompts.html?bank=K03#MP-031']){await page.goto(base+path);await page.evaluate(()=>document.fonts.ready);if(path)await page.locator('[data-tab="example"]').click();const delta=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(delta>1)overflows.push({width,path,delta});if(width===390){await page.evaluate(async()=>{await Promise.all([...document.images].map(async im=>{im.loading='eager';try{await im.decode()}catch{}}));});await page.screenshot({path:out+(path?'/prompts-mobile.png':'/home-mobile.png'),fullPage:true});}}}
assert(overflows.length===0,'overflow: '+JSON.stringify(overflows));
await page.setViewportSize({width:390,height:844});await page.goto(base);await page.locator('.menu-toggle').click();assert(await page.locator('#main-nav').isVisible(),'mobile menu');await page.locator('#main-nav a[href="#hoc-lieu"]').click();assert(await page.locator('#main-nav').isHidden(),'menu closes');
// Load real multimedia metadata without autoplay.
await page.evaluate(()=>{document.querySelector('video').load();document.querySelector('audio').load();});
await page.waitForFunction(()=>document.querySelector('video').readyState>=1&&document.querySelector('audio').readyState>=1);
const media=await page.evaluate(()=>({video:document.querySelector('video').duration,audio:document.querySelector('audio').duration}));assert(media.video>70&&media.audio>20,'media metadata');
assert(!errors.length,'JS errors: '+errors.join(';'));
await fs.writeFile(out+(process.env.BASE_URL?'/qa-live.json':'/qa-local.json'),JSON.stringify({base,passed:true,prompts:36,banks:12,modules:6,resources:32,widths:[360,390,768,1024,1440],media,errors,overflows},null,2));
console.log(JSON.stringify({passed:true,base,media,errors,overflows}));await browser.close();
