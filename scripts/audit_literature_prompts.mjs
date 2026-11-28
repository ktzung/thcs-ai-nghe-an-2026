import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const site=path.join(root,'docs/mon-hoc/ngu-van/sang-tao'),out=path.join(root,'.build/literature');
mkdirSync(out,{recursive:true});
const ctx=createContext({window:{},console});
for(const f of ['data/catalog.js','data/prompts.js','data/showcases.js','data/sources.js','assets/prompt-engine.js'])runInContext(readFileSync(path.join(site,f),'utf8'),ctx,{filename:f});
const {NV_CATALOG:catalog,NV_PROMPTS:promptMap,NV_SHOWCASES:showcases,NV_SOURCES:sources,LitPrompt:P}=ctx.window;
const CODES=['ROLE','CONTEXT','INPUT DATA','LEARNING OBJECTIVES','TASK','PEDAGOGICAL REQUIREMENTS','CONTENT REQUIREMENTS','CREATIVE DIRECTION','OUTPUT SPECIFICATION','CONSTRAINTS','QUALITY ASSURANCE','ITERATION'];
const VARS=['grade_level','curriculum','textbook_series','literary_work','author','source_text','source_kind','source_reference','text_genre','learning_objectives','lesson_duration','student_profile','teaching_stage','difficulty_level','visual_style','output_format','assessment_criteria'];
const STOP=new Set('học sinh viên người học văn bản tác phẩm liệu nguồn dữ nội dung yêu cần mục tiêu sản phẩm hoạt lớp giáo trình chương ngữ nghĩa phân tích hệ thống thống nhất tham số chính tả cách thức vấn đề đề xuất hiện đại thời lượng giai đoạn định dạng chuẩn đánh giá học liệu ngôn từ hình thức'.split(/\s+/));
const get=r=>({...r,...promptMap[r.id],showcase:showcases[r.id]});
const blocks=t=>t.split('\n\n');
const words=t=>new Set((String(t).match(/[\p{L}\p{M}'’-]{4,}/gu)||[]).map(w=>w.toLowerCase()).filter(w=>!STOP.has(w)));
const corpus={};for(const item of catalog){const x=get(item);const all=new Set([...words(x.work+' '+x.author+' '+x.sourceText),...words(JSON.stringify(x.prompt))]);for(const w of all)corpus[w]=(corpus[w]||0)+1;}
const names=r=>{const out=new Set(),add=s=>{for(const m of String(s).match(/[\p{Lu}\p{Lm}][\p{L}\p{M}’'-]*(?: [\p{Lu}\p{Lm}][\p{L}\p{M}’'-]*){0,2}/g)||[])if(m.length>3)out.add(m);};add(String(r.work).split(/[—–|]/)[0].trim());add(r.author);return [...out].filter(n=>!/^(Chương trình|Bộ sách|Ngữ liệu|Học sinh|Giáo viên|Ngữ văn)/.test(n));};
const rows=[],fails=[];
for(const item of catalog){
 const r=get(item),d=P.defaults(r),errors=[];
 const template=P.generate(r,d,'basic',true),advanced=P.generate(r,d,'advanced',true),filled=P.generate(r,d,'basic',false),check=P.audit(r),improve=P.improve(r);
 const shape=[['template',template],['advanced',advanced],['filled',filled]];
 for(const [name,text] of shape){
  const codes=blocks(text).map(b=>(b.match(/^\d+\. ([A-Z ]+) —/)||[,''])[1]);
  if(codes.length!==12)errors.push(`${name}: ${codes.length}/12 thành phần`);
  else if(codes.join('|')!==CODES.join('|'))errors.push(name+': sai thứ tự nhãn');
 }
 const varsIn=[...new Set((template.match(/\{\{([a-z_]+)\}\}/g)||[]).map(s=>s.slice(2,-2)))];
 if(varsIn.length<12)errors.push('template chỉ có '+varsIn.length+' biến');
 varsIn.filter(v=>![...VARS,...r.fields.map(f=>f.key)].includes(v)).forEach(v=>errors.push('biến ngoài hợp đồng: '+v));
 if(filled.includes('{{'))errors.push('bản đã điền còn biến');
 if(/\b(TODO|TBD|Lorem ipsum|placeholder|Cần bổ sung)\b/i.test(template+filled))errors.push('còn chữ giương');
 if((filled.match(/\(Cần giáo viên cung cấp[^\)]*\)/g)||[]).length>2)errors.push('nhiều chỗ thiếu dữ liệu');
 // Rò rỉ dữ kiện mẫu khi thay tác phẩm: phần 4-12 không được giữ từ khóa riêng của ngữ liệu mẫu.
 const substituted=P.generate(r,{...d,literary_work:'TÁC PHẨM THAY THẾ XYZ',author:'ĐƠN VỊ THAY THẾ XYZ',source_text:'Ngữ liệu thay thế XYZ, ghi rõ nguồn tự biên soạn.',learning_objectives:'',...Object.fromEntries(r.fields.map(f=>[f.key,'']))},'basic',false);
 const demoWords=[...words(r.work+' '+r.author+' '+r.sourceText)].filter(w=>(corpus[w]||0)===1);
 blocks(substituted).slice(3).forEach((b,i)=>{const leak=[...words(b)].filter(w=>demoWords.includes(w));if(leak.length)errors.push(`mục ${i+4} giữ chi tiết mẫu: ${leak.slice(0,4).join(', ')}`);});
 for(const ref of (r.references||[]))if(ref.url&&!filled.includes(ref.url))errors.push('bản đã điền thiếu URL nguồn: '+ref.url);
 const neutral={...d,literary_work:'BÀI MỚI XYZ',author:'TÁC GIẢ MỚI XYZ',source_text:'Ngữ liệu tự biên soạn mới XYZ, không dùng lại dữ kiện trước.',source_reference:'https://example.edu.vn/ngu-lieu-moi-xyz',learning_objectives:'Giải thích một chi tiết của ngữ liệu mới XYZ',assessment_criteria:'Căn cứ đúng với ngữ liệu mới XYZ',visual_style:'Bố cục mới XYZ',...Object.fromEntries(r.fields.map(f=>[f.key,'tham số mới XYZ']))};
 const changedCases=[['đổi tác phẩm',neutral],['chỉ đổi nguồn',{...neutral,literary_work:d.literary_work,author:d.author}],['chỉ đổi tác giả',{...neutral,literary_work:d.literary_work,source_text:d.source_text}]];
 for(const [label,input]of changedCases){const text=P.generate(r,input,'basic',false),parts=blocks(text);if(parts[0].includes(r.prompt.role))errors.push(label+': giữ vai trò có thể gắn dữ kiện cũ');if(parts[5].includes(r.prompt.pedagogicalRequirements.join('\n- ')))errors.push(label+': giữ yêu cầu sư phạm nguyên mẫu');for(const ref of (r.references||[]))if(ref.url&&text.includes(ref.url))errors.push(label+': mang URL mẫu sang nguồn mới');}
 const nameHits=names(r);
 blocks(substituted).forEach((b,i)=>{const keep=nameHits.filter(n=>b.includes(n));if(keep.length)errors.push(`mục ${i+1} còn tên riêng mẫu sau khi đổi tác phẩm: ${keep.slice(0,3).join(', ')}`);});
 if(!check.includes('VAI TRÒ')||!check.includes('NHIỆM VỤ'))errors.push('prompt phản biện thiếu khung');
 if((check.match(/^\d+\. /gm)||[]).length<r.checklist.length)errors.push('prompt phản biện không đủ '+r.checklist.length+' mục kiểm');
 if(!improve.includes(r.title.toUpperCase())&&!improve.includes(r.title))errors.push('prompt cải tiến thiếu tên tài nguyên');
 if(new Set(r.showcase.type?[P.portable[r.showcase.type]]:[null]).size===0||!P.portable[r.showcase.type])errors.push('loại showcase chưa có văn bản di động');
 const registry=new Set(['SELF',...sources.sources.map(x=>x.id)]);
 r.sourceReferences.filter(s=>!registry.has(s)).forEach(s=>errors.push('nguồn ngoài registry: '+s));
 for(const [suffix,text] of [['co-ban',template],['nang-cao',advanced],['mau-da-dien',filled],['kiem-tra',check],['cai-tien',improve]]){
  const p=path.join(site,'prompts',`${r.id}-${suffix}.txt`);
  if(!existsSync(p))errors.push('thiếu tệp '+path.basename(p));
  else if(readFileSync(p,'utf8')!==text+'\n')errors.push('TXT lệch trình duyệt: '+suffix);
 }
 rows.push({id:r.id,type:r.showcase.type,variables:varsIn.length,sections:blocks(template).length,chars:[template,advanced,filled,check,improve].map(s=>s.length),commands:(check.match(/^\d+\. /gm)||[]).length,errors});
 if(errors.length)fails.push({id:r.id,errors});
}
const unique=k=>new Set(catalog.map(item=>blocks(P.generate(get(item),P.defaults(get(item)),'basic',true)).find(b=>b.startsWith(k+'. ')))).size;
const uniqueFilled=k=>new Set(catalog.map(item=>blocks(P.generate(get(item),P.defaults(get(item)),'basic',false)).find(b=>b.startsWith(k+'. ')))).size;
const summary={resources:rows.length,clean:rows.length-fails.length,sections:rows.every(r=>r.sections===12),txtMatches:existsSync(path.join(site,'prompts'))&&!fails.some(f=>f.errors.some(e=>e.includes('TXT')||e.includes('thiếu tệp'))),unique:{role:unique(1),task:unique(5),output:unique(9),iteration:unique(12),filledContext:uniqueFilled(2),filledInput:uniqueFilled(3)},medianChars:rows.map(r=>r.chars[0]).sort((a,b)=>a-b)[Math.floor(rows.length/2)]};
writeFileSync(path.join(out,'prompt-audit.json'),JSON.stringify({summary,fails,rows},null,2));
console.log(JSON.stringify(summary,null,2));
if(fails.length)console.log(fails.map(f=>f.id+': '+f.errors.join(' | ')).join('\n').slice(0,4000));

if(fails.length)process.exitCode=1;
