// 界面骨架：导航、弹层、提示、计时
var nav={tab:'today',stack:[]},ui={side:null,day:null,q:'',g:'',eq:'',exn:null},A={},V={},anim=false,shField=null;
function svgI(p){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'; }
var I={back:svgI('<path d="M15 5l-7 7 7 7"/>'),down:svgI('<path d="M5 9l7 7 7-7"/>'),up:svgI('<path d="M5 15l7-7 7 7"/>'),edit:svgI('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),gear:svgI('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>'),plus:svgI('<path d="M12 5v14M5 12h14"/>'),list:svgI('<path d="M4 7h16M4 12h16M4 17h10"/>'),link:svgI('<path d="M9 7v10M15 7v10M9 12h6"/>'),run:svgI('<circle cx="15" cy="4.5" r="1.9"/><path d="M6 11l4-3.5 4 1.5-2.5 5 4 3-1 4.5M11.5 14l-2 3.5H5M14 9l2 2.5h3"/>'),aim:svgI('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>'),book:svgI('<path d="M12 6.500C10 5 7 4.500 3.500 4.800V18.500C7 18.200 10 18.700 12 20.200C14 18.700 17 18.200 20.500 18.500V4.800C17 4.500 14 5 12 6.500zM12 6.500V20"/>'),dots:svgI('<circle cx="6" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="18" cy="12" r="1.400"/>'),scale:svgI('<rect x="3" y="4" width="18" height="17" rx="4.500"/><path d="M7 12.500a5 5 0 0 1 10 0z"/><path d="M12 12.300l1.900-2.500"/>'),go:svgI('<path d="M9 5l7 7-7 7"/>'),box:svgI('<path d="M5 9h14l-1.5 10h-11zM4 5h16v4H4z"/>')};
function ib(a,ic,lb,dis){ return '<button class="ic" data-a="'+a+'" aria-label="'+lb+'"'+(dis?' disabled':'')+'>'+I[ic]+'</button>'; }
function hd(t,right,left){ return '<div class="hd">'+(left===''?'':left||ib('back','back','返回'))+'<h1>'+esc(t)+'</h1>'+(right||'')+'</div>'; }
var TABS=[['today','训练'],['food','饮食'],['prog','进步']],lastTab=0;
function tabIx(){ for(var i=0;i<3;i++) if(TABS[i][0]===nav.tab) return i; return 0; }
function tabsH(mv){ var i=tabIx(); return '<nav class="tabs"><u style="--a:'+(mv?lastTab:i)+';--b:'+i+'"></u>'+TABS.map(function(x){ return '<button class="'+(nav.tab===x[0]?'on':'')+'" data-a="tab:'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</nav>'; }
function top_(){ return nav.stack[nav.stack.length-1]; }
var lastKey='',lastDeep=0,lastDay='',seen={},scrM={};
// 换页时旧页淡出、新页淡入，中间不断开。kd：pu 进一层，po 退一层，ta 换标签，dl/dr/dy 换训练日，sw 换动作，sp 换内容，cm 换月份
function render(){
  var t=top_(),k=t?t.p+':'+(t.a||''):'tab-'+nav.tab,ap=document.getElementById('app'),old=ap.firstElementChild,sc=ap.querySelector('.scroll'),y0=sc?sc.scrollTop:0,sx=ap.querySelector('.sets'),x=sx&&k===lastKey?sx.scrollLeft:0;
  var nw=k!==lastKey,dp=nav.stack.length,ti=tabIx(),m=/\b(dl|dr|dy|sw|sp|cm)\b/.exec(fx),kd=nw?(!old?'ta':anim?'pu':dp<lastDeep?'po':'ta'):m?m[1]:'',en=nw||/\ben\b/.test(fx),sk=k+(k==='tab-today'?curDay_():k==='tab-prog'||k==='mus:'?S.log.length:''),dw=en&&!seen[sk],y=nw?(kd==='pu'?0:scrM[k]||0):y0;
  if(nw&&lastKey) scrM[lastKey]=y0; if(en) seen[sk]=1;
  var from=nw?dishRects(old,kd==='pu'):null; if(kd) leave(old,kd,y0); else if(old) old.remove();
  ap.innerHTML='<div class="view">'+(t?V[t.p](t.a):V[nav.tab]()+tabsH(kd==='ta'))+'</div>'; anim=false; var v=ap.firstElementChild;
  sc=v.querySelector('.scroll'); if(sc) sc.scrollTop=y; sx=v.querySelector('.sets'); if(sx){ sx.scrollLeft=x; var c=sx.querySelector('.cur'); if(c&&(c.offsetLeft<sx.scrollLeft||c.offsetLeft+60>sx.scrollLeft+sx.clientWidth)) sx.scrollLeft=c.offsetLeft-80; }
  if(from&&morph(from,v)) dw=false; v.className='view '+(nw?'':fx.replace(/\ben\b/,''))+(nw?kd:'')+(dw?' dw':'');
  lastKey=k; lastDeep=dp; lastDay=today(); if(!dp) lastTab=ti; var f=V[(t?t.p:nav.tab)+'After']; if(f) f(t&&t.a,en,dw); tick(); fxAfter(dw);
}
function curDay_(){ return S.days.length&&typeof curDay==='function'?curDay().id:''; }
function push(p,a){ document.getElementById('toast').classList.remove('on'); nav.stack.push({p:p,a:a}); anim=true; render(); }
function pop(){ nav.stack.pop(); render(); }
A.back=function(){ pop(); };
A.tab=function(t){ nav.tab=t; nav.stack=[]; ui.side=null; ui.day=null; render(); };
A.push=function(p,a){ push(p,a); };
// ---- 弹层 ----
var shCb=null;
function sheet(h,cb){ var s=document.getElementById('sheet'),re=!s.hidden; s.innerHTML='<div class="bx'+(re?' re':'')+'" role="dialog" aria-modal="true">'+h+'</div>'; s.hidden=false; shCb=cb||null; runBars(s); }
function closeSheet(){ var s=document.getElementById('sheet'); if(document.activeElement&&s.contains(document.activeElement)) document.activeElement.blur(); if(!s.hidden) ghost(s.firstChild); s.hidden=true; s.innerHTML=''; shCb=null; }
function vals(){ var o={}; document.querySelectorAll('#sheet input').forEach(function(i){ o[i.id]=i.value; }); return o; }
function numv(x){ var v=parseFloat(String(x==null?'':x).replace(',','.')); return isFinite(v)?v:null; }
A.ok=function(a){ var v=vals(),cb=shCb; if(cb&&cb(a||'ok',v)===false) return; closeSheet(); };
A.close=function(){ closeSheet(); };
function ask(t,yes,cb,p){ sheet('<h3>'+t+'</h3>'+(p?'<p>'+p+'</p>':'')+'<button class="btn pri" data-a="ok">'+yes+'</button><button class="btn line" data-a="close">取消</button>',function(){ cb(); }); }
var toT=null,toUndo=null;
function toast(t,undo){ var e=document.getElementById('toast'); e.innerHTML='<span>'+esc(t)+'</span>'+(undo?'<button data-a="undo">撤销</button>':''); toUndo=undo||null; e.classList.add('on'); clearTimeout(toT); toT=setTimeout(function(){ e.classList.remove('on'); },undo?5000:2000); }
A.undo=function(){ if(toUndo) toUndo(); toUndo=null; document.getElementById('toast').classList.remove('on'); };
// ---- 点击 ----
document.addEventListener('click',function(ev){
  audioOn(); var b=ev.target.closest&&ev.target.closest('[data-a]'); tapEl=b;
  if(!b){ if(ev.target.id==='sheet') closeSheet(); return; } if(b.disabled) return;
  var p=b.getAttribute('data-a').split(':'),f=A[p[0]]; if(f){ ev.preventDefault(); f.apply(null,p.slice(1).map(decodeURIComponent)); }
});
document.addEventListener('input',function(ev){ var f=ev.target.getAttribute&&ev.target.getAttribute('data-i'); if(f&&A[f]) A[f](ev.target.value); });
document.addEventListener('keydown',function(ev){ if(ev.key==='Enter'&&ev.target.tagName==='INPUT'&&!document.getElementById('sheet').hidden){ var o=document.querySelector('#sheet [data-a="ok"]'); if(o){ ev.preventDefault(); o.click(); } } if(ev.key==='Escape'&&!document.getElementById('sheet').hidden) closeSheet(); });
// 界面大小固定：iPhone 会忽略 viewport 里的禁止缩放，所以手势也拦一次
['gesturestart','gesturechange','gestureend'].forEach(function(e){ document.addEventListener(e,function(ev){ ev.preventDefault(); },{passive:false}); });
['touchstart','touchmove'].forEach(function(e){ document.addEventListener(e,function(ev){ if(ev.touches.length>1&&ev.cancelable) ev.preventDefault(); },{passive:false}); });
document.addEventListener('wheel',function(ev){ if(ev.ctrlKey) ev.preventDefault(); },{passive:false});
// 今天页左右滑换训练日
var swX=null; document.addEventListener('touchstart',function(ev){ var t=ev.touches[0]; swX=ev.touches.length===1&&t.clientX>24&&ev.target.closest&&ev.target.closest('#stg')?[t.clientX,t.clientY]:null; },{passive:true});
document.addEventListener('touchend',function(ev){ if(!swX) return; var t=ev.changedTouches[0],dx=t.clientX-swX[0],dy=t.clientY-swX[1]; swX=null; if(Math.abs(dx)>46&&Math.abs(dx)>2*Math.abs(dy)&&S.days.length>1) dayStep(dx<0?1:-1); },{passive:true});
function arg(x){ return encodeURIComponent(x); }
// ---- 声音、常亮、计时 ----
var AC=null,wake=null;
function audioOn(){ try{ if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); } if(AC&&AC.state==='suspended') AC.resume(); }catch(e){} }
function beep(){ if(navigator.vibrate) try{ navigator.vibrate([200,100,200]); }catch(e){} if(!S.set.sound||!AC) return; try{ [0,.22,.44].forEach(function(t,i){ var o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t; o.frequency.value=i===2?1175:880; g.gain.setValueAtTime(.0001,n); g.gain.exponentialRampToValueAtTime(.4,n+.02); g.gain.exponentialRampToValueAtTime(.0001,n+(i===2?.45:.16)); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n+.5); }); }catch(e){} }
async function keepOn(){ var want=!!(S.run||S.food.cook)&&document.visibilityState==='visible'; try{ if(want&&!wake&&navigator.wakeLock){ wake=await navigator.wakeLock.request('screen'); wake.addEventListener('release',function(){ wake=null; }); } else if(!want&&wake){ wake.release(); wake=null; } }catch(e){ wake=null; } }
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible'){ keepOn(); if(lastDay!==today()&&!S.run&&!S.food.cook) render(); else tick(); } });
function mmss(s){ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+('0'+s%60).slice(-2); }
function tick(){ if(typeof trainTick==='function') trainTick(); if(typeof cookTick==='function') cookTick(); }
setInterval(tick,250);
var rzT=null; window.addEventListener('resize',function(){ if(document.activeElement&&document.activeElement.tagName==='INPUT') return; clearTimeout(rzT); rzT=setTimeout(function(){ render(); },120); });
function vw(){ return Math.min(480,document.getElementById('app').clientWidth||390); }
// 曲线。goal 是目标线
function curve(vals,labels,h,goal){
  var W=vw()-48,H=h||138,n=vals.length,all=goal!=null?vals.concat(goal):vals,mn=Math.min.apply(null,all),mx=Math.max.apply(null,all),rg=mx-mn||1,X=function(i){return n===1?W/2:16+i*(W-32)/(n-1);},Y=function(v){return mx===mn?H/2-10:H-34-(v-mn)/rg*(H-62);};
  var s='<svg class="cv" role="img" aria-label="从 '+vals[0]+' 到 '+vals[n-1]+(goal!=null?'，目标 '+goal:'')+'" width="'+W+'" height="'+H+'" style="display:block">';
  if(goal!=null) s+='<path d="M0 '+Y(goal).toFixed(1)+'H'+W+'" stroke="var(--dim)" stroke-width="1.5" stroke-dasharray="2 5"/><text x="'+W+'" y="'+(Y(goal)-6).toFixed(1)+'" text-anchor="end" font-size="13" fill="var(--s)" class="num">'+goal+'</text>';
  if(n>1) for(var o=-3;o<4;o++) s+='<path pathLength="1" d="M'+vals.map(function(v,i){ return X(i).toFixed(1)+' '+(Y(v)+o*3*(1-Math.abs(i-(n-1)/2)/n)).toFixed(1); }).join('L')+'" class="b-lit" fill="none" stroke-width="'+(o?1:2)+'" stroke-linejoin="round" opacity="'+(o?.45:1)+'" style="animation-delay:'+(o+3)*45+'ms"/>';
  vals.forEach(function(v,i){ if(n>7&&i%2!==(n-1)%2&&i) return; if(n>7&&i===0&&(n-1)%2) return; s+='<text x="'+X(i)+'" y="'+(H-4)+'" text-anchor="middle" font-size="12" fill="var(--s)" class="num">'+esc(labels[i])+'</text>'; });
  [0,n-1].forEach(function(i,j){ if(j&&n===1) return; s+='<text x="'+X(i)+'" y="'+(Y(vals[i])-15)+'" text-anchor="middle" font-size="14" fill="var(--t)" class="num">'+vals[i]+'</text>'; });
  return s+'<circle class="cp" cx="'+X(n-1)+'" cy="'+Y(vals[n-1])+'" r="4.5" fill="var(--t)"/></svg>';
}
function md(d){ return (+d.slice(5,7))+'/'+(+d.slice(8)); }
var WD=['日','一','二','三','四','五','六'];
