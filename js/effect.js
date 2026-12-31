// 锻炼效果和目标的规则。不碰界面和存储，可单独测试。
if(typeof module!=='undefined'){ var _t=require('./train.js'),_m=require('./meal.js'); var workSets=_t.workSets,e1rm=_t.e1rm,topW=_t.topW,setCount=_t.setCount,volOf=_t.volOf,GRP=_t.GRP,addD=_m.addD,diffD=_m.diffD,dt=_m.dt; }
// 有氧项目和 MET，来自 2024 Adult Compendium of Physical Activities
var CARDIO=[['快走',4.8],['爬坡走',5.3],['慢跑',7.5],['跑步',9.3],['健身车',6.8],['动感单车',9],['骑车',6.8],['椭圆机',5],['划船机',5],['楼梯机',9.3],['跳绳',11],['游泳',5.8],['羽毛球',5.5],['徒步',5.3]];
var MET_LIFT=[3.5,6]; // 同一来源：多动作每组 8–15 次 3.5；高强度健美式 6.0
function kcalLift(bw,min){ return bw&&min?[Math.round(MET_LIFT[0]*bw*min/60),Math.round(MET_LIFT[1]*bw*min/60)]:null; }
function kcalCardio(bw,met,min){ return bw&&min?Math.round(met*bw*min/60):null; }
function bwAt(bws,d){ var w=null; bws.forEach(function(b){ if(b.d<=d||w==null) w=b.w; }); return w; }
function endOf(L){ if(L.end) return L.end; var d=dt(L.date); d.setHours(18,0,0,0); return d.getTime(); }
// 恢复：直接练 n 组要 24+4n 小时（最多 72），顺带练 n 组要 12+3n 小时（最多 36）
function recovery(log,now,find){
  var o={}; log.forEach(function(L){ var t=(now-endOf(L))/36e5; if(t<0) t=0; if(t>96) return; var c={}; L.items.forEach(function(it){ var e=find(it.n),n=workSets(it.sets).length; if(!n) return; (c[e.m]=c[e.m]||[0,0])[0]+=n; (e.a||[]).forEach(function(a){ (c[a]=c[a]||[0,0])[1]+=n; }); });
    for(var m in c){ var T=c[m][0]?Math.min(72,24+4*c[m][0]+c[m][1]):Math.min(36,12+3*c[m][1]),p=Math.min(1,t/T),left=Math.max(0,T-t); if(!o[m]||left>o[m].left) o[m]={p:p,left:left}; } });
  return o;
}
function bestE(sets){ var e=0; workSets(sets).forEach(function(s){ if(s.w!=null&&s.r>0) e=Math.max(e,e1rm(s.w,s.r)); }); return e; }
function serieE(log,n){ var o=[]; log.forEach(function(L){ L.items.forEach(function(it){ if(it.n!==n) return; var e=bestE(it.sets); if(e) o.push({d:L.date,e:e}); }); }); return o; }
// 一个动作比 4 周前变了多少：近 14 天最好，对比 21–42 天前最好；历史不够长就对比最早一次，至少隔 14 天
function exGain(log,n,today){
  var S=serieE(log,n),now=0,old=0; S.forEach(function(x){ var a=diffD(x.d,today); if(a<=14) now=Math.max(now,x.e); if(a>=21&&a<=42) old=Math.max(old,x.e); });
  if(!old&&S.length&&diffD(S[0].d,today)>=14&&diffD(S[0].d,today)<=42) old=S[0].e; return now&&old?now/old-1:null;
}
function grpOf(m){ for(var g in GRP) if(GRP[g].indexOf(m)>=0) return g; return ''; }
// 每个部位的力量变化：这个部位各动作变化的平均
function strength(log,today,find){
  var ns={},g={},k; log.forEach(function(L){ if(diffD(L.date,today)<=42) L.items.forEach(function(it){ ns[it.n]=1; }); });
  Object.keys(ns).forEach(function(n){ var q=exGain(log,n,today); if(q==null) return; k=grpOf(find(n).m); if(k) (g[k]=g[k]||[]).push(q); });
  var o={}; for(k in g) o[k]=g[k].reduce(function(a,b){return a+b;},0)/g[k].length; return o;
}
// 照现在的计划，每个部位一周练几组
// 这次主要练哪里，最多两个字：组数最多的部位，第二多的够它一半也写上。q 是 [[肌肉, 组数]]
var GS={'手臂':'臂','核心':'腹'};
function partsOf(q){ var c={},K; q.forEach(function(x){ var g=grpOf(x[0]); if(g&&x[1]) c[g]=(c[g]||0)+x[1]; }); K=Object.keys(GRP).filter(function(g){return c[g];}).sort(function(a,b){return c[b]-c[a];}); return K.slice(0,K[1]&&c[K[1]]>=c[K[0]]/2?2:1).map(function(g){return GS[g]||g;}).join(''); }
function planWeek(days,gap,find){ var o={},g; for(g in GRP) o[g]=0; if(!days.length) return o; days.forEach(function(d){ d.ex.forEach(function(p){ g=grpOf(find(p.n).m); if(g) o[g]+=p.s; }); }); for(g in o) o[g]=o[g]*7/(days.length*gap); return o; }
// 一个训练日的肌肉恢复了多少，按组数加权
function ready(day,rec,find){ var a=0,b=0; day.ex.forEach(function(p){ var m=find(p.n).m,r=rec[m]; a+=p.s*(r?r.p:1); b+=p.s; }); return b?a/b:null; }
function wkGoal(S){ return S.goal.wk||{1:6,2:3,3:2}[S.set.gap]||3; }
function setGoal(S,g){ return S.goal.gs[g]||10; }
function slope(P){ var n=P.length,mx=0,my=0,a=0,b=0; if(n<2) return 0; P.forEach(function(p){mx+=p[0]/n;my+=p[1]/n;}); P.forEach(function(p){a+=(p[0]-mx)*(p[1]-my);b+=(p[0]-mx)*(p[0]-mx);}); return b?a/b:0; }
// 动作目标：{n,w,r,s 开始时的估算 1RM,d 开始日期}
function liftGoal(g,log,today){
  var S=serieE(log,g.n),T=e1rm(g.w,g.r),cur=0,hit=false; S.slice(-3).forEach(function(x){cur=Math.max(cur,x.e);}); log.forEach(function(L){ if(L.date<g.d) return; L.items.forEach(function(it){ if(it.n===g.n) workSets(it.sets).forEach(function(s){ if(s.w>=g.w&&s.r>=g.r) hit=true; }); }); });
  var s0=g.s||0,p=hit?1:T>s0?Math.max(0,Math.min(.99,(cur-s0)/(T-s0))):0,R=S.filter(function(x){return diffD(x.d,today)<=56;}).map(function(x){return [diffD('2020-01-01',x.d),x.e];}),eta=null;
  if(!hit&&R.length>=4&&R[R.length-1][0]-R[0][0]>=14){ var k=slope(R); if(k>0){ var d=Math.ceil((T-cur)/k); if(d<=365) eta=addD(today,Math.max(1,d)); } }
  return {cur:cur,T:T,p:p,hit:hit,eta:eta};
}
function weightTrend(bws,today){ var P=bws.filter(function(b){return diffD(b.d,today)<=28;}).map(function(b){return [diffD('2020-01-01',b.d),b.w];}); return P.length>=3&&P[P.length-1][0]-P[0][0]>=7?slope(P)*7:null; }
// 每周体重变化的建议范围（体重的百分比）
var RATE={'增肌':[.25,.5],'减脂':[-1,-.5],'保持':[-.25,.25]};
// 每天蛋白质 g/kg。减脂按去脂体重 2.3–3.1，以体脂 15% 折算
var PROT={'增肌':[1.6,2.2],'减脂':[2,2.6],'保持':[1.4,2]};
var RICE={'增肌':100,'保持':80,'减脂':60};
function rateBand(kind,bw){ var r=RATE[kind]; return r&&bw?[r[0]*bw/100,r[1]*bw/100]:null; }
function monday(d){ return addD(d,-((dt(d).getDay()+6)%7)); }
function weekStat(log,cardio,mon,bws){ var e=addD(mon,6),o={n:0,sets:0,vol:0,min:0,kcal:0,car:0,days:{}}; log.forEach(function(L){ if(L.date<mon||L.date>e) return; o.n++; o.sets+=setCount(L.items); o.vol+=volOf(L.items); o.min+=L.min||0; o.days[L.date]=1; var k=kcalLift(bwAt(bws,L.date),L.min); if(k) o.kcal+=(k[0]+k[1])/2; }); cardio.forEach(function(c){ if(c.d<mon||c.d>e) return; o.car+=c.min; o.kcal+=kcalCardio(bwAt(bws,c.d),c.met,c.min)||0; }); o.kcal=Math.round(o.kcal); return o; }
function streak(log,today,goal){ var m=monday(today),c=0,n=function(x){ var e=addD(x,6); return log.filter(function(L){return L.date>=x&&L.date<=e;}).length; }; if(n(m)>=goal) c++; for(var w=addD(m,-7);n(w)>=goal&&c<520;w=addD(w,-7)) c++; return c; }
// 连续几次没有进步
function stuck(log,n){ var S=serieE(log,n); if(S.length<5) return 0; var best=0,at=0; S.forEach(function(x,i){ if(x.e>best+.01){ best=x.e; at=i; } }); var k=S.length-1-at; return k>=4&&diffD(S[at].d,S[S.length-1].d)>=14?k:0; }
// 建议：每条都有一个能直接做的操作，显示在对应的页面里；点掉以后 14 天不再提
function hints(S,t,find,stepOf){
  var o=[],g=S.goal,L=S.bw[S.bw.length-1],k,ok=function(h){ var d=S.hint[h.id]; if(!d||diffD(d,t)>=14) o.push(h); };
  if(g.wt){ if(!L||diffD(L.d,t)>=8) ok({id:'bw',t:L?diffD(L.d,t)+' 天未记录体重':'尚未记录体重',lb:'记录体重',a:'bw'});
    else{ var r=weightTrend(S.bw,t),b=rateBand(g.wt.k,L.w),q=S.set.riceG,sg=function(x){ return (x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(1); }; if(r!=null&&(r>b[1]+.1||r<b[0]-.1)){ var n=r>b[1]?Math.max(40,q-20):Math.min(140,q+20); if(n!==q) ok({id:'rate',t:'体重每周 '+sg(r)+' kg，建议 '+sg(b[0])+' 到 '+sg(b[1]),lb:'每份米 '+q+' → '+n+' g',a:'rice:'+n}); } } }
  S.days.forEach(function(d){ d.ex.forEach(function(p){ if(p.fx) return; var c=stuck(S.log,p.n); if(!c) return; var w=null; S.log.forEach(function(x){ x.items.forEach(function(it){ if(it.n===p.n) w=topW(workSets(it.sets)); }); }); var st=stepOf(p.n,w); if(w==null||!st) return; var v=Math.floor(w*.9/st+1e-9)*st; if(v>0&&v<w&&!o.some(function(h){return h.id==='st:'+p.n;})) ok({id:'st:'+p.n,t:'连续 '+c+' 次无进步',lb:'减至 '+Math.round(v*100)/100+' kg',a:'deload:'+encodeURIComponent(p.n)+':'+v}); }); });
  var P=planWeek(S.days,S.set.gap,find); if(S.days.length) for(k in GRP) if(P[k]<setGoal(S,k)*.8) ok({id:'lo:'+k,t:k+'每周约 '+Math.round(P[k])+' 组，目标 '+setGoal(S,k),lb:'添加动作',a:'addFor:'+encodeURIComponent(k)});
  return o;
}
if(typeof module!=='undefined') module.exports={partsOf:partsOf,exGain:exGain,planWeek:planWeek,ready:ready,hints:hints,wkGoal:wkGoal,setGoal:setGoal,serieE:serieE,CARDIO:CARDIO,kcalLift:kcalLift,kcalCardio:kcalCardio,bwAt:bwAt,recovery:recovery,strength:strength,liftGoal:liftGoal,weightTrend:weightTrend,rateBand:rateBand,weekStat:weekStat,streak:streak,stuck:stuck,monday:monday,slope:slope,PROT:PROT,RICE:RICE};
