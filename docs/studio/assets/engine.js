/* Studio showcase engine: data-driven interactive learning artifacts. No network, no eval. */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
function h(tag,attrs,kids){var e=document.createElement(tag);if(attrs)for(var k in attrs){var v=attrs[k];if(v===null||v===undefined||v===false)continue;if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
 (kids||[]).forEach(function(c){if(c===null||c===undefined||c===false)return;e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
function s(tag,attrs,kids){var e=document.createElementNS(NS,tag);if(attrs)for(var k in attrs){if(attrs[k]!==null&&attrs[k]!==undefined){if(k==='textContent')e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}}(kids||[]).forEach(function(c){if(c)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
var uid=0;function nid(p){return (p||'u')+(++uid)}
function shuffle(a,seed){var r=a.slice(),x=seed||7;for(var i=r.length-1;i>0;i--){x=(x*1103515245+12345)&0x7fffffff;var j=x%(i+1),t=r[i];r[i]=r[j];r[j]=t}return r}
function seedOf(t){var x=0;t=String(t);for(var i=0;i<t.length;i++)x=(x*31+t.charCodeAt(i))&0x7fffffff;return x||7}
function fmt(v,d){if(typeof v==='string')return v;if(typeof v==='boolean')return v?'Có':'Không';if(!isFinite(v))return '—';var n=Number(v.toFixed(d===undefined?2:d));return String(n).replace('.',',')}

/* ---------- safe expression evaluator ---------- */
var FN={sin:Math.sin,cos:Math.cos,tan:Math.tan,sqrt:Math.sqrt,acos:Math.acos,asin:Math.asin,atan:Math.atan,exp:Math.exp,abs:Math.abs,min:Math.min,max:Math.max,floor:Math.floor,ceil:Math.ceil,round:Math.round,log:Math.log,ln:Math.log,log2:Math.log2,log10:Math.log10,pow:Math.pow,rad:function(d){return d*Math.PI/180},deg:function(r){return r*180/Math.PI},mod:function(a,b){return((a%b)+b)%b},noise:function(a){var q=Math.sin(a*12.9898)*43758.5453;return q-Math.floor(q)-.5},if_:function(c,a,b){return c?a:b}};
function tokenize(src){var t=[],i=0,m;while(i<src.length){var c=src[i];if(/\s/.test(c)){i++;continue}
 if((m=/^(\d+(\.\d+)?|\.\d+)/.exec(src.slice(i)))){t.push({k:'n',v:parseFloat(m[1])});i+=m[1].length;continue}
 if((m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i)))){t.push({k:'i',v:m[0]});i+=m[0].length;continue}
 if((m=/^(<=|>=|==|!=|&&|\|\|)/.exec(src.slice(i)))){t.push({k:'o',v:m[0]});i+=2;continue}
 if('+-*/%^(),<>!'.indexOf(c)>=0){t.push({k:'o',v:c});i++;continue}
 throw new Error('Ký tự không hợp lệ: '+c)}return t}
var cache={};
function compile(src){if(cache[src])return cache[src];var t=tokenize(src),p=0;
 function peek(){return t[p]}function eat(v){var x=t[p];if(!x||x.v!==v||x.k!=='o')throw new Error('Thiếu '+v);p++}
 function or(){var l=and();while(peek()&&peek().v==='||'){p++;var r=and();l=(function(a,b){return function(e){return a(e)||b(e)}})(l,r)}return l}
 function and(){var l=cmp();while(peek()&&peek().v==='&&'){p++;var r=cmp();l=(function(a,b){return function(e){return a(e)&&b(e)}})(l,r)}return l}
 function cmp(){var l=add();while(peek()&&peek().k==='o'&&['<','>','<=','>=','==','!='].indexOf(peek().v)>=0){var op=t[p++].v,r=add();l=(function(a,b,o){return function(e){var x=a(e),y=b(e);switch(o){case'<':return x<y;case'>':return x>y;case'<=':return x<=y+1e-9;case'>=':return x>=y-1e-9;case'==':return Math.abs(x-y)<1e-9;default:return Math.abs(x-y)>=1e-9}}})(l,r,op)}return l}
 function add(){var l=mul();while(peek()&&peek().k==='o'&&(peek().v==='+'||peek().v==='-')){var op=t[p++].v,r=mul();l=(function(a,b,o){return o==='+'?function(e){return a(e)+b(e)}:function(e){return a(e)-b(e)}})(l,r,op)}return l}
 function mul(){var l=un();while(peek()&&peek().k==='o'&&(peek().v==='*'||peek().v==='/'||peek().v==='%')){var op=t[p++].v,r=un();l=(function(a,b,o){return o==='*'?function(e){return a(e)*b(e)}:o==='/'?function(e){return a(e)/b(e)}:function(e){return a(e)%b(e)}})(l,r,op)}return l}
 function un(){if(peek()&&peek().k==='o'&&peek().v==='-'){p++;var x=un();return function(e){return -x(e)}}if(peek()&&peek().k==='o'&&peek().v==='!'){p++;var y=un();return function(e){return !y(e)}}return pw()}
 function pw(){var b=at();if(peek()&&peek().k==='o'&&peek().v==='^'){p++;var x=un();return function(e){return Math.pow(b(e),x(e))}}return b}
 function at(){var x=t[p++];if(!x)throw new Error('Biểu thức chưa đủ');
  if(x.k==='n')return function(){return x.v};
  if(x.k==='i'){if(peek()&&peek().v==='('&&peek().k==='o'){p++;var args=[];if(!(peek()&&peek().v===')')){args.push(or());while(peek()&&peek().v===','){p++;args.push(or())}}eat(')');var f=FN[x.v]||FN[x.v+'_'];if(!f)throw new Error('Hàm không có: '+x.v);return function(e){return f.apply(null,args.map(function(a){return a(e)}))}}
   if(x.v==='pi')return function(){return Math.PI};
   return function(e){if(!(x.v in e))throw new Error('Biến không có: '+x.v);return e[x.v]}}
  if(x.v==='('){var v=or();eat(')');return v}
  throw new Error('Không hiểu: '+x.v)}
 var f=or();if(p!==t.length)throw new Error('Thừa ký tự trong biểu thức');cache[src]=f;return f}
function evalx(src,env){try{return compile(src)(env)}catch(e){return NaN}}

/* ---------- helpers ---------- */
function head(show,root){root.appendChild(h('div',{class:'sx-head'},[h('h3',{text:show.title||''}),show.intro?h('p',{class:'sx-intro',text:show.intro}):null]))}
function tasks(show,root){if(show.tasks&&show.tasks.length){root.appendChild(h('details',{class:'sx-tasks'},[h('summary',{text:'Nhiệm vụ cho học sinh'}),h('ol',null,show.tasks.map(function(t){return h('li',{text:t})}))]))}}
function niceTicks(lo,hi,n){var span=hi-lo||1,step=Math.pow(10,Math.floor(Math.log10(span/n))),err=n*step/span;if(err<=.15)step*=10;else if(err<=.35)step*=5;else if(err<=.75)step*=2;var a=Math.ceil(lo/step)*step,r=[];for(var v=a;v<=hi+1e-9;v+=step)r.push(Math.round(v/step)*step);return r}

/* ---------- SIM ---------- */
function sim(show,root){
 head(show,root);var st={};var all=(show.params||[]).concat([show.x]);all.forEach(function(p){st[p.id]=p.value});
 var wrap=h('div',{class:'sx-sim'}),ctl=h('div',{class:'sx-controls'}),out=h('div',{class:'sx-out'});wrap.appendChild(ctl);wrap.appendChild(out);root.appendChild(wrap);
 if(show.predict){root.insertBefore(h('div',{class:'sx-predict'},[h('b',{text:'Dự đoán trước khi kéo thanh trượt'}),h('p',{text:show.predict}),h('textarea',{rows:2,placeholder:'Em dự đoán…','aria-label':'Dự đoán của em'})]),wrap)}
 var inputs={},vals={};
 all.forEach(function(p){var id=nid('rg');var v=h('output',{for:id,text:fmt(p.value,p.digits)+(p.unit?' '+p.unit:'')});vals[p.id]=v;
  var inp=h('input',{type:'range',id:id,min:p.min,max:p.max,step:p.step||1,value:p.value,oninput:function(){st[p.id]=parseFloat(inp.value);update()}});inputs[p.id]=inp;
  ctl.appendChild(h('div',{class:'sx-ctl'},[h('label',{for:id,text:p.label}),inp,v]))});
 var chart=h('div',{class:'sx-chart'}),read=h('dl',{class:'sx-read','aria-live':'polite'}),lampBox=h('div',{class:'sx-lamps'}),notes=h('div',{class:'sx-notes','aria-live':'polite'}),tbl=h('details',{class:'sx-table'});
 var pins=[],barsBox=h('div',{class:'sx-bars'}),extra=h('div',{class:'sx-extra'});if(show.series&&show.series.length)out.appendChild(chart);if(show.lamps)out.appendChild(lampBox);out.appendChild(read);if(show.bars)out.appendChild(barsBox);out.appendChild(notes);if(show.series&&show.series.length)out.appendChild(tbl);root.appendChild(extra);
 function env(x){var e={};for(var k in st)e[k]=st[k];e[show.x.id]=x;return e}
 function draw(){var X=show.x,N=140,series=show.series,ys=[],pts=series.map(function(se){var a=[];for(var i=0;i<=N;i++){var x=X.min+(X.max-X.min)*i/N,y=evalx(se.expr,env(x));a.push([x,y]);if(isFinite(y))ys.push(y)}return a});
  pins.forEach(function(pn){pn.pts.forEach(function(a){a.forEach(function(q){if(isFinite(q[1]))ys.push(q[1])})})});
  var lo=show.y&&show.y.min!==undefined?show.y.min:Math.min.apply(null,ys.concat([0])),hi=show.y&&show.y.max!==undefined?show.y.max:Math.max.apply(null,ys.concat([1]));if(hi===lo){hi=lo+1}var pad=(hi-lo)*.06;if(!(show.y&&show.y.max!==undefined))hi+=pad;if(!(show.y&&show.y.min!==undefined)&&lo<0)lo-=pad;
  var W=640,H=340,L=56,R=16,T=16,B=48,pw=W-L-R,ph=H-T-B;function px(x){return L+(x-X.min)/(X.max-X.min)*pw}function py(y){return T+(hi-y)/(hi-lo)*ph}
  var svg=s('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':(show.y&&show.y.label||'Đồ thị')+' theo '+X.label,class:'sx-svg'});
  niceTicks(lo,hi,5).forEach(function(v){svg.appendChild(s('line',{x1:L,x2:W-R,y1:py(v),y2:py(v),class:v===0?'axis0':'grid'}));svg.appendChild(s('text',{x:L-8,y:py(v)+4,'text-anchor':'end',class:'tick'},[fmt(v,2)]))});
  niceTicks(X.min,X.max,6).forEach(function(v){svg.appendChild(s('line',{x1:px(v),x2:px(v),y1:T,y2:H-B,class:'grid v'}));svg.appendChild(s('text',{x:px(v),y:H-B+18,'text-anchor':'middle',class:'tick'},[fmt(v,2)]))});
  if(X.min<=0&&X.max>=0)svg.appendChild(s('line',{x1:px(0),x2:px(0),y1:T,y2:H-B,class:'axis0'}));
  svg.appendChild(s('text',{x:L+pw/2,y:H-8,'text-anchor':'middle',class:'axl'},[X.label+(X.unit?' ('+X.unit+')':'')]));
  svg.appendChild(s('text',{x:14,y:T+ph/2,'text-anchor':'middle',class:'axl',transform:'rotate(-90 14 '+(T+ph/2)+')'},[(show.y&&show.y.label)||'']));
  pins.forEach(function(pn,k){pn.pts.forEach(function(a){var d='',pen=false;a.forEach(function(q){if(!isFinite(q[1])){pen=false;return}d+=(pen?'L':'M')+px(q[0]).toFixed(1)+' '+py(q[1]).toFixed(1);pen=true});svg.appendChild(s('path',{d:d,class:'pinline',fill:'none','stroke-dasharray':k?'2 5':'8 5'}))})});
  pts.forEach(function(a,i){var d='',pen=false;a.forEach(function(p){if(!isFinite(p[1])||p[1]>hi*50||p[1]<lo*50&&lo<0){pen=false;return}d+=(pen?'L':'M')+px(p[0]).toFixed(1)+' '+py(p[1]).toFixed(1);pen=true});svg.appendChild(s('path',{d:d,class:'line l'+(i%4),fill:'none',style:series[i].color?'stroke:'+series[i].color:null}))});
  var cx=st[X.id];svg.appendChild(s('line',{x1:px(cx),x2:px(cx),y1:T,y2:H-B,class:'probe'}));
  series.forEach(function(se,i){var y=evalx(se.expr,env(cx));if(isFinite(y)&&y>=lo&&y<=hi)svg.appendChild(s('circle',{cx:px(cx),cy:py(y),r:5,class:'dot l'+(i%4),style:se.color?'fill:'+se.color:null}))});
  chart.innerHTML='';chart.appendChild(svg);
  var lg=h('ul',{class:'sx-legend'},series.map(function(se,i){return h('li',null,[h('i',{class:'sw l'+(i%4),style:se.color?'background:'+se.color:null}),se.label])}));chart.appendChild(lg)}
 function update(){all.forEach(function(p){vals[p.id].textContent=fmt(st[p.id],p.digits)+(p.unit?' '+p.unit:'')});
  var e=env(st[show.x.id]);read.innerHTML='';read.hidden=!(show.readouts&&show.readouts.length);(show.readouts||[]).forEach(function(r){var v=evalx(r.expr,e);var txt=r.map&&isFinite(v)?(r.map[String(Math.round(v))]||fmt(v,r.digits)):fmt(v,r.digits);read.appendChild(h('div',{class:'sx-r'},[h('dt',{text:r.label}),h('dd',{text:txt+(r.unit&&isFinite(v)?' '+r.unit:'')})]))});
  if(show.lamps){lampBox.innerHTML='';var L=show.lamps,row=h('div',{class:'lamps',role:'img','aria-label':L.label});for(var k=L.count-1;k>=0;k--){var e2={};for(var q in e)e2[q]=e[q];e2.k=k;var b=evalx(L.expr,e2);row.appendChild(h('div',{class:'lamp '+(b?'on':'off')},[h('b',{text:b?'1':'0'}),h('small',{text:fmt(Math.pow(2,k),0)})]))}lampBox.appendChild(h('p',{class:'sx-lamp-label',text:L.label}));lampBox.appendChild(row)}
  notes.innerHTML='';(show.notes||[]).forEach(function(n){if(evalx(n.when,e))notes.appendChild(h('p',{class:'sx-note '+(n.tone||''),text:n.text}))});
  if(show.series&&show.series.length){draw();tbl.innerHTML='';tbl.appendChild(h('summary',{text:'Bảng giá trị (thay cho đồ thị)'}));var X=show.x,rows=[];for(var i=0;i<=6;i++){var x=X.min+(X.max-X.min)*i/6;rows.push(h('tr',null,[h('th',{scope:'row',text:fmt(x,2)})].concat(show.series.map(function(se){return h('td',{text:fmt(evalx(se.expr,env(x)),2)})}))))}
   tbl.appendChild(h('table',null,[h('thead',null,[h('tr',null,[h('th',{text:X.label})].concat(show.series.map(function(se){return h('th',{text:se.label})})))]),h('tbody',null,rows)]))}
  if(show.bars){barsBox.innerHTML='';show.bars.forEach(function(b){var v=evalx(b.expr,e),mx=b.max!==undefined?b.max:evalx(b.maxExpr||'1',e);var pc=isFinite(v)&&mx>0?Math.max(0,Math.min(100,v/mx*100)):0;barsBox.appendChild(h('div',{class:'bar-row'},[h('span',{class:'bar-l',text:b.label}),h('span',{class:'bar-t','aria-hidden':'true'},[h('i',{style:'width:'+pc+'%'+(b.color?';background:'+b.color:'')})]),h('b',{text:fmt(v,b.digits)+(b.unit?' '+b.unit:'')})]))})}
  if(typeof update.after==='function')update.after(e)}
 function envNow(){return env(st[show.x.id])}
 if(show.pin&&show.series&&show.series.length){var pinInfo=h('p',{class:'sx-note',text:'Ghim đường hiện tại, đổi tham số rồi so sánh với đường đã ghim (nét đứt).'}),pb=h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn ghost',text:'Ghim đường hiện tại',onclick:function(){if(pins.length>=3)pins.shift();var X=show.x,N=140;pins.push({pts:show.series.map(function(se){var a=[];for(var i=0;i<=N;i++){var x=X.min+(X.max-X.min)*i/N;a.push([x,evalx(se.expr,env(x))])}return a}),tag:(show.params||[]).map(function(p){return p.label+' = '+fmt(st[p.id],p.digits)}).join('; ')});pinList();update()}}),h('button',{type:'button',class:'btn ghost',text:'Bỏ các đường đã ghim',onclick:function(){pins=[];pinList();update()}})]),pl=h('ul',{class:'sx-pinlist'});function pinList(){pl.innerHTML='';pins.forEach(function(pn,k){pl.appendChild(h('li',{text:'Đường ghim '+(k+1)+': '+pn.tag}))})}extra.appendChild(pinInfo);extra.appendChild(pb);extra.appendChild(pl)}
 if(show.tone){var tb=h('div',{class:'sx-actions'}),ctx2=null;root.addEventListener('studio:leave',function(){if(ctx2){ctx2.close().catch(function(){});ctx2=null}});function playTone(fr){var C=window.AudioContext||window.webkitAudioContext;if(!C){return}ctx2=ctx2||new C();if(ctx2.state==='suspended')ctx2.resume();var t=ctx2.currentTime,dur=show.tone.seconds||1.6;fr.forEach(function(f){if(!isFinite(f)||f<20||f>4000)return;var o=ctx2.createOscillator(),g=ctx2.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.18/fr.length*Math.min(2,fr.length),t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(ctx2.destination);o.start(t);o.stop(t+dur+.05)})}
  tb.appendChild(h('button',{type:'button',class:'btn',text:'Nghe các âm cùng lúc',onclick:function(){var e=envNow();playTone(show.tone.freqs.map(function(q){return evalx(q.expr,e)}))}}));show.tone.freqs.forEach(function(q){tb.appendChild(h('button',{type:'button',class:'btn ghost',text:'Nghe riêng: '+q.label,onclick:function(){playTone([evalx(q.expr,envNow())])}}))});extra.appendChild(tb);extra.appendChild(h('p',{class:'sx-note',text:'Âm sin tổng hợp trong trình duyệt, âm lượng nhỏ. Dùng loa hoặc tai nghe ở mức vừa phải.'}))}
 if(show.record){var R0=show.record,rows=[],rt=h('div',{class:'sx-rec'}),rres=h('p',{class:'sx-note',hidden:true,'aria-live':'polite'});function drawRec(){rt.innerHTML='';var cols=R0.cols;var th=h('tr',null,[h('th',{text:'Lần'})].concat(cols.map(function(c){return h('th',{text:c.label})})));var body=rows.map(function(r,i){return h('tr',null,[h('th',{scope:'row',text:String(i+1)})].concat(r.map(function(v){return h('td',{text:fmt(v,2)})})))});rt.appendChild(h('table',null,[h('thead',null,[th]),h('tbody',null,body)]));
   if(R0.fit&&rows.length>=3){var xs=rows.map(function(r){return r[R0.fit.x]}),ys2=rows.map(function(r){return r[R0.fit.y]}),n=xs.length,mx=xs.reduce(function(a,b){return a+b},0)/n,my=ys2.reduce(function(a,b){return a+b},0)/n,sxx=0,sxy=0,syy=0;for(var i=0;i<n;i++){sxx+=(xs[i]-mx)*(xs[i]-mx);sxy+=(xs[i]-mx)*(ys2[i]-my);syy+=(ys2[i]-my)*(ys2[i]-my)}if(sxx>0&&syy>0){var sl=sxy/sxx,ic=my-sl*mx,r2=sxy*sxy/(sxx*syy);rres.hidden=false;rres.textContent='Đường thẳng khớp nhất (bình phương tối thiểu): y = '+fmt(sl,3)+'·x '+(ic<0?'− ':'+ ')+fmt(Math.abs(ic),3)+'; hệ số xác định R² = '+fmt(r2,3)+' ('+n+' lần đo). '+(R0.fit.note||'')}else{rres.hidden=false;rres.textContent='Cần các giá trị x khác nhau và y thay đổi để khớp đường thẳng.'}}else{rres.hidden=!R0.fit||rows.length<3?true:rres.hidden;if(R0.fit)rres.hidden=true}}
  extra.appendChild(h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn',text:'Ghi lần đo',onclick:function(){var e=envNow();rows.push(R0.cols.map(function(c){return evalx(c.expr,e)}));drawRec()}}),h('button',{type:'button',class:'btn ghost',text:'Xóa dữ liệu',onclick:function(){rows=[];drawRec()}})]));extra.appendChild(rt);extra.appendChild(rres);drawRec()}
 update();tasks(show,root)}

/* ---------- TIMELINE ---------- */
function timeline(show,root){head(show,root);
 var tabs=h('div',{class:'sx-tabs',role:'tablist'}),paneA=h('div',{class:'sx-pane'}),paneB=h('div',{class:'sx-pane',hidden:true});
 var tb=[['Khám phá',paneA],['Thử thách sắp xếp',paneB]].map(function(x,i){var b=h('button',{type:'button',role:'tab','aria-selected':i===0?'true':'false',text:x[0],onclick:function(){tb.forEach(function(y,j){y.setAttribute('aria-selected',j===i?'true':'false');[paneA,paneB][j].hidden=j!==i})}});return b});tb.forEach(function(b){tabs.appendChild(b)});root.appendChild(tabs);root.appendChild(paneA);root.appendChild(paneB);
 var ev=show.events.slice().sort(function(a,b){return a.sort-b.sort}),active='all';
 var filt=h('div',{class:'sx-filters','aria-label':'Lọc theo giai đoạn'}),list=h('ol',{class:'sx-tl'});
 var tags=[{id:'all',label:'Tất cả'}].concat(show.tags||[]);tags.forEach(function(t){filt.appendChild(h('button',{type:'button',class:'chip','aria-pressed':t.id==='all'?'true':'false',text:t.label,onclick:function(e){active=t.id;Array.prototype.forEach.call(filt.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true');render()}}))});
 function render(){list.innerHTML='';ev.forEach(function(e){if(active!=='all'&&e.tag!==active)return;var tg=(show.tags||[]).filter(function(t){return t.id===e.tag})[0];var id=nid('ev');var body=h('div',{class:'tl-body',id:id,hidden:true},[h('p',{text:e.text}),e.why?h('p',{class:'tl-why'},[h('b',{text:'Vì sao quan trọng: '}),e.why]):null]);
  var btn=h('button',{type:'button','aria-expanded':'false','aria-controls':id,onclick:function(){var o=btn.getAttribute('aria-expanded')==='true';btn.setAttribute('aria-expanded',o?'false':'true');body.hidden=o}},[h('span',{class:'tl-year',text:e.y}),h('span',{class:'tl-title',text:e.title}),tg?h('span',{class:'tl-tag',style:'--c:'+(tg.color||'#555'),text:tg.label}):null]);
  list.appendChild(h('li',null,[btn,body]))})}
 render();paneA.appendChild(filt);paneA.appendChild(list);
 var order=shuffle(ev.map(function(e,i){return i}),11),res=h('div',{class:'sx-res','aria-live':'polite'}),ul=h('ol',{class:'sx-order'});
 if(order.every(function(v,i){return v===i}))order.reverse();
 function rn(mark){ul.innerHTML='';order.forEach(function(idx,pos){var e=ev[idx];var li=h('li',{class:mark?(idx===pos?'ok':'bad'):''},[h('span',{class:'ord-txt'},[mark?h('b',{text:e.y+' · '}):null,e.title]),h('span',{class:'ord-btns'},[h('button',{type:'button','aria-label':'Chuyển lên: '+e.title,disabled:pos===0,text:'↑',onclick:function(){var t=order[pos-1];order[pos-1]=order[pos];order[pos]=t;res.textContent='';rn(false)}}),h('button',{type:'button','aria-label':'Chuyển xuống: '+e.title,disabled:pos===order.length-1,text:'↓',onclick:function(){var t=order[pos+1];order[pos+1]=order[pos];order[pos]=t;res.textContent='';rn(false)}})])]);ul.appendChild(li)})}
 rn(false);paneB.appendChild(h('p',{text:show.challenge||'Sắp xếp các sự kiện theo thứ tự thời gian từ sớm đến muộn, rồi bấm Kiểm tra.'}));paneB.appendChild(ul);
 paneB.appendChild(h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn',text:'Kiểm tra',onclick:function(){var n=order.filter(function(v,i){return v===i}).length;rn(true);res.textContent=n===order.length?'Chính xác: đúng cả '+n+' sự kiện. Em hãy giải thích vì sao sự kiện sau có thể xảy ra nhờ sự kiện trước.':'Đúng '+n+'/'+order.length+' vị trí. Các dòng màu đỏ chưa đúng chỗ; hãy dựa vào năm ở phần Khám phá để sửa.'}}),h('button',{type:'button',class:'btn ghost',text:'Trộn lại',onclick:function(){order=shuffle(order,Math.floor(Math.random()*9999)+1);res.textContent='';rn(false)}})]));paneB.appendChild(res);tasks(show,root)}

/* ---------- BRANCH ---------- */
function branch(show,root){head(show,root);var path=[],cur=show.start,box=h('div',{class:'sx-branch'}),log=h('ol',{class:'sx-log','aria-label':'Các lựa chọn đã đi'}),node=h('div',{class:'sx-node','aria-live':'polite'});box.appendChild(node);box.appendChild(log);root.appendChild(box);
 function go(){node.innerHTML='';var n=show.nodes[cur];node.appendChild(h('p',{class:'node-text',text:n.text}));
  if(n.choices&&n.choices.length){var g=h('div',{class:'sx-choices',role:'group','aria-label':'Chọn hành động'});(n.choices.length>1?shuffle(n.choices,seedOf(n.text)):n.choices).forEach(function(c){g.appendChild(h('button',{type:'button',class:'choice',text:c.label,onclick:function(){path.push({label:c.label,fb:c.feedback,tone:c.tone||'ok'});cur=c.next;renderLog();go()}}))});node.appendChild(g)}
  else{var tones={good:0,ok:0,risky:0,bad:0};path.forEach(function(p){tones[p.tone]=(tones[p.tone]||0)+1});node.appendChild(h('div',{class:'sx-end'},[h('b',{text:n.title||'Kết thúc'}),h('p',{text:n.lesson||''}),h('p',{class:'tone-sum',text:'Hành trình của em: '+path.length+' lựa chọn — '+(tones.good||0)+' vững, '+(tones.risky||0)+' rủi ro, '+(tones.bad||0)+' không an toàn/không phù hợp.'}),h('button',{type:'button',class:'btn',text:'Chơi lại từ đầu',onclick:function(){path=[];cur=show.start;renderLog();go()}})]))}}
 function renderLog(){log.innerHTML='';path.forEach(function(p){log.appendChild(h('li',{class:'tone-'+p.tone},[h('b',{text:p.label}),h('span',{text:p.fb})]))})}
 go();tasks(show,root)}

/* ---------- SORT ---------- */
function sort(show,root){head(show,root);var st={},items=shuffle(show.items,5),box=h('div',{class:'sx-sort'}),res=h('div',{class:'sx-res','aria-live':'polite'});
 var legend=h('ul',{class:'sx-binlegend'},show.bins.map(function(b){return h('li',null,[h('b',{text:b.label}),b.hint?h('span',{text:' — '+b.hint}):null])}));root.appendChild(legend);
 var rows=items.map(function(it){var gid=nid('s');var grp=h('div',{class:'bins',role:'radiogroup','aria-label':'Xếp: '+it.text});show.bins.forEach(function(b){var id=nid('o');var inp=h('input',{type:'radio',name:gid,id:id,value:b.id,onchange:function(){st[it.id]=b.id;row.classList.remove('ok','bad');fb.textContent=''}});grp.appendChild(h('span',{class:'bin'},[inp,h('label',{for:id,text:b.label})]))});
  var fb=h('p',{class:'fb'});var row=h('li',null,[h('div',{class:'item'},[it.swatch?h('i',{class:'swatch',style:'background:'+it.swatch,'aria-hidden':'true'}):null,h('span',{text:it.text})]),grp,fb]);return {it:it,row:row,fb:fb}});
 var ul=h('ol',{class:'sx-sortlist'},rows.map(function(r){return r.row}));box.appendChild(ul);root.appendChild(box);
 root.appendChild(h('div',{class:'sx-actions'},[h('button',{type:'button',class:'btn',text:'Kiểm tra',onclick:function(){var ok=0,un=0;rows.forEach(function(r){r.row.classList.remove('ok','bad');var a=st[r.it.id];if(!a){un++;r.fb.textContent='';return}if(a===r.it.bin){ok++;r.row.classList.add('ok');r.fb.textContent='Đúng. '+(r.it.why||'')}else{r.row.classList.add('bad');r.fb.textContent='Chưa đúng. Hãy thử lại trước khi xem gợi ý: '+(r.it.hint||'đọc lại tiêu chí của nhóm.')}});res.textContent='Đúng '+ok+'/'+rows.length+(un?'; còn '+un+' mục chưa xếp.':'.')}}),h('button',{type:'button',class:'btn ghost',text:'Xem lời giải thích',onclick:function(){rows.forEach(function(r){var b=show.bins.filter(function(x){return x.id===r.it.bin})[0];r.fb.textContent='Nhóm đúng: '+b.label+'. '+(r.it.why||'')});res.textContent='Đối chiếu từng lời giải thích với cách em đã xếp, rồi ghi một điều em đã hiểu lại.'}}),h('button',{type:'button',class:'btn ghost',text:'Làm lại',onclick:function(){st={};rows.forEach(function(r){r.row.classList.remove('ok','bad');r.fb.textContent='';Array.prototype.forEach.call(r.row.querySelectorAll('input'),function(i){i.checked=false})});res.textContent=''}})]));root.appendChild(res);tasks(show,root)}

/* ---------- PREDICT ---------- */
function predict(show,root){head(show,root);var score={ok:0,n:0},sum=h('p',{class:'sx-res','aria-live':'polite'});
 show.questions.forEach(function(q,qi){var gid=nid('q'),sel=null,fb=h('div',{class:'fb','aria-live':'polite'});var opts=h('div',{class:'opts',role:'radiogroup','aria-labelledby':gid+'t'});
  shuffle(q.options.map(function(o,i){return i}),seedOf(q.q)).forEach(function(oi){var o=q.options[oi];var id=nid('o');opts.appendChild(h('div',{class:'opt'},[h('input',{type:'radio',name:gid,id:id,value:oi,onchange:function(){sel=oi}}),h('label',{for:id,text:o})]))});
  var done=false;var btn=h('button',{type:'button',class:'btn',text:'Kiểm tra',onclick:function(){if(sel===null){fb.textContent='Hãy chọn một đáp án trước khi kiểm tra.';return}var right=sel===q.answer;if(!done){done=true;score.n++;if(right)score.ok++}fb.className='fb '+(right?'ok':'bad');fb.textContent=(right?'Chính xác. ':'Chưa đúng. Đáp án đúng: '+q.options[q.answer]+'. ')+q.why;sum.textContent='Đã trả lời '+score.n+'/'+show.questions.length+'; đúng '+score.ok+'.'}});
  root.appendChild(h('section',{class:'sx-q'},[h('h4',{id:gid+'t',text:(qi+1)+'. '+q.q}),q.code?h('pre',{class:'code',tabindex:'0','aria-label':'Đoạn mã hoặc dữ liệu'},[q.code]):null,opts,btn,fb]))});root.appendChild(sum);tasks(show,root)}

/* ---------- DIAGRAM ---------- */
function diagram(show,root){head(show,root);var layer=show.layers&&show.layers.length?show.layers[0].id:null;var wrap=h('div',{class:'sx-diagram'}),svgBox=h('div',{class:'dg-svg'}),detail=h('div',{class:'dg-detail','aria-live':'polite'},[h('p',{text:show.hint||'Chọn một thành phần để xem giải thích.'})]);
 if(show.layers&&show.layers.length){var lb=h('div',{class:'sx-filters',role:'group','aria-label':'Chọn lớp hiển thị'});show.layers.forEach(function(l){lb.appendChild(h('button',{type:'button',class:'chip','aria-pressed':l.id===layer?'true':'false',text:l.label,onclick:function(e){layer=l.id;Array.prototype.forEach.call(lb.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true');draw();detail.innerHTML='';detail.appendChild(h('p',{text:l.note||show.hint||''}))}}))});root.appendChild(lb)}
 var byId={};show.nodes.forEach(function(n){byId[n.id]=n});
 function vis(n){return !n.layer||!layer||n.layer===layer||(Array.isArray(n.layer)&&n.layer.indexOf(layer)>=0)}
 function clip(a,b){var dx=b.x-a.x,dy=b.y-a.y,hw=a.w/2,hh=a.h/2;if(!dx&&!dy)return{x:a.x,y:a.y};var t=Math.min(dx?hw/Math.abs(dx):1e9,dy?hh/Math.abs(dy):1e9);return{x:a.x+dx*t,y:a.y+dy*t}}
 function draw(){svgBox.innerHTML='';var svg=s('svg',{viewBox:'0 0 '+show.w+' '+show.h,role:'group','aria-label':show.title,class:'dg'});
  var defs=s('defs',null,[s('marker',{id:'ar'+uid,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'},[s('path',{d:'M0 0 10 5 0 10z',fill:'#37526b'})])]);svg.appendChild(defs);var mid='ar'+uid;
  (show.bg||[]).forEach(function(b){svg.appendChild(s(b.tag,b.attrs))});
  (show.edges||[]).forEach(function(e){var a=byId[e.from],b=byId[e.to];if(!a||!b||!vis(a)||!vis(b))return;var p=clip(a,b),q=clip(b,a);svg.appendChild(s('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,class:'edge','marker-end':e.plain?null:'url(#'+mid+')'}));if(e.label)svg.appendChild(s('text',{x:(p.x+q.x)/2,y:(p.y+q.y)/2-6,'text-anchor':'middle',class:'elab'},[e.label]))});
  show.nodes.forEach(function(n){if(!vis(n))return;var g=s('g',{class:'node',tabindex:0,role:'button','aria-label':n.label.replace(/\n/g,' ')+'. '+(n.detail?'Nhấn để đọc giải thích.':'')},[]);var sh=n.shape||'round';var attrs={fill:n.fill||'#fff',stroke:n.stroke||'#37526b','stroke-width':n.sw||2};
   if(sh==='ellipse')g.appendChild(s('ellipse',Object.assign({cx:n.x,cy:n.y,rx:n.w/2,ry:n.h/2},attrs)));else if(sh==='diamond')g.appendChild(s('polygon',Object.assign({points:[n.x,n.y-n.h/2,n.x+n.w/2,n.y,n.x,n.y+n.h/2,n.x-n.w/2,n.y].join(' ')},attrs)));else g.appendChild(s('rect',Object.assign({x:n.x-n.w/2,y:n.y-n.h/2,width:n.w,height:n.h,rx:sh==='rect'?3:n.h/4},attrs)));
   var lines=n.label.split('\n'),fs=n.fs||14;lines.forEach(function(ln,i){g.appendChild(s('text',{x:n.x+(n.lx||0),y:n.y+(n.ly||0)+(i-(lines.length-1)/2)*(fs+3)+fs*.35,'text-anchor':'middle','font-size':fs,fill:n.color||'#12283d'},[ln]))});
   function pick(){detail.innerHTML='';detail.appendChild(h('h4',{text:n.label.replace(/\n/g,' ')}));detail.appendChild(h('p',{text:n.detail||''}));Array.prototype.forEach.call(svg.querySelectorAll('.node.sel'),function(x){x.classList.remove('sel')});g.classList.add('sel')}
   g.addEventListener('click',pick);g.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick()}});svg.appendChild(g)});
  svgBox.appendChild(svg)}
 draw();wrap.appendChild(svgBox);wrap.appendChild(detail);root.appendChild(wrap);if(show.caption)root.appendChild(h('p',{class:'sx-cap',text:show.caption}));tasks(show,root)}

/* ---------- STEPS ---------- */
function steps(show,root){head(show,root);var done=0,bar=h('div',{class:'sx-bar',role:'progressbar','aria-valuemin':0,'aria-valuemax':show.steps.length,'aria-valuenow':0,'aria-label':'Tiến độ'},[h('i')]),lab=h('p',{class:'sx-prog',text:'0/'+show.steps.length+' bước'});
 if(show.safety)root.appendChild(h('div',{class:'sx-safety',role:'note'},[h('b',{text:'An toàn: '}),show.safety]));root.appendChild(bar);root.appendChild(lab);
 var ol=h('ol',{class:'sx-steps'});show.steps.forEach(function(st,i){var id=nid('st'),ta=st.reflect?h('textarea',{rows:2,'aria-label':'Ghi chú bước '+(i+1),placeholder:st.reflect}):null;ol.appendChild(h('li',null,[h('div',{class:'step-h'},[h('input',{type:'checkbox',id:id,onchange:function(e){done+=e.currentTarget.checked?1:-1;bar.firstChild.style.width=(done/show.steps.length*100)+'%';bar.setAttribute('aria-valuenow',done);lab.textContent=done+'/'+show.steps.length+' bước'+(done===show.steps.length?' — đã hoàn thành, hãy kiểm tra lại bằng bảng tiêu chí.':'')}}),h('label',{for:id},[h('b',{text:st.title})])]),h('p',{text:st.text}),st.warn?h('p',{class:'warn',text:'Lưu ý: '+st.warn}):null,ta]))});root.appendChild(ol);tasks(show,root)}

/* ---------- CARDS ---------- */
function cards(show,root){head(show,root);var queue=show.cards.map(function(c,i){return i}),known=0,total=show.cards.length,flip=false;queue=shuffle(queue,3);
 var stage=h('div',{class:'sx-cardstage','aria-live':'polite'}),stat=h('p',{class:'sx-prog'});root.appendChild(stat);root.appendChild(stage);
 function draw(){stage.innerHTML='';stat.textContent='Đã nhớ chắc: '+known+'/'+total+'. Còn lại trong lượt: '+queue.length+' thẻ.';
  if(!queue.length){stage.appendChild(h('div',{class:'sx-end'},[h('b',{text:'Hoàn thành lượt ôn.'}),h('p',{text:'Em đã nhớ chắc cả '+total+' thẻ trong lượt này. Hãy ôn lại sau 1 ngày và 1 tuần để giữ lâu hơn.'}),h('button',{type:'button',class:'btn',text:'Ôn lại từ đầu',onclick:function(){queue=shuffle(show.cards.map(function(c,i){return i}),Math.floor(Math.random()*999)+1);known=0;flip=false;draw()}})]));return}
  var c=show.cards[queue[0]];var face=h('div',{class:'cardface'},[h('p',{class:'cf-lab',text:flip?'Mặt sau':'Mặt trước'}),h('p',{class:'cf-main',text:flip?c.back:c.front}),flip&&c.example?h('p',{class:'cf-ex',text:c.example}):null,!flip&&c.hint?h('p',{class:'cf-ex',text:'Gợi ý: '+c.hint}):null]);stage.appendChild(face);
  if(!flip){stage.appendChild(h('button',{type:'button',class:'btn',text:'Lật thẻ (sau khi tự nhớ lại)',onclick:function(){flip=true;draw()}}))}
  else{stage.appendChild(h('div',{class:'sx-actions'},[['Chưa nhớ',2],['Nhớ mơ hồ',5],['Nhớ chắc',0]].map(function(r){return h('button',{type:'button',class:'btn '+(r[1]===0?'':'ghost'),text:r[0],onclick:function(){var i=queue.shift();if(r[1]===0)known++;else queue.splice(Math.min(r[1],queue.length),0,i);flip=false;draw()}})}))) }}
 draw();tasks(show,root)}

/* ---------- SEQUENCER (Web Audio) ---------- */
function sequencer(show,root){head(show,root);var N=show.steps||16,grid={},playing=false,timer=null,pos=-1,ctx=null,tempo=show.tempo.value,cells={};
 var tracks=show.tracks;tracks.forEach(function(t){grid[t.id]=new Array(N).fill(0);(t.preset||[]).forEach(function(i){grid[t.id][i]=1})});
 var ctlRow=h('div',{class:'sx-actions'}),playBtn=h('button',{type:'button',class:'btn',text:'▶ Phát',onclick:toggle});
 var tid=nid('tp'),tv=h('output',{for:tid,text:tempo+' BPM'}),ts=h('input',{type:'range',id:tid,min:show.tempo.min,max:show.tempo.max,step:1,value:tempo,oninput:function(){tempo=parseInt(ts.value,10);tv.textContent=tempo+' BPM';if(playing){stop();start()}}});
 ctlRow.appendChild(playBtn);ctlRow.appendChild(h('button',{type:'button',class:'btn ghost',text:'Xóa hết',onclick:function(){tracks.forEach(function(t){grid[t.id]=new Array(N).fill(0)});paint()}}));
 (show.patterns||[]).forEach(function(p){ctlRow.appendChild(h('button',{type:'button',class:'btn ghost',text:'Mẫu: '+p.label,onclick:function(){tracks.forEach(function(t){grid[t.id]=new Array(N).fill(0);((p.data||{})[t.id]||[]).forEach(function(i){grid[t.id][i]=1})});paint()}}))});
 root.appendChild(ctlRow);root.appendChild(h('div',{class:'sx-ctl'},[h('label',{for:tid,text:'Tốc độ'}),ts,tv]));
 var gbox=h('div',{class:'sx-grid',role:'group','aria-label':'Lưới nhịp '+N+' bước'}),info=h('p',{class:'sx-note','aria-live':'polite'});
 tracks.forEach(function(t){var row=h('div',{class:'g-row',style:'grid-template-columns:96px repeat('+N+',minmax(30px,1fr))'},[h('span',{class:'g-lab',text:t.label})]);cells[t.id]=[];for(var i=0;i<N;i++){(function(i){var b=h('button',{type:'button',class:'cell'+(i%(show.group||4)===0?' beat':''),'aria-pressed':'false','aria-label':t.label+' bước '+(i+1),onclick:function(){grid[t.id][i]=grid[t.id][i]?0:1;paint();if(!playing&&root.getAttribute('data-demo-muted')!=='true')preview(t)}});cells[t.id].push(b);row.appendChild(b)})(i)}gbox.appendChild(row)});root.appendChild(gbox);root.appendChild(info);
 function paint(){var count=0;tracks.forEach(function(t){cells[t.id].forEach(function(b,i){var on=grid[t.id][i];if(on)count++;b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('on',!!on);b.classList.toggle('now',i===pos)})});info.textContent='Có '+count+' phách/nốt được bật. '+(show.insight||'')}
 function getCtx(){if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C){info.textContent='Trình duyệt này không hỗ trợ âm thanh Web Audio; vẫn có thể thiết kế mẫu nhịp trên lưới.';return null}ctx=new C()}if(ctx.state==='suspended')ctx.resume();return ctx}
 function noise(c,dur){var b=c.createBuffer(1,Math.max(1,Math.floor(c.sampleRate*dur)),c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;var n=c.createBufferSource();n.buffer=b;return n}
 function sound(t,when){var c=getCtx();if(!c)return;when=when||c.currentTime;var g=c.createGain();g.connect(c.destination);
  if(t.kind==='kick'){var o=c.createOscillator();o.frequency.setValueAtTime(150,when);o.frequency.exponentialRampToValueAtTime(45,when+.18);g.gain.setValueAtTime(.9,when);g.gain.exponentialRampToValueAtTime(.001,when+.22);o.connect(g);o.start(when);o.stop(when+.25)}
  else if(t.kind==='snare'||t.kind==='hat'){var n=noise(c,.2),f=c.createBiquadFilter();f.type='highpass';f.frequency.value=t.kind==='hat'?6000:1500;n.connect(f);f.connect(g);var len=t.kind==='hat'?.05:.16;g.gain.setValueAtTime(t.kind==='hat'?.25:.5,when);g.gain.exponentialRampToValueAtTime(.001,when+len);n.start(when);n.stop(when+len+.02)}
  else{var o2=c.createOscillator();o2.type='triangle';o2.frequency.value=t.freq||440;g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(.4,when+.02);g.gain.exponentialRampToValueAtTime(.001,when+.4);o2.connect(g);o2.start(when);o2.stop(when+.45)}}
 function preview(t){sound(t)}
 function tick(){pos=(pos+1)%N;var c=ctx;tracks.forEach(function(t){if(grid[t.id][pos])sound(t,c?c.currentTime:0)});paint()}
 function start(){if(!getCtx())return;playing=true;playBtn.textContent='■ Dừng';pos=-1;var stepMs=60000/tempo/(show.stepsPerBeat||4);tick();timer=setInterval(tick,stepMs)}
 function stop(){playing=false;playBtn.textContent='▶ Phát';clearInterval(timer);pos=-1;paint()}
 function toggle(){playing?stop():start()}
 root.addEventListener('studio:leave',function(){stop();if(ctx){ctx.close().catch(function(){});ctx=null}});paint();tasks(show,root)}

/* ---------- PALETTE ---------- */
function hsl2rgb(hh,ss,ll){hh=((hh%360)+360)%360;ss/=100;ll/=100;var c=(1-Math.abs(2*ll-1))*ss,x=c*(1-Math.abs((hh/60)%2-1)),m=ll-c/2,r=0,g=0,b=0;if(hh<60){r=c;g=x}else if(hh<120){r=x;g=c}else if(hh<180){g=c;b=x}else if(hh<240){g=x;b=c}else if(hh<300){r=x;b=c}else{r=c;b=x}return[Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)]}
function hex(rgb){return '#'+rgb.map(function(v){return ('0'+v.toString(16)).slice(-2)}).join('').toUpperCase()}
function lum(rgb){var a=rgb.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
function ratio(a,b){var x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return (hi+.05)/(lo+.05)}
function palette(show,root){head(show,root);var st={hue:show.hue||12,sat:show.sat||70,lig:show.lig||50,scheme:show.schemes[0].id};
 var ctl=h('div',{class:'sx-controls'}),outs={};[['hue','Sắc độ (hue)',0,359,'°'],['sat','Độ bão hòa',10,100,'%'],['lig','Độ sáng',15,85,'%']].forEach(function(d){var id=nid('p'),o=h('output',{for:id,text:st[d[0]]+d[4]}),i=h('input',{type:'range',id:id,min:d[2],max:d[3],value:st[d[0]],oninput:function(){st[d[0]]=parseInt(i.value,10);o.textContent=st[d[0]]+d[4];draw()}});ctl.appendChild(h('div',{class:'sx-ctl'},[h('label',{for:id,text:d[1]}),i,o]))});
 var sch=h('div',{class:'sx-filters',role:'group','aria-label':'Kiểu phối màu'});show.schemes.forEach(function(sc,i){sch.appendChild(h('button',{type:'button',class:'chip','aria-pressed':i===0?'true':'false',text:sc.label,onclick:function(e){st.scheme=sc.id;Array.prototype.forEach.call(sch.children,function(c){c.setAttribute('aria-pressed','false')});e.currentTarget.setAttribute('aria-pressed','true');draw()}}))});
 var sw=h('div',{class:'sx-swatches'}),poster=h('div',{class:'sx-poster','aria-live':'polite'}),note=h('p',{class:'sx-note'});root.appendChild(ctl);root.appendChild(sch);root.appendChild(sw);root.appendChild(poster);root.appendChild(note);
 function draw(){var sc=show.schemes.filter(function(x){return x.id===st.scheme})[0];sw.innerHTML='';var cols=sc.offsets.map(function(o,i){var l=st.lig;if(i>0&&sc.shift)l=Math.min(85,Math.max(15,st.lig+(i%2?sc.shift:-sc.shift/2)));var rgb=hsl2rgb(st.hue+o,st.sat,l);return{rgb:rgb,hex:hex(rgb),h:Math.round(((st.hue+o)%360+360)%360),l:l}});
  cols.forEach(function(c,i){var w=ratio(c.rgb,[255,255,255]),b=ratio(c.rgb,[0,0,0]);sw.appendChild(h('div',{class:'swatch-card'},[h('div',{class:'sw-color',style:'background:'+c.hex,role:'img','aria-label':'Màu '+(i+1)+' '+c.hex}),h('b',{text:c.hex}),h('small',{text:'H '+c.h+'° · S '+st.sat+'% · L '+Math.round(c.l)+'%'}),h('small',{text:'Chữ trắng: '+fmt(w,1)+':1 '+(w>=4.5?'đạt AA':'chưa đạt AA')}),h('small',{text:'Chữ đen: '+fmt(b,1)+':1 '+(b>=4.5?'đạt AA':'chưa đạt AA')})]))});
  var bg=cols[0],fg=cols[cols.length>1?1:0],r=ratio(bg.rgb,fg.rgb);var useWhite=ratio(bg.rgb,[255,255,255])>=ratio(bg.rgb,[0,0,0]);poster.style.background=bg.hex;poster.innerHTML='';poster.appendChild(h('div',{class:'p-title',style:'color:'+(useWhite?'#fff':'#000'),text:show.posterTitle||'Tiêu đề áp phích'}));poster.appendChild(h('div',{class:'p-tag',style:'background:'+fg.hex+';color:'+(ratio(fg.rgb,[255,255,255])>=ratio(fg.rgb,[0,0,0])?'#fff':'#000'),text:show.posterTag||'Thông tin chính'}));
  note.textContent=sc.note+' Tương phản giữa màu 1 và màu 2: '+fmt(r,1)+':1 ('+(r>=3?'đủ cho chữ lớn':'thấp, chỉ nên dùng cho trang trí')+'; chữ thường cần ≥ 4,5:1).'}
 draw();tasks(show,root)}

/* ---------- RUBRIC ---------- */
function rubric(show,root){head(show,root);var sel={},res=h('div',{class:'sx-res sx-rubres','aria-live':'polite'}),ref=null;
 if(show.sample)root.appendChild(h('blockquote',{class:'sx-sample'},[h('b',{text:show.sample.title}),h('p',{text:show.sample.text}),h('small',{text:show.sample.note||'Bài mẫu hư cấu, dùng để luyện chấm.'})]));
 var tbl=h('div',{class:'sx-rub'});show.criteria.forEach(function(c,ci){var gid=nid('r');var g=h('div',{class:'rub-levels',role:'radiogroup','aria-label':c.name},c.levels.map(function(l,li){var id=nid('l');return h('div',{class:'rub-l'},[h('input',{type:'radio',name:gid,id:id,onchange:function(){sel[ci]=li;calc()}}),h('label',{for:id},[h('b',{text:l.label}),h('span',{text:l.desc})])])}));tbl.appendChild(h('fieldset',null,[h('legend',null,[c.name,h('small',{text:' · '+c.weight+'%'})]),g]))});root.appendChild(tbl);root.appendChild(res);
 function calc(){var tot=0,w=0,strong=[],weak=[];show.criteria.forEach(function(c,ci){if(sel[ci]===undefined)return;var max=c.levels.length-1,sc=sel[ci]/max;tot+=sc*c.weight;w+=c.weight;if(sel[ci]===max)strong.push(c.name);if(sel[ci]<=max/3)weak.push(c.name)});
  var done=Object.keys(sel).length===show.criteria.length;res.innerHTML='';res.appendChild(h('p',{text:done?'Tổng điểm có trọng số: '+fmt(tot,0)+'/100.':'Đã chấm '+Object.keys(sel).length+'/'+show.criteria.length+' tiêu chí.'}));
  if(done){res.appendChild(h('p',{text:'Điểm mạnh: '+(strong.length?strong.join('; '):'chưa có tiêu chí đạt mức cao nhất')+'. Cần phát triển: '+(weak.length?weak.join('; '):'không có tiêu chí ở mức thấp')+'.'}));res.appendChild(h('p',{class:'sx-note',text:'Điểm và nhận xét chỉ là gợi ý cho cuộc trao đổi. Giáo viên là người quyết định đánh giá cuối cùng.'}))}
  if(show.reference){res.appendChild(h('button',{type:'button',class:'btn ghost',text:'Xem mức giáo viên gợi ý cho bài mẫu',onclick:function(){var ul=h('ul',null,show.criteria.map(function(c,i){return h('li',{text:c.name+': '+c.levels[show.reference[i]].label+(sel[i]!==undefined&&sel[i]!==show.reference[i]?' (em chọn: '+c.levels[sel[i]].label+')':'')})}));if(ref)ref.remove();ref=h('div',{class:'sx-ref'},[ul]);res.appendChild(ref)}}))}}
 calc();tasks(show,root)}

var R={sim:sim,timeline:timeline,branch:branch,sort:sort,predict:predict,diagram:diagram,steps:steps,cards:cards,sequencer:sequencer,palette:palette,rubric:rubric};
window.StudioEngine={util:{seedOf:seedOf,h:h,s:s,head:head,tasks:tasks,shuffle:shuffle,fmt:fmt,nid:nid,niceTicks:niceTicks},register:function(n,f){R[n]=f},mount:function(root,show){root.innerHTML='';root.classList.add('sx');var f=R[show.type];if(!f){root.appendChild(h('p',{text:'Loại sản phẩm chưa được hỗ trợ: '+show.type}));return}f(show,root)},evalx:evalx,types:Object.keys(R),hsl2rgb:hsl2rgb,ratio:ratio};
})();
