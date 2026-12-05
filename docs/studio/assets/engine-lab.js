/* Studio engine, advanced and creative renderers: solid3d, algo, evidence, cloze, matrix, pixel, comic. */
(function(){
'use strict';
var E=window.StudioEngine,U=E.util,h=U.h,s=U.s,head=U.head,tasks=U.tasks,shuffle=U.shuffle,fmt=U.fmt,nid=U.nid;
function slider(label,min,max,step,value,unit,on,digits){var id=nid('sl'),o=h('output',{for:id,text:fmt(value,digits)+(unit?' '+unit:'')}),i=h('input',{type:'range',id:id,min:min,max:max,step:step,value:value,oninput:function(){o.textContent=fmt(parseFloat(i.value),digits)+(unit?' '+unit:'');on(parseFloat(i.value))}});return h('div',{class:'sx-ctl'},[h('label',{for:id,text:label}),i,o])}

/* ---------- SOLID 3D ---------- */
function solid3d(show,root){head(show,root);var st={kind:show.kinds[0].id,n:show.n||4,R:show.R||3,hh:show.h||5,yaw:35,pitch:25,auto:false};
 var kindBox=h('div',{class:'sx-filters',role:'group','aria-label':'Chọn khối'}),ctl=h('div',{class:'sx-controls'}),svgBox=h('div',{class:'sx-solid'}),read=h('dl',{class:'sx-read','aria-live':'polite'}),note=h('p',{class:'sx-note','aria-live':'polite'});
 show.kinds.forEach(function(k,i){kindBox.appendChild(h('button',{type:'button',class:'chip','aria-pressed':i===0?'true':'false',text:k.label,onclick:function(e){st.kind=k.id;Array.prototype.forEach.call(kindBox.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true');nBox.hidden=!(k.poly);draw()}}))});
 var nBox=slider('Số cạnh đáy n',3,8,1,st.n,'cạnh',function(v){st.n=v;draw()},0);
 ctl.appendChild(nBox);ctl.appendChild(slider('Bán kính đáy R (đường tròn ngoại tiếp)',1,6,.5,st.R,'đơn vị',function(v){st.R=v;draw()},1));ctl.appendChild(slider('Chiều cao h',1,8,.5,st.hh,'đơn vị',function(v){st.hh=v;draw()},1));ctl.appendChild(slider('Xoay quanh trục đứng',0,359,1,st.yaw,'°',function(v){st.yaw=v;draw()},0));ctl.appendChild(slider('Nghiêng khối',-80,80,1,st.pitch,'°',function(v){st.pitch=v;draw()},0));
 var autoBtn=h('button',{type:'button',class:'btn ghost','aria-pressed':'false',text:'Tự xoay',onclick:function(){st.auto=!st.auto;autoBtn.setAttribute('aria-pressed',st.auto?'true':'false');autoBtn.textContent=st.auto?'Dừng xoay':'Tự xoay';if(st.auto)spin()}}),reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce)autoBtn.hidden=true;
 function spin(){if(!st.auto||!document.body.contains(root))return;st.yaw=(st.yaw+.6)%360;draw();requestAnimationFrame(spin)}
 root.addEventListener('studio:leave',function(){st.auto=false;autoBtn.setAttribute('aria-pressed','false');autoBtn.textContent='Tự xoay'});
 root.appendChild(kindBox);root.appendChild(ctl);root.appendChild(h('div',{class:'sx-actions'},[autoBtn]));root.appendChild(h('div',{class:'sx-solidwrap'},[svgBox,h('div',null,[read,note])]));
 var kindsById={};show.kinds.forEach(function(k){kindsById[k.id]=k});nBox.hidden=!kindsById[st.kind].poly;
 function geom(){var n=st.n,R=st.R,hh=st.hh,V=[],Ed=[],k=st.kind,poly=kindsById[k].poly,curved=!poly,m=poly?n:28;
  for(var i=0;i<m;i++){var t=2*Math.PI*i/m;V.push([R*Math.cos(t),R*Math.sin(t),0])}
  if(k==='prism'||k==='cylinder'){for(var j=0;j<m;j++)V.push([V[j][0],V[j][1],hh])}else{V.push([0,0,hh])}
  for(var a=0;a<m;a++){var b=(a+1)%m;Ed.push([a,b]);if(k==='prism'||k==='cylinder'){Ed.push([a+m,b+m])}}
  if(k==='prism'||k==='cylinder'){for(var c=0;c<m;c+=(curved?4:1))Ed.push([c,c+m])}else{for(var d=0;d<m;d+=(curved?4:1))Ed.push([d,m])}
  return{V:V,Ed:Ed}}
 function draw(){var g=geom(),yaw=st.yaw*Math.PI/180,pit=st.pitch*Math.PI/180,sc=26,cx=250,cy=215,hh=st.hh;
  var P=g.V.map(function(v){var x=v[0],y=v[1],z=v[2]-hh/2;var x1=x*Math.cos(yaw)-y*Math.sin(yaw),y1=x*Math.sin(yaw)+y*Math.cos(yaw);var y2=y1*Math.cos(pit)-z*Math.sin(pit),z2=y1*Math.sin(pit)+z*Math.cos(pit);return[cx+x1*sc,cy-z2*sc,y2]});
  var svg=s('svg',{viewBox:'0 0 500 430',role:'img',class:'dg','aria-label':'Mô hình khung dây của '+kindsById[st.kind].label});
  svg.appendChild(s('line',{x1:20,x2:480,y1:400,y2:400,stroke:'#cfdbe2'}));
  g.Ed.forEach(function(e){var a=P[e[0]],b=P[e[1]],back=(a[2]+b[2])/2<0;svg.appendChild(s('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:back?'#8aa3b5':'#12283d','stroke-width':back?1.5:2.6,'stroke-dasharray':back?'5 4':null}))});
  if(kindsById[st.kind].poly)P.forEach(function(p){svg.appendChild(s('circle',{cx:p[0],cy:p[1],r:3.6,fill:'#b3541e'}))});
  svgBox.innerHTML='';svgBox.appendChild(svg);
  var n=st.n,R=st.R,k=st.kind,Sd,a=2*R*Math.sin(Math.PI/n),r=R*Math.cos(Math.PI/n),V,Sxq,Stp,vef=null;
  if(k==='prism'){Sd=n/2*R*R*Math.sin(2*Math.PI/n);V=Sd*hh;Sxq=n*a*hh;Stp=Sxq+2*Sd;vef=[2*n,3*n,n+2]}
  else if(k==='pyramid'){Sd=n/2*R*R*Math.sin(2*Math.PI/n);V=Sd*hh/3;var dd=Math.sqrt(r*r+hh*hh);Sxq=n*a*dd/2;Stp=Sxq+Sd;vef=[n+1,2*n,n+1]}
  else if(k==='cylinder'){V=Math.PI*R*R*hh;Sxq=2*Math.PI*R*hh;Stp=Sxq+2*Math.PI*R*R}
  else{var l=Math.sqrt(R*R+hh*hh);V=Math.PI*R*R*hh/3;Sxq=Math.PI*R*l;Stp=Sxq+Math.PI*R*R}
  read.innerHTML='';[['Thể tích V',fmt(V,1)+' đv³'],['Diện tích xung quanh',fmt(Sxq,1)+' đv²'],['Diện tích toàn phần',fmt(Stp,1)+' đv²']].concat(vef?[['Đỉnh – cạnh – mặt',vef[0]+' – '+vef[1]+' – '+vef[2]],['Đỉnh − cạnh + mặt',String(vef[0]-vef[1]+vef[2])]]:[['Đỉnh – cạnh – mặt','không áp dụng (có mặt cong)']]).forEach(function(q){read.appendChild(h('div',{class:'sx-r'},[h('dt',{text:q[0]}),h('dd',{text:q[1]})]))});
  note.textContent=vef?'Với khối đa diện lồi, đỉnh − cạnh + mặt luôn bằng 2 (công thức Euler). Khối được dựng với đáy là đa giác đều có '+n+' cạnh.':'Khối tròn xoay được vẽ bằng đường gần đúng với '+28+' đoạn; công thức dùng giá trị chính xác của π.'}
 draw();tasks(show,root)}

/* ---------- ALGORITHM VISUALIZER ---------- */
function algoSteps(kind,arr){var a=arr.slice(),n=a.length,steps=[],cmp=0,sw=0,sorted={};function push(c,note,swapped){steps.push({a:a.slice(),c:c,note:note,sorted:Object.keys(sorted).map(Number),cmp:cmp,sw:sw,swapped:!!swapped})}
 push([],'Trạng thái ban đầu của dãy.');
 if(kind==='bubble'){for(var i=0;i<n-1;i++){for(var j=0;j<n-1-i;j++){cmp++;if(a[j]>a[j+1]){var t=a[j];a[j]=a[j+1];a[j+1]=t;sw++;push([j,j+1],'So sánh '+a[j+1]+' và '+a[j]+': '+a[j+1]+' lớn hơn nên đổi chỗ.',true)}else push([j,j+1],'So sánh '+a[j]+' và '+a[j+1]+': đã đúng thứ tự, giữ nguyên.')}sorted[n-1-i]=1;push([],'Phần tử lớn nhất của lượt này đã về đúng vị trí cuối.')}sorted[0]=1;}
 else if(kind==='selection'){for(var i2=0;i2<n-1;i2++){var m=i2;for(var j2=i2+1;j2<n;j2++){cmp++;push([m,j2],'Tìm số nhỏ nhất: so sánh '+a[m]+' (nhỏ nhất tạm thời) với '+a[j2]+'.');if(a[j2]<a[m])m=j2}if(m!==i2){var t2=a[i2];a[i2]=a[m];a[m]=t2;sw++;push([i2,m],'Đổi số nhỏ nhất '+a[i2]+' về vị trí '+(i2+1)+'.',true)}sorted[i2]=1;push([],'Vị trí '+(i2+1)+' đã đúng.')}sorted[n-1]=1;}
 else{sorted[0]=1;for(var i3=1;i3<n;i3++){var j3=i3;while(j3>0){cmp++;if(a[j3-1]>a[j3]){var t3=a[j3-1];a[j3-1]=a[j3];a[j3]=t3;sw++;push([j3-1,j3],'Chèn '+a[j3-1]+' lùi về trước: '+a[j3]+' lớn hơn nên đổi chỗ.',true);j3--}else{push([j3-1,j3],'So sánh '+a[j3-1]+' và '+a[j3]+': đã đúng, dừng chèn.');break}}sorted[i3]=1}}
 var f=a.slice();steps.push({a:f,c:[],note:'Dãy đã sắp xếp xong.',sorted:f.map(function(v,i){return i}),cmp:cmp,sw:sw,swapped:false});return steps}
function algo(show,root){head(show,root);var NAMES={bubble:'Nổi bọt (bubble sort)',selection:'Chọn (selection sort)',insertion:'Chèn (insertion sort)'};var kinds=show.algorithms||['bubble','selection','insertion'];
 var st={kind:kinds[0],arr:show.data.slice(),i:0,steps:null,timer:null,seed:7},ctl=h('div',{class:'sx-actions'}),box=h('div',{class:'sx-algo'}),note=h('p',{class:'sx-note','aria-live':'polite'}),stat=h('div',{class:'sx-read'}),tab=h('div',{class:'sx-algotab'});
 var sel=h('select',{'aria-label':'Chọn thuật toán',onchange:function(){st.kind=sel.value;reset()}},kinds.map(function(k){return h('option',{value:k,text:NAMES[k]})}));
 function rnd(){var r=[],x=st.seed=(st.seed*1103515245+12345)&0x7fffffff;for(var i=0;i<show.data.length;i++){x=(x*1103515245+12345)&0x7fffffff;r.push(1+x%20)}return r}
 function reset(){stop();st.steps=algoSteps(st.kind,st.arr);st.i=0;draw()}
 function stop(){clearInterval(st.timer);st.timer=null;play.textContent='▶ Chạy tự động'}
 var play=h('button',{type:'button',class:'btn',text:'▶ Chạy tự động',onclick:function(){if(st.timer){stop();return}play.textContent='■ Dừng';st.timer=setInterval(function(){if(st.i<st.steps.length-1){st.i++;draw()}else stop()},650)}});
 ctl.appendChild(h('label',{class:'sx-inl'},['Thuật toán ',sel]));ctl.appendChild(h('button',{type:'button',class:'btn ghost',text:'◀ Lùi',onclick:function(){stop();if(st.i>0){st.i--;draw()}}}));ctl.appendChild(h('button',{type:'button',class:'btn',text:'Bước tiếp ▶',onclick:function(){stop();if(st.i<st.steps.length-1){st.i++;draw()}}}));ctl.appendChild(play);
 ctl.appendChild(h('button',{type:'button',class:'btn ghost',text:'Dãy mới ngẫu nhiên',onclick:function(){st.arr=rnd();reset()}}));ctl.appendChild(h('button',{type:'button',class:'btn ghost',text:'Dãy mẫu',onclick:function(){st.arr=show.data.slice();reset()}}));ctl.appendChild(h('button',{type:'button',class:'btn ghost',text:'Dãy đã sắp ngược',onclick:function(){st.arr=show.data.slice().sort(function(a,b){return b-a});reset()}}));
 root.appendChild(ctl);root.appendChild(box);root.appendChild(note);root.appendChild(stat);root.appendChild(tab);root.addEventListener('studio:leave',stop);
 function draw(){var S=st.steps[st.i],n=S.a.length,W=520,H=240,bw=W/n,mx=Math.max.apply(null,S.a.concat(st.arr)),svg=s('svg',{viewBox:'0 0 '+W+' '+(H+30),role:'img',class:'dg','aria-label':'Dãy số: '+S.a.join(', ')});
  S.a.forEach(function(v,i){var hgt=v/mx*(H-20),fill=S.c.indexOf(i)>=0?(S.swapped?'#c0392b':'#d79a1b'):(S.sorted.indexOf(i)>=0?'#2e9b5c':'#5c7da0');svg.appendChild(s('rect',{x:i*bw+4,y:H-hgt,width:bw-8,height:hgt,rx:4,fill:fill}));svg.appendChild(s('text',{x:i*bw+bw/2,y:H+18,'text-anchor':'middle','font-size':14,fill:'#12283d'},[String(v)]))});
  box.innerHTML='';box.appendChild(svg);note.textContent='Bước '+S.cmp+'/'+st.steps[st.steps.length-1].cmp+' so sánh: '+S.note;stat.innerHTML='';[['Số lần so sánh',S.cmp],['Số lần đổi chỗ',S.sw],['Bước đã xem',(st.i+1)+'/'+st.steps.length]].forEach(function(q){stat.appendChild(h('div',{class:'sx-r'},[h('dt',{text:q[0]}),h('dd',{text:String(q[1])})]))});
  tab.innerHTML='';var rows=kinds.map(function(k){var z=algoSteps(k,st.arr),l=z[z.length-1];return h('tr',null,[h('th',{scope:'row',text:NAMES[k]}),h('td',{text:String(l.cmp)}),h('td',{text:String(l.sw)})])});tab.appendChild(h('table',{class:'sx-table-s'},[h('caption',{text:'Tổng số lần so sánh và đổi chỗ trên cùng dãy ('+st.arr.join(', ')+')'}),h('thead',null,[h('tr',null,[h('th',{text:'Thuật toán'}),h('th',{text:'So sánh'}),h('th',{text:'Đổi chỗ'})])]),h('tbody',null,rows)]))}
 reset();tasks(show,root)}

/* ---------- EVIDENCE BOARD ---------- */
function evidence(show,root){head(show,root);root.appendChild(h('blockquote',{class:'sx-sample'},[h('b',{text:'Nhận định cần kiểm tra'}),h('p',{text:show.claim}),h('small',{text:show.label||'Tình huống và tư liệu dưới đây là hư cấu để luyện kĩ năng.'})]));
 var st={};var meter=h('div',{class:'sx-res','aria-live':'polite'}),list=h('div',{class:'sx-ev'});
 show.evidence.forEach(function(ev,i){var gid=nid('ev'),stance=h('div',{class:'bins',role:'radiogroup','aria-label':'Tư liệu '+(i+1)+' đối với nhận định'});st[ev.id]={s:null,r:3};
  [['sup','Ủng hộ'],['weak','Làm yếu'],['irr','Không liên quan']].forEach(function(o){var id=nid('o');stance.appendChild(h('span',{class:'bin'},[h('input',{type:'radio',name:gid,id:id,onchange:function(){st[ev.id].s=o[0];calc()}}),h('label',{for:id,text:o[1]})]))});
  var rid=nid('rl'),ro=h('output',{for:rid,text:'3/5'}),rg=h('input',{type:'range',id:rid,min:1,max:5,step:1,value:3,oninput:function(){st[ev.id].r=+rg.value;ro.textContent=rg.value+'/5';calc()}});
  list.appendChild(h('article',{class:'sx-evc'},[h('h4',{text:'Tư liệu '+(i+1)+(ev.kind?' · '+ev.kind:'')}),h('p',{class:'q',text:ev.text}),h('p',{class:'src',text:'Nguồn (hư cấu): '+ev.source}),stance,h('div',{class:'sx-ctl'},[h('label',{for:rid,text:'Độ tin cậy của nguồn (em đánh giá)'}),rg,ro])]))});
 root.appendChild(list);root.appendChild(meter);
 function calc(){var tot=0,den=0,n=0;show.evidence.forEach(function(ev){var q=st[ev.id];if(!q.s)return;n++;var w=q.r;if(q.s==='sup')tot+=w;if(q.s==='weak')tot-=w;den+=(q.s==='irr'?0:w)});meter.innerHTML='';meter.appendChild(h('p',{text:'Đã đánh giá '+n+'/'+show.evidence.length+' tư liệu. '+(den>0?'Cán cân bằng chứng: '+fmt(tot/den*100,0)+'% (ủng hộ dương, làm yếu âm; có trọng số độ tin cậy).':'Chưa có tư liệu liên quan.')}));
  var bar=h('div',{class:'sx-bar',role:'meter','aria-valuemin':-100,'aria-valuemax':100,'aria-valuenow':den>0?Math.round(tot/den*100):0,'aria-label':'Cán cân bằng chứng'},[h('i',{style:'width:'+(den>0?(tot/den*50+50):50)+'%'})]);meter.appendChild(bar)}
 var opts=h('div',{class:'sx-ev-concl'},[h('h4',{text:'Chọn kết luận phù hợp nhất với bằng chứng'})]),fb=h('p',{class:'fb','aria-live':'polite'});var cg=nid('c');
 shuffle(show.conclusions,U.seedOf(show.claim)).forEach(function(c){var id=nid('o');opts.appendChild(h('div',{class:'opt'},[h('input',{type:'radio',name:cg,id:id,onchange:function(){fb.className='fb '+(c.good?'ok':'bad');fb.textContent=(c.good?'Hợp lí. ':'Chưa chặt chẽ. ')+c.why}}),h('label',{for:id,text:c.text})]))});
 root.appendChild(opts);root.appendChild(fb);
 root.appendChild(h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn ghost',text:'Xem gợi ý của giáo viên về từng tư liệu',onclick:function(e){var ul=h('ul',null,show.evidence.map(function(ev,i){return h('li',{text:'Tư liệu '+(i+1)+': '+({sup:'ủng hộ',weak:'làm yếu',irr:'không liên quan'})[ev.stance]+'; độ tin cậy gợi ý '+ev.rel+'/5. '+ev.why})}));var box=h('div',{class:'sx-ref'},[ul]);if(e.currentTarget.nextSibling)e.currentTarget.nextSibling.remove();e.currentTarget.parentNode.appendChild(box)}})]));tasks(show,root);calc()}

/* ---------- CLOZE (+ speech) ---------- */
function cloze(show,root){head(show,root);var blanks=[],box=h('p',{class:'sx-cloze'}),res=h('p',{class:'sx-res','aria-live':'polite'});var parts=show.text.split(/(\[\[.+?\]\])/g);var plain='';
 parts.forEach(function(p){var m=/^\[\[(.+?)\]\]$/.exec(p);if(!m){box.appendChild(document.createTextNode(p));plain+=p;return}var ans=m[1].split('|'),idx=blanks.length,id=nid('bl');var inp=h('input',{type:'text',id:id,size:Math.max(4,ans[0].length+1),'aria-label':'Chỗ trống '+(idx+1),autocomplete:'off',autocapitalize:'none',spellcheck:'false'});blanks.push({inp:inp,ans:ans});box.appendChild(inp);plain+=ans[0]});
 root.appendChild(box);if(show.bank)root.appendChild(h('p',{class:'sx-bank'},[h('b',{text:'Từ gợi ý: '}),show.bank.join(' · ')]));
 root.appendChild(h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn',text:'Kiểm tra',onclick:function(){var ok=0;blanks.forEach(function(b){var v=b.inp.value.trim().toLowerCase(),good=b.ans.some(function(a){return a.toLowerCase()===v});b.inp.classList.toggle('ok',good);b.inp.classList.toggle('bad',!good&&!!v);if(good)ok++});res.textContent='Đúng '+ok+'/'+blanks.length+'. Ô viền đỏ chưa đúng; hãy thử lại trước khi xem gợi ý.'}}),h('button',{type:'button',class:'btn ghost',text:'Gợi ý chữ cái đầu',onclick:function(){blanks.forEach(function(b){if(!b.inp.value&&!b.inp.placeholder)b.inp.placeholder=b.ans[0][0]+'…'})}}),h('button',{type:'button',class:'btn ghost',text:'Hiện đáp án',onclick:function(){blanks.forEach(function(b){b.inp.value=b.ans[0]});res.textContent='Đã hiện đáp án. Hãy đọc to cả đoạn rồi ghi lại hai từ em muốn nhớ.'}}),h('button',{type:'button',class:'btn ghost',text:'Xóa',onclick:function(){blanks.forEach(function(b){b.inp.value='';b.inp.className='';b.inp.placeholder=''});res.textContent=''}})]));
 if(show.speak&&'speechSynthesis'in window){var sp=h('button',{type:'button',class:'btn ghost',text:'🔊 Nghe cả đoạn (giọng tổng hợp)',onclick:function(){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(plain);u.lang=show.speak;u.rate=.85;speechSynthesis.speak(u)}});root.lastChild.appendChild(sp);root.addEventListener('studio:leave',function(){speechSynthesis.cancel()})}
 else if(show.speak)root.appendChild(h('p',{class:'sx-note',text:'Trình duyệt này không hỗ trợ đọc văn bản tự động; hãy nhờ giáo viên hoặc bạn đọc to đoạn văn.'}));
 root.appendChild(res);tasks(show,root)}

/* ---------- DECISION MATRIX ---------- */
function matrix(show,root){head(show,root);var w={},sc={};show.criteria.forEach(function(c){w[c.id]=c.weight});show.options.forEach(function(o){sc[o.id]={};show.criteria.forEach(function(c){sc[o.id][c.id]=show.scores[o.id][c.id]})});
 var wbox=h('div',{class:'sx-controls'}),tbl=h('div',{class:'sx-mtx'}),out=h('div',{class:'sx-res','aria-live':'polite'}),sens=h('ul',{class:'sx-sens'});
 show.criteria.forEach(function(c){wbox.appendChild(slider('Tầm quan trọng: '+c.label,0,10,1,c.weight,'/10',function(v){w[c.id]=v;calc()},0))});
 root.appendChild(h('p',{class:'sx-note',text:'Bước 1: đặt tầm quan trọng (trọng số) theo giá trị và hoàn cảnh của em. Bước 2: xem hoặc chỉnh điểm từng phương án. Điểm số hỗ trợ cân nhắc; người ra quyết định vẫn là em.'}));root.appendChild(wbox);
 var t=h('table',null,[h('caption',{text:'Điểm từng phương án theo tiêu chí (1 thấp – 5 cao)'}),h('thead',null,[h('tr',null,[h('th',{text:'Phương án'})].concat(show.criteria.map(function(c){return h('th',{scope:'col',text:c.label})})))]),h('tbody',null,show.options.map(function(o){return h('tr',null,[h('th',{scope:'row',text:o.label})].concat(show.criteria.map(function(c){var id=nid('m'),sel=h('select',{id:id,'aria-label':o.label+' — '+c.label,onchange:function(){sc[o.id][c.id]=+sel.value;calc()}},[1,2,3,4,5].map(function(v){return h('option',{value:v,text:String(v),selected:v===sc[o.id][c.id]})}));return h('td',null,[sel])})))}))]);tbl.appendChild(t);root.appendChild(tbl);root.appendChild(out);root.appendChild(h('h4',{text:'Phân tích độ nhạy: nếu bỏ một tiêu chí thì sao?'}));root.appendChild(sens);
 function totals(ww){var W=0;show.criteria.forEach(function(c){W+=ww[c.id]});return show.options.map(function(o){var t=0;show.criteria.forEach(function(c){t+=ww[c.id]*sc[o.id][c.id]});return{o:o,v:W>0?t/W:0}}).sort(function(a,b){return b.v-a.v})}
 function calc(){var sum=show.criteria.reduce(function(n,c){return n+w[c.id]},0);if(sum<=0){out.innerHTML='';out.appendChild(h('p',{text:'Tổng trọng số bằng 0; chưa thể xếp hạng. Chọn ít nhất một tiêu chí có trọng số lớn hơn 0.'}));sens.innerHTML='';show.criteria.forEach(function(c){sens.appendChild(h('li',{text:'Tiêu chí '+c.label+': chưa có trọng số để phân tích.'}))});return}var r=totals(w);out.innerHTML='';out.appendChild(h('p',{text:'Phương án dẫn đầu: '+r[0].o.label+' ('+fmt(r[0].v,2)+'/5).'+(r.length>1&&Math.abs(r[0].v-r[1].v)<.15?' Hai phương án đầu rất sát nhau; kết quả nhạy với cách đặt trọng số.':'')}));r.forEach(function(x){out.appendChild(h('div',{class:'bar-row'},[h('span',{class:'bar-l',text:x.o.label}),h('span',{class:'bar-t','aria-hidden':'true'},[h('i',{style:'width:'+(x.v/5*100)+'%'})]),h('b',{text:fmt(x.v,2)})]))});
  sens.innerHTML='';show.criteria.forEach(function(c){var w2={};for(var k in w)w2[k]=w[k];w2[c.id]=0;var remaining=show.criteria.reduce(function(n,criterion){return n+w2[criterion.id]},0);if(remaining<=0){sens.appendChild(h('li',{text:'Bỏ “'+c.label+'”: tổng trọng số bằng 0; chưa thể xếp hạng.'}));return}var r2=totals(w2);sens.appendChild(h('li',{text:'Bỏ “'+c.label+'”: dẫn đầu là '+r2[0].o.label+(r2[0].o.id===r[0].o.id?' (không đổi).':' (thay đổi!).')}))})}
 calc();tasks(show,root)}

/* ---------- SYMMETRY PIXEL STUDIO ---------- */
function pixel(show,root){head(show,root);var N=show.size||10,grid=[],i,cur=1,mode='mirror',down=false;for(i=0;i<N*N;i++)grid.push(0);var cells=[],pal=h('div',{class:'sx-pal',role:'radiogroup','aria-label':'Chọn màu'}),gbox=h('div',{class:'sx-pixel',role:'group','aria-label':'Lưới tranh '+N+' nhân '+N,style:'grid-template-columns:repeat('+N+',1fr)'}),read=h('dl',{class:'sx-read','aria-live':'polite'});
 var paletteName=nid('palette');show.palette.forEach(function(c,k){var id=nid('pc');pal.appendChild(h('span',{class:'bin'},[h('input',{type:'radio',name:paletteName,id:id,checked:k===1,onchange:function(){cur=k}}),h('label',{for:id,title:c.name,style:'background:'+c.hex+';min-width:44px;color:'+(c.dark?'#fff':'#000'),text:k?c.name:'Tẩy'})]))});
 var modes=h('div',{class:'sx-filters',role:'group','aria-label':'Chế độ đối xứng'});[['none','Tự do'],['mirror','Đối xứng trục dọc'],['both','Đối xứng hai trục'],['rot','Xoay 4 hướng']].forEach(function(m,k){modes.appendChild(h('button',{type:'button',class:'chip','aria-pressed':k===1?'true':'false',text:m[1],onclick:function(e){mode=m[0];Array.prototype.forEach.call(modes.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true')}}))});
 function setCell(r,c,v){if(r<0||c<0||r>=N||c>=N)return;grid[r*N+c]=v}
 function paint(r,c){setCell(r,c,cur);if(mode==='mirror'||mode==='both')setCell(r,N-1-c,cur);if(mode==='both'){setCell(N-1-r,c,cur);setCell(N-1-r,N-1-c,cur)}if(mode==='rot'){setCell(c,N-1-r,cur);setCell(N-1-r,N-1-c,cur);setCell(N-1-c,r,cur)}render()}
 for(i=0;i<N*N;i++){(function(i){var r=Math.floor(i/N),c=i%N,b=h('button',{type:'button',class:'px','aria-label':'Hàng '+(r+1)+', cột '+(c+1),onpointerdown:function(e){down=true;paint(r,c)},onpointerenter:function(){if(down)paint(r,c)},onkeydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();paint(r,c)}}});cells.push(b);gbox.appendChild(b)})(i)}
 var up=function(){down=false};gbox.addEventListener('pointerup',up);gbox.addEventListener('pointerleave',up);gbox.addEventListener('pointercancel',up);root.addEventListener('studio:leave',up);gbox.style.touchAction='pan-y';
 function same(f){for(var r=0;r<N;r++)for(var c=0;c<N;c++){var q=f(r,c);if(grid[r*N+c]!==grid[q[0]*N+q[1]])return false}return true}
 function render(){var cnt=0;grid.forEach(function(v,i){cells[i].style.background=v?show.palette[v].hex:'#fff';cells[i].setAttribute('aria-pressed',v?'true':'false');if(v)cnt++});read.innerHTML='';var empty=cnt===0;[['Ô đã tô',cnt+'/'+N*N],['Đối xứng trục dọc',empty?'—':(same(function(r,c){return[r,N-1-c]})?'Có':'Không')],['Đối xứng trục ngang',empty?'—':(same(function(r,c){return[N-1-r,c]})?'Có':'Không')],['Đối xứng tâm (quay 180°)',empty?'—':(same(function(r,c){return[N-1-r,N-1-c]})?'Có':'Không')],['Đối xứng quay 90°',empty?'—':(same(function(r,c){return[c,N-1-r]})?'Có':'Không')]].forEach(function(q){read.appendChild(h('div',{class:'sx-r'},[h('dt',{text:q[0]}),h('dd',{text:q[1]})]))})}
 root.appendChild(h('p',{class:'st-sub',text:'Bấm hoặc kéo để tô. Dùng phím Tab, Enter hoặc phím cách khi không dùng chuột.'}));root.appendChild(pal);root.appendChild(modes);root.appendChild(gbox);
 root.appendChild(h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn ghost',text:'Xóa tranh',onclick:function(){grid=grid.map(function(){return 0});render()}})]));root.appendChild(read);render();tasks(show,root)}

/* ---------- COMIC / STORYBOARD ---------- */
function comic(show,root){head(show,root);var board=h('div',{class:'sx-comic'}),res=h('p',{class:'sx-res','aria-live':'polite'}),total=0,done=0;
 function panel(p,i){var kids=[h('div',{class:'cm-art','aria-hidden':'true',style:'background:'+(p.bg||'#eef3f8')},[h('span',{text:p.icons||''})]),h('p',{class:'cm-scene',text:'Khung '+(i+1)+': '+p.scene})];
  (p.bubbles||[]).forEach(function(b){var el=h('div',{class:'cm-bubble'+(b.who==='Lời dẫn'?' narr':'')},[h('b',{text:b.who+': '})]);if(b.blank){total++;var fb=h('small',{class:'fb'}),got=false,sel=h('select',{'aria-label':'Chọn lời thoại cho '+b.who+' ở khung '+(i+1),onchange:function(){var ok=sel.value!==''&&+sel.value===b.blank.answer;if(ok!==got){done+=ok?1:-1;got=ok}res.textContent='Đã hoàn thành '+done+'/'+total+' lời thoại.';if(sel.value===''){fb.className='fb';fb.textContent='';return}fb.className='fb '+(ok?'ok':'bad');fb.textContent=ok?'Hợp lí. '+(b.blank.why||''):'Chưa phù hợp với tình huống. Đọc lại lời của nhân vật trước đó.'}},[h('option',{value:'',text:'— chọn lời thoại —'})].concat(shuffle(b.blank.options.map(function(o,k){return k}),U.seedOf(p.scene+b.who)).map(function(k){return h('option',{value:k,text:b.blank.options[k]})})));el.appendChild(sel);el.appendChild(fb)}else el.appendChild(document.createTextNode(b.text));kids.push(el)});
  return h('figure',{class:'cm-panel'},kids)}
 show.panels.forEach(function(p,i){board.appendChild(panel(p,i))});root.appendChild(board);root.appendChild(res);
 var order=shuffle(show.panels.map(function(p,i){return i}),5),ul=h('ol',{class:'sx-order'}),ores=h('p',{class:'sx-res','aria-live':'polite'});
 function rn(mark){ul.innerHTML='';order.forEach(function(idx,pos){var li=h('li',{class:mark?(idx===pos?'ok':'bad'):''},[h('span',{class:'ord-txt',text:show.panels[idx].scene}),h('span',{class:'ord-btns'},[h('button',{type:'button','aria-label':'Chuyển lên',disabled:pos===0,text:'↑',onclick:function(){var t=order[pos-1];order[pos-1]=order[pos];order[pos]=t;ores.textContent='';rn(false)}}),h('button',{type:'button','aria-label':'Chuyển xuống',disabled:pos===order.length-1,text:'↓',onclick:function(){var t=order[pos+1];order[pos+1]=order[pos];order[pos]=t;ores.textContent='';rn(false)}})])]);ul.appendChild(li)})}
 if(order.every(function(v,i){return v===i}))order.reverse();rn(false);
 root.appendChild(h('details',{class:'sx-tasks'},[h('summary',{text:'Thử thách: sắp xếp lại các khung truyện'}),ul,h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn',text:'Kiểm tra thứ tự',onclick:function(){var n=order.filter(function(v,i){return v===i}).length;rn(true);ores.textContent=n===order.length?'Đúng thứ tự cả '+n+' khung.':'Đúng '+n+'/'+order.length+' khung. Hãy tìm dấu hiệu nguyên nhân – kết quả giữa các khung.'}})]),ores]));tasks(show,root)}

/* ---------- INTERACTIVE INFOGRAPHIC ---------- */
function infographic(show,root){head(show,root);
 var mode=(show.modes&&show.modes[0]&&show.modes[0].id)||'all';
 var selIdx=0;
 if(show.kpis&&show.kpis.length){
  var krow=h('div',{class:'sx-info-kpis'});
  show.kpis.forEach(function(k){krow.appendChild(h('div',{class:'sx-info-kpi'+(k.tone?' '+k.tone:'')},[h('b',{text:k.value}),h('span',{text:k.label}),k.note?h('small',{text:k.note}):null]))});
  root.appendChild(krow);
 }
 var modesBox=h('div',{class:'sx-filters',role:'group','aria-label':'Góc nhìn Infographic'});
 if(show.modes&&show.modes.length){
  show.modes.forEach(function(m,i){modesBox.appendChild(h('button',{type:'button',class:'chip','aria-pressed':i===0?'true':'false',text:m.label,onclick:function(e){mode=m.id;Array.prototype.forEach.call(modesBox.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true');render()}}))});
  root.appendChild(modesBox);
 }
 var grid=h('div',{class:'sx-info-grid'}),detail=h('div',{class:'dg-detail','aria-live':'polite'});
 root.appendChild(grid);root.appendChild(detail);
 function render(){
  grid.innerHTML='';
  var vis=show.blocks.filter(function(b){return mode==='all'||!b.modes||b.modes.indexOf(mode)>=0});
  if(selIdx>=vis.length)selIdx=0;
  vis.forEach(function(b,i){
   var card=h('button',{type:'button',class:'sx-info-card'+(i===selIdx?' sel':''),'aria-pressed':i===selIdx?'true':'false',onclick:function(){selIdx=i;render()}},[
    h('div',{class:'sx-info-top'},[h('span',{class:'sx-info-ico','aria-hidden':'true',text:b.icon||'◆'}),b.tag?h('span',{class:'sx-info-tag',text:b.tag}):null]),
    h('h4',{text:b.title}),
    h('p',{text:b.summary}),
    typeof b.pct==='number'?h('div',{class:'sx-info-bar','aria-hidden':'true'},[h('i',{style:'width:'+Math.max(4,Math.min(100,b.pct))+'%'})]):null
   ]);
   grid.appendChild(card);
  });
  var cur=vis[selIdx];
  detail.innerHTML='';
  if(cur){
   detail.appendChild(h('h4',{text:(cur.icon?cur.icon+' ':'')+cur.title}));
   detail.appendChild(h('p',{text:cur.detail}));
   if(cur.misconception)detail.appendChild(h('p',{class:'sx-note warn',text:'Hiểu nhầm thường gặp: '+cur.misconception}));
  }
 }
 render();
 if(show.check){
  var q=show.check,box=h('div',{class:'sx-q'}),gid=nid('iq'),fb=h('p',{class:'fb','aria-live':'polite'});
  box.appendChild(h('h4',{text:'Kiểm tra nhanh: '+q.q}));
  q.options.forEach(function(o,oi){var id=nid('io');box.appendChild(h('div',{class:'opt'},[h('input',{type:'radio',name:gid,id:id,value:oi}),h('label',{for:id,text:o})]))});
  box.appendChild(h('button',{type:'button',class:'btn',text:'Kiểm tra',onclick:function(){var ch=box.querySelector('input:checked');if(!ch){fb.className='fb bad';fb.textContent='Hãy chọn một phương án.';return}var ok=+ch.value===q.answer;fb.className='fb '+(ok?'ok':'bad');fb.textContent=(ok?'Chính xác. ':'Chưa đúng. ')+(q.why||'')}}));
  box.appendChild(fb);root.appendChild(box);
 }
 tasks(show,root)}

/* ---------- DC CIRCUIT LAB ---------- */
function circuit(show,root){head(show,root);
 var st={topo:show.topology||'series',closed:true,U:show.U||6,R1:show.R1||6,R2:show.R2||12};
 var topoBox=h('div',{class:'sx-filters',role:'group','aria-label':'Kiểu mắc mạch'});
 [['series','Mắc nối tiếp'],['parallel','Mắc song song']].forEach(function(t){
  topoBox.appendChild(h('button',{type:'button',class:'chip','aria-pressed':st.topo===t[0]?'true':'false',text:t[1],onclick:function(e){st.topo=t[0];Array.prototype.forEach.call(topoBox.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true');draw()}}));
 });
 var swBtn=h('button',{type:'button',class:'btn','aria-pressed':'true',text:'Công tắc K: ĐANG ĐÓNG',onclick:function(){st.closed=!st.closed;swBtn.setAttribute('aria-pressed',st.closed?'true':'false');swBtn.textContent=st.closed?'Công tắc K: ĐANG ĐÓNG':'Công tắc K: ĐANG NGẮT';draw()}});
 var ctl=h('div',{class:'sx-controls'});
 ctl.appendChild(slider('Hiệu điện thế nguồn U',1.5,12,0.5,st.U,'V',function(v){st.U=v;draw()},1));
 ctl.appendChild(slider('Điện trở đèn / tải R₁',2,20,1,st.R1,'Ω',function(v){st.R1=v;draw()},0));
 ctl.appendChild(slider('Điện trở đèn / tải R₂',2,20,1,st.R2,'Ω',function(v){st.R2=v;draw()},0));
 var svgBox=h('div',{class:'sx-circ'}),read=h('dl',{class:'sx-read','aria-live':'polite'}),note=h('p',{class:'sx-note','aria-live':'polite'});
 root.appendChild(topoBox);root.appendChild(h('div',{class:'sx-actions'},[swBtn]));root.appendChild(ctl);
 root.appendChild(h('div',{class:'sx-out'},[svgBox,read,note]));
 function calc(){
  var U=st.U,R1=st.R1,R2=st.R2,Req,I,I1,I2,U1,U2;
  if(st.topo==='series'){Req=R1+R2;I=st.closed?U/Req:0;I1=I;I2=I;U1=I*R1;U2=I*R2}
  else{Req=(R1*R2)/(R1+R2);I1=st.closed?U/R1:0;I2=st.closed?U/R2:0;I=I1+I2;U1=st.closed?U:0;U2=st.closed?U:0}
  return{Req:Req,I:I,I1:I1,I2:I2,U1:U1,U2:U2,P:U*I}
 }
 function bulb(cx,cy,label,Ival){
  var b=st.closed?Math.min(1,Ival/1.0):0;
  var g=s('g',null,[
   s('circle',{cx:cx,cy:cy,r:24+b*10,fill:'#fde047',opacity:(b*0.42).toFixed(2)}),
   s('circle',{cx:cx,cy:cy,r:18,fill:b>0.05?'#fef08a':'#f1f5f9',stroke:'#0f2434','stroke-width':2.2}),
   s('path',{d:'M'+(cx-7)+' '+(cy-4)+' L'+(cx+7)+' '+(cy+4)+' M'+(cx-7)+' '+(cy+4)+' L'+(cx+7)+' '+(cy-4),stroke:'#92400e','stroke-width':1.8}),
   s('text',{x:cx,y:cy+33,'text-anchor':'middle',class:'axl',textContent:label})
  ]);
  return g;
 }
 function draw(){
  var v=calc();
  var svg=s('svg',{viewBox:'0 0 560 300',role:'img',class:'dg','aria-label':'Sơ đồ mạch điện '+(st.topo==='series'?'nối tiếp':'song song')});
  var wcol=st.closed?'#0e7490':'#64748b';
  if(st.topo==='series'){
   svg.appendChild(s('rect',{x:70,y:60,width:420,height:180,rx:12,fill:'none',stroke:wcol,'stroke-width':3.5}));
   svg.appendChild(bulb(220,60,'Đèn 1 (R₁='+st.R1+'Ω)',v.I1));
   svg.appendChild(bulb(370,60,'Đèn 2 (R₂='+st.R2+'Ω)',v.I2));
  }else{
   svg.appendChild(s('rect',{x:70,y:50,width:420,height:200,rx:12,fill:'none',stroke:wcol,'stroke-width':3.5}));
   svg.appendChild(s('line',{x1:170,y1:145,x2:410,y2:145,stroke:wcol,'stroke-width':3.5}));
   svg.appendChild(s('line',{x1:170,y1:50,x2:170,y2:145,stroke:wcol,'stroke-width':3.5}));
   svg.appendChild(s('line',{x1:410,y1:50,x2:410,y2:145,stroke:wcol,'stroke-width':3.5}));
   svg.appendChild(bulb(290,50,'Đèn 1 (R₁='+st.R1+'Ω)',v.I1));
   svg.appendChild(bulb(290,145,'Đèn 2 (R₂='+st.R2+'Ω)',v.I2));
  }
  /* Battery at bottom */
  svg.appendChild(s('rect',{x:235,y:226,width:90,height:36,rx:6,fill:'#fff'}));
  svg.appendChild(s('line',{x1:266,y1:228,x2:266,y2:256,stroke:'#0f2434','stroke-width':4}));
  svg.appendChild(s('line',{x1:284,y1:235,x2:284,y2:249,stroke:'#0f2434','stroke-width':2.5}));
  svg.appendChild(s('text',{x:280,y:276,'text-anchor':'middle',class:'axl',textContent:'Nguồn U = '+fmt(st.U,1)+' V'}));
  /* Switch K at left */
  svg.appendChild(s('rect',{x:54,y:135,width:32,height:42,fill:'#fff'}));
  svg.appendChild(s('circle',{cx:70,cy:138,r:4,fill:'#0f2434'}));
  svg.appendChild(s('circle',{cx:70,cy:174,r:4,fill:'#0f2434'}));
  svg.appendChild(s('line',{x1:70,y1:174,x2:st.closed?70:94,y2:140,stroke:st.closed?'#0e7490':'#c0392b','stroke-width':3.5}));
  svg.appendChild(s('text',{x:46,y:160,'text-anchor':'end',class:'axl',textContent:'K'}));
  /* Ammeter on right */
  svg.appendChild(s('circle',{cx:490,cy:150,r:17,fill:'#fff',stroke:'#1d4ed8','stroke-width':2.5}));
  svg.appendChild(s('text',{x:490,y:155,'text-anchor':'middle',class:'axl',fill:'#1d4ed8',textContent:'A'}));
  svgBox.innerHTML='';svgBox.appendChild(svg);
  read.innerHTML='';
  [['R tương đương',fmt(v.Req,2)+' Ω'],['Cường độ chính I',fmt(v.I,2)+' A'],['I qua R₁ / R₂',fmt(v.I1,2)+' A / '+fmt(v.I2,2)+' A'],['Hiệu điện thế U₁ / U₂',fmt(v.U1,2)+' V / '+fmt(v.U2,2)+' V'],['Công suất tổng P',fmt(v.P,2)+' W']].forEach(function(q){
   read.appendChild(h('div',{class:'sx-r'},[h('dt',{text:q[0]}),h('dd',{text:q[1]})]));
  });
  if(!st.closed){note.className='sx-note';note.textContent='Công tắc K đang ngắt: mạch hở nên cường độ dòng điện I = 0 A, cả hai đèn tắt.'}
  else if(v.I>2.5){note.className='sx-note warn';note.textContent='Cảnh báo quá tải (> 2,5 A): dòng điện lớn dễ nóng dây hoặc cháy cầu chì thí nghiệm! Hãy giảm U hoặc tăng R.'}
  else{note.className='sx-note good';note.textContent=st.topo==='series'?'Mạch nối tiếp: I₁ = I₂ = I và U = U₁ + U₂. Hai đèn chia nhau hiệu điện thế nguồn.':'Mạch song song: U₁ = U₂ = U và I = I₁ + I₂. Các nhánh hoạt động độc lập theo tỉ lệ nghịch với R.'}
 }
 draw();tasks(show,root)}

/* ---------- DATA CHART / DATA STORYTELLING ---------- */
function datachart(show,root){head(show,root);
 var mode=show.views&&show.views[0]?show.views[0].id:'all',sel=0,sortAsc=false;
 var ctrls=h('div',{class:'sx-filters',role:'group','aria-label':'Chế độ xem dữ liệu'});
 if(show.views){
  show.views.forEach(function(vw,i){ctrls.appendChild(h('button',{type:'button',class:'chip','aria-pressed':i===0?'true':'false',text:vw.label,onclick:function(e){mode=vw.id;Array.prototype.forEach.call(ctrls.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true');draw()}}))});
 }
 var sortBtn=h('button',{type:'button',class:'btn ghost',text:'Sắp xếp theo giá trị',onclick:function(){sortAsc=!sortAsc;sel=0;draw()}});
 var svgBox=h('div',{class:'sx-dchart'}),stats=h('dl',{class:'sx-read','aria-live':'polite'}),detail=h('div',{class:'dg-detail','aria-live':'polite'});
 root.appendChild(ctrls);root.appendChild(h('div',{class:'sx-actions'},[sortBtn]));
 root.appendChild(h('div',{class:'sx-out'},[svgBox,stats,detail]));
 function draw(){
  var rows=show.items.slice();
  if(mode!=='all')rows=rows.filter(function(r){return !r.group||r.group===mode});
  if(sortAsc)rows.sort(function(a,b){return b.value-a.value});
  if(sel>=rows.length)sel=0;
  var maxV=Math.max.apply(null,rows.map(function(r){return r.value}).concat([1]));
  var minV=Math.min.apply(null,rows.map(function(r){return r.value}));
  var sumV=rows.reduce(function(a,b){return a+b.value},0);
  var avgV=rows.length?sumV/rows.length:0;
  var W=560,H=300,padL=54,padB=52,padT=24,padR=20,cw=W-padL-padR,ch=H-padT-padB;
  var svg=s('svg',{viewBox:'0 0 '+W+' '+H,role:'img',class:'sx-svg','aria-label':show.title});
  for(var g=0;g<=4;g++){
   var gy=padT+ch*(1-g/4),gv=maxV*g/4;
   svg.appendChild(s('line',{x1:padL,x2:W-padR,y1:gy,y2:gy,class:'grid'}));
   svg.appendChild(s('text',{x:padL-6,y:gy+4,'text-anchor':'end',class:'tick',textContent:fmt(gv,0)}));
  }
  var bw=cw/Math.max(1,rows.length),barW=Math.min(44,bw*0.66);
  rows.forEach(function(r,i){
   var bh=(r.value/maxV)*ch,bx=padL+i*bw+(bw-barW)/2,by=padT+ch-bh;
   var rect=s('rect',{x:bx,y:by,width:barW,height:Math.max(2,bh),rx:5,fill:i===sel?'#b45309':'#0e7490',class:'dc-bar',tabindex:0,role:'button','aria-label':r.label+': '+fmt(r.value,1)+' '+(show.unit||'')});
   rect.addEventListener('click',function(){sel=i;draw()});
   rect.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();sel=i;draw()}});
   svg.appendChild(rect);
   svg.appendChild(s('text',{x:bx+barW/2,y:H-padB+16,'text-anchor':'middle',class:'tick',textContent:r.short||r.label}));
   if(i===sel)svg.appendChild(s('text',{x:bx+barW/2,y:Math.max(14,by-6),'text-anchor':'middle',class:'axl',textContent:fmt(r.value,1)}));
  });
  svgBox.innerHTML='';svgBox.appendChild(svg);
  stats.innerHTML='';
  [['Cao nhất',fmt(maxV,1)+' '+(show.unit||'')],['Thấp nhất',fmt(minV,1)+' '+(show.unit||'')],['Trung bình',fmt(avgV,1)+' '+(show.unit||'')],['Tổng cộng',fmt(sumV,1)+' '+(show.unit||'')]].forEach(function(q){
   stats.appendChild(h('div',{class:'sx-r'},[h('dt',{text:q[0]}),h('dd',{text:q[1]})]));
  });
  var cur=rows[sel];
  detail.innerHTML='';
  if(cur){
   detail.appendChild(h('h4',{text:cur.label+' — '+fmt(cur.value,1)+' '+(show.unit||'')}));
   detail.appendChild(h('p',{text:cur.detail||'Tỉ trọng: '+fmt(sumV?cur.value/sumV*100:0,1)+'% tổng số liệu đang xem.'}));
  }
 }
 draw();tasks(show,root)}

E.register('solid3d',solid3d);E.register('algo',algo);E.register('evidence',evidence);E.register('cloze',cloze);E.register('matrix',matrix);E.register('pixel',pixel);E.register('comic',comic);E.register('infographic',infographic);E.register('circuit',circuit);E.register('datachart',datachart);
})();
