'use strict';
(() => {
 const D=window.VISUAL_LIBRARY,M=window.VisualModels,$=s=>document.querySelector(s),E=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 if(!D||!M)return;
 const S=D.samples;let current=null,model=null,visiblePane='experience',seedSource='';
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
 const load=id=>{try{return JSON.parse(localStorage.getItem('visual-web-work-'+id)||'{}');}catch{return {};}};
 const store=()=>{if(!current)return;const value={note:$('#prediction').value,criteria:[...$('#self-criteria').querySelectorAll('input')].map(x=>x.checked)};try{localStorage.setItem('visual-web-work-'+current.id,JSON.stringify(value));}catch{$('#self-count').textContent='Trình duyệt không lưu được. Bạn vẫn có thể thực hành trong lượt này.';}};
 function download(name,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 async function copy(text,status){try{await navigator.clipboard.writeText(text);status.textContent='Đã sao chép.';}catch{status.textContent='Không truy cập được bộ nhớ tạm. Bạn có thể chọn và sao chép nội dung bên dưới.';if(status.id==='prompt-status'){$('#prompt-preview').focus();$('#prompt-preview').select();}else{status.textContent='Sao chép đường link này: '+text;}}}
 for(const level of D.levels)$('#visual-level').add(new Option(level,level));for(const [slug,title]of Object.entries(D.subjects))$('#visual-subject').add(new Option(title,slug));
 function filtersFromURL(){const p=new URLSearchParams(location.search);$('#visual-search').value=p.get('q')||'';$('#visual-level').value=p.get('cap')||'';$('#visual-subject').value=p.get('mon')||'';}
 function filter(write=true){const terms=normalize($('#visual-search').value).split(/\s+/).filter(Boolean),level=$('#visual-level').value,subject=$('#visual-subject').value;const items=S.filter(c=>(!level||c.level===level)&&(!subject||c.subject===subject)&&terms.every(t=>normalize([c.title,c.goal,c.subjectName,c.grade,c.kindName].join(' ')).includes(t)));
 $('#visual-grid').innerHTML=items.map(c=>`<a class="visual-card" href="#${c.id}"><div class="visual-thumb" aria-hidden="true">${M.render(c,M.defaults(c)).svg}</div><div class="visual-card-body"><span class="card-meta">${E(c.level)} · ${E(c.grade)}</span><h3>${E(c.title)}</h3><p>${E(c.goal)}</p><span class="card-enter">Mở ${E(c.kindName.toLowerCase())}</span></div></a>`).join('');$('#visual-count').textContent=`${items.length} mẫu phù hợp · ${subject?D.subjects[subject]:'Đa môn'}`;$('#visual-empty').hidden=items.length>0;
 if(write){const url=new URL(location.href);for(const [key,val] of [['q',$('#visual-search').value.trim()],['cap',level],['mon',subject]])val?url.searchParams.set(key,val):url.searchParams.delete(key);history.replaceState(null,'',url);}}
 $('#filters').onsubmit=e=>e.preventDefault();for(const id of ['visual-search','visual-level','visual-subject'])$('#'+id).addEventListener(id==='visual-search'?'input':'change',()=>filter());$('#filters').onreset=()=>setTimeout(()=>filter(),0);$('#clear-search').onclick=()=>{$('#filters').reset();};
 $('#hero-model').innerHTML=M.render(S.find(c=>c.id==='phan-so'),{n:3,d:4}).svg;
 function pane(name,focus=false){visiblePane=name;for(const tab of document.querySelectorAll('[data-pane]')){const active=tab.dataset.pane===name;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;$('#pane-'+tab.dataset.pane).hidden=!active;if(active&&focus)tab.focus();}}
 const tabs=[...document.querySelectorAll('[data-pane]')];tabs.forEach((b,i)=>{b.onclick=()=>pane(b.dataset.pane);b.onkeydown=e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;if(e.key==='Home')n=0;if(e.key==='End')n=tabs.length-1;if(n!==undefined){e.preventDefault();pane(tabs[n].dataset.pane,true);}};});
 function phases(c){
 const form=c.level==='Mầm non'?'Cô làm mẫu, trẻ chỉ và kể':c.level==='Tiểu học'?'Cặp bạn: một người thử, một người giải thích':c.level==='THCS'?'Nhóm ba: dự đoán, thao tác, phản biện':'Nhóm chuyên gia rồi trao đổi chéo';
 return `<h2>Tổ chức một hoạt động 20 phút</h2><div class="learning-io"><div><h3>Đầu vào</h3><p>${E(c.input)}</p></div><div><h3>Đầu ra</h3><p>${E(c.output)}</p></div></div><ol class="teaching-phases"><li><h3>Gợi vấn đề · 3 phút</h3><p>${E(c.goal)} Giáo viên mở hình mặc định, chưa thay biến; mời học sinh nói dự đoán bằng lời.</p></li><li><h3>Khám phá · 7 phút</h3><p><b>${form}.</b> ${E(c.task)} Ghi hoặc kể lại ít nhất hai trạng thái để có bằng chứng so sánh.</p></li><li><h3>Đối chiếu · 4 phút</h3><p>Đổi người trình bày. Hỏi “Điều nào trên hình giúp em kết luận?”. Mở kết quả tham chiếu sau khi người học đã đưa lý do.</p></li><li><h3>Chuyển giao · 6 phút</h3><p>${E(c.output)} Với học viên tập huấn: dùng prompt ở phần “Tạo bản của tôi” để tạo một mẫu tương tự, rồi thử ca biên và đối chiếu bốn tiêu chí.</p></li></ol><div class="teaching-answer"><h3>Mốc để giáo viên đối chiếu</h3><p>${E(c.expected)}</p><p><b>Điều cần nói rõ:</b> ${E(c.limit)}</p></div>`;
 }
 function count(){const n=$('#self-criteria').querySelectorAll('input:checked').length;$('#self-count').textContent=`Tự đối chiếu: đã đánh dấu ${n}/4 tiêu chí. Đây không phải kết quả chấm tự động.`;}
 function prompt(){if(!current)return;const title=$('#new-title').value.trim(),grade=$('#new-grade').value.trim(),changed=title!==current.title;let source=$('#new-source').value.trim(),out=$('#new-output').value.trim();if(changed&&source===seedSource){source='[ĐÃ ĐỔI ĐỀ BÀI: cần thay dữ liệu mẫu bằng kiến thức/nguồn của bài mới trước khi tạo]';$('#prompt-status').textContent='Đã đổi đề bài. Hãy thay nội dung và sản phẩm đầu ra của mẫu cho phù hợp.';}else $('#prompt-status').textContent='';if(changed&&out===current.output)out='[Cần xác định sản phẩm đầu ra cho bài mới]';$('#prompt-preview').value=`Bạn là giáo viên thiết kế học liệu trực quan. Hãy tạo MỘT tệp HTML hoàn chỉnh có thể lưu và mở bằng trình duyệt.

ĐỀ BÀI MỚI
Tên sản phẩm: ${title||'[CẦN BỔ SUNG]'}
Đối tượng: ${grade||'[CẦN BỔ SUNG]'}
Kiến thức, ngữ liệu, số liệu đã cung cấp:
${source||'[CHƯA CÓ NGUỒN: hãy hỏi lại, không tự bịa dữ kiện hoặc đáp án]'}
Sản phẩm học sinh cần nộp: ${out||'[CẦN BỔ SUNG]'}

YÊU CẦU THIẾT KẾ
- Chọn đúng MỘT quan hệ/ý trọng tâm để minh họa bằng SVG, sơ đồ hoặc biểu đồ. Có nhãn và đơn vị đọc được.
- Có đầu vào, điều khiển để thay đổi một biến, phản hồi giải thích sự thay đổi, nút đặt lại và phần giới hạn mô hình.
- Có nhiệm vụ dự đoán → thử ít nhất hai trường hợp → giải thích bằng chứng → tạo sản phẩm.
- Dùng tiếng Việt dễ hiểu, phù hợp đối tượng. Không bê ví dụ, đáp án hoặc công thức của mẫu tham chiếu sang đề bài mới khi không phù hợp.
- Chạy ngoại tuyến, không dùng CDN, không gọi API, không yêu cầu đăng nhập, không thu thông tin cá nhân.
- Dùng nhãn cho mọi điều khiển, có thao tác bàn phím và giao diện vừa màn hình điện thoại. Tôn trọng giảm chuyển động.

KIỂM TRA TRƯỚC KHI TRẢ KẾT QUẢ
1. Tự tính/kiểm tra độc lập hai ca điển hình, một ca biên; nêu đầu vào và kết quả mong đợi.
2. Kiểm tra nội dung/nguồn; đánh dấu mọi giả định, không giả vờ có dữ liệu thực nghiệm.
3. Đối chiếu: quan hệ đúng; giải thích có bằng chứng; sản phẩm có nhãn/đơn vị; giới hạn rõ.
4. Trả mã HTML đầy đủ, 4 bước mở/sử dụng và bảng ca kiểm tra. Nếu chưa đủ dữ kiện, hỏi trước khi viết mã.

MẪU THAM CHIẾU VỀ CÁCH TỔ CHỨC (không phải nguồn kiến thức cho đề bài mới)
${current.title}: ${location.protocol==='file:'?'https://ktzung.github.io/thcs-ai-nghe-an-2026/truc-quan/':location.origin+location.pathname}#${current.id}
`;
 }
 function open(c){current=c;$('#gallery').hidden=true;$('#sample-view').hidden=false;document.title=c.title+' · Không gian trực quan';$('#sample-meta').textContent=c.subjectName+' · '+c.level+' · '+c.grade;$('#sample-title').textContent=c.title;$('#sample-goal').textContent=c.goal;$('#sample-task').textContent=c.task;$('#sample-limit').textContent='Giới hạn: '+c.limit;$('#sample-expected').textContent=c.expected;$('#subject-link').href=(location.protocol==='file:'?'https://ktzung.github.io/thcs-ai-nghe-an-2026/':'../')+'mon-hoc/'+c.subject+'/';$('#action-status').textContent='';model=M.mount($('#interactive-model'),c);$('#teaching-content').innerHTML=phases(c);$('#answer-box').open=false;
 const saved=load(c.id);$('#prediction').value=saved.note||'';$('#self-criteria').innerHTML='<legend>Tự đối chiếu sản phẩm</legend>'+c.criteria.map((t,i)=>`<label><input type="checkbox" ${saved.criteria?.[i]?'checked':''}>${E(t)}</label>`).join('');$('#self-criteria').onchange=()=>{count();store();};count();$('#new-title').value=c.title;$('#new-grade').value=c.level+' · '+c.grade;$('#new-source').value=c.expected+'\nGiới hạn: '+c.limit+(c.sources?.length?'\nNguồn: '+c.sources.map(s=>s.join(' — ')).join('\n'):'\nVí dụ và dữ liệu do tác giả tự biên soạn.');seedSource=$('#new-source').value;$('#new-output').value=c.output;$('#prompt-status').textContent='';prompt();$('#sample-sources').innerHTML='<h3>Xuất xứ và phạm vi sử dụng</h3><p>Hình SVG và hoạt động do tác giả biên soạn cho tập huấn. '+(c.sources?.length?'Tham chiếu kiến thức bên dưới; các thông số giả định được ghi trong giới hạn mô hình.':'Ví dụ, ngữ liệu hoặc số liệu là minh họa tự biên soạn; giáo viên đối chiếu với chương trình và sách đang dùng.')+'</p>'+(c.sources||[]).map(([name,url])=>`<a href="${E(url)}" target="_blank" rel="noopener">${E(name)}</a>`).join('<br>');pane('experience');window.scrollTo({top:0,behavior:'instant'});}
 function route(){const id=decodeURIComponent(location.hash.slice(1)),c=S.find(c=>c.id===id);if(c){if(current?.id!==id)open(c);}else{current=null;$('#gallery').hidden=false;$('#sample-view').hidden=true;document.title='Không gian trực quan · Học bằng thao tác';filter(false);if(id==='chon-mau')$('#chon-mau').scrollIntoView({block:'start',behavior:'instant'});}}
 $('#prediction').oninput=store;$('#clear-work').onclick=()=>{$('#prediction').value='';$('#self-criteria').querySelectorAll('input').forEach(x=>x.checked=false);count();store();};$('#download-model').onclick=()=>{download(current.id+'.html',M.standalone(current,model.state()),'text/html;charset=utf-8');$('#action-status').textContent='Đã tạo tệp HTML của mẫu đang xem, giữ các giá trị hiện tại.';};$('#share-model').onclick=()=>{const u=location.protocol==='file:'?new URL('https://ktzung.github.io/thcs-ai-nghe-an-2026/truc-quan/'):new URL(location.href);u.search='';u.hash=current.id;copy(u.href,$('#action-status'));};$('#prompt-form').onsubmit=e=>e.preventDefault();$('#prompt-form').oninput=prompt;$('#copy-prompt').onclick=()=>copy($('#prompt-preview').value,$('#prompt-status'));$('#download-prompt').onclick=()=>download(current.id+'-prompt.txt',$('#prompt-preview').value,'text/plain;charset=utf-8');window.addEventListener('hashchange',route);window.addEventListener('popstate',()=>{filtersFromURL();filter(false);route();});filtersFromURL();filter(false);route();
})();
