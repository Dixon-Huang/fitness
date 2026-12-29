// 今天、计划、训练
var TPL=[{name:'推',ex:[['杠铃卧推',4,5,8],['上斜哑铃卧推',3,6,10],['哑铃推肩',3,6,8],['哑铃侧平举',3,8,12],['三头下压',3,6,10]]},{name:'拉',ex:[['高位下拉',4,6,10],['坐姿划船',3,8,12],['反向飞鸟',3,8,12],['哑铃弯举',3,8,12]]},{name:'腿',ex:[['深蹲',4,5,8],['腿举',3,6,10],['腿弯举',3,6,10],['提踵',3,8,12],['器械卷腹',3,6,10]]},{name:'上肢',ex:[['上斜器械推胸',3,6,8],['对握把手高位下拉',3,6,10],['哑铃侧平举',4,8,12],['二头弯举',2,6,10],['三头下压',2,6,10]]}];
V.today=function(){
  if(!S.days.length) return '<div class="stage" id="stg0"></div><div class="empty" style="flex:none"><button class="btn pri" data-a="begin">开始</button><button class="btn" data-a="imp">导入数据</button></div>';
  var cur=curDay(),st=restDay(),w=S.run?(S.run.day===cur.id?'进行中':''):cur!==S.days[S.next%S.days.length]?'':st?'下次：'+dayTxt(addD(lastLog().date,S.set.gap)):'今日训练';
  return '<div class="tt'+(cur.name.length>3?' lg_':'')+'"><button data-a="days" aria-label="选择训练日"><b>'+esc(cur.name)+'</b>'+I.down+'</button><span>'+w+'</span>'+ib('bw','scale','记录身体数据')+'</div><div class="stage" id="stg" data-a="flip"></div><div class="foot" style="padding-bottom:0">'+(S.run?'<button class="btn pri" data-a="resume">继续训练'+(S.run.day!==cur.id?' '+esc(S.run.name):'')+'</button>':'<button class="btn '+(st?'':'pri')+'" data-a="start:'+arg(cur.id)+'"'+(cur.ex.length?'':' disabled')+'>开始训练</button>')+'</div>';
};
// 换一天：练哪天取决于肌肉恢复了多少，所以恢复程度放在这里
A.days=function(){ var R=recovery(S.log,Date.now(),find),n=S.days.length,i0=S.next%n,cur=curDay(),h='<h3>选择训练日<small>肌肉恢复度</small></h3><div>'; for(var k=0;k<n;k++){ var d=S.days[(i0+k)%n],r=ready(d,R,find); h+='<button class="gr dy_ '+(d===cur?'on':'')+'" data-a="dayPick:'+arg(d.id)+'"><span>'+esc(d.name)+'</span>'+(r==null?'<span></span>':fbar('rd-'+d.id,r))+'<span class="num '+(r>.995?'lit':'')+'">'+(r==null?'':Math.floor(r*100+.5)+'%')+'</span></button>'; }
  sheet(h+'</div><div class="f2"><button class="btn" data-a="sheetPush:plan:'+arg(cur.id)+'">编辑计划</button><button class="btn" data-a="cardio">记录有氧</button></div>'); };
