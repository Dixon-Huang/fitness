// 动画。原则：不回弹；旧的退场、新的进场要接上；同样的内容只画一次，再回来直接显示
// 系统开了“减弱动态效果”就全部跳过
var fx='',fxd=null,barMem={},tapEl=null,EZ='cubic-bezier(.45,.05,.1,1)',calmQ=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
function calm(){ return calmQ.matches; }
function ease(t){ return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; }
// 纤维条：宽度从上次的值长到现在的值
function fbar(k,p,cls,p0){ p=Math.max(0,Math.min(1,p||0)); return '<span class="fb '+(cls||'')+'">'+(p0!=null?'<i class="was" style="width:'+Math.max(0,Math.min(1,p0))*100+'%"></i>':'')+'<i data-bar="'+esc(k)+'" data-w="'+(p*100).toFixed(1)+'"></i></span>'; }
function runBars(root){ var L=[]; root.querySelectorAll('[data-bar]').forEach(function(e){ var k=e.dataset.bar,w=+e.dataset.w,ax=e.dataset.ax==='h'?'height':'width',o=barMem[k]==null?0:barMem[k]; barMem[k]=w; if(calm()||o===w){ e.style[ax]=w+'%'; return; } e.style.transition='none'; e.style[ax]=o+'%'; L.push([e,ax,w]); }); if(!L.length) return; void root.offsetWidth; L.forEach(function(x){ x[0].style.transition=''; x[0].style[x[1]]=x[2]+'%'; }); }
// 数字从 0 数到现在的值，文字里有几个数就一起数
function countUp(root){ if(calm()) return; root.querySelectorAll('.cu').forEach(function(e){ var full=e.textContent,t0=performance.now(),f=function(){ if(!e.isConnected) return; var p=Math.min(1,(performance.now()-t0)/1300); if(p>=1){ e.textContent=full; return; } var q=1-Math.pow(1-p,4); e.textContent=full.replace(/\d+(\.\d+)?/g,function(m){ var d=(m.split('.')[1]||'').length; return (parseFloat(m)*q).toFixed(d); }); requestAnimationFrame(f); }; f(); }); }
function fxAfter(dw){ var ap=document.getElementById('app'); runBars(ap); if(dw&&top_()&&top_().p==='sum') countUp(ap); fx=''; fxd=null; }
// ---- 换页 ----
var wasT=null;
// 旧页挪到上面一层淡出。去掉 id，免得和新页重名；裁剪用的 id 每次都不同，留着
function leave(v,kd,y){ var w=document.getElementById('was'); w.innerHTML=''; clearTimeout(wasT); if(!v) return; if(calm()){ v.remove(); return; }
  var sx=v.querySelector('.sets'),x=sx?sx.scrollLeft:0; v.querySelectorAll('[id]').forEach(function(e){ if(e instanceof HTMLElement) e.removeAttribute('id'); }); v.className='view o-'+kd; w.appendChild(v); var sc=v.querySelector('.scroll'); if(sc) sc.scrollTop=y; if(sx) v.querySelector('.sets').scrollLeft=x; wasT=setTimeout(function(){ w.innerHTML=''; },260); }
// 同一道菜的图从旧页的位置移到新页的位置
function seenRect(e){ var b=e.getBoundingClientRect(); return b.width&&b.bottom>60&&b.top<innerHeight-60?b:null; }
function dishRects(v,tap){ if(!v||calm()) return null; var o={},add=function(e){ var k=e.dataset.k,b=seenRect(e); if(b&&!o[k]) o[k]={b:b,e:e}; }; if(tap&&tapEl&&v.contains(tapEl)) tapEl.querySelectorAll('.dish').forEach(add); v.querySelectorAll('.dish').forEach(add); return o; }
function morph(o,v){ document.querySelectorAll('.mo').forEach(function(e){ e.remove(); }); var tk=top_(),k=tk&&tk.p==='dish'?tk.a:null,to=null; if(k==null){ for(var q in o) if(o[q].e.closest('.dh')) k=q; } if(!k||!o[k]||!document.body.animate) return false;
  v.querySelectorAll('.dish').forEach(function(e){ if(!to&&e.dataset.k===k&&seenRect(e)) to=e; }); if(!to) return false; var a=o[k].b,b=to.getBoundingClientRect(),m=document.createElement('div'); m.className='mo'; m.style.cssText='left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px'; var c=to.cloneNode(true); c.style.cssText='width:100%;height:100%;max-width:none;display:block'; m.appendChild(c); document.body.appendChild(m); to.style.opacity=0; o[k].e.style.opacity=0;
  m.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+a.width/b.width+')'},{transform:'none'}],{duration:640,easing:EZ}).onfinish=function(){ to.style.opacity=''; m.remove(); }; return true; }
// 完成一次训练、达成目标时，一圈细线慢慢散开
function burst(x,y,n,r){ if(calm()) return; var R=r||120,s='<svg class="burst" style="left:'+(x-R)+'px;top:'+(y-R)+'px" width="'+2*R+'" height="'+2*R+'" viewBox="'+[-R,-R,2*R,2*R].join(' ')+'" aria-hidden="true">',i; for(i=0;i<n;i++){ var a=i/n*Math.PI*2,q=R*(.86+.12*(i%2)),c=Math.cos(a),d=Math.sin(a); s+='<path pathLength="1" d="M'+(R*.42*c).toFixed(1)+' '+(R*.42*d).toFixed(1)+'L'+(q*c).toFixed(1)+' '+(q*d).toFixed(1)+'"/>'; }
  var h=document.createElement('div'); h.innerHTML=s+'</svg>'; var e=h.firstChild; document.body.appendChild(e); setTimeout(function(){ e.remove(); },1900); }
function burstAt(el,n,r){ if(!el) return; var b=el.getBoundingClientRect(); if(b.width) burst(b.left+b.width/2,b.top+b.height/2,n,r); }
// 镜头：在人体图上移动、推近
function camMove(svg,a,b,ms){ var set=function(q){ svg.setAttribute('viewBox',['x','y','w','h'].map(function(k){return (a[k]+(b[k]-a[k])*q).toFixed(1);}).join(' ')); }; if(calm()){ set(1); return; } var t0=performance.now(),f=function(){ if(!svg.isConnected) return; var p=Math.min(1,(performance.now()-t0)/ms); set(ease(p)); if(p<1) requestAnimationFrame(f); }; set(0); requestAnimationFrame(f); }
// 弹层关掉时往下滑走：原来那一块挪到不能点的一层里演完
function ghost(bx){ if(calm()||!bx) return; var y=bx.scrollTop,g=document.createElement('div'); g.className='ghost'; g.setAttribute('aria-hidden','true'); bx.querySelectorAll('[id]').forEach(function(e){ if(e instanceof HTMLElement) e.removeAttribute('id'); }); bx.removeAttribute('role'); g.appendChild(bx); document.body.appendChild(g); bx.scrollTop=y; setTimeout(function(){ g.remove(); },400); }
