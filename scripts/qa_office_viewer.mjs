import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8768/',out='.build/office/browser';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})}),context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}}),p=await context.newPage();
const errors=[],bad=[],checks=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.url());});const check=(v,label)=>{assert(v,label);checks.push(label);};
async function selectJob(id){if(await p.locator('#job-select').isVisible())await p.locator('#job-select').selectOption(id);else await p.locator(`[data-job="${id}"]`).click();}
await p.goto(base+'mon-hoc/');check(await p.locator('#tep-chinh-sua img').count()===3,'hub shows three real artifact previews');const slugs=await p.locator('.subject-card .card-enter').evaluateAll(es=>es.map(e=>e.getAttribute('href').split('/')[0]));
for(const slug of slugs){
 await p.goto(base+'mon-hoc/'+slug+'/#viec-giao-an');await p.locator('#office-image').waitFor();const data=await p.evaluate(()=>window.OFFICE_SAMPLES);check(data.slug===slug,slug+' manifest isolated');
 for(const job of Object.keys(data.jobs)){
  await selectJob(job);await p.locator('[data-pane="sample"]').click();
  for(let i=0;i<data.jobs[job].length;i++){
   if(data.jobs[job].length>1)await p.locator(`[data-office-item="${i}"]`).click();const item=data.jobs[job][i];
   check(await p.locator('.office-heading h4').innerText()===item.label,slug+'/'+item.kind+' selected');
   await p.locator('#office-page').selectOption(String(item.pages-1));await p.locator('#office-image').evaluate(img=>img.decode());
   check(await p.locator('#office-next').isDisabled()&&(await p.locator('#office-image').getAttribute('src'))===item.images.at(-1),slug+'/'+item.kind+' reaches final page');
   await p.locator('#office-prev').click();check((await p.locator('#office-page').inputValue())===String(item.pages-2),slug+'/'+item.kind+' previous control');
   await p.locator('#office-page').selectOption('0');check(await p.locator('#office-prev').isDisabled(),slug+'/'+item.kind+' first page control');
   for(const fmt of ['edit','pdf']){const res=await context.request.get(base+'mon-hoc/'+slug+'/'+item[fmt].href);check(res.ok()&&(await res.body()).length===item[fmt].bytes,slug+'/'+item.kind+' '+fmt+' download exact size');}
  }
 }
 for(const width of [360,390,768,1024,1440]){await p.setViewportSize({width,height:950});for(const job of ['giao-an','bai-giang','kiem-tra']){await selectJob(job);check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+'/'+job+' responsive '+width);}}
 if(['toan','ngu-van','khoa-hoc-tu-nhien'].includes(slug)){await p.setViewportSize({width:1440,height:1000});await selectJob('bai-giang');await p.locator('#office-image').evaluate(img=>img.decode());await p.locator('#office-samples').screenshot({path:out+'/'+slug+'-desktop.png'});await p.setViewportSize({width:390,height:950});await selectJob('kiem-tra');await p.locator('#office-image').evaluate(img=>img.decode());await p.locator('#office-samples').screenshot({path:out+'/'+slug+'-mobile.png'});}
}
await p.goto(base+'mon-hoc/toan/#viec-bai-giang');await p.locator('.office-edit').waitFor();let wait=p.waitForEvent('download');await p.locator('.office-edit').click();const dl=await wait;check(dl.suggestedFilename()==='toan_bai-giang.pptx','actual PowerPoint direct download');await dl.saveAs(out+'/download.pptx');
await p.locator('#job-download-extra summary').click();wait=p.waitForEvent('download');await p.locator('.office-pack').click();const pack=await wait;check(pack.suggestedFilename()==='toan_Word_PowerPoint_PDF.zip','subject pack download');
check(!errors.length,'no page errors '+JSON.stringify(errors));check(!bad.length,'no failed resources '+JSON.stringify(bad));await fs.writeFile(out+'/qa.json',JSON.stringify({passed:true,base,checks:checks.length,subjects:slugs.length,errors,bad},null,2));console.log(JSON.stringify({passed:true,checks:checks.length,subjects:slugs.length}));await browser.close();