A.dayPick=function(id){ closeSheet(); A.day(id); };
A.sheetPush=function(p,a){ closeSheet(); push(p,a); };
var stV=null,tgT=null;
V.todayAfter=function(){
  var e0=document.getElementById('stg0'),W=vw(); if(e0){ e0.innerHTML='<svg width="100%" height="100%" viewBox="60 90 608 760" preserveAspectRatio="xMidYMin slice">'+bodySvg('front',function(){return .5;})+'</svg>'; return; }
  var el=document.getElementById('stg'); if(!el) return; var H=el.clientHeight,cur=curDay(),G={},ord=[],back=0,front=0,low=0;
  cur.ex.forEach(function(p){ var e=find(p.n),g=G[e.m]; if(!g){ g=G[e.m]={m:e.m,x:[],s:0}; ord.push(g); } g.x.push(p); g.s+=p.s; if(['upper-back','trapezius','lower-back','gluteal','hamstring'].indexOf(e.m)>=0) back+=p.s; else if(['chest','abs','obliques','biceps','quadriceps','adductors'].indexOf(e.m)>=0) front+=p.s; if(['quadriceps','hamstring','gluteal','adductors','calves'].indexOf(e.m)>=0) low+=p.s; else low-=p.s; });
  var sd=ui.side||(back>front?'back':'front'),sc=.645*W/390,vx=AXIS[sd]-170,vy=low>0?Math.max(92,Math.min(590,1262-H/sc)):92,X=function(x){return (x-vx)*sc;},Y=function(y){return (y-vy)*sc;};
  var rows=cur.ex.length,rh=Math.min(46,Math.max(30,(H-10-ord.length*16)/Math.max(1,rows))),x0=W*.6,x1=W-20,y=2;
  ord.forEach(function(g){ var a=ANCHOR[sd][g.m]; g.a=a&&Y(a[1])>6&&Y(a[1])<H-10?[X(a[0]),Y(a[1])]:null; g.o=a?Y(a[1])-(g.a?24:0):-1; }); ord.sort(function(p,q){return p.o-q.o;});
  ord.forEach(function(g){ g.y=Math.max(y,Math.min(g.o,H)); g.h=g.x.length*rh+10; y=g.y+g.h+6; }); var over=y-6-H,i; if(over>0) for(i=ord.length-1,y=H;i>=0;i--){ ord[i].y=Math.max(0,Math.min(ord[i].y,y-ord[i].h)); y=ord[i].y-6; }
  var s='<svg width="'+W+'" height="'+H+'"><defs><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".74" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'"><rect width="'+W+'" height="'+H+'" fill="url(#fd)"/></mask></defs><g mask="url(#mk)"><g class="bg" style="transform-origin:'+X(AXIS[sd]).toFixed(1)+'px 0"><g transform="scale('+sc+') translate('+(-vx)+' '+(-vy)+')">'
    +bodySvg(sd,function(m){ return dayLit(G[m]&&G[m].s); },{gap:5.6,sw:2.3,skip:['hands','forearm','feet','ankles']})+'</g></g></g>',t='',li=0;
  ord.forEach(function(g){ s+=(g.a?'<circle class="ldc" cx="'+g.a[0]+'" cy="'+g.a[1]+'" r="3" fill="var(--t)"/><path class="ld" pathLength="1" d="M'+g.a[0]+' '+g.a[1]+'L'+(x0-12)+' '+(g.y+1)+'H'+x1+'"':'<path class="ld" pathLength="1" d="M'+x0+' '+(g.y+1)+'H'+x1+'"')+' fill="none" stroke="var(--t)" stroke-width="1"/>';
    g.x.forEach(function(p,j){ var q=sugOf(p); t+='<button class="lab" style="--i:'+(li++)+';left:'+x0+'px;top:'+(g.y+4+j*rh)+'px;width:'+(x1-x0)+'px;height:'+rh+'px" data-a="push:ex:'+arg(p.n)+'"><span>'+esc(p.n)+(!p.fx&&stuck(S.log,p.n)?'<i class="dot"></i>':'')+'</span><span class="num">'+p.s+' × '+p.lo+(p.hi>p.lo?'–'+p.hi:'')+(q.w!=null?' <b class="'+(q.k==='up'?'lit':'')+'">'+wt(q.w)+' kg</b>':find(p.n).eq==='自重'?' <b>自重</b>':'')+'</span></button>'; }); });
  el.innerHTML=s+'</svg>'+t; stV={sc:sc,vy:vy,W:W,H:H}; clearTimeout(tgT); if(!TG&&!calm()) tgT=setTimeout(turnWarm,1500);
};
A.day=function(id){ var same=curDay().id===id; ui.day=id; ui.side=null; fx=same?'':'en dy'; render(); };
function dayStep(d){ var i=S.days.indexOf(curDay()),n=S.days.length; ui.day=S.days[(i+d+n)%n].id; ui.side=null; fx='en '+(d>0?'dl':'dr'); render(); }
A.flip=function(){ var bk=(ui.side||curSide())==='back',to=bk?'front':'back',st=document.getElementById('stg'),G={}; if(turning||!st) return; if(calm()||!stV){ ui.side=to; render(); return; } curDay().ex.forEach(function(p){ var m=find(p.n).m; G[m]=(G[m]||0)+p.s; }); st.classList.add('tn');
  turnBody(st,stV,bk,function(m){ return dayLit(G[m]); },function(){ if(!st.isConnected) return null; ui.side=to; fx='turn'; render(); return document.getElementById('stg'); },function(){}); };
function dayLit(s){ return s?Math.min(1,.4+s/12):0; }
function curDay(){ return dayById(ui.day)||(S.run&&dayById(S.run.day))||S.days[S.next%S.days.length]; }
function curSide(){ var c=curDay(),b=0,f=0; c.ex.forEach(function(p){ var m=find(p.n).m; if(sideOf(m)==='back') b+=p.s; else if(m!=='deltoids'&&m!=='triceps'&&m!=='calves') f+=p.s; }); return b>f?'back':'front'; }
A.begin=function(){ sheet('<h3>选择计划</h3><div><button class="row" data-a="tpl"><b>推拉腿</b><span class="v">'+TPL.map(function(d){return d.name;}).join('、')+'</span></button><button class="row" data-a="dayNew"><b>自己新建</b><span></span></button></div>'); };
A.tpl=function(){ closeSheet(); S.days=TPL.map(function(d,i){ return {id:'d'+i,name:d.name,ex:d.ex.map(function(e){return {n:e[0],s:e[1],lo:e[2],hi:e[3],w:null};})}; }); S.next=0; save(); render(); };
A.dayNew=function(){ sheet('<h3>新建训练日</h3><input id="nm" maxlength="8" placeholder="名称"><button class="btn pri" data-a="ok">添加</button>',function(a,v){ var n=v.nm.trim(); if(!n) return false; var id='d'+Date.now().toString(36); S.days.push({id:id,name:n,ex:[]}); save(); ui.day=id; nav.stack=[{p:'plan',a:id}]; render(); }); };
// ---- 计划 ----
V.plan=function(id){
  var d=dayById(id)||S.days[0]; if(!d) return hd('计划'); var h=hd('计划')+'<div class="scroll"><div class="chips" style="padding-top:0">'+S.days.map(function(x){return '<button class="'+(x===d?'on':'')+'" data-a="planD:'+arg(x.id)+'">'+esc(x.name)+'</button>';}).join('')+'<button data-a="dayNew" aria-label="添加训练日">＋</button></div>';
  hints(S,today(),find,stepOf).filter(function(x){return x.id.indexOf('lo:')===0;}).slice(0,1).forEach(function(x){ h+=hintH(x); });
  d.ex.forEach(function(p,i){ h+='<div class="row"><button data-a="exPlan:'+arg(d.id)+':'+i+'"><b>'+esc(p.n)+'</b><small class="num">'+p.s+' × '+p.lo+'–'+p.hi+(p.w!=null?'　'+wt(p.w)+' kg':'')+(p.ss&&d.ex[i+1]?'　超级组':'')+'</small></button><span class="ops">'+ib('mv:'+arg(d.id)+':'+i+':-1','up','上移',!i)+ib('mv:'+arg(d.id)+':'+i+':1','down','下移',i===d.ex.length-1)+'</span></div>'; });
  return h+'</div><div class="foot"><button class="btn" data-a="dayOpt:'+arg(d.id)+'" style="flex:0 0 58px;padding:0" aria-label="编辑训练日"><span class="ic">'+I.dots+'</span></button><button class="btn pri" data-a="push:pick:'+arg(d.id)+'">添加动作</button></div>';
};
A.planD=function(id){ top_().a=id; lastKey='plan:'+id; ui.day=id; fx='sp'; render(); };
A.mv=function(id,i,d){ var x=dayById(id).ex; i=+i; d=+d; if(!x[i+d]) return; var t=x[i]; x[i]=x[i+d]; x[i+d]=t; save(); render(); };
A.dayOpt=function(id){ var d=dayById(id),i=S.days.indexOf(d); sheet('<h3>'+esc(d.name)+'</h3><input id="nm" maxlength="8" value="'+esc(d.name)+'"><button class="btn pri" data-a="ok">保存</button><button class="btn" data-a="ok:next">设为下次训练</button><button class="btn line" data-a="ok:del">删除</button>',function(a,v){
  if(a==='del'){ setTimeout(function(){ ask('删除「'+esc(d.name)+'」？','删除',function(){ S.days.splice(i,1); S.next=S.days.length?S.next%S.days.length:0; ui.day=null; save(); pop(); },'训练记录会保留。'); },0); return; }
  if(a==='next'){ S.next=i; ui.day=null; } else if(v.nm.trim()) d.name=v.nm.trim(); save(); render(); }); };
function planFields(p){ return '<div class="f3"><label>组数<input id="ps" inputmode="numeric" value="'+p.s+'"></label><label>最少次数<input id="pl" inputmode="numeric" value="'+p.lo+'"></label><label>最多次数<input id="ph" inputmode="numeric" value="'+p.hi+'"></label></div>'; }
A.exPlan=function(id,i){ i=+i; var d=dayById(id),p=d.ex[i],e=find(p.n),wu=p.wu!=null?p.wu:defWu(d,i); sheet('<h3>'+esc(p.n)+'</h3>'+planFields(p)+'<div class="f2"><label>重量 kg<input id="pw" inputmode="decimal" value="'+(p.w==null?'':p.w)+'"></label><label>热身组<input id="pu" inputmode="numeric" value="'+wu+'"></label></div>'
  +(d.ex[i+1]?'<button class="btn '+(p.ss?'pri':'')+'" data-a="ok:ss">'+(p.ss?'取消':'')+'与「'+esc(d.ex[i+1].n)+'」'+(p.ss?'的超级组':'组成超级组')+'</button>':'')+'<button class="btn pri" data-a="ok">保存</button><div class="f2"><button class="btn line" data-a="ok:his">历史记录</button><button class="btn line" data-a="ok:del">删除</button></div>',function(a,v){
    if(a==='del'){ d.ex.splice(i,1); save(); render(); toast('已删除',function(){ d.ex.splice(i,0,p); save(); render(); }); return; }
    if(a==='his'){ setTimeout(function(){ push('ex',p.n); },0); return; }
    if(a==='ss') p.ss=!p.ss; var s=parseInt(v.ps,10),lo=parseInt(v.pl,10),hi=parseInt(v.ph,10),u=parseInt(v.pu,10); if(!(s>=1&&s<=10&&lo>=1&&hi>=lo&&hi<=60)){ toast('请填写正确的组数和次数'); return false; }
    var w=numv(v.pw); p.s=s; p.lo=lo; p.hi=hi; if(w!==p.w) p.w=w; p.wu=u>=0&&u<=3?u:0; save(); render(); }); };
function defWu(d,i){ var e=find(d.ex[i].n); return e.eq==='自重'?0:i===0?(e.eq==='杠铃'?2:1):e.eq==='杠铃'?1:0; }
// ---- 开始 ----
function buildItem(p,wu){ var e=find(p.n),q=sugOf(p),st=stepOf(p.n,q.w),sets=warmups(q.w,wu,e.eq,st,barOf(p.n)).map(function(s){return {w:s.w,r:null,tr:s.r,t:'w'};}); q.reps.forEach(function(r){ sets.push({w:q.w,r:null,tr:r,t:'n'}); }); return {n:p.n,lo:p.lo,hi:p.hi,ss:!!p.ss,k:q.k,d:q.d,need:q.need,sets:sets}; }
A.start=function(id){ var d=dayById(id); if(!d||!d.ex.length) return; S.run={day:id,name:d.name,t0:Date.now(),i:0,k:0,rest:null,items:d.ex.map(function(p,i){ return buildItem(p,p.wu!=null?p.wu:defWu(d,i)); })}; save(); keepOn(); push('train'); };
A.resume=function(){ push('train'); };
function cs(){ var r=S.run,it=r&&r.items[r.i]; return it&&it.sets[r.k]; }
function lastSets(n){ var h=histOf(n); for(var i=h.length-1;i>=0;i--){ var w=workSets(h[i]); if(w.length) return w; } return null; }
function undone(it){ for(var i=0;i<it.sets.length;i++) if(!it.sets[i].done) return i; return -1; }
V.train=function(){
  var r=S.run; if(!r) return hd('训练'); var it=r.items[r.i],e=find(it.n),s=it.sets[r.k],wk=it.sets.filter(function(x){return x.t!=='w'&&x.t!=='d';}),dn=wk.filter(function(x){return x.done;}).length,L=lastSets(it.n),num=0,st=stepOf(it.n,s.w),bar=barOf(it.n);
  var h='<div class="hd" style="position:relative;z-index:2">'+ib('back','back','返回')+'<h1 data-a="push:ex:'+arg(it.n)+'">'+esc(it.n)+'</h1><button class="num mut" style="height:44px;padding:0 4px" data-a="runList">'+(r.i+1)+' / '+r.items.length+'</button></div>'+(exSet(it.n).note?'<div class="nt"><button data-a="note:'+arg(it.n)+'">'+esc(exSet(it.n).note)+'</button></div>':'')+'<div class="art" id="art"></div>';
  h+='<div class="wt"><button class="big num" data-a="wIn">'+(s.w==null?'<span style="font-size:.6em">'+(e.eq==='自重'?'自重':'—')+'</span>':'<span>'+wt(s.w)+'</span><small>kg</small>')+'</button><div class="rt"><div class="pm"><button data-a="w:-1" aria-label="减重量">−</button><button data-a="w:1" aria-label="加重量">+</button></div>'+plateTxt(s.w,e,bar)+(L?'<span class="num">上次 '+(topW(L)==null?'':wt(topW(L))+' × ')+L.filter(function(x){return x.w===topW(L);}).map(function(x){return x.r;}).join(', ')+'</span>':it.k==='new'?'暂无记录':'')+'</div></div>';
  h+='<div class="sets">'; it.sets.forEach(function(x,j){ if(x.t==='n'||x.t==='f') num++; h+='<button class="'+(x.done?'dn ':'')+(x.t==='w'?'w ':'')+(fxd&&fxd.i===r.i&&fxd.k===j?'pop ':'')+(j===r.k?'cur':'')+'" data-a="set:'+j+'"><i class="num">'+(x.done?x.r:j===r.k||x.t==='w'?(x.t==='f'?'':x.tr):'')+'</i>'+(x.t==='w'?'热身':x.t==='d'?'递减':x.t==='f'?'力竭':num)+'</button>'; });
  h+='<button data-a="setOpt" aria-label="编辑本组"><i>'+I.dots+'</i></button></div><div class="step"><button data-a="r:-1" aria-label="减一次">−</button><div class="num"><span>'+(s.r!=null?s.r:s.tr)+'</span><small>次</small></div><button data-a="r:1" aria-label="加一次">+</button></div>';
  var all=r.items.every(function(x){return undone(x)<0;}),lbl=s.done?(all?'结束训练':'下一组'):'完成'+(s.t==='w'?'热身':s.t==='d'?'递减组':s.t==='f'?'力竭组':'第 '+it.sets.slice(0,r.k+1).filter(function(x){return x.t==='n'||x.t==='f';}).length+' 组');
  h+='<div class="go"><button class="btn pri" data-a="'+(s.done?(all?'finish':'nextSet'):'done')+'">'+lbl+'</button></div><div class="rest"><div class="bar"><i id="rb" style="width:0"></i></div><div class="r"><b class="num" id="rt"></b><i class="kc num" id="kc" style="font-style:normal"></i><span id="rx"></span></div></div>';
  return h;
};
var camS=null,artT=null;
V.trainAfter=function(a,en){
  var el=document.getElementById('art'),r=S.run; if(!el||!r) return; clearTimeout(artT); var W=el.clientWidth,H=Math.max(60,el.clientHeight),f=fxd,cnt=function(i){ var k=r.items[i].sets.filter(function(x){return x.t!=='w'&&x.t!=='d';}); return [k.filter(function(x){return x.done;}).length,k.length||1]; };
  var show=function(i,was,move){ var m=find(r.items[i].n).m,z=zoomBox(m,W/H),u=z.w/316,c=cnt(i),q=c[0]/c[1],p=was==null?q:was/c[1];
    el.innerHTML='<svg viewBox="'+[z.x,z.y,z.w,z.h].join(' ')+'" preserveAspectRatio="xMidYMid slice">'+bodySvg(z.side,function(x){ return x===m?q:0; },{gap:3.6*u,sw:1.7*u,skip:['hands','head','hair'],was:function(x){ return x===m?p:0; }})+'</svg>';
    if(move){ var b=camS&&camS.side===z.side&&!en?camS:{x:z.x-z.w*.55,y:z.y-z.h*.55,w:z.w*2.1,h:z.h*2.1}; camMove(el.firstChild,b,z,b===camS?1000:1100); } camS={side:z.side,x:z.x,y:z.y,w:z.w,h:z.h,m:m}; };
  if(f&&f.i!==r.i&&!calm()){ show(f.i,f.w?null:cnt(f.i)[0]-1); artT=setTimeout(function(){ if(el.isConnected) show(r.i,null,true); },f.w?0:1250); }
  else show(r.i,f&&!f.w?cnt(r.i)[0]-1:null,en||(camS&&camS.m!==find(r.items[r.i].n).m)); restUi(true);
};
function plateTxt(w,e,bar){ if(w==null||(e.eq!=='杠铃'&&e.eq!=='挂片')) return ''; var p=platesFor(w,bar,S.set.plates); return '<button class="num" data-a="plates">'+(p.side<0?'低于杠铃杆重量':!p.list.length&&p.ok?'空杠':'每侧 '+p.list.map(function(x){return r2(x);}).join(' + ')+(p.ok?'':'，还差 '+r2(p.left)+' kg'))+'</button>'; }
A.plates=function(){ var it=S.run.items[S.run.i],s=cs(),bar=barOf(it.n),p=platesFor(s.w,bar,S.set.plates),x=96,h='<svg width="100%" height="150" viewBox="0 0 342 150" aria-hidden="true"><rect y="70" width="90" height="10" fill="var(--dim)"/><rect x="84" y="56" width="10" height="38" rx="2" fill="var(--s)"/><rect x="94" y="66" width="200" height="18" rx="2" fill="var(--dim)"/>';
  p.list.forEach(function(q){ var H=q>=15?136:q>=10?120:q>=5?92:q>=2.5?70:54,w=q>=20?26:q>=10?22:q>=5?18:14; h+='<rect x="'+x+'" y="'+(75-H/2)+'" width="'+w+'" height="'+H+'" rx="4" fill="var(--lit)"/><text transform="translate('+(x+w/2+4.5)+' 75) rotate(-90)" text-anchor="middle" font-size="13" font-weight="700" fill="var(--on)" class="num">'+q+'</text>'; x+=w+3; });
  sheet('<h3 class="num">'+wt(s.w)+' kg</h3>'+h+'</svg><label>杠铃杆重量 kg</label><div class="seg">'+[0,10,15,20,25].map(function(b){return '<button class="num '+(b===bar?'on':'')+'" data-a="bar:'+b+'">'+b+'</button>';}).join('')+'</div>'); };
A.bar=function(b){ var n=S.run.items[S.run.i].n; (S.ex[n]=S.ex[n]||{}).bar=+b; save(); render(); A.plates(); };
A.set=function(j){ S.run.k=+j; saveLocal(); render(); };
A.r=function(d){ fx=+d>0?'ru':'rd_'; var s=cs(); if(s.r!=null) s.r=Math.max(0,s.r+ +d); else s.tr=Math.max(0,s.tr+ +d); saveLocal(); render(); };
function setW(w){ var r=S.run,it=r.items[r.i],s=cs(),old=s.w; s.w=w; if(s.t==='n'&&!s.done) it.sets.forEach(function(x,j){ if(j>r.k&&!x.done&&(x.t==='n'||x.t==='f')&&x.w===old) x.w=w; }); saveLocal(); render(); }
A.w=function(d){ fx=+d>0?'wu':'wd'; var it=S.run.items[S.run.i],s=cs(),st=stepOf(it.n,s.w)||2.5; d=+d; if(s.w==null){ if(d>0) setW(st); return; } if(d<0) st=stepOf(it.n,s.w-.01)||2.5; setW(Math.max(0,r2(s.w+d*st))||null); };
A.wIn=function(){ var s=cs(); sheet('<h3>重量 kg</h3><input id="wv" inputmode="decimal" value="'+(s.w==null?'':s.w)+'"><button class="btn pri" data-a="ok">确定</button>',function(a,v){ var w=numv(v.wv); if(w!=null&&(w<0||w>600)) return false; setW(w||null); }); var i=document.getElementById('wv'); i.focus(); i.select(); };
A.setOpt=function(){ var s=cs(),it=S.run.items[S.run.i]; sheet('<button class="btn" data-a="so:setAdd">添加一组</button><button class="btn" data-a="so:setDrop">添加递减组</button>'+(s.t==='n'||s.t==='f'?'<button class="btn" data-a="so:setFail">'+(s.t==='f'?'取消力竭组':'标记为力竭组')+'</button>':'')+(it.sets.length>1?'<button class="btn line" data-a="so:setDel">删除本组</button>':'')); };
A.so=function(a){ closeSheet(); A[a](); };
A.setAdd=function(){ var it=S.run.items[S.run.i],L=it.sets[it.sets.length-1],n=it.sets.filter(function(x){return x.t==='n';}).pop()||L; it.sets.push({w:n.w,r:null,tr:n.r!=null?n.r:n.tr,t:'n'}); if(cs().done) S.run.k=it.sets.length-1; saveLocal(); render(); };
A.setDrop=function(){ var r=S.run,it=r.items[r.i],s=cs(); if(s.w==null){ toast('请先填写重量'); return; } it.sets.splice(r.k+1,0,{w:dropW(s.w,stepOf(it.n,s.w)),r:null,tr:s.r!=null?s.r:s.tr,t:'d'}); if(s.done){ r.k++; r.rest=null; } saveLocal(); render(); };
A.setFail=function(){ var s=cs(); if(s.t==='w'||s.t==='d') return; s.t=s.t==='f'?'n':'f'; saveLocal(); render(); };
A.setDel=function(){ var r=S.run,it=r.items[r.i],k=r.k,s=it.sets.splice(k,1)[0]; if(r.k>=it.sets.length) r.k=it.sets.length-1; saveLocal(); render(); toast('已删除',function(){ it.sets.splice(k,0,s); r.k=k; saveLocal(); render(); }); };
function grpRange(r,i){ var a=i,b=i; while(a>0&&r.items[a-1].ss) a--; while(r.items[b].ss&&r.items[b+1]) b++; return [a,b]; }
function doneN(it){ return it.sets.filter(function(x){return x.done&&x.t!=='d';}).length; }
function advance(r){ // 下一组在哪，以及要不要先休息
  var it=r.items[r.i],nx=it.sets[r.k+1]; if(nx&&!nx.done&&nx.t==='d') return {i:r.i,k:r.k+1,rest:false};
  var g=grpRange(r,r.i),i; if(g[0]!==g[1]){ for(i=r.i+1;i<=g[1];i++) if(undone(r.items[i])>=0&&doneN(r.items[i])<doneN(it)) return {i:i,k:undone(r.items[i]),rest:false};
    var best=-1; for(i=g[0];i<=g[1];i++) if(undone(r.items[i])>=0&&(best<0||doneN(r.items[i])<doneN(r.items[best]))) best=i; if(best>=0) return {i:best,k:undone(r.items[best]),rest:true}; }
  else if(undone(it)>=0) return {i:r.i,k:undone(it),rest:true};
  for(i=1;i<=r.items.length;i++){ var j=(r.i+i)%r.items.length; if(undone(r.items[j])>=0) return {i:j,k:undone(r.items[j]),rest:true}; } return null;
}
A.done=function(){ var r=S.run,it=r.items[r.i],s=cs(); if(s.r==null) s.r=s.tr; s.done=1; fx='done'; fxd={i:r.i,k:r.k,w:s.t==='w'||s.t==='d'}; var a=advance(r),sec=s.t==='w'?60:restOf(it.n); if(a){ r.rest=a.rest?{end:Date.now()+sec*1000,tot:sec}:null; if(a.i!==r.i) fx='done sw'; r.i=a.i; r.k=a.k; } else r.rest=null; save(); render(); };
A.nextSet=function(){ var a=advance(S.run); if(a){ if(a.i!==S.run.i) fx='sw'; S.run.i=a.i; S.run.k=a.k; saveLocal(); render(); } };
A.rest=function(d){ var r=S.run; if(!r||!r.rest) return; if(d==='x') r.rest=null; else{ r.rest.end+= +d*1000; r.rest.tot=Math.max(5,r.rest.tot+ +d); } saveLocal(); restUi(true); };
function restUi(f){ var t=document.getElementById('rt'),x=document.getElementById('rx'),r=S.run; if(!t||!r) return; var on=!!r.rest; if(f||x.dataset.on!==String(on)){ x.dataset.on=on; x.innerHTML=on?'<button class="num" data-a="rest:-15">−15</button><button class="num" data-a="rest:15">+15</button><button data-a="rest:x">跳过</button>':'<button data-a="finish">结束</button>'; t.classList.toggle('mut',!on); }
  var kc=document.getElementById('kc'),kl=on?null:kcalLift(bwNow(),Math.min(180,(Date.now()-r.t0)/6e4)),kt=kl&&kl[1]>0?'约 '+kl[0]+'–'+kl[1]+' 千卡':''; if(kc&&kc.textContent!==kt) kc.textContent=kt;
  if(on){ var l=(r.rest.end-Date.now())/1000; t.textContent=mmss(l); t.classList.toggle('hot',l<=5); document.getElementById('rb').style.width=Math.max(0,Math.min(100,100-l/r.rest.tot*100))+'%'; } else{ t.classList.remove('hot'); t.textContent=mmss((Date.now()-r.t0)/1000).replace(/^(\d{2,}):/,function(m,a){return +a>=60?Math.floor(a/60)+':'+('0'+a%60).slice(-2)+':':m;}); document.getElementById('rb').style.width='0'; } }
function trainTick(){ var r=S.run; if(!r) return; if(r.rest&&Date.now()>=r.rest.end){ var late=Date.now()-r.rest.end; r.rest=null; saveLocal(); if(late<8000) beep(); restUi(true); var cu=document.querySelector('.sets .cur'); if(cu) cu.classList.add('rdy'); } restUi(); }
// ---- 训练中的清单 ----
A.runList=function(){ var r=S.run,h='<h3>'+esc(r.name)+'</h3><div>'; r.items.forEach(function(it,i){ var w=it.sets.filter(function(x){return x.t!=='w'&&x.t!=='d';}),d=w.filter(function(x){return x.done;}).length; h+='<div class="row '+(i===r.i?'on':d===w.length?'off':'')+'"><button data-a="jump:'+i+'"><b>'+esc(it.n)+'</b><small class="num">'+d+' / '+w.length+' 组'+(it.ss&&r.items[i+1]?'　超级组':'')+'</small></button><span class="ops">'+ib('rmv:'+i+':-1','up','上移',!i)+ib('rmv:'+i+':1','down','下移',i===r.items.length-1)+'<button class="ic" data-a="rdel:'+i+'" aria-label="移除"'+(r.items.length<2?' disabled':'')+'>'+svgI('<path d="M6 6l12 12M18 6L6 18"/>')+'</button></span></div>'; });
  sheet(h+'</div><button class="btn" data-a="runAdd">添加动作</button><button class="btn line" data-a="abort">放弃训练</button>'); };
A.jump=function(i){ var r=S.run; if(r.i!==+i) fx='sw'; r.i=+i; var k=undone(r.items[r.i]); r.k=k<0?r.items[r.i].sets.length-1:k; saveLocal(); closeSheet(); render(); };
A.rmv=function(i,d){ var r=S.run,x=r.items,c=x[r.i]; i=+i; d=+d; if(!x[i+d]) return; var t=x[i]; x[i]=x[i+d]; x[i+d]=t; r.i=x.indexOf(c); saveLocal(); render(); A.runList(); };
A.rdel=function(i){ var r=S.run,c=r.items[r.i]; i=+i; r.items.splice(i,1); r.i=r.items.indexOf(c); if(r.i<0){ r.i=Math.min(i,r.items.length-1); r.k=Math.max(0,undone(r.items[r.i])); } saveLocal(); render(); A.runList(); };
A.runAdd=function(){ closeSheet(); push('pick','run'); };
A.abort=function(){ ask('放弃本次训练？','放弃',function(){ S.run=null; save(); keepOn(); nav.stack=[]; nav.tab='today'; render(); },'本次记录将被删除，无法恢复。'); };
// ---- 结束 ----
A.finish=function(){ var r=S.run,left=0; r.items.forEach(function(it){ left+=it.sets.filter(function(x){return !x.done&&x.t!=='w';}).length; }); if(!r.items.some(function(it){return it.sets.some(function(x){return x.done&&x.t!=='w';});})){ A.abort(); return; } if(left) ask('还有 '+left+' 组未完成，结束训练？','结束',doFinish); else doFinish(); };
function doFinish(){
  var r=S.run,items=[],res=[]; r.items.forEach(function(it){ var s=it.sets.filter(function(x){return x.done;}).map(function(x){return {w:x.w,r:x.r,t:x.t};}); if(!workSets(s).length) return; var h=histOf(it.n),b=bestOf(h),n=bestOf([s]),L=h.length?workSets(h[h.length-1]):[],w=topW(workSets(s)),lw=L.length?topW(L):null,tr=function(q,W){ return q.filter(function(x){return x.w===W;}).reduce(function(a,x){return a+x.r;},0); },t;
    if(!L.length) t='首次'; else if(w!=null&&lw!=null&&w!==lw) t=(w>lw?'+':'−')+r2(Math.abs(w-lw))+' kg'; else{ var d=tr(workSets(s),w)-tr(L,lw); t=d?(d>0?'+':'−')+Math.abs(d)+' 次':'持平'; }
    res.push({n:it.n,t:t,up:/^\+/.test(t),pr:h.length>0&&n.e>b.e+.05&&b.e>0}); items.push({n:it.n,sets:s}); });
  if(!items.length){ toast('暂无已完成的正式组'); return; }
  var L={id:'t'+r.t0,date:today(),day:r.day,name:r.name,end:Date.now(),min:Math.min(180,Math.max(1,Math.round((Date.now()-r.t0)/6e4))),items:items}; S.log.push(L); var i=S.days.indexOf(dayById(r.day)); if(i>=0) S.next=(i+1)%S.days.length;
  var d=dayById(r.day); if(d) items.forEach(function(it){ var p=d.ex.filter(function(x){return x.n===it.n;})[0],w=topW(workSets(it.sets)); if(p){ if(w!=null) p.w=w; delete p.fx; } }); ui.chg=d?planKeep(d,items):null;
  var hit=goalHits(L.date);
  S.run=null; save(); keepOn(); ui.day=null; ui.res=res; ui.hit=hit; nav.tab='today'; nav.stack=[{p:'sum',a:L.id}]; anim=true; render();
}
// 训练里临时加的组和动作写回计划，下次照新的来；少做的不减
function planKeep(d,items){ var was=JSON.stringify(d.ex),C=[]; items.forEach(function(it){ var n=Math.min(10,workSets(it.sets).length),p=d.ex.filter(function(x){return x.n===it.n;})[0]; if(p){ if(n>p.s){ C.push([it.n,p.s+' → '+n+' 组']); p.s=n; } } else{ var e=find(it.n); d.ex.push({n:it.n,s:n,lo:e.lo||8,hi:e.hi||12,w:topW(workSets(it.sets))}); C.push([it.n,'新增 '+n+' 组']); } }); return C.length?{id:d.id,was:was,C:C}:null; }
A.chgUndo=function(){ var c=ui.chg,d=c&&dayById(c.id); if(!d) return; d.ex=JSON.parse(c.was); ui.chg=null; save(); render(); toast('计划已还原'); };
V.sum=function(id){ var L=S.log.filter(function(x){return x.id===id;})[0]; if(!L) return hd(''); var m={},R=ui.res||[],up=R.filter(function(x){return x.up;}).length,pr=R.filter(function(x){return x.pr;}).length; L.items.forEach(function(it){ var e=find(it.n),c=workSets(it.sets).length; m[e.m]=(m[e.m]||0)+c; (e.a||[]).forEach(function(a){ m[a]=(m[a]||0)+c*.4; }); });
  var w=weekStat(S.log,S.cardio,monday(L.date),S.bw),g=wkGoal(S),k=kcTxt(bwAt(S.bw,L.date),L.min),nx=S.days[S.next%Math.max(1,S.days.length)],lg=S.goal.lifts.filter(function(q){return L.items.some(function(it){return it.n===q.n;});});
  var h=hd(up?up+' 个动作有进步':'训练完成','','')+'<div class="scroll"><div style="height:31vh;margin:0 -24px" id="sb"><svg width="100%" height="100%" viewBox="36 86 1376 1277">'+['front','back'].map(function(s){return bodySvg(s,function(k){return Math.min(1,(m[k]||0)/8);},{gap:8,sw:3.6});}).join('')+'</svg></div><div class="big3"><span><b class="num cu">'+L.min+'</b>分钟</span><span><b class="num cu">'+setCount(L.items)+'</b>组</span>'+(k?'<span><b class="num cu">'+k+'</b>千卡（估算）</span>':'<button class="lit" data-a="bw" style="font-size:15px">记录体重</button>')+'</div>';
  h+='<div class="gl" style="border:0"><span class="a"><b>本周第 '+w.n+' 次</b><span class="num '+(w.n>=g?'lit':'')+'">目标 '+g+' 次</span></span>'+fbar('sum-w',w.n/g,'',(w.n-1)/g)+'</div>'+lg.map(liftH).join('');
  if(ui.chg){ h+='<h2>计划已更新<button class="lit" style="float:right;font-size:15px;font-weight:400;height:44px;margin:-10px 0" data-a="chgUndo">撤销</button></h2>'+ui.chg.C.map(function(x){ return '<div class="row"><b>'+esc(x[0])+'</b><span class="v num" style="font-size:16px">'+x[1]+'</span></div>'; }).join(''); }
  if(R.length){ h+='<h2>与上次对比</h2><div class="st">'; R.forEach(function(x,j){ h+='<div class="row" style="--i:'+j+'"><b>'+esc(x.n)+'</b><span class="v num '+(x.up||x.pr?'lit':'')+'" style="font-size:16px">'+x.t+(x.pr?'　新纪录':'')+'</span></div>'; }); h+='</div>'; }
  return h+'</div><div class="foot ft2"><span>'+(nx?'下次：'+dayTxt(addD(L.date,S.set.gap))+' '+esc(nx.name):'')+'</span><button class="btn pri" data-a="home">完成</button></div>'; };
V.sumAfter=function(id,en){ if(!en) return; var L=S.log.filter(function(x){return x.id===id;})[0],w=L&&weekStat(S.log,S.cardio,monday(L.date),S.bw),pr=(ui.res||[]).some(function(x){return x.pr;}),hit=ui.hit||[]; ui.hit=null; if(!L) return; var sb=document.getElementById('sb'); if(hit.length){ setTimeout(function(){ burstAt(sb,72,170); toast('目标达成：'+hit.join('、')); },900); } else if(w.n===wkGoal(S)){ setTimeout(function(){ burstAt(sb,72,170); toast('本周训练目标达成'); },900); } else if(pr) setTimeout(function(){ burstAt(sb,72,170); },900); };
A.home=function(){ nav.stack=[]; nav.tab='today'; render(); };
