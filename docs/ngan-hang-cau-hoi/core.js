export const SCHEMA=1,LEVELS=['NB','TH','VD'];
const err=m=>{throw new Error(m);};
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function text(v,label,max=6000){if(typeof v!=='string'||!v.trim()||v.length>max)err(label+' cần được điền, tối đa '+max+' ký tự.');return v.trim();}
const num=(v,label,min,max,integer=false)=>{if(v===''||!Number.isFinite(Number(v))||Number(v)<min||Number(v)>max||(integer&&!Number.isInteger(Number(v))))err(label+' chưa hợp lệ.');return Number(v);};
export function splitPoints(points,rubric){
 const weights=rubric.map(r=>r.weight),sum=weights.reduce((a,b)=>a+b,0),cents=Math.round(points*100);
 const values=weights.map(w=>Math.floor(cents*w/sum));let left=cents-values.reduce((a,b)=>a+b,0);
 const order=weights.map((w,i)=>({i,rest:cents*w/sum-values[i]})).sort((a,b)=>b.rest-a.rest||a.i-b.i);
 for(let j=0;j<left;j++)values[order[j%order.length].i]++;
 return values.map(v=>v/100);
}
export function validateProfile(p){
 if(!plain(p)||!Array.isArray(p.topics)||p.topics.length<1||p.topics.length>20)err('Môn/lớp cần từ 1 đến 20 chủ đề.');
 const out={id:text(p.id,'Mã môn/lớp',100),subject:text(p.subject,'Môn',120),level:text(p.level,'Cấp học',100),grade:text(String(p.grade??''),'Lớp/đối tượng',80),title:text(p.title,'Tên môn/lớp',220),topics:p.topics.map(t=>({id:text(t.id,'Mã chủ đề',120),title:text(t.title,'Tên chủ đề',200)}))};
 if(new Set(out.topics.map(t=>t.id)).size!==out.topics.length)err('Mã chủ đề bị trùng.');
 return out;
}
export function validateQuestion(q,profiles){
 if(!plain(q))err('Câu hỏi không đúng cấu trúc.');
 const profile=profiles.find(p=>p.id===q.profileId);if(!profile)err('Câu hỏi '+(q.id||'')+' không thuộc môn/lớp có trong dữ liệu.');
 if(!profile.topics.some(t=>t.id===q.topicId))err('Chủ đề của câu '+(q.id||'')+' không thuộc môn/lớp.');
 if(!['TN','TL'].includes(q.type)||!LEVELS.includes(q.level))err('Dạng hoặc mức độ câu '+(q.id||'')+' chưa hợp lệ.');
 if(!['draft','reviewed'].includes(q.reviewStatus))err('Trạng thái duyệt chưa hợp lệ.');
 const out={id:text(q.id,'ID câu',150),profileId:profile.id,topicId:q.topicId,type:q.type,level:q.level,text:text(q.text,'Nội dung câu'),options:[],correctIndex:null,answer:'',explanation:typeof q.explanation==='string'?q.explanation.slice(0,6000):'',rubric:[],source:text(q.source,'Nguồn/ghi chú kiểm chứng',1600),reviewStatus:q.reviewStatus,archived:q.archived===true,revision:num(q.revision??1,'Phiên bản câu',1,100000,true),updatedAt:typeof q.updatedAt==='string'?q.updatedAt:new Date().toISOString()};
 if(q.type==='TN'){
  if(!Array.isArray(q.options)||q.options.length!==4)err(out.id+': TN cần đúng 4 phương án.');
  out.options=q.options.map(o=>text(o,'Phương án',2500));
  if(new Set(out.options.map(o=>o.normalize('NFC').trim().toLocaleLowerCase('vi-VN'))).size!==4)err(out.id+': các phương án đang trùng nhau.');
  out.correctIndex=num(q.correctIndex,'Vị trí đáp án',0,3,true);out.answer=out.options[out.correctIndex];
  if(!out.explanation.trim())err(out.id+': cần giải thích đáp án.');
 }else{
  out.answer=text(q.answer,'Đáp án/hướng dẫn chấm');
  if(!Array.isArray(q.rubric)||!q.rubric.length||q.rubric.length>12)err(out.id+': TL cần 1–12 tiêu chí chấm.');
  out.rubric=q.rubric.map(r=>({criterion:text(r.criterion,'Tiêu chí',1800),weight:num(r.weight,'Trọng số',.01,100)}));
 }
 return out;
}
export function validateDataset(data){
 if(!plain(data)||data.schemaVersion!==SCHEMA||!Array.isArray(data.profiles)||!Array.isArray(data.questions))err('Tệp cần schemaVersion: 1, profiles và questions.');
 if(data.profiles.length>100||data.questions.length>5000)err('Bản thực hành nhận tối đa 100 môn/lớp và 5.000 câu trong một tệp.');
 const profiles=data.profiles.map(validateProfile);
 if(new Set(profiles.map(p=>p.id)).size!==profiles.length)err('Tệp có mã môn/lớp trùng.');
 const questions=data.questions.map(q=>validateQuestion(q,profiles));
 if(new Set(questions.map(q=>q.id)).size!==questions.length)err('Tệp có ID câu trùng; cần sửa trước khi nhập.');
 return {schemaVersion:SCHEMA,profiles,questions};
}
export function defaultConfig(p){
 const matrix=p.topics.flatMap((t,i)=>[
  {topicId:t.id,type:'TN',level:'NB',count:i<2?2:0,points:.5},
  {topicId:t.id,type:'TN',level:'TH',count:i<2?1:0,points:.5},
  {topicId:t.id,type:'TN',level:'VD',count:i<2?1:0,points:.5},
  {topicId:t.id,type:'TL',level:'NB',count:0,points:3},
  {topicId:t.id,type:'TL',level:'TH',count:i===0?1:0,points:3},
  {topicId:t.id,type:'TL',level:'VD',count:i===1?1:0,points:3}]);
 return {profileId:p.id,authority:'ĐƠN VỊ MINH HỌA',school:'TRƯỜNG THỰC HÀNH',nation:'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',motto:'Độc lập – Tự do – Hạnh phúc',showMotto:true,title:p.level==='Mầm non'?'BÀI THỰC HÀNH CHUYÊN MÔN GIÁO VIÊN':'BÀI KIỂM TRA MINH HỌA',term:'Học kỳ I',year:'2026–2027',subject:p.subject,grade:p.grade,duration:45,scale:p.topics.length>=2?10:5,firstCode:'101',variants:2,seed:'NGHE-AN-2026',mode:'parallel',maxOverlap:0,shuffleQuestions:true,shuffleOptions:true,keepEssayOrder:true,margins:20,fontSize:12,essayLines:5,showPoints:true,footer:'Đề thực hành do giáo viên kiểm duyệt trước khi sử dụng.',matrix};
}
export function validateConfig(c,p){
 if(!plain(c)||!Array.isArray(c.matrix))err('Cấu hình cần ma trận.');
 const out={...defaultConfig(p),...c,profileId:p.id};
 for(const k of ['authority','school','nation','motto','term','year','footer']){if(typeof out[k]!=='string'||out[k].length>500)err('Trường '+k+' tối đa 500 ký tự.');}
 out.title=text(out.title,'Tên bài kiểm tra',300);out.subject=text(out.subject,'Môn',150);out.grade=text(String(out.grade),'Lớp',100);
 out.duration=num(out.duration,'Thời lượng',5,300,true);out.variants=num(out.variants,'Số mã',1,6,true);
 out.scale=num(out.scale,'Tổng điểm',.25,100);out.margins=num(out.margins,'Lề A4',12,30);out.fontSize=num(out.fontSize,'Cỡ chữ',10,16);out.essayLines=num(out.essayLines,'Dòng viết TL',0,20,true);
 out.seed=text(out.seed,'Mã bộ trộn',100);
 out.firstCode=String(out.firstCode).trim();if(!/^\d{1,4}$/.test(out.firstCode)||Number(out.firstCode)+out.variants-1>9999)err('Mã đề cần 1–4 chữ số; mã cuối tối đa 9999.');
 if(!['parallel','shuffle'].includes(out.mode))err('Chế độ sinh đề chưa hợp lệ.');
 out.maxOverlap=num(out.maxOverlap,'Số câu trùng tối đa',0,100,true);
 const ids=new Set();
 out.matrix=out.matrix.map(row=>{
  if(!p.topics.some(t=>t.id===row.topicId)||!['TN','TL'].includes(row.type)||!LEVELS.includes(row.level))err('Một ô ma trận chưa đúng chủ đề/dạng/mức độ.');
  const key=row.topicId+':'+row.type+':'+row.level;if(ids.has(key))err('Ô ma trận bị trùng.');ids.add(key);
  return {topicId:row.topicId,type:row.type,level:row.level,count:num(row.count,'Số câu',0,100,true),points:num(row.points,'Điểm mỗi câu',.25,30)};
 });
 const total=out.matrix.reduce((n,r)=>n+r.count,0),cents=out.matrix.reduce((n,r)=>n+r.count*Math.round(r.points*100),0);
 if(total<1||total>100)err('Mỗi đề cần từ 1 đến 100 câu.');
 if(Math.abs(cents-Math.round(out.scale*100))>0)err('Ma trận cộng '+(cents/100).toLocaleString('vi-VN')+' điểm, khác tổng khai báo '+out.scale+'.');
 if(out.matrix.some(r=>Math.abs(r.points*100-Math.round(r.points*100))>1e-8))err('Điểm mỗi câu tối đa hai chữ số thập phân.');
 for(const k of ['showMotto','shuffleQuestions','shuffleOptions','keepEssayOrder','showPoints'])out[k]=out[k]===true;
 return out;
}
export function random(seed){
 let n=2166136261;for(const c of seed){n^=c.codePointAt(0);n=Math.imul(n,16777619);}
 return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
}
export function shuffled(list,rng){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const match=(q,r)=>q.topicId===r.topicId&&q.type===r.type&&q.level===r.level;
export function generatePapers(questions,profile,rawConfig){
 const config=validateConfig(rawConfig,profile),bank=questions.filter(q=>q.profileId===profile.id&&!q.archived&&q.reviewStatus==='reviewed').map(q=>validateQuestion(q,[profile]));
 if(new Set(bank.map(q=>q.id)).size!==bank.length)err('Kho có ID trùng.');
 for(const row of config.matrix){
  const available=bank.filter(q=>match(q,row)).length;
  const need=row.count*(config.mode==='parallel'&&config.maxOverlap===0?config.variants:1);
  if(available<need){const title=profile.topics.find(t=>t.id===row.topicId).title;err(title+' / '+row.type+' / '+row.level+': cần '+need+', có '+available+', thiếu '+(need-available)+'.');}
 }
 const rng=random(config.seed),chosen=[];
 for(let v=0;v<config.variants;v++){
  if(config.mode==='shuffle'&&v){chosen.push(structuredClone(chosen[0]));continue;}
  let accepted=null;
  for(let trial=0;trial<80&&!accepted;trial++){
   const selected=config.matrix.flatMap(row=>{
    const pool=shuffled(bank.filter(q=>match(q,row)),rng);
    const used=new Set(chosen.flatMap(p=>p.map(q=>q.id)));
    const fresh=pool.filter(q=>!used.has(q.id)),prior=pool.filter(q=>used.has(q.id));
    return [...fresh,...prior].slice(0,row.count).map(q=>({...q,points:row.points}));
   });
   if(chosen.every(p=>selected.filter(q=>p.some(other=>other.id===q.id)).length<=config.maxOverlap))accepted=selected;
  }
  if(!accepted)err('Chưa tìm được bộ mã đáp ứng giới hạn trùng câu. Hãy bổ sung kho, giảm số mã hoặc điều chỉnh giới hạn.');
  chosen.push(accepted);
 }
 return chosen.map((list,i)=>{
  const tn=list.filter(q=>q.type==='TN'),tl=list.filter(q=>q.type==='TL');
  let ordered=config.shuffleQuestions?[...shuffled(tn,rng),...(config.keepEssayOrder?tl:shuffled(tl,rng))]:list;
  ordered=ordered.map(q=>{
   if(q.type==='TL')return structuredClone(q);
   const order=config.shuffleOptions?shuffled([0,1,2,3],rng):[0,1,2,3];
   return {...q,options:order.map(n=>q.options[n]),correctIndex:order.indexOf(q.correctIndex)};
  });
  return structuredClone({id:crypto.randomUUID(),code:String(Number(config.firstCode)+i).padStart(config.firstCode.length,'0'),createdAt:new Date().toISOString(),profile,config,questions:ordered,totalPoints:config.scale});
 });
}
export function studentView(paper){return {code:paper.code,config:structuredClone(paper.config),totalPoints:paper.totalPoints,questions:paper.questions.map(q=>({type:q.type,text:q.text,options:q.type==='TN'?q.options.slice():[],points:q.points}))};}
export function validatePaper(p,profiles){
 if(!plain(p)||!Array.isArray(p.questions)||p.questions.length<1||p.questions.length>100)err('Bản đề đã chốt chưa hợp lệ.');
 const profile=validateProfile(p.profile||profiles.find(x=>x.id===p.config?.profileId)),config=validateConfig(p.config,profile);
 const questions=p.questions.map(q=>({...validateQuestion(q,[profile]),points:num(q.points,'Điểm câu trong bản chốt',.01,100)}));
 if(new Set(questions.map(q=>q.id)).size!==questions.length)err('Bản chốt có câu trùng.');
 if(questions.reduce((n,q)=>n+Math.round(q.points*100),0)!==Math.round(config.scale*100))err('Bản chốt sai tổng điểm.');
 for(const row of config.matrix)if(questions.filter(q=>match(q,row)).length!==row.count)err('Bản chốt chưa khớp ma trận.');
 return {id:text(p.id,'ID đề',150),code:text(String(p.code),'Mã đề',20),createdAt:text(p.createdAt,'Thời điểm',60),profile,config,questions,totalPoints:config.scale};
}
export function importSummary(current,incoming){
 const parsed=validateDataset(incoming),pids=new Set(current.profiles.map(p=>p.id)),qids=new Set(current.questions.map(q=>q.id));
 return {parsed,newProfiles:parsed.profiles.filter(p=>!pids.has(p.id)).length,newQuestions:parsed.questions.filter(q=>!qids.has(q.id)).length,profileConflicts:parsed.profiles.filter(p=>pids.has(p.id)).length,questionConflicts:parsed.questions.filter(q=>qids.has(q.id)).length};
}
export function mergeDataset(current,parsed,replace=false){
 const profiles=new Map(current.profiles.map(p=>[p.id,p])),questions=new Map(current.questions.map(q=>[q.id,q]));
 for(const p of parsed.profiles)if(replace||!profiles.has(p.id))profiles.set(p.id,p);
 for(const q of parsed.questions)if(replace||!questions.has(q.id))questions.set(q.id,q);
 const validated=validateDataset({schemaVersion:SCHEMA,profiles:[...profiles.values()],questions:[...questions.values()]});
 return {...current,...validated};
}
