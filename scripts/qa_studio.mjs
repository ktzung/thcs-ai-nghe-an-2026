/** Browser QA for the Studio: every artifact runs, interacts and (optionally) produces a real thumbnail. */
import fs from 'node:fs/promises';import path from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(import.meta.dirname,'..'),site=path.join(root,'docs/studio'),BASE=process.env.BASE_URL||'http://localhost:8766/studio/';
const list=JSON.parse(await fs.readFile(path.join(root,'.build/studio/resources.json'),'utf8'));
const THUMBS=process.argv.includes('--thumbs');
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const problems=[];let checks=0;const ok=(c,m)=>{checks++;if(!c)problems.push(m)};
const ctx=await browser.newContext({viewport:{width:1100,height:900}});const page=await ctx.newPage();let cur='';
page.on('pageerror',e=>problems.push(cur+' pageerror '+e));page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.location().url))problems.push(cur+' console '+m.text()+' '+m.location().url)});page.on('requestfailed',r=>problems.push(cur+' requestfailed '+r.url()));
async function interact(type){
 return page.evaluate((type)=>{const r=document.querySelector('.sx');const log=[];const fire=(e)=>e.dispatchEvent(new Event('input',{bubbles:true}));
  const text=()=>r.innerText;
  if(type==='sim'){const rs=[...r.querySelectorAll('input[type=range]')];for(const i of rs){for(const v of [i.min,i.max,i.value]){i.value=v;fire(i);if(/NaN|undefined|Infinity/.test(r.innerText))log.push('bad text at '+i.id+'='+v)}}
    const d=[...r.querySelectorAll('path.line')].map(p=>p.getAttribute('d'));if(r.querySelector('svg.sx-svg')&&(!d.length||d.some(x=>/NaN/.test(x))))log.push('chart path invalid');}
  if(type==='sort'){const groups=[...r.querySelectorAll('.bins')];groups.forEach(g=>g.querySelector('input').click());[...r.querySelectorAll('.btn')].find(b=>b.textContent==='Kiểm tra').click();if(!/Đúng \d+\/\d+/.test(r.innerText))log.push('no sort result');[...r.querySelectorAll('.btn')].find(b=>/giải thích/.test(b.textContent)).click();}
  if(type==='predict'){window.__first=(window.__first||0);r.querySelectorAll('.sx-q').forEach(q=>{q.querySelector('input').click();q.querySelector('.btn').click()});if(!/Đã trả lời \d+\/\d+/.test(r.innerText))log.push('no predict summary')}
  if(type==='branch'){let n=0,x=3;while(r.querySelector('.choice')&&n<80){const cs=r.querySelectorAll('.choice');x=(x*1103515245+12345)&0x7fffffff;cs[x%cs.length].click();n++}if(!r.querySelector('.sx-end'))log.push('branch never ends');}
  if(type==='timeline'){r.querySelector('.sx-tl button').click();[...r.querySelectorAll('.sx-tabs button')][1].click();[...r.querySelectorAll('.btn')].find(b=>b.textContent==='Kiểm tra').click();if(!/Đúng \d+\/\d+|Chính xác/.test(r.innerText))log.push('no timeline result')}
  if(type==='diagram'){const n=r.querySelector('.node');n.dispatchEvent(new Event('click'));if(!r.querySelector('.dg-detail h4'))log.push('no diagram detail');const ch=[...r.querySelectorAll('.sx-filters .chip')];if(ch[1]){ch[1].click();}}
  if(type==='steps'){r.querySelectorAll('.sx-steps input[type=checkbox]').forEach(c=>c.click());if(!/hoàn thành/.test(r.innerText))log.push('steps not complete')}
  if(type==='cards'){let n=0;while(r.querySelector('.cardface')&&n<40){[...r.querySelectorAll('.btn')].find(b=>/Lật/.test(b.textContent)).click();[...r.querySelectorAll('.btn')].find(b=>b.textContent==='Nhớ chắc').click();n++}if(!/Hoàn thành lượt ôn/.test(r.innerText))log.push('cards never finish')}
  if(type==='sequencer'){const c0=[...r.querySelectorAll('.cell')].find(c=>c.getAttribute('aria-pressed')==='false');c0.click();if(c0.getAttribute('aria-pressed')!=='true')log.push('cell toggle failed');[...r.querySelectorAll('.btn')].find(b=>/Mẫu/.test(b.textContent)).click();}
  if(type==='palette'){const sl=r.querySelector('input[type=range]');sl.value=200;fire(sl);[...r.querySelectorAll('.sx-filters .chip')].forEach(c=>c.click());if(!/\d+(,\d)?:1/.test(r.innerText))log.push('no contrast ratio');if(/NaN/.test(r.innerText))log.push('NaN in palette')}
  if(type==='rubric'){r.querySelectorAll('fieldset').forEach(f=>f.querySelectorAll('input')[2].click());if(!/Tổng điểm/.test(r.innerText))log.push('no rubric total');const ref=[...r.querySelectorAll('.btn')].find(b=>/gợi ý/.test(b.textContent));if(ref)ref.click()}
  if(type==='solid3d'){const ch=[...r.querySelectorAll('.sx-filters .chip')];for(const c of ch){c.click();if(/NaN|undefined/.test(r.innerText))log.push('solid NaN '+c.textContent)}ch[0].click();const rs=[...r.querySelectorAll('input[type=range]')];rs[0].value=4;fire(rs[0]);rs[1].value=3;fire(rs[1]);rs[2].value=5;fire(rs[2]);if(!/8 – 12 – 6/.test(r.innerText))log.push('prism n4 euler wrong: '+r.querySelector('.sx-read').innerText.replace(/\n/g,' '));if(!/Đỉnh − cạnh \+ mặt\s*2/.test(r.innerText))log.push('euler not 2');ch[1].click();if(!/5 – 8 – 5/.test(r.innerText))log.push('pyramid n4 wrong');if(!r.querySelector('svg line'))log.push('no edges');const cs=[...r.querySelectorAll('.sx-solid circle')];if(cs.some(c=>+c.getAttribute('cx')<40||+c.getAttribute('cy')<20))log.push('vertex dot outside figure')}
  if(type==='algo'){const sel=r.querySelector('select');for(const k of ['bubble','selection','insertion']){sel.value=k;sel.dispatchEvent(new Event('change'));let n=0;const nx=[...r.querySelectorAll('.btn')].find(b=>/Bước tiếp/.test(b.textContent));while(n<200&&!/sắp xếp xong/.test(r.innerText)){nx.click();n++}if(!/sắp xếp xong/.test(r.innerText))log.push('algo not finished '+k);const vals=[...r.querySelectorAll('.sx-algo svg text')].map(t=>+t.textContent);if(vals.some((v,i)=>i&&v<vals[i-1]))log.push('algo not sorted '+k)}const rows=[...r.querySelectorAll('.sx-algotab tbody tr')].map(t=>t.innerText);if(!/\b28\b/.test(rows[0]))log.push('bubble cmp != 28: '+rows[0])}
  if(type==='evidence'){r.querySelectorAll('.sx-evc').forEach(c=>c.querySelector('input').click());if(!/Đã đánh giá \d+\/\d+/.test(r.innerText))log.push('no evidence tally');r.querySelector('.sx-ev-concl input').click();if(!r.querySelector('.fb.ok,.fb.bad'))log.push('no conclusion fb')}
  if(type==='cloze'){const bs=[...r.querySelectorAll('.btn')];bs.find(b=>/Hiện đáp án/.test(b.textContent)).click();bs.find(b=>b.textContent==='Kiểm tra').click();const m=/Đúng (\d+)\/(\d+)/.exec(r.innerText);if(!m||m[1]!==m[2])log.push('cloze answers not accepted')}
  if(type==='matrix'){if(!/Phương án dẫn đầu/.test(r.innerText))log.push('no matrix leader');const sl=r.querySelector('input[type=range]');sl.value=0;fire(sl);if(r.querySelectorAll('.sx-sens li').length<2)log.push('no sensitivity')}
  if(type==='pixel'){const b=r.querySelectorAll('.sx-pixel .px');b[0].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));document.dispatchEvent(new PointerEvent('pointerup'));if(!/Đối xứng trục dọc\s*Có/.test(r.innerText))log.push('mirror symmetry not detected: '+r.querySelector('.sx-read').innerText.replace(/\n/g,' '))}
  if(type==='comic'){r.querySelectorAll('.cm-bubble select').forEach(s=>{for(const o of [...s.options].slice(1)){s.value=o.value;s.dispatchEvent(new Event('change'));if(s.parentNode.querySelector('.fb.ok'))break}});const sel=r.querySelectorAll('.cm-bubble select').length;if(sel&&!new RegExp('Đã hoàn thành '+sel+'/'+sel).test(r.innerText))log.push('comic not completable '+sel)}
  return log},type)}
