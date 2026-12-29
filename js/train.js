// 训练规则。不碰界面和存储，可单独测试。
// 动作：[名称, 主要肌肉, 辅助肌肉, 器械, 最少次数, 最多次数]
var EXLIB=[
['杠铃卧推','chest','triceps,deltoids','杠铃',5,8],['上斜杠铃卧推','chest','triceps,deltoids','杠铃',6,8],['哑铃卧推','chest','triceps,deltoids','哑铃',6,10],['上斜哑铃卧推','chest','triceps,deltoids','哑铃',6,10],['上斜推胸','chest','triceps,deltoids','哑铃',6,8],['器械推胸','chest','triceps,deltoids','器械',6,10],['上斜器械推胸','chest','triceps,deltoids','器械',6,8],['双杠臂屈伸','chest','triceps,deltoids','自重',6,10],['俯卧撑','chest','triceps,deltoids','自重',8,20],['器械夹胸','chest','','器械',8,12],['绳索夹胸','chest','','绳索',8,12],['哑铃飞鸟','chest','','哑铃',8,12],
['杠铃推举','deltoids','triceps','杠铃',5,8],['哑铃推肩','deltoids','triceps','哑铃',6,8],['器械推肩','deltoids','triceps','器械',6,10],['哑铃侧平举','deltoids','','哑铃',8,12],['侧平举','deltoids','','哑铃',8,12],['绳索侧平举','deltoids','','绳索',8,12],['器械侧平举','deltoids','','器械',8,12],['反向飞鸟','deltoids','upper-back','器械',8,12],['面拉','deltoids','upper-back,trapezius','绳索',10,15],
['三头下压','triceps','','绳索',6,10],['对握把手三头下压','triceps','','绳索',8,12],['过头臂屈伸','triceps','','绳索',8,12],['仰卧臂屈伸','triceps','','杠铃',8,12],['窄距卧推','triceps','chest','杠铃',6,10],
['引体向上','upper-back','biceps','自重',5,10],['高位下拉','upper-back','biceps','器械',6,10],['中等对握高位下拉','upper-back','biceps','器械',6,8],['对握把手高位下拉','upper-back','biceps','器械',6,10],['对握把手单臂下拉','upper-back','biceps','绳索',8,12],['直臂下压','upper-back','','绳索',8,12],['杠铃划船','upper-back','biceps,lower-back','杠铃',6,10],['哑铃单臂划船','upper-back','biceps','哑铃',6,10],['坐姿划船','upper-back','biceps','器械',8,12],['窄握坐姿划船','upper-back','biceps','器械',8,10],['T 杠划船','upper-back','biceps','挂片',6,10],['胸托 T 杠划船','upper-back','biceps','挂片',6,8],['耸肩','trapezius','','哑铃',8,12],['硬拉','lower-back','gluteal,hamstring,trapezius','杠铃',3,6],['山羊挺身','lower-back','gluteal,hamstring','自重',8,15],
['二头弯举','biceps','forearm','哑铃',6,10],['杠铃弯举','biceps','forearm','杠铃',6,10],['哑铃弯举','biceps','forearm','哑铃',8,12],['锤式弯举','biceps','forearm','哑铃',8,12],['绳索弯举','biceps','forearm','绳索',8,12],['器械弯举','biceps','forearm','器械',8,12],
['深蹲','quadriceps','gluteal,adductors','杠铃',5,8],['哈克深蹲','quadriceps','gluteal','挂片',6,8],['腿举','quadriceps','gluteal','挂片',6,10],['45°双腿腿举','quadriceps','gluteal','挂片',6,8],['保加利亚分腿蹲','quadriceps','gluteal','哑铃',6,10],['坐姿腿伸展','quadriceps','','器械',8,10],['罗马尼亚硬拉','hamstring','gluteal,lower-back','杠铃',6,10],['腿弯举','hamstring','','器械',6,10],['坐姿腿弯举','hamstring','','器械',8,12],['臀推','gluteal','hamstring','杠铃',6,10],['外展机','gluteal','','器械',8,12],['内收机','adductors','','器械',8,12],['提踵','calves','','器械',8,12],['坐姿提踵','calves','','挂片',10,15],
['器械卷腹','abs','','器械',6,10],['绳索卷腹','abs','','绳索',8,12],['悬垂举腿','abs','','自重',8,15],['俄罗斯转体','obliques','abs','自重',10,20],['绳索转体','obliques','abs','绳索',8,12]
];
var MUS={chest:'胸大肌','upper-back':'背阔肌和中背',trapezius:'斜方肌','lower-back':'下背',deltoids:'三角肌',biceps:'肱二头肌',triceps:'肱三头肌',forearm:'前臂',quadriceps:'股四头肌',hamstring:'腘绳肌',gluteal:'臀肌',adductors:'内收肌',calves:'小腿',tibialis:'胫骨前肌',abs:'腹直肌',obliques:'腹斜肌',neck:'颈部'};
var GRP={'胸':['chest'],'背':['upper-back','trapezius','lower-back'],'肩':['deltoids'],'手臂':['biceps','triceps','forearm'],'腿':['quadriceps','hamstring','gluteal','adductors','calves','tibialis'],'核心':['abs','obliques']};
var EQS=['杠铃','哑铃','器械','绳索','挂片','自重'];
function grpOfMus(m){ for(var g in GRP) if(GRP[g].indexOf(m)>=0) return g; return ''; }
function libFind(n,custom){
  var c=(custom||[]).filter(function(x){return x.n===n;})[0]; if(c) return c;
  var e=EXLIB.filter(function(x){return x[0]===n;})[0];
  if(e) return {n:e[0],m:e[1],a:e[2]?e[2].split(','):[],eq:e[3],lo:e[4],hi:e[5]};
  return null;
}
// 没见过的动作按名字猜
function guessEx(n,g){
  var m=/直臂|下拉|划船|引体/.test(n)?'upper-back':/硬拉/.test(n)?'lower-back':/卧推|推胸|夹胸|胸/.test(n)?'chest':/推肩|侧平举|飞鸟|肩|推举/.test(n)?'deltoids':/二头|弯举/.test(n)&&!/腿/.test(n)?'biceps':/三头|下压|臂屈伸/.test(n)?'triceps':/腿弯举|腘/.test(n)?'hamstring':/外展|臀/.test(n)?'gluteal':/内收/.test(n)?'adductors':/提踵|小腿/.test(n)?'calves':/蹲|腿/.test(n)?'quadriceps':/腹|平板|核心/.test(n)?'abs':null;
  if(!m) m={'胸':'chest','背':'upper-back','肩':'deltoids','手臂':'biceps','腿':'quadriceps','核心':'abs'}[g]||'chest';
  var eq=/杠铃/.test(n)?'杠铃':/哑铃/.test(n)?'哑铃':/绳索|下压/.test(n)?'绳索':/引体|俯卧撑/.test(n)?'自重':'器械';
  return {n:n,m:m,a:[],eq:eq,lo:8,hi:12};
}
function defStep(eq,w){ return eq==='自重'?null:eq==='哑铃'?((w||0)<10?1:2):eq==='器械'?5:2.5; }
function r2(x){ return Math.round(x*100)/100; }
function e1rm(w,r){ return w*(1+r/30); }
function workSets(sets){ return sets.filter(function(s){ return (s.t==='n'||s.t==='f')&&s.r!=null; }); }
function topW(sets){ var w=null; sets.forEach(function(s){ if(s.w!=null&&(w==null||s.w>w)) w=s.w; }); return w; }
// 做到多少次才加重：最小一档不超过 10% 时是次数上限；超过时，要做到按估算 1RM 换成新重量后仍不低于次数下限
function needReps(p,w,step){
  if(!w||!step||step/w<=.1+1e-9) return p.hi;
  var r=Math.ceil(30*((w+step)/w*(1+p.lo/30)-1)-1e-9);
  return Math.max(p.hi+1,Math.min(r,p.hi+8));
}
// hist：这个动作每次的组 [{w,r,t}]，从旧到新。p：{s,lo,hi,w}
function suggest(hist,p,step){
  var H=hist.map(workSets).filter(function(x){return x.length;}),n=p.s,fill=function(v){ return new Array(n).fill(v); };
  if(!H.length) return {k:'new',w:p.w==null?null:p.w,reps:fill(p.lo),d:0,need:needReps(p,p.w,step)};
  var L=H[H.length-1],W=topW(L),R=L.filter(function(s){return s.w===W||W==null;}).map(function(s){return s.r;}),need=needReps(p,W,step);
  if(W!=null&&step&&R.length>=n&&R.slice(0,n).every(function(r){return r>=need;})){
    var nw=r2(W+step),mn=Math.min.apply(null,R.slice(0,n)),pr=Math.floor(30*(e1rm(W,mn)/nw-1)+1e-9);
    return {k:'up',w:nw,reps:fill(Math.max(p.lo,Math.min(p.hi,pr))),d:r2(nw-W),need:needReps(p,nw,step)};
  }
  var low=function(S){ var w=topW(S),q=S.filter(function(s){return s.w===w||w==null;}); return {w:w,bad:q.filter(function(s){return s.r<p.lo;}).length*2>=q.length&&q.some(function(s){return s.r<p.lo;})}; };
  if(W!=null&&step&&H.length>1){ var a=low(L),b=low(H[H.length-2]);
    if(a.bad&&b.bad&&a.w===b.w){ var dw=Math.min(W-step,Math.floor(W*.9/step+1e-9)*step); if(dw>0) return {k:'down',w:r2(dw),reps:fill(p.hi),d:r2(dw-W),need:needReps(p,dw,step)}; } }
  var T=[],i; for(i=0;i<n;i++) T.push(Math.max(p.lo,Math.min(need,R[i]!=null?R[i]:R[R.length-1])));
  for(i=0;i<n;i++) if(T[i]<need){ T[i]++; break; }
  return {k:'rep',w:W,reps:T,d:0,need:need};
}
function warmups(w,n,eq,step,bar){
  if(!n||!w||eq==='自重') return [];
  var out=[],st=eq==='杠铃'||eq==='挂片'?5:(step||2.5),fl=function(x){ return r2(Math.max(eq==='杠铃'?bar:st,Math.floor(x/st+1e-9)*st)); };
  var P=n===1?[[.6,8]]:n===2?[[.45,10],[.7,5]]:[[.4,10],[.6,5],[.8,3]];
  P.forEach(function(q){ var x=fl(w*q[0]); if(x<w&&(!out.length||out[out.length-1].w<x)) out.push({w:x,r:q[1],t:'w'}); });
  return out;
}
function platesFor(w,bar,set){
  var side=(w-bar)/2,out=[],s=side; if(side<-1e-9) return {ok:false,side:side,list:[],left:side};
  set.slice().sort(function(a,b){return b-a;}).forEach(function(p){ while(s>=p-1e-9){ out.push(p); s=r2(s-p); } });
  return {ok:Math.abs(s)<1e-9,side:side,list:out,left:s};
}
function dropW(w,step){ step=step||2.5; return r2(Math.max(step,Math.floor(w*.8/step+1e-9)*step)); }
function volOf(items){ var v=0; items.forEach(function(it){ it.sets.forEach(function(s){ if(s.t!=='w'&&s.w!=null&&s.r!=null) v+=s.w*s.r; }); }); return Math.round(v); }
function setCount(items){ var c=0; items.forEach(function(it){ c+=workSets(it.sets).length; }); return c; }
// 近 7 天每块肌肉的组数：main 直接练，help 辅助
function weekSets(log,from,to,find){
  var o={}; log.forEach(function(L){ if(L.date<from||L.date>to) return; L.items.forEach(function(it){ var e=find(it.n),c=workSets(it.sets).length; if(!c) return;
    (o[e.m]=o[e.m]||{main:0,help:0}).main+=c; (e.a||[]).forEach(function(a){ (o[a]=o[a]||{main:0,help:0}).help+=c; }); }); });
  return o;
}
function bestOf(hist){ var b={w:null,e:0,set:null}; hist.forEach(function(S){ workSets(S).forEach(function(s){ if(s.w==null) return; if(b.w==null||s.w>b.w) b.w=s.w; var e=e1rm(s.w,s.r); if(s.r>0&&e>b.e+1e-9){ b.e=e; b.set=s; } }); }); return b; }
// Orbit 备份 → 训练数据
function fromOrbit(o){
  var d=o&&o.data?o.data:o,g=d&&d.gym; if(!g||!Array.isArray(g.days)||!Array.isArray(g.log)) return null;
  var num=function(x){ return typeof x==='number'&&isFinite(x)?x:null; };
  return {bw:num(g.bw),next:g.days.length?(num(g.next)||0)%g.days.length:0,
    days:g.days.map(function(x,i){ return {id:String(x.id||'d'+i),name:String(x.name||'').replace(/日$/,''),ex:(x.ex||[]).map(function(e){ return {n:String(e.n),s:num(e.s)||3,lo:num(e.lo)||8,hi:num(e.hi)||12,w:num(e.w),g:e.g}; })}; }),
    log:g.log.map(function(L,i){ return {id:'o'+i+'-'+L.date,date:String(L.date),day:String(L.day||''),name:String(L.name||'').replace(/日$/,''),min:num(L.min),items:(L.items||[]).map(function(it){ return {n:String(it.n),g:it.g,sets:(it.reps||[]).filter(function(r){return num(r)!=null;}).map(function(r){ return {w:num(it.w),r:r,t:'n'}; })}; }).filter(function(it){return it.sets.length;})}; })};
}
if(typeof module!=='undefined') module.exports={EXLIB:EXLIB,libFind:libFind,guessEx:guessEx,defStep:defStep,needReps:needReps,suggest:suggest,warmups:warmups,platesFor:platesFor,dropW:dropW,volOf:volOf,setCount:setCount,weekSets:weekSets,bestOf:bestOf,fromOrbit:fromOrbit,e1rm:e1rm,workSets:workSets,topW:topW,GRP:GRP,MUS:MUS,grpOfMus:grpOfMus};
