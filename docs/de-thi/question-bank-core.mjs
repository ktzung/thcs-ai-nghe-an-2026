/* Public, authored demonstration data. No learner records or private exam bank. */
export const demoBank = [
 {id:'TN-NB-01',type:'TN',level:'NB',text:'Nghiệm của phương trình x + 5 = 9 là số nào?',options:['4','14','−4','5'],correct:0,explanation:'Trừ 5 ở hai vế: x = 9 − 5 = 4.'},
 {id:'TN-NB-02',type:'TN',level:'NB',text:'Nghiệm của phương trình 2x = 14 là số nào?',options:['7','12','28','−7'],correct:0,explanation:'Chia hai vế cho 2: x = 7.'},
 {id:'TN-NB-03',type:'TN',level:'NB',text:'Nghiệm của phương trình x − 3 = 8 là số nào?',options:['11','5','−11','24'],correct:0,explanation:'Cộng 3 vào hai vế: x = 11.'},
 {id:'TN-NB-04',type:'TN',level:'NB',text:'Nghiệm của phương trình −3x = 12 là số nào?',options:['−4','4','−9','36'],correct:0,explanation:'Chia hai vế cho −3: x = −4.'},
 {id:'TN-TH-01',type:'TN',level:'TH',text:'Giải phương trình 2(x − 1) = 8. Giá trị của x là bao nhiêu?',options:['5','3','4','6'],correct:0,explanation:'Chia hai vế cho 2 được x − 1 = 4; suy ra x = 5.'},
 {id:'TN-TH-02',type:'TN',level:'TH',text:'Phương trình 3x + 2 = x + 10 có nghiệm nào?',options:['4','6','3','8'],correct:0,explanation:'Trừ x và 2 ở hai vế: 2x = 8, nên x = 4.'},
 {id:'TN-VD-01',type:'TN',level:'VD',text:'Một hình chữ nhật có chu vi 28 cm, chiều dài hơn chiều rộng 2 cm. Chiều rộng là bao nhiêu?',options:['6 cm','5 cm','7 cm','8 cm'],correct:0,explanation:'Gọi chiều rộng x cm, chiều dài x + 2 cm. Khi đó 2(2x + 2) = 28, suy ra x = 6.'},
 {id:'TN-VD-02',type:'TN',level:'VD',text:'Mua 2 quyển vở cùng giá và trả thêm 3.000 đồng tiền gói, tổng cộng 23.000 đồng. Giá một quyển vở là bao nhiêu?',options:['10.000 đồng','11.500 đồng','13.000 đồng','20.000 đồng'],correct:0,explanation:'Gọi giá một quyển x đồng: 2x + 3.000 = 23.000, nên x = 10.000.'},
 {id:'TL-TH-01',type:'TL',level:'TH',text:'Giải phương trình 5x − 4 = 2x + 11. Trình bày phép biến đổi và kiểm tra nghiệm.',answer:'5x − 2x = 11 + 4; 3x = 15; x = 5. Thay x = 5: hai vế đều bằng 21.',rubric:['Biến đổi tương đương thành 3x = 15.','Tìm được x = 5.','Thay lại và kết luận nghiệm đúng.']},
 {id:'TL-TH-02',type:'TL',level:'TH',text:'Giải phương trình 4(x + 2) = 2x + 18. Trình bày và kiểm tra nghiệm.',answer:'4x + 8 = 2x + 18; 2x = 10; x = 5. Thay lại: hai vế đều bằng 28.',rubric:['Khai triển và biến đổi tương đương thành 2x = 10.','Tìm được x = 5.','Thay lại và kết luận nghiệm đúng.']},
 {id:'TL-VD-01',type:'TL',level:'VD',text:'Tổng số tuổi hiện nay của An và Bình là 26. An hơn Bình 4 tuổi. Lập phương trình và tính số tuổi mỗi người.',answer:'Gọi tuổi Bình là x, x > 0; tuổi An là x + 4. Có x + x + 4 = 26, suy ra x = 11. Bình 11 tuổi, An 15 tuổi; tổng 26 và chênh lệch 4.',rubric:['Chọn ẩn, điều kiện và lập đúng phương trình.','Giải được x = 11.','Kết luận Bình 11, An 15 và đối chiếu dữ kiện.']},
 {id:'TL-VD-02',type:'TL',level:'VD',text:'Mua 3 quyển vở cùng giá và trả 5.000 đồng tiền giao hàng, tổng cộng 35.000 đồng. Lập phương trình tính giá một quyển vở.',answer:'Gọi giá một quyển vở x đồng, x > 0. Có 3x + 5.000 = 35.000, suy ra x = 10.000 đồng. Kiểm tra: 3 × 10.000 + 5.000 = 35.000.',rubric:['Chọn ẩn, đơn vị và lập đúng phương trình.','Giải được x = 10.000.','Kết luận có đơn vị và kiểm tra tổng tiền.']}
].map(q=>({...q,subject:'Toán',grade:'8',topic:'Phương trình bậc nhất và lập phương trình',source:'Tự biên soạn để minh họa phần mềm',status:'reviewed'}));

