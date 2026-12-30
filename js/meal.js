// 饮食规则。不碰界面和存储，可单独测试。
// 只管三样东西：boxes 做好的（按盒），raw 买了还没做的菜，quick 不用做的（水饺、面）。不记日程，也不要求每顿都记
if(typeof module!=='undefined'){ var _r=require('./recipes.js'); var ING=_r.ING,AISLE=_r.AISLE,MEAT=_r.MEAT,HOME=_r.HOME,KIND=_r.KIND,RECIPES=_r.RECIPES,QUICK=_r.QUICK; }
function dishOf(id){ return RECIPES[id]||QUICK[id]||null; }
// ---- 日期 ----
function dt(s){ var p=s.split('-'); return new Date(+p[0],p[1]-1,+p[2],12); }
function ds(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function addD(s,n){ var d=dt(s); d.setDate(d.getDate()+n); return ds(d); }
function diffD(a,b){ return Math.round((dt(b)-dt(a))/864e5); }
function easter(y){ var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1; return ds(new Date(y,mo-1,da,12)); }
// 巴登-符腾堡州法定假日
function holiday(s){ var md=s.slice(5),y=+s.slice(0,4),e=easter(y),mv=[-2,1,39,50,60]; if(['01-01','01-06','05-01','10-03','11-01','12-25','12-26'].indexOf(md)>=0) return true; return mv.some(function(n){return addD(e,n)===s;}); }
function isHol(s,set){ return set&&set.hol===false?false:holiday(s); }
function shopOpen(s,set){ return dt(s).getDay()!==0&&!isHol(s,set); }
function mensaOpen(s,set){ var w=dt(s).getDay(); return w>=1&&w<=5&&!isHol(s,set); }
// ---- 蛋白质 ----
function riceG(set){ return set&&set.riceG||80; }
// 焖饭的米也按“每份米”的设置走
function ingOf(d,set){ var r=dishOf(d); if(!r.pot) return r.ing; var o={}; for(var k in r.ing) o[k]=k==='rw'?riceG(set):r.ing[k]; return o; }
function portP(id,set){ var d=dishOf(id); if(!d) return null; var p=0,g=ingOf(id,set); for(var k in g) p+=ING[k][4]==='g'||ING[k][4]==='ml'?g[k]*ING[k][3]/100:g[k]*ING[k][3]; if(RECIPES[id]&&!d.pot) p+=riceG(set)*.0725; return Math.round(p); }
// ---- 选菜 ----
function lastEat(id,past){ for(var i=past.length-1;i>=0;i--) if(past[i].d===id) return past[i].at; return ''; }
function byOld(ids,past,seed){ var h=function(k){ var x=seed; for(var i=0;i<k.length;i++) x=(x*31+k.charCodeAt(i))%9973; return x; }; return ids.slice().sort(function(a,b){ var x=lastEat(a,past),y=lastEat(b,past); return x<y?-1:x>y?1:h(a)-h(b); }); }
// 前两道用鲜肉，买完两天内做掉；后面的全用冷冻和耐放的，什么时候做都行，也不用化冻
function slotFit(i,left,D){ return function(r){ return r.s===(i<2?'A':'B')&&(i===0&&left===3?r.q===3:true)&&(!D.length||r.v!==RECIPES[D[D.length-1]].v); }; }
// 最久没吃的两道里，挑要多买的东西最少的
function fewNew(L,D){ if(!D.length) return L[0]; var h={}; D.forEach(function(d){ for(var k in RECIPES[d].ing) h[k]=1; }); var c=function(d){ return Object.keys(RECIPES[d].ing).filter(function(k){return !h[k]&&HOME.indexOf(k)<0&&k!=='ei';}).length; }; return L.slice(0,2).reduce(function(a,b){return c(b)<c(a)?b:a;}); }
// 吃 n 天要多少：每天两顿，减去食堂和家里已有的
function needs(n,set,home){ var m=Math.round((set&&set.mensa!=null?set.mensa:3)*n/7),need=Math.max(2,2*n-m-(home||0)),q=need>=6?Math.min(4,Math.round(need*.22)):need>=4?1:0; return {need:need,q:q,p:need-q}; }
// 应急的每次只配两三种，清单不会变长；每次买菜换一组
var QSEQ=[['dump','nood','dump','rice','nood'],['dump','ram','dump','rice','ram'],['dump','tnood','dump','rice','tnood'],['cake','nood','cake','rice','nood'],['dump','tuna','dump','nood','tuna']];
function menuFor(n,set,home,past,seed,keep){
  var w=needs(n,set,home),D=[],sum=0,i=0; (keep||[]).forEach(function(d){ if(sum<w.p&&RECIPES[d]){ D.push(d); sum+=RECIPES[d].q; } });
  while(w.p-sum>1&&D.length<8){ var f=slotFit(D.length,w.p-sum,D),all=Object.keys(RECIPES).filter(function(k){return D.indexOf(k)<0;}),c=all.filter(function(k){return f(RECIPES[k]);}); var nk=c.filter(function(k){return !KIND[k]||!D.some(function(x){return KIND[x]===KIND[k];});}); if(nk.length) c=nk; if(!c.length) c=all; var d=fewNew(byOld(c,past||[],seed+D.length*7),D); D.push(d); sum+=RECIPES[d].q; if(++i>12) break; }
  return {d:D,q:QSEQ[Math.abs(seed||0)%QSEQ.length].slice(0,Math.min(5,Math.max(0,w.need-sum)))};
}
// ---- 清单 ----
function has(have,k){ var v=have&&have[k]; return v==null?HOME.indexOf(k)>=0:!!v; }
function homeList(have){ return Object.keys(ING).filter(function(k){return has(have,k);}); }
function shopList(b,set,have){
  var a={},fz={},use={},add=function(id,o,m,sea){ for(var k in o){ a[k]=(a[k]||0)+o[k]*m; (use[k]=use[k]||[]).push(id); } sea.forEach(function(s){ a[s]=Math.max(a[s]||0,1); (use[s]=use[s]||[]).push(id); }); };
  b.d.forEach(function(id,i){ var r=RECIPES[id]; add(id,ingOf(id,set),r.q,r.sea); if(i>1) for(var k in r.ing) if(MEAT.indexOf(k)>=0&&ING[k][2]!=='冷冻') fz[k]=(fz[k]||0)+r.ing[k]*r.q; });
  b.q.forEach(function(id){ add(id,QUICK[id].ing,1,QUICK[id].sea); });
  if(!set||set.brk!==false){ a.ei=(a.ei||0)+2*b.n; a.mil=(a.mil||0)+300*b.n; a.bro=Math.ceil(b.n/8); }
  var n=b.d.reduce(function(x,id){return x+(RECIPES[id].pot?0:RECIPES[id].q);},0)*riceG(set); if(n){ if(set&&set.rice==='w') a.rw=(a.rw||0)+n; else{ a.rb=n/2; a.rw=(a.rw||0)+n/2; } }
  return Object.keys(a).filter(function(k){return !has(have,k);}).map(function(k){ var g=ING[k],q=Math.ceil(a[k]/g[5]-1e-9)*g[5],u=(use[k]||[]).filter(function(x,i,z){return z.indexOf(x)===i;}); return {id:k,n:g[0],de:g[1],a:g[2],q:q,u:g[4],need:Math.round(a[k]),fz:fz[k]?Math.round(fz[k]):0,use:u,alt:g[6]}; })
    .sort(function(x,y){ return AISLE.indexOf(x.a)-AISLE.indexOf(y.a)||Object.keys(ING).indexOf(x.id)-Object.keys(ING).indexOf(y.id); });
}
function amt(q,u){ return !u?'':u==='ml'?(q/1000)+' L':u==='g'?(q>=1000?Math.round(q/10)/100+' kg':q+' g'):q+' '+u; }
function qtxt(x){ return amt(x.q,x.u); }
// 买完：菜进“还没做”，后做的那几道肉先冷冻
function toRaw(b,t,mk){ return b.d.map(function(d,i){ var m=Object.keys(RECIPES[d].ing).some(function(k){return MEAT.indexOf(k)>=0;}); return {i:mk(i),d:d,p:RECIPES[d].q,at:t,by:addD(t,m&&i<2?1:m?30:14),fz:m&&i>1,th:null}; }); }
// ---- 家里有什么 ----
function boxesOk(F,t){ return F.stock.filter(function(s){return s.f||s.x>=t;}).sort(function(a,b){return (a.f-b.f)||(a.x<b.x?-1:a.x>b.x?1:0);}); }
function rawSorted(F){ return F.raw.slice().sort(function(a,b){ return a.by<b.by?-1:a.by>b.by?1:0; }); }
function portions(F,t){ var n=boxesOk(F,t).length; F.raw.forEach(function(r){n+=r.p;}); for(var k in F.quick) n+=F.quick[k]||0; return n; }
function coverTo(F,t,set){ var n=portions(F,t); return n?addD(t,Math.max(0,Math.ceil(n/(2-(set&&set.mensa!=null?set.mensa:3)/7)-1e-9)-1)):null; }
// 下一顿：先吃做好的，再做买好的，再是冷冻的、水饺，都没有就该买菜了
function nextUp(F,t){ var B=boxesOk(F,t),fresh=B.filter(function(s){return !s.f;}); if(fresh.length) return {k:'box',d:fresh[0].d,s:fresh[0]}; var R=rawSorted(F); if(R.length) return {k:'raw',d:R[0].d,r:R[0]}; if(B.length) return {k:'box',d:B[0].d,s:B[0]}; for(var k in F.quick) if(F.quick[k]>0) return {k:'quick',d:k}; return {k:'buy'}; }
// 要提醒的事，一次只说一件
function alertOf(F,t){
  var u=nextUp(F,t),B=boxesOk(F,t).filter(function(s){return !s.f;}),R=rawSorted(F),i;
  for(i=0;i<=3;i++){ var d=addD(t,i),c=B.filter(function(s){return s.x<=d;}); if(c.length>2*(i+1)) return {k:'freeze',s:c.slice(2*(i+1))}; }
  if(u.k==='box'&&R.length&&!R[0].fz&&R[0].by<=t) return {k:'cook',r:R[0]};
  if(R.length&&R[0].fz&&!R[0].th&&B.length<=1) return {k:'thaw',r:R[0]};
  return null;
}
function meatOf(d){ return Object.keys(RECIPES[d].ing).filter(function(k){return MEAT.indexOf(k)>=0;}).map(function(k){return ING[k][0];}).join('、'); }
// ---- 做法 ----
function fillT(t,ing,p){ return t.replace(/\{(\w+)\}/g,function(_,k){ return '['+amt(Math.round(ing[k]*p),ING[k][4])+']'; }); }
// 步骤 [{t 一句话, m 计时, mid 中途提醒}]。米饭不在锅里一起煮的，第一步先按下电饭煲；肉还冻着的，先解冻
function stepsOf(d,p,set,frozen){ var r=dishOf(d),q=p||r.q,o=[],g=q*riceG(set),w=set&&set.rice==='w'; if(frozen) o.push({t:meatOf(d)+'用微波炉解冻，解冻后立即下锅'});
  if(RECIPES[d]&&!r.pot) o.push({t:'用电饭煲煮饭：'+(w?'大米 ['+g+' g]':'糙米、大米各 ['+g/2+' g]'),m:w?35:60,rice:1}); r.st.forEach(function(s){ o.push({t:fillT(s[0],ingOf(d,set),q),m:s[1]||0,mid:s[2]||''}); }); return o; }
function totalOf(d,set){ var r=dishOf(d),s=r.m,rice=0; r.st.forEach(function(x){s+=x[1]||0;}); if(RECIPES[d]&&!r.pot) rice=(set&&set.rice==='w'?35:60)+2; return Math.max(s,rice); }
// ---- 旧版数据（固定 8 天一轮）转换 ----
function foodFix(f){
  if(!f||f.v===2) return f; var c=f.cyc,o={v:2,stock:(f.stock||[]).filter(function(s){return RECIPES[s.d];}),raw:[],quick:f.quick||{},have:f.have||{},buy:null,past:f.past||[],cook:null,n:7};
  if(c&&c.bought) c.d.forEach(function(d,i){ if(!RECIPES[d]||(i<2?c.doneA:c.doneB)) return; o.raw.push({i:'m'+i+d,d:d,p:RECIPES[d].q,at:c.start,by:i<2?addD(c.start,1):c.cookB,fz:i>1&&!!meatOf(d),th:null}); });
  for(var k in o.have) if(!ING[k]) delete o.have[k]; for(k in o.quick) if(!QUICK[k]) delete o.quick[k];
  return o;
}
if(typeof module!=='undefined') module.exports={ING:ING,RECIPES:RECIPES,QUICK:QUICK,MEAT:MEAT,needs:needs,menuFor:menuFor,shopList:shopList,has:has,homeList:homeList,toRaw:toRaw,nextUp:nextUp,alertOf:alertOf,portions:portions,coverTo:coverTo,stepsOf:stepsOf,totalOf:totalOf,portP:portP,foodFix:foodFix,holiday:holiday,shopOpen:shopOpen,mensaOpen:mensaOpen,addD:addD,diffD:diffD,dt:dt,qtxt:qtxt,dishOf:dishOf,easter:easter};
