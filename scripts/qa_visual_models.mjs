import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const context={window:{}};vm.createContext(context);for(const f of ['data.js','models.js'])vm.runInContext(fs.readFileSync('docs/truc-quan/assets/'+f,'utf8'),context);
const {VISUAL_LIBRARY:D,VisualModels:M}=context.window;let checks=0;const sample=id=>D.samples.find(s=>s.id===id);const summary=(id,values)=>M.render(sample(id),{...M.defaults(sample(id)),...values}).summary;
function expect(id,state,text){assert.ok(summary(id,state).includes(text),id+': '+summary(id,state));checks++;}
expect('phan-so',{n:2,d:4},'0,5');expect('phan-so',{n:9,d:3},'3/3 = 1');expect('phan-so',{n:0,d:2},'0/2 = 0');
expect('hai-bang-gia',{a:12,x:6},'A = 42, B = 42');expect('hai-bang-gia',{a:12,x:2},'A rẻ hơn');expect('hai-bang-gia',{a:12,x:10},'B rẻ hơn');expect('hai-bang-gia',{a:40,x:0},'ngoài miền x ≥ 0');
expect('mach-dien',{u:3,r:6,closed:true},'0,5');expect('mach-dien',{u:6,r:6,closed:true},'1 A');expect('mach-dien',{u:12,r:1,closed:false},'I = 0 A');
expect('duong-di-nuoc',{rain:40,seal:20},'12,8');expect('duong-di-nuoc',{rain:40,seal:80},'27,2');expect('duong-di-nuoc',{rain:100,seal:100},'chảy mặt 80');
expect('chan-le',{n:0,step:2},'0 là số chẵn');expect('chan-le',{n:7,step:2},'7 là số lẻ');
expect('parabol',{a:0},'đường y = 0');expect('parabol',{a:-1},'y = -4');
expect('don-bay',{f:20,left:2,right:4,load:10},'Hai mômen bằng nhau');expect('don-bay',{f:40,left:4,right:1,load:5},'160 N');
expect('ke-hoach-xanh',{pot:true,plant:true,plan:true,shelf:false},'57 điểm; 45 phút');expect('ke-hoach-xanh',{pot:true,plant:true,plan:true,shelf:true},'92 điểm; 75 phút');
expect('bieu-do',{last:9},'trung bình 5, trung vị 4');expect('bieu-do',{last:19},'trung bình 7, trung vị 4');expect('bieu-do',{last:0},'trung vị 4');
expect('loc-nuoc',{sand:12,grain:2},'40 mL/phút');expect('loc-nuoc',{sand:24,grain:1},'10 mL/phút');
expect('mach-nha',{mode:'series',sw2:false},'cả hai đèn cùng tắt');expect('mach-nha',{mode:'parallel',sw2:false},'Đèn 1 vẫn sáng');
expect('song-co',{amp:80,freq:4},'chu kì T = 0,25 s');
expect('thang-ph',{ph:2},'Acid');expect('thang-ph',{ph:11},'Base');
fs.mkdirSync('.build/visual-web/exports',{recursive:true});
for(const c of D.samples){const d=M.defaults(c),r=M.render(c,d);assert.ok(r.svg.startsWith('<svg')&&!r.svg.includes('NaN')&&r.summary.length>12);const html=M.standalone(c,d);assert.ok(html.endsWith('</script></html>'),'Standalone script must close: '+c.id);assert.ok(!html.includes('src="http'));fs.writeFileSync('.build/visual-web/exports/'+c.id+'.html',html);checks+=3;}
assert.equal(D.samples.length,25);assert.equal(new Set(D.samples.map(s=>s.subject)).size,14);assert.equal(new Set(D.samples.map(s=>s.level)).size,4);checks+=3;
console.log(JSON.stringify({passed:true,checks,samples:D.samples.length,standaloneFiles:25,numericalCases:31}));