export const cells = [
 {key:'tnNB',type:'TN',level:'NB',label:'TN · Nhận biết'},
 {key:'tnTH',type:'TN',level:'TH',label:'TN · Thông hiểu'},
 {key:'tnVD',type:'TN',level:'VD',label:'TN · Vận dụng'},
 {key:'tlTH',type:'TL',level:'TH',label:'TL · Thông hiểu'},
 {key:'tlVD',type:'TL',level:'VD',label:'TL · Vận dụng'}
];
const fail=message=>{throw new Error(message);};
function number(value,label,min,max,integer=false){
 const n=Number(value);
 if(value===''||!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n)))fail(label+' chưa hợp lệ.');
 return n;
}
export function randomFor(seed){
 let s=2166136261;
 for(const c of seed){s^=c.codePointAt(0);s=Math.imul(s,16777619);}
 return()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
}
export function shuffle(list,random){
 const copy=list.slice();
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy;
}
export function generateDemo(raw,bank=demoBank){
 const config={...raw};
 config.variants=number(raw.variants,'Số mã',1,2,true);
 config.minutes=number(raw.minutes,'Thời lượng',5,240,true);
 config.tnPoints=number(raw.tnPoints,'Điểm TN',.25,20);
 config.tlPoints=number(raw.tlPoints,'Điểm TL',.25,20);
 config.scale=number(raw.scale,'Tổng điểm',.25,100);
 for(const key of ['tnPoints','tlPoints','scale'])if(!Number.isInteger(config[key]*4))fail('Điểm cần là bội số của 0,25.');
 config.seed=String(raw.seed||'').trim();if(!config.seed||config.seed.length>80)fail('Mã bộ trộn cần từ 1 đến 80 ký tự.');
 const code=String(raw.firstCode||'').trim();
 if(!/^\d{1,4}$/.test(code)||Number(code)+config.variants-1>9999)fail('Mã bắt đầu cần 1–4 chữ số; mã cuối tối đa 9999.');
 const counts={};
 for(const cell of cells)counts[cell.key]=number(raw[cell.key],cell.label,0,8,true);
 const total=Object.values(counts).reduce((a,b)=>a+b,0);
 if(!total)fail('Cần chọn ít nhất một câu.');
 const computed=(counts.tnNB+counts.tnTH+counts.tnVD)*Math.round(config.tnPoints*100)+(counts.tlTH+counts.tlVD)*Math.round(config.tlPoints*100);
 if(computed!==Math.round(config.scale*100))fail('Tổng điểm theo ma trận là '+(computed/100).toLocaleString('vi-VN')+', khác tổng khai báo '+config.scale.toLocaleString('vi-VN')+'. Hãy điều chỉnh trước khi sinh.');
 if(new Set(bank.map(q=>q.id)).size!==bank.length)fail('Ngân hàng có ID trùng; cần sửa dữ liệu trước khi sinh.');
 const rng=randomFor(config.seed),pools={};
 for(const cell of cells){
  const pool=bank.filter(q=>q.status==='reviewed'&&q.type===cell.type&&q.level===cell.level);
  const need=counts[cell.key]*(config.disjoint?config.variants:1);
  if(pool.length<need)fail(cell.label+' cần '+need+' câu, kho có '+pool.length+', thiếu '+(need-pool.length)+'. Cấu hình hiện tại chưa sinh được.');
  pools[cell.key]=shuffle(pool,rng);
 }
 const papers=[];
 for(let variant=0;variant<config.variants;variant++){
  const selected=cells.flatMap(cell=>{
   const list=config.disjoint?pools[cell.key].slice(variant*counts[cell.key],(variant+1)*counts[cell.key]):shuffle(pools[cell.key],rng).slice(0,counts[cell.key]);
   return list.map(q=>({...q,points:q.type==='TN'?config.tnPoints:config.tlPoints}));
  });
  const tn=shuffle(selected.filter(q=>q.type==='TN'),rng).map(q=>{
   const order=config.shuffleOptions?shuffle([0,1,2,3],rng):[0,1,2,3];
   return {...q,options:order.map(i=>q.options[i]),correct:order.indexOf(q.correct)};
  });
  const tl=selected.filter(q=>q.type==='TL').map(q=>({...q,rubric:q.rubric.slice()}));
  papers.push({code:String(Number(code)+variant).padStart(code.length,'0'),questions:[...tn,...tl]});
 }
 return structuredClone({config,counts,total,points:computed/100,papers,uniqueCount:new Set(papers.flatMap(p=>p.questions.map(q=>q.id))).size});
}
export function rubricPoints(points,count){
 const cents=Math.round(points*100),base=Math.floor(cents/count);
 return Array.from({length:count},(_,i)=>(base+(i<cents%count?1:0))/100);
}