for(const it of list){cur=it.uid;await page.goto(BASE+it.file,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 const empty=await page.evaluate(()=>document.querySelector('.sx').children.length);ok(empty>0,it.uid+' showcase empty');
 const logs=await interact(it.type);logs.forEach(l=>problems.push(it.uid+' '+l));checks+=1;
 if(THUMBS){await page.goto(BASE+it.file,{waitUntil:'load'});await page.addStyleTag({content:'.sx-predict,.st-aim,.sx-intro{display:none!important}'});await page.evaluate(()=>document.fonts.ready);const box=await page.locator('body').boundingBox();await page.screenshot({path:path.join(site,it.thumb),type:'jpeg',quality:82,clip:{x:0,y:0,width:1100,height:Math.min(690,Math.max(400,box.height))}})}}
// application
cur='app';await page.goto(BASE,{waitUntil:'load'});await page.waitForSelector('.st-subj');ok(await page.locator('.st-subj').count()===13,'hub: 13 subject tiles');
ok(await page.locator('.st-card').count()>=108,'hub gallery shows 108+ cards');
await page.fill('input[type=search]','nhị phân');ok(await page.locator('.st-grid .st-card').count()>=1,'search finds nhị phân');
const slugs=[...new Set(list.map(x=>x.uid.split('.')[0]))];
for(const slug of slugs){cur='subject '+slug;await page.goto(BASE+'#/mon/'+slug,{waitUntil:'load'});await page.waitForSelector('.st-hero');ok(await page.locator('.st-card').count()>=5,slug+' subject cards')}
for(const it of list){cur='detail '+it.uid;await page.goto(BASE+'#/r/'+it.uid,{waitUntil:'load'});await page.waitForSelector('.st-dh',{timeout:8000});
 const info=await page.evaluate(async()=>{const tabs=[...document.querySelectorAll('.st-tabs [role=tab]')];const out={tabs:tabs.length,prompt:{}};
  tabs[2].click();const chips=[...document.querySelectorAll('#panel-prompt .chip')];for(const c of chips){c.click();out.prompt[c.textContent]=document.querySelector('#panel-prompt .st-prompt').innerText}
  tabs[3].click();out.builder=document.querySelector('#panel-tuy-chinh .st-prompt').innerText;out.fields=document.querySelectorAll('#panel-tuy-chinh .st-form input,#panel-tuy-chinh .st-form textarea').length;
  const f=document.querySelector('#f-lop');f.value='';f.dispatchEvent(new Event('input',{bubbles:true}));out.warn=!document.querySelector('#panel-tuy-chinh .st-warn').hidden;out.missMark=!!document.querySelector('#panel-tuy-chinh .st-prompt .miss');
  tabs[1].click();tabs[4].click();tabs[5].click();out.checks=document.querySelectorAll('#panel-kiem-chung .st-chk input').length;return out});
 ok(info.tabs===6,it.uid+' six tabs');const p=info.prompt;
 ok(Object.keys(p).length===5,it.uid+' five prompt types');for(const k in p){ok(p[k].length>300&&!/undefined|\[object/.test(p[k]),it.uid+' prompt '+k+' malformed')}
 ok(!/\{\{|CHƯA ĐIỀN/.test(p['Filled Prompt']),it.uid+' filled prompt has gaps');ok(/\{\{lop\}\}/.test(p['Master Prompt'])&&p['Master Prompt'].includes('15. ITERATION'),it.uid+' master template');
 ok(info.fields>=7,it.uid+' builder fields');ok(info.warn&&info.missMark,it.uid+' missing-field warning');ok(info.checks>=8,it.uid+' qa checklist')}
await browser.close();
await fs.mkdir(path.join(root,'.build/studio'),{recursive:true});
const report={passed:problems.length===0,checks,resources:list.length,thumbs:THUMBS,problems};await fs.writeFile(path.join(root,'.build/studio/qa-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({passed:report.passed,checks,resources:list.length,problems:problems.slice(0,40)},null,1));process.exit(problems.length?1:0);
