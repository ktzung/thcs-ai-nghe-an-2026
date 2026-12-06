import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateDataset,validateQuestion,defaultConfig,generatePapers,studentView,splitPoints,validateConfig,validatePaper,mergeDataset} from '../../docs/ngan-hang-cau-hoi/core.js';
import {exportPdf,exportDocx,exportZip} from '../../docs/ngan-hang-cau-hoi/export-lib.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');process.chdir(root);
const out='.build/question-bank-app';await fs.mkdir(out+'/files',{recursive:true});
const data=validateDataset(JSON.parse(await fs.readFile('docs/ngan-hang-cau-hoi/bank.json','utf8')));
let checks=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;},ok=(a,m)=>{assert.ok(a,m);checks++;},throws=(f,re)=>{assert.throws(f,re);checks++;};
eq(data.profiles.length,6);eq(data.questions.length,180);
const original=JSON.stringify(data),allLetters=new Set();
const paperContent=ps=>ps.map(p=>({code:p.code,config:p.config,questions:p.questions,totalPoints:p.totalPoints}));
for(const profile of data.profiles){
 const qs=data.questions.filter(q=>q.profileId===profile.id);eq(qs.length,30);
 for(const topic of profile.topics){eq(qs.filter(q=>q.topicId===topic.id&&q.type==='TN').length,10);eq(qs.filter(q=>q.topicId===topic.id&&q.type==='TL').length,5);}
 for(let run=0;run<40;run++){
  const config={...defaultConfig(profile),seed:'run-'+run},papers=generatePapers(data.questions,profile,config);
  eq(paperContent(papers),paperContent(generatePapers(data.questions,profile,config)),'seed reproduces content');
  eq(new Set(papers.flatMap(p=>p.questions.map(q=>q.id))).size,20,'disjoint papers');
  for(const paper of papers){
   eq(paper.questions.length,10);eq(paper.questions.reduce((n,q)=>n+Math.round(q.points*100),0),1000);
   for(const row of config.matrix)eq(paper.questions.filter(q=>q.topicId===row.topicId&&q.type===row.type&&q.level===row.level).length,row.count);
   for(const q of paper.questions)if(q.type==='TN'){
    const source=qs.find(s=>s.id===q.id);eq(q.options[q.correctIndex],source.options[source.correctIndex],'correct option survives permutation');allLetters.add(q.correctIndex);
   }else eq(splitPoints(q.points,q.rubric).reduce((n,v)=>n+Math.round(v*100),0),Math.round(q.points*100));
   const student=studentView(paper);
   ok(student.questions.every(q=>!('answer'in q)&&!('explanation'in q)&&!('correctIndex'in q)&&!('rubric'in q)&&!('source'in q)),'student allowlist');
   eq(validatePaper(paper,data.profiles).totalPoints,10);
  }
 }
 const changed=structuredClone(data),p1=generatePapers(changed.questions,profile,defaultConfig(profile));
 const frozen=JSON.stringify(p1);changed.questions.find(q=>q.profileId===profile.id).text='Edited later';eq(JSON.stringify(p1),frozen,'snapshot independent');
 const shared=generatePapers(data.questions,profile,{...defaultConfig(profile),mode:'shuffle'});
 eq(shared[0].questions.map(q=>q.id).sort(),shared[1].questions.map(q=>q.id).sort(),'same-set shuffle mode');
 const missing=defaultConfig(profile);missing.variants=3;throws(()=>generatePapers(data.questions,profile,missing),/thiếu/);
 const bad=defaultConfig(profile);bad.scale=9;throws(()=>validateConfig(bad,profile),/khác tổng/);
}
eq([...allLetters].sort(),[0,1,2,3]);eq(JSON.stringify(data),original);
eq(splitPoints(2,[{weight:1},{weight:1},{weight:1}]),[.67,.67,.66]);
throws(()=>validateDataset({...data,questions:[...data.questions,data.questions[0]]}),/ID câu trùng/);
throws(()=>validateQuestion({...data.questions[0],options:['a','A','b','c']},data.profiles),/trùng nhau/);
throws(()=>validateQuestion({...data.questions[0],correctIndex:4},data.profiles),/Vị trí/);
const imported=mergeDataset({...data,configs:{},history:[]},structuredClone(data),false);eq(imported.questions.length,180,'import merges IDs without duplicate');
const fonts={regular:new Uint8Array(await fs.readFile('docs/assets/fonts/BeVietnamPro-Regular.ttf')),bold:new Uint8Array(await fs.readFile('docs/assets/fonts/BeVietnamPro-Bold.ttf'))};
const manifest=[];
for(const profile of data.profiles){
 const config={...defaultConfig(profile),school:'TRƯỜNG MINH HỌA <A & B>',motto:'Tự học – Tự kiểm – Có căn cứ',seed:'VERIFY-2026'};
 const papers=generatePapers(data.questions,profile,config);
 for(const paper of (profile===data.profiles[0]?papers:papers.slice(0,1))){
  for(const kind of ['student','teacher']){
   const name=profile.id+'-'+paper.code+'-'+kind;
   const pdf=await exportPdf(paper,kind,fonts),docx=await exportDocx(paper,kind);
   ok(pdf instanceof Uint8Array&&docx instanceof Uint8Array);
   await fs.writeFile(out+'/files/'+name+'.pdf',pdf);await fs.writeFile(out+'/files/'+name+'.docx',docx);
   manifest.push({name,kind,profileId:profile.id,code:paper.code,paper});
  }
 }
}
const sentinel=generatePapers(data.questions,data.profiles[0],defaultConfig(data.profiles[0]))[0];
for(const q of sentinel.questions){q.explanation='PRIVATE_TEACHER_ONLY_2026 '+q.explanation;if(q.type==='TL')q.answer='PRIVATE_TEACHER_ONLY_2026 '+q.answer;}
await fs.writeFile(out+'/files/privacy-student.pdf',await exportPdf(sentinel,'student',fonts));
await fs.writeFile(out+'/files/privacy-student.docx',await exportDocx(sentinel,'student'));
const zip=exportZip([{name:'sample.pdf',bytes:await exportPdf(sentinel,'student',fonts)},{name:'sample.docx',bytes:await exportDocx(sentinel,'student')}]);ok(zip[0]===80&&zip[1]===75,'ZIP binary');
await fs.writeFile(out+'/manifest.json',JSON.stringify(manifest,null,2));
await fs.writeFile(out+'/core-report.json',JSON.stringify({passed:true,checks,profiles:6,questions:180,seedsPerProfile:40,exportPairs:manifest.length,productionSubmissions:0},null,2));
console.log(JSON.stringify({passed:true,checks,profiles:6,questions:180,exportPairs:manifest.length}));
