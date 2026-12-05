/* Resource-based self-check for training participants. Local drafts only; no exports. */
(function(){
'use strict';
var H=window.StudioEngine.util.h,VERSION='sa1',SIZE=8;
function text(value){return typeof value==='string'?value.trim():''}
function hash(value){var n=2166136261;for(var i=0;i<value.length;i++){n^=value.charCodeAt(i);n=Math.imul(n,16777619)}return(n>>>0).toString(36)}
function shuffled(values){var a=values.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),v=a[i];a[i]=a[j];a[j]=v}return a}
function list(value){return Array.isArray(value)?value.filter(function(v){return text(v)}):[]}
function quote(value){return '“'+text(value)+'”'}
function bank(r){
 var out=[],seen=Object.create(null),s=r.show||{},objectives=list(r.obj),checks=list(r.chk),mis=list(r.mis);
 function add(group,q,options,answer,why,reference,code){
  options=list(options);q=text(q);why=text(why);
  if(!q||!why||options.length<2||new Set(options).size!==options.length||!Number.isInteger(answer)||answer<0||answer>=options.length||seen[q])return;
  seen[q]=true;out.push({id:group+'-'+hash(q+JSON.stringify(options)+answer),group:group,q:q,options:options,answer:answer,why:why,reference:reference,code:text(code)});
 }
 (Array.isArray(s.questions)?s.questions:[]).concat(s.check?[s.check]:[]).forEach(function(q){
  add('knowledge',q.q,q.options,q.answer,q.why,'Sản phẩm mẫu → câu hỏi và giải thích gốc',q.code);
 });
 if(s.type==='sort'&&Array.isArray(s.bins)){
  var bins=s.bins.map(function(b){return b.label});
  (s.items||[]).forEach(function(it){var answer=s.bins.findIndex(function(b){return b.id===it.bin});add('knowledge','Theo tiêu chí của mẫu, '+quote(it.text)+' thuộc nhóm nào?',bins,answer,it.why,'Sản phẩm mẫu → phân loại: '+it.text)});
 }
 if(s.type==='cards'){
  var backs=(s.cards||[]).map(function(c){return c.back}).filter(function(v,i,a){return text(v)&&a.indexOf(v)===i});
  (s.cards||[]).forEach(function(c){var alternatives=[c.back].concat(backs.filter(function(v){return v!==c.back}).slice(0,3));add('knowledge',c.front,alternatives,0,c.back+(c.example?' '+c.example:''),'Sản phẩm mẫu → mặt sau thẻ '+quote(c.front))});
 }
 if(s.type==='comic'){
  (s.panels||[]).forEach(function(p,i){(p.bubbles||[]).forEach(function(b){if(b.blank)add('knowledge','Khung '+(i+1)+': '+p.scene+' Lời của '+b.who+' nên là gì?',b.blank.options,b.blank.answer,b.blank.why,'Sản phẩm mẫu → lời thoại khung '+(i+1))})});
 }
 if(s.type==='cloze'){
  var words=[],matches=[],pattern=/\[\[(.+?)\]\]/g,m;
  while((m=pattern.exec(s.text||''))){var word=m[1].split('|')[0];matches.push({start:m.index,end:pattern.lastIndex,word:word});if(words.indexOf(word)<0)words.push(word)}
  matches.forEach(function(item){var context=(s.text||'').slice(Math.max(0,item.start-90),item.start)+' ___ '+(s.text||'').slice(item.end,item.end+90);context=context.replace(/\[\[(.+?)\]\]/g,function(_,v){return v.split('|')[0]});add('knowledge','Điền từ theo ngữ liệu mẫu: '+context,[item.word].concat(words.filter(function(w){return w!==item.word}).slice(0,3)),0,'Trong ngữ liệu tham chiếu, vị trí này dùng từ '+quote(item.word)+'.','Sản phẩm mẫu → đoạn điền khuyết')});
 }
 if(s.type==='datachart'&&Array.isArray(s.items)&&s.items.length>1){
  var high=Math.max.apply(null,s.items.map(function(it){return it.value})),low=Math.min.apply(null,s.items.map(function(it){return it.value}));
  [['cao nhất',high],['thấp nhất',low]].forEach(function(pair){var matching=s.items.filter(function(it){return it.value===pair[1]});if(matching.length===1){var item=matching[0],opts=[item.label].concat(s.items.filter(function(it){return it!==item}).slice(0,3).map(function(it){return it.label}));add('knowledge','Trong toàn bộ bảng số liệu mẫu, mục nào có giá trị '+pair[0]+'?',opts,0,item.label+' = '+item.value+' '+(s.unit||'')+'. So sánh trên toàn bộ dữ liệu trước khi lọc nhóm.','Sản phẩm mẫu → toàn bộ bảng số liệu')}});
 }
 /* Applied questions are about concrete decisions with this resource, not resource trivia. */
 var objective=objectives[0]||r.evid,pre=text(r.pre),evidence=text(r.evid),limit=text(r.lim),criterion=checks[0]||objective,criterion2=checks[1]||criterion;
 function apply(q,correct,wrong,why,reference){add('application',q,[correct].concat(wrong),0,why,reference)}
 apply('Mục tiêu của hoạt động là '+quote(objective)+'. Cách kiểm tra nào gắn trực tiếp với mục tiêu?',
  'Giao nhiệm vụ tương ứng và yêu cầu giải thích kết quả bằng dữ kiện của bài.',
  ['Ghi nhận số lần bấm các nút rồi coi đó là mức hiểu bài.','Đánh giá qua hình thức đẹp của màn hình sau khi mở mẫu.','Chỉ yêu cầu đọc lại tên bài và tên công cụ đã sử dụng.'],
  'Mục tiêu '+quote(objective)+' cần được thể hiện qua thao tác, kết quả và phần giải thích; mở trang hoặc bấm nút chưa đủ.', 'Đầu vào – đầu ra → Mục tiêu học tập');
 apply('Trước hoạt động, hồ sơ ghi kiến thức tiên quyết: '+quote(pre)+'. Thầy cô nên chuẩn bị thế nào?',
  /^(không|không có)[.!]?$/i.test(pre)?'Cho thử một nhiệm vụ ngắn để nắm cách thao tác và quan sát nhu cầu hỗ trợ.':'Kiểm tra nhanh kiến thức này bằng một ví dụ, rồi bổ sung gợi ý nếu cần.',
  ['Bỏ qua việc quan sát ban đầu vì mẫu đã có đáp án.','Chỉ tăng tốc độ demo để người học ghi nhớ các nút.','Chờ đến khi kết thúc hoạt động mới tìm hiểu chỗ còn thiếu.'],
  'Kiến thức tiên quyết được ghi là '+quote(pre)+'. Cần quan sát mức sẵn sàng và hỗ trợ trước nhiệm vụ chính.', 'Đầu vào – đầu ra → Kiến thức tiên quyết');
 apply('Khi dùng mẫu này, minh chứng nào cần ưu tiên thu để đối chiếu việc học?',evidence,
  ['Ảnh màn hình chứng minh người học đã mở đúng trang.','Số phút người học để trình duyệt mở ở hoạt động.','Số lượt bấm nút mà không ghi kết quả hay lý do.'],
  'Hồ sơ yêu cầu minh chứng '+quote(evidence)+'. Minh chứng phải cho thấy nội dung đã hiểu hoặc việc đã làm, không chỉ việc truy cập.', 'Đầu vào – đầu ra → Minh chứng và đánh giá');
 apply('Người học đưa ra nhận định '+quote(mis[0]||'đáp án giống mẫu nên không cần giải thích')+'. Cách phản hồi nào giúp làm rõ suy nghĩ?',
  'Cho đối chiếu một trường hợp trong mẫu, chỉ ra dữ kiện và giải thích lại nhận định.',
  ['Nêu đáp án đúng rồi chuyển hoạt động, không hỏi lý do.','Chấp nhận nhận định nếu người học đã chọn đủ các ô.','Đổi màu hoặc hình nền để thay cho việc kiểm tra kiến thức.'],
  'Hồ sơ nêu sai lầm '+quote(mis[0]||'thiếu giải thích')+'. Cần dùng ví dụ và minh chứng để kiểm lại suy nghĩ, tránh chỉ sửa đáp án.', 'Đầu vào – đầu ra → Sai lầm thường gặp');
 apply('Trong kiểm chứng có yêu cầu '+quote(criterion)+'. Bằng chứng nào phù hợp để quyết định dùng bản tạo mới?',
  'Chạy các trường hợp cụ thể, đối chiếu kết quả với tiêu chí và ghi chỗ chưa chắc.',
  ['Dùng lời xác nhận chung của AI thay cho việc thử kết quả.','Chọn bản có nhiều hiệu ứng nhất và bỏ qua kết quả thử.','Coi bản mới là đúng vì giữ cùng tiêu đề với mẫu gốc.'],
  'Tiêu chí '+quote(criterion)+' phải được kiểm bằng trường hợp và kết quả cụ thể. Giữ giao diện không bảo đảm giữ tính đúng.', 'Kiểm chứng và nguồn → Danh sách kiểm chứng');
 apply('Hai bản có giao diện giống nhau nhưng cho kết quả khác. Tiêu chí liên quan là '+quote(criterion2)+'. Thầy cô nên xử lý thế nào?',
  'Giữ cùng đầu vào, kiểm lại từng kết quả và lý do theo tiêu chí trước khi chọn bản.',
  ['Chọn bản ra đời sau vì mặc nhiên đã khắc phục lỗi cũ.','Lấy trung bình hai kết quả dù chúng đang diễn đạt hai ý khác nhau.','Giữ bản chạy nhanh hơn mà không xác minh sự khác biệt.'],
  'Đối chiếu '+quote(criterion2)+' với cùng đầu vào giúp tìm nguyên nhân sai khác; giao diện giống nhau không thay thế kiểm chứng.', 'Kiểm chứng và nguồn → '+criterion2);
 apply('Mẫu công bố giới hạn: '+quote(limit)+'. Khi chuyển sang tình huống ngoài phạm vi đó, cần làm gì?',
  'Nêu rõ phần vượt giới hạn, kiểm tra giả định và nguồn trước khi sử dụng kết luận mới.',
  ['Giữ nguyên mọi kết luận vì mô hình đã hoạt động ở ví dụ mẫu.','Ẩn phần giới hạn để người học không bị phân tâm.','Đổi nhãn tình huống và xem đó là đã kiểm chứng nội dung mới.'],
  'Giới hạn '+quote(limit)+' xác định phạm vi diễn giải. Trường hợp mới cần được kiểm tra riêng.', 'Kiểm chứng và nguồn → Giới hạn của sản phẩm');
 apply('Một bản do AI tạo có hình thức tốt nhưng chưa yêu cầu người học '+quote(objective)+'. Ưu tiên sửa điều gì?',
  'Bổ sung nhiệm vụ và phản hồi phục vụ mục tiêu, kèm minh chứng cần thu.',
  ['Thêm hiệu ứng chuyển cảnh trước khi kiểm tra nội dung hoạt động.','Tăng số hình trang trí rồi giữ nguyên nhiệm vụ còn thiếu.','Kéo dài lời giới thiệu để thay cho thao tác nhận thức.'],
  'Hoạt động cần phục vụ mục tiêu '+quote(objective)+' và tạo được minh chứng '+quote(evidence)+'.', 'Đầu vào – đầu ra → Mục tiêu và minh chứng');
 apply('Một nhóm còn lúng túng ở phần '+quote(pre)+'. Hỗ trợ nào vẫn giữ cơ hội tự suy nghĩ?',
  'Cho một ví dụ làm mẫu có lý do, sau đó giao trường hợp tương tự để nhóm tự giải thích.',
  ['Điền sẵn toàn bộ đáp án và chỉ yêu cầu nhóm chép lại.','Cho nhóm bấm ngẫu nhiên đến khi xuất hiện phản hồi đúng.','Bỏ luôn nhiệm vụ chính mà không quan sát điều nhóm đã hiểu.'],
  'Hỗ trợ nên nối với kiến thức tiên quyết '+quote(pre)+' và giảm dần để người học tự thực hiện nhiệm vụ.', 'Đầu vào – đầu ra → Kiến thức tiên quyết; Tổ chức trên lớp');
 apply('Nhóm đã chọn đúng theo mẫu nhưng chưa cung cấp minh chứng '+quote(evidence)+'. Nhận xét nào có căn cứ?',
  'Đã ghi nhận lựa chọn đúng; cần bổ sung minh chứng và giải thích trước khi kết luận mức hiểu.',
  ['Có thể xác nhận thành thạo mọi tình huống vì đã chọn đúng một lần.','Có thể bỏ qua lời giải thích vì đáp án đã trùng với mẫu.','Chỉ cần ghi thêm số lượt bấm để thay cho minh chứng còn thiếu.'],
  'Lựa chọn đúng là một dấu hiệu; hồ sơ vẫn yêu cầu '+quote(evidence)+'. Cần xem cách lập luận và sản phẩm cụ thể.', 'Đầu vào – đầu ra → Minh chứng và đánh giá');
 apply('Ràng buộc của mẫu có nội dung '+quote(r.cons)+'. Khi đổi bài, lớp hoặc ngữ liệu trong prompt, thầy cô cần làm gì?',
  'Nêu dữ kiện mới, kiểm lại ràng buộc còn phù hợp và thẩm định sản phẩm thực sự được tạo.',
  ['Chỉ đổi tiêu đề, giữ mọi đáp án của bài cũ cho bài mới.','Coi việc đổi prompt là đã thay đổi sản phẩm mẫu đang hiển thị.','Bỏ mục tiêu và nguồn dữ liệu để AI tự điền toàn bộ bối cảnh.'],
  'Ràng buộc tham chiếu là '+quote(r.cons)+'. Bối cảnh mới cần quyết định và kiểm chứng mới; sửa prompt không tự sửa mẫu.', 'Quy trình & prompt → Ràng buộc; Thực hành & đối chiếu');
 apply('Thầy cô muốn đưa một biến thể của mẫu vào lớp. Việc đối chiếu nào cần hoàn tất trước?',
  'Thử nhiệm vụ với đầu vào dự kiến, kiểm tiêu chí '+quote(criterion)+' và công bố giới hạn còn lại.',
  ['Chỉ nhìn ảnh đầu ra rồi xác nhận mọi phép tính đều đúng.','Chỉ so số dòng mã với mẫu và bỏ qua hoạt động của người học.','Chỉ sao chép lời mô tả chất lượng do công cụ AI tự viết.'],
  'Cần kiểm tiêu chí '+quote(criterion)+' bằng kết quả thật và giữ giới hạn '+quote(limit)+' khi tổ chức hoạt động.', 'Kiểm chứng và nguồn → Checklist và giới hạn');
 return out;
}
function mount(container,r){
 var questions=bank(r),by=Object.create(null),signature=hash(JSON.stringify(questions)),key='studio.assessment.'+VERSION+'.'+r.uid,state=null,unavailable=false,loadMessage='';
 questions.forEach(function(q){by[q.id]=q});
 function fresh(previous){
  var knowledge=shuffled(questions.filter(function(q){return q.group==='knowledge'})),applied=shuffled(questions.filter(function(q){return q.group==='application'})),chosen=knowledge.slice(0,Math.min(5,knowledge.length));
  chosen=shuffled(chosen.concat(applied.slice(0,SIZE-chosen.length)));
  if(previous&&chosen.every(function(q){return previous.ids.indexOf(q.id)>=0})){for(var ci=0;ci<chosen.length;ci++){var other=shuffled(questions.filter(function(q){return previous.ids.indexOf(q.id)<0&&q.group===chosen[ci].group}))[0];if(other){chosen[ci]=other;break}}}
  var next={version:VERSION,signature:signature,ids:chosen.map(function(q){return q.id}),orders:{},selected:{}};
  chosen.forEach(function(q){next.orders[q.id]=shuffled(q.options.map(function(_,i){return i}))});return next;
 }
 function valid(saved){
  if(!saved||saved.version!==VERSION||saved.signature!==signature||!Array.isArray(saved.ids)||saved.ids.length!==SIZE||new Set(saved.ids).size!==SIZE||!saved.orders||typeof saved.orders!=='object'||Array.isArray(saved.orders)||!saved.selected||typeof saved.selected!=='object'||Array.isArray(saved.selected))return false;
  return saved.ids.every(function(id){var q=by[id],order=saved.orders[id],choice=saved.selected[id];return q&&Array.isArray(order)&&order.length===q.options.length&&new Set(order).size===q.options.length&&order.every(function(n){return Number.isInteger(n)&&n>=0&&n<q.options.length})&&(choice===undefined||(Number.isInteger(choice)&&choice>=0&&choice<q.options.length))});
 }
 var raw=null;try{raw=localStorage.getItem(key)}catch(e){unavailable=true}
 if(raw)try{var saved=raw.length<=100000?JSON.parse(raw):null;if(valid(saved)){state={version:VERSION,signature:signature,ids:saved.ids.slice(),orders:{},selected:{}};state.ids.forEach(function(id){state.orders[id]=saved.orders[id].slice();if(saved.selected[id]!==undefined)state.selected[id]=saved.selected[id]});loadMessage='Đã khôi phục lượt tự kiểm trên trình duyệt này.'}else loadMessage='Ngân hàng hoặc bản nháp đã thay đổi; đã mở lượt tự kiểm mới.'}catch(e){loadMessage='Bản nháp cũ không đọc được; đã mở lượt tự kiểm mới.'}
 if(!state)state=fresh();
 var wrap=H('section',{class:'sa-assessment','data-assessment':r.uid,'aria-label':'Tự kiểm vận dụng cho học viên tập huấn'}),cards=H('div',{class:'sa-questions'}),progress=H('p',{class:'sa-progress','data-assessment-progress':'',role:'status'}),storage=H('p',{class:'sa-save','data-assessment-storage':'',role:'status'});
 var heading=H('h2',{text:'Tự kiểm vận dụng',tabindex:'-1'});
 wrap.appendChild(H('p',{class:'eyebrow',text:'Dành cho giáo viên / học viên tập huấn'}));wrap.appendChild(heading);
 wrap.appendChild(H('p',{text:'Mỗi lượt rút 8 câu không lặp từ ngân hàng '+questions.length+' câu của học liệu này'+(questions.some(function(q){return q.group==='knowledge'})?', ưu tiên câu kiến thức trong mẫu kết hợp quyết định vận dụng.':', tập trung vào quyết định vận dụng dựa trên mục tiêu, minh chứng và giới hạn của mẫu.')+' Chọn đáp án để xem ngay lời giải; có thể sửa lựa chọn để học lại.'}));
 wrap.appendChild(H('p',{class:'st-note-ai',text:'Kết quả chỉ giúp thầy cô tự đối chiếu trong tập huấn; không dùng để xếp loại hay chứng nhận năng lực học sinh. Bản nháp lưu riêng trên trình duyệt cho từng học liệu.'}));
 wrap.appendChild(progress);wrap.appendChild(cards);
 function save(message){try{localStorage.setItem(key,JSON.stringify(state));unavailable=false;storage.textContent=message||'Đã lưu nháp tự kiểm trên trình duyệt này.'}catch(e){unavailable=true;storage.textContent='Chưa lưu được lâu dài. Lựa chọn đang giữ trong trang mở; hãy giữ trang để tiếp tục.'}}
 function tally(){var n=0,correct=0;state.ids.forEach(function(id){if(state.selected[id]!==undefined){n++;if(state.selected[id]===by[id].answer)correct++}});progress.textContent='Đã tự kiểm '+n+'/'+SIZE+' câu · '+correct+' đáp án hiện khớp tham chiếu.'+(n===SIZE?' Hãy đọc lại giải thích và áp dụng vào bài thực hành.':'');progress.setAttribute('data-answered',String(n))}
 function draw(){
  cards.replaceChildren();if(!state){progress.textContent='Đã xóa nháp tự kiểm của học liệu này.';cards.appendChild(H('button',{type:'button',class:'btn','data-assessment-start':'',text:'Bắt đầu lượt 8 câu',onclick:function(){state=fresh();save();draw()}}));return}
  state.ids.forEach(function(id,i){var q=by[id],name='sa-'+r.uid.replace(/[^a-zA-Z0-9-]/g,'-')+'-'+id,fb=H('div',{class:'sa-feedback','data-assessment-feedback':'','aria-live':'polite',hidden:true});
   var box=H('fieldset',{class:'sa-question','data-question-id':id,'data-question-group':q.group},[H('legend',{text:'Câu '+(i+1)+' · '+(q.group==='knowledge'?'Kiến thức trong mẫu':'Vận dụng sư phạm')+' — '+q.q})]);
   if(q.code)box.appendChild(H('pre',{class:'code',text:q.code}));
   function feedback(){var selected=state.selected[id];if(selected===undefined)return;var correct=selected===q.answer;fb.hidden=false;fb.className='sa-feedback '+(correct?'ok':'bad');fb.replaceChildren(H('p',null,[H('b',{text:correct?'Đúng theo tham chiếu. ':'Chưa khớp tham chiếu. '}),'Đáp án: '+q.options[q.answer]]),H('p',{text:q.why}),H('p',{class:'sa-reference',text:'Đối chiếu: '+r.uid+' · '+q.reference}));box.classList.toggle('sa-correct',correct);box.classList.toggle('sa-revisit',!correct)}
   state.orders[id].forEach(function(index,position){var inputId=name+'-'+index,radio=H('input',{type:'radio',id:inputId,name:name,value:index,checked:state.selected[id]===index,onchange:function(){state.selected[id]=index;feedback();tally();save()}});box.appendChild(H('div',{class:'sa-option'},[radio,H('label',{for:inputId,text:String.fromCharCode(65+position)+'. '+q.options[index]})]))});box.appendChild(fb);cards.appendChild(box);feedback();
  });tally();
 }
 wrap.appendChild(H('div',{class:'sx-actions sa-actions'},[
  H('button',{type:'button',class:'btn','data-assessment-retry':'',text:'Làm lại 8 câu này',onclick:function(){if(!state)state=fresh();state.selected={};save('Đã làm lại lượt hiện tại và lưu nháp trống.');draw();heading.focus()}}),
  H('button',{type:'button',class:'btn ghost','data-assessment-new':'',text:'Rút lượt 8 câu mới',onclick:function(){state=fresh(state);save('Đã rút lượt mới và lưu nháp trên trình duyệt này.');draw();heading.focus()}}),
  H('button',{type:'button',class:'btn ghost','data-assessment-clear':'',text:'Xóa nháp tự kiểm',onclick:function(){state=null;try{localStorage.removeItem(key);storage.textContent='Đã xóa nháp tự kiểm của học liệu này; các học liệu khác giữ nguyên.'}catch(e){storage.textContent='Đã xóa trong trang này; trình duyệt chưa cho xóa bản lưu lâu dài.'}draw();heading.focus()}})
 ]));wrap.appendChild(storage);container.appendChild(wrap);draw();
 if(unavailable)storage.textContent='Trình duyệt chưa cho lưu lâu dài. Lựa chọn đang giữ trong trang mở.';else save(loadMessage||'Lượt 8 câu đã sẵn sàng và được lưu riêng trên trình duyệt này.');
 return{questions:questions};
}
window.StudioAssessment={mount:mount,bank:bank,version:VERSION,roundSize:SIZE};
})();
