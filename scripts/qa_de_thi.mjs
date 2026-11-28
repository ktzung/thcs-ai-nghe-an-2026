import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
const require=createRequire(process.env.PLAYWRIGHT_MODULE||'/Users/ktdung/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json');
const {chromium}=require('playwright');
const base=(process.env.BASE_URL||'http://127.0.0.1:8793/').replace(/\/?$/,'/');
const output=new URL('../.build/de-thi/',import.meta.url);await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'/Users/ktdung/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'});
const errors=[];let assertions=0;const failures=[];
const check=(condition,label)=>{assertions++;if(!condition)failures.push(label);};
const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
await page.goto(base+'de-thi/index.html');await page.evaluate(()=>document.fonts.ready);
const slugs=await page.locator('.mon-card').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
check(slugs.length===13,'13 subjects');
await page.screenshot({path:fileURLToPath(new URL('index-desktop.png',output)),fullPage:true});
await page.locator('#subject-search').fill('ngu van');check(await page.locator('.mon-card:visible').count()===1,'accent-insensitive search');
await page.locator('#subject-search').fill('khongcotennay');check(await page.locator('.empty-state').isVisible(),'empty state');
await page.locator('[data-clear-search]').click();check(await page.locator('.mon-card:visible').count()===13,'reset filters');
await page.locator('[data-filter="ngon-ngu"]').click();check(await page.locator('.mon-card:visible').count()===2,'language category');
await page.locator('[data-clear-search]').evaluate(el=>el.click());
const links=new Set();
for(const slug of ['index.html',...slugs]){
 await page.goto(base+'de-thi/'+slug);
 check(await page.locator('h1').count()===1,slug+' one h1');
 check(await page.locator('.pass-rule').innerText().then(t=>t.includes('12,5/25')&&t.includes('15/30')&&t.includes('50/100')),slug+' consistent score floors');
 for(const href of await page.locator('main a[href]').evaluateAll(els=>els.map(e=>e.href)))if(href.startsWith(base)&&!href.includes('#'))links.add(href);
 const imageErrors=await page.locator('main img').evaluateAll(els=>els.filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.src));
 check(imageErrors.length===0,slug+' images loaded');
 if(slug!=='index.html'){
  check(await page.locator('.prompt-text').count()===3,slug+' three prompts');
  check(await page.locator('.product-option').count()===3,slug+' three deliverables');
  await page.locator('[data-group="B"]').click();check(await page.locator('[data-group="B"]').getAttribute('aria-pressed')==='true',slug+' selects B');
  check(await page.locator('[data-prompt-group="B"]').getAttribute('open')!==null,slug+' matching prompt opens');
  await page.locator('.checklist input').first().check();
  check(await page.locator('[data-check-count]').innerText().then(t=>t.startsWith('1/')),slug+' progress changes');
  await page.reload();check(await page.locator('.checklist input').first().isChecked(),slug+' check persists');
  check(await page.locator('[data-group="B"]').getAttribute('aria-pressed')==='true',slug+' group persists');
 }
 for(const width of [375,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  check(!overflow,slug+' no overflow '+width);
 }
}
for(const link of links){const response=await context.request.get(link);check(response.ok(),`link ${link}: ${response.status()}`);}
await page.goto(base+'de-thi/toan.html#prompt-c');
check(await page.locator('[data-group="C"]').getAttribute('aria-pressed')==='true','prompt C deep link');
await page.locator('.brief-editor summary').click();
await page.locator('[data-brief="LOP"]').fill('8');await page.locator('[data-brief="TEN_BAI_DAY"]').fill('Phương trình bậc nhất một ẩn');
await page.locator('[data-brief="YEU_CAU_CAN_DAT"]').fill('Giải được phương trình và giải thích từng phép biến đổi.');
const filled=await page.locator('#prompt-c').innerText();check(!filled.includes('[LOP]')&&filled.includes('Phương trình bậc nhất một ẩn'),'context substitutes placeholders');
check(filled.includes('Giải được phương trình'),'context appended to prompt');
const [txt]=await Promise.all([page.waitForEvent('download'),page.locator('[data-download="prompt-c"]').click()]);
const txtPath=fileURLToPath(new URL('prompt-c.txt',output));await txt.saveAs(txtPath);
const {readFile}=await import('node:fs/promises');check((await readFile(txtPath,'utf8'))===filled.trim(),'TXT equals preview');
const [partial]=await Promise.all([page.waitForEvent('download'),page.locator('[data-export-check]').click()]);await partial.saveAs(fileURLToPath(new URL('partial-30-kiem-tra.md',output)));
check((await readFile(new URL('partial-30-kiem-tra.md',output),'utf8')).includes('BẢN ĐANG LÀM'),'partial export honest');
for(const box of await page.locator('.checklist input').all())await box.check();
for(const review of await page.locator('[data-review]').all())await review.fill('Đã đối chiếu và thử dùng. Minh chứng: bản in và nguồn trong hồ sơ. Giữ nguyên sau kiểm tra.');
const [completed]=await Promise.all([page.waitForEvent('download'),page.locator('[data-export-check]').click()]);await completed.saveAs(fileURLToPath(new URL('complete-30-kiem-tra.md',output)));
check((await readFile(new URL('complete-30-kiem-tra.md',output),'utf8')).includes('chờ giảng viên kiểm tra'),'complete export not graded');
await page.reload();await page.locator('.brief-editor summary').click();check(await page.locator('[data-brief="LOP"]').inputValue()==='8','brief persists');
check((await page.locator('[data-review="0"]').inputValue()).includes('Đã đối chiếu'),'review persists');
await page.locator('[data-reset-check]').click();check(await page.locator('[data-check-count]').innerText().then(t=>t.startsWith('0/')),'reset check count');
check((await page.locator('[data-review="0"]').inputValue()).includes('Đã đối chiếu'),'reset preserves notes');
// Force the blocked-clipboard path and verify the selection is real.
await page.locator('[data-group="A"]').click();
await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked')}}});document.execCommand=()=>false;});
await page.locator('[data-copy="prompt-a"]').click();
check(await page.evaluate(()=>getSelection().toString()===document.getElementById('prompt-a').textContent),'clipboard fallback selects actual prompt');
check((await page.locator('.copy-status').first().innerText()).includes('Đã chọn nội dung'),'clipboard fallback message accurate');
// Verify tab focus reaches the main task on the catalogue.
await page.goto(base+'de-thi/index.html');await page.keyboard.press('Tab');
check(await page.evaluate(()=>document.activeElement.classList.contains('skip')),'keyboard skip link first');
await page.keyboard.press('Enter');check(await page.evaluate(()=>location.hash==='#main'),'skip link target');
await page.setViewportSize({width:1440,height:1000});await page.goto(base+'de-thi/toan.html');await page.screenshot({path:fileURLToPath(new URL('toan-desktop.png',output)),fullPage:true});
await page.pdf({path:fileURLToPath(new URL('toan-print.pdf',output)),format:'A4',printBackground:true});
check(await page.locator('[data-prompt-group="B"]').getAttribute('open')===null,'print restores disclosure state');
await page.setViewportSize({width:375,height:900});await page.goto(base+'de-thi/index.html');await page.screenshot({path:fileURLToPath(new URL('index-mobile.png',output)),fullPage:true});
await page.goto(base+'de-thi/hoat-dong-trai-nghiem.html');await page.screenshot({path:fileURLToPath(new URL('subject-mobile.png',output)),fullPage:true});
await page.emulateMedia({reducedMotion:'reduce'});check(await page.locator('.btn').first().evaluate(el=>getComputedStyle(el).transitionDuration)==='0s','reduced motion');
const nojs=await browser.newContext({javaScriptEnabled:false});const np=await nojs.newPage();await np.goto(base+'de-thi/toan.html');check(await np.locator('.prompt-text').count()===3,'no-JS retains all prompts');check(await np.locator('a[download]').count()>=3,'no-JS retains downloads');await nojs.close();
// A browser with blocked or malformed storage must still support the task.
for(const malformed of ['null','[]','"text"','{broken']){
 await page.evaluate(v=>localStorage.setItem('de-thi-v3-toan',v),malformed);await page.goto(base+'de-thi/toan.html');await page.locator('[data-group="A"]').click();check(await page.locator('[data-group="A"]').getAttribute('aria-pressed')==='true','malformed storage '+malformed);
}
check(errors.length===0,'no page errors: '+errors.join('; '));
await writeFile(new URL('qa-report.json',output),JSON.stringify({base,assertions,failures,errors,links:links.size},null,2));
await browser.close();
console.log(JSON.stringify({assertions,failures,errors,links:links.size},null,2));if(failures.length)process.exitCode=1;
