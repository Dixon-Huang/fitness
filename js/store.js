// 数据：先存本机；在 Claude 里打开时再同步一份到自己的私有空间
var KEY='jili-v1';
function blank(){ return {v:1,rev:0,days:[],next:0,log:[],run:null,bw:[],ex:{},custom:[],cardio:[],body:[],goal:{wk:null,wt:null,lifts:[],gs:{}},hint:{},set:{gap:2,riceG:80,plates:[25,20,15,10,5,2.5,1.25],sound:true,brk:true,rice:'b',hob:1,hol:true,mensa:3},food:{v:2,stock:[],raw:[],quick:{},have:{},buy:null,past:[],cook:null,n:7},lastBackup:null}; }
function fix(s){ var b=blank(),k; if(!s||typeof s!=='object'||!Array.isArray(s.days)||!Array.isArray(s.log)) return null; for(k in b) if(s[k]===undefined) s[k]=b[k]; for(k in b.set) if(s.set[k]===undefined) s.set[k]=b.set[k]; s.food=foodFix(s.food); for(k in b.food) if(s.food[k]===undefined) s.food[k]=b.food[k]; for(k in b.goal) if(s.goal[k]===undefined) s.goal[k]=b.goal[k]; return s; }
var S=blank(); try{ S=fix(JSON.parse(localStorage.getItem(KEY)))||S; }catch(e){}
var Cloud={db:null,base:'',sent:{},t:null,busy:false,again:false};
function saveLocal(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function save(){ S.rev++; saveLocal(); if(Cloud.db){ clearTimeout(Cloud.t); Cloud.t=setTimeout(cloudPush,1200); } }
function cloudDocs(){ var o={},m={},k; for(k in S) if(k!=='log') m[k]=S[k]; o.main=JSON.stringify(m); S.log.forEach(function(L){ var q='log-'+L.date.slice(0,7); (o[q]=o[q]||[]).push(L); }); for(k in o) if(Array.isArray(o[k])) o[k]=JSON.stringify(o[k]); return o; }
async function cloudPush(){
  if(!Cloud.db) return; if(Cloud.busy){ Cloud.again=true; return; } Cloud.busy=true;
  try{ var o=cloudDocs(),k; for(k in Cloud.sent) if(!(k in o)) o[k]='[]';
    var ks=Object.keys(o).filter(function(x){return o[x]!==Cloud.sent[x];}).sort(function(a,b){return (a==='main')-(b==='main');});
    for(var i=0;i<ks.length;i++){ await Cloud.db.doc(Cloud.base+ks[i]).set({j:o[ks[i]],rev:S.rev}); Cloud.sent[ks[i]]=o[ks[i]]; } }catch(e){}
  Cloud.busy=false; if(Cloud.again){ Cloud.again=false; cloudPush(); }
}
async function cloudInit(done){
  if(!window.claude||!window.claude.use) return;
  try{
    var db=await window.claude.use('db'),us=await window.claude.use('user'); if(!db||!us) return;
    var id=await us.id(); if(!id) return; var base='data/users/'+id+'/',snap=await db.collection('data/users/'+id).get(); if(snap.metadata&&snap.metadata.fromCache) return;
    var got={}; snap.docs.forEach(function(d){ var x=d.data(); if(x&&typeof x.j==='string') got[d.id]=x.j; });
    Cloud.db=db; Cloud.base=base; Cloud.sent=got;
    if(got.main){ var r=JSON.parse(got.main),log=[]; Object.keys(got).sort().forEach(function(k){ if(k.indexOf('log-')===0) log=log.concat(JSON.parse(got[k])); }); r.log=log.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0;}); r=fix(r);
      if(r&&r.rev>S.rev){ S=r; saveLocal(); done(); } }
    cloudPush();
  }catch(e){}
}
// ---- 常用查询 ----
function today(){ return ds(new Date()); }
function esc(x){ return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function find(n){ var e=libFind(n,S.custom); if(e) return e; var g=null; S.days.forEach(function(d){ d.ex.forEach(function(x){ if(x.n===n&&x.g) g=x.g; }); }); return guessEx(n,g); }
function exSet(n){ return S.ex[n]||{}; }
function stepOf(n,w){ var e=find(n),c=exSet(n).step; return c!=null?c:defStep(e.eq,w); }
function barOf(n){ var e=find(n),c=exSet(n).bar; return c!=null?c:e.eq==='杠铃'?20:0; }
function restOf(n){ var e=find(n),c=exSet(n).rest; return c!=null?c:e.a&&e.a.length&&e.a[0]!=='forearm'?(e.hi<=8?150:120):90; }
function histOf(n,before){ var o=[]; S.log.forEach(function(L){ if(before&&L.id===before) return; L.items.forEach(function(it){ if(it.n===n) o.push(it.sets); }); }); return o; }
function datesOf(n){ var o=[]; S.log.forEach(function(L){ L.items.forEach(function(it){ if(it.n===n&&workSets(it.sets).length) o.push({date:L.date,sets:it.sets}); }); }); return o; }
function sugOf(p){ var h=histOf(p.n),W=null,last=h.length?topW(workSets(h[h.length-1])):null; W=last!=null?last:p.w; if(p.fx&&p.fx.n===h.length){ var st=stepOf(p.n,p.fx.w); return {k:'down',w:p.fx.w,reps:new Array(p.s).fill(p.hi),d:r2(p.fx.w-(W||0)),need:needReps(p,p.fx.w,st)}; } return suggest(h,p,stepOf(p.n,W)); }
function dayById(id){ return S.days.filter(function(d){return d.id===id;})[0]; }
function lastLog(){ return S.log[S.log.length-1]; }
function restDay(){ var L=lastLog(); if(!L) return ''; var d=diffD(L.date,today()); return d===0?'done':d<S.set.gap?'rest':''; }
// 从下次训练起，按顺序和“隔几天练一次”往后排：日期 → 训练日。提前练、晚练，后面自动顺延
function planMap(to){ var o={},L=lastLog(),i=S.next,t=today(),d; if(!S.days.length) return o; if(S.run&&dayById(S.run.day)){ o[t]=dayById(S.run.day); i=S.days.indexOf(o[t])+1; d=addD(t,S.set.gap); } else{ d=L?addD(L.date,S.set.gap):t; if(d<t) d=t; }
  for(;d<=to;d=addD(d,S.set.gap)){ o[d]=S.days[i%S.days.length]; i++; } return o; }
// 最近一次测了体脂的记录
function fatNow(){ for(var i=S.bw.length-1;i>=0;i--) if(S.bw[i].f) return S.bw[i]; return null; }
function lean(e){ return e.w*(1-e.f/100); }
function bwNow(){ var b=S.bw[S.bw.length-1]; return b?b.w:null; }
function wt(w){ return w==null?'—':String(r2(w)); }
