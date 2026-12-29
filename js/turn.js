// 翻面时的转身：给人体一个厚度，肌肉线贴在身体表面上一起转。只在转的时候用画布，转完换回原来的图
// 躯干、两条胳膊、两条腿各自当成一根粗细会变的椭圆柱，粗细从轮廓量出来，再上下抹平
var TG=null,TJ=null,TGgap=5.6,TSKIP=['hands','forearm','feet','ankles'];
function limbOf(sl,X){ if(['deltoids','biceps','triceps','forearm','hands'].indexOf(sl)>=0) return X<0?'aL':'aR'; if(['quadriceps','adductors','hamstring','knees','tibialis','calves','ankles','feet'].indexOf(sl)>=0) return X<0?'lL':'lR'; return 'tr'; }
// 分成很多小步，平时趁空闲一点点算，要用时一次算完
function turnPlan(){
  var pe=document.createElementNS('http://www.w3.org/2000/svg','path'),cx=document.createElement('canvas').getContext('2d'),ST=8,Y0=80,NY=162,out={front:[],back:[],limb:{}},R={},P={front:[],back:[]},J=[],bx=function(sd,x){ return sd==='front'?x-AXIS.front:AXIS.back-x; },
    g=function(y,c,w){ return Math.exp(-Math.pow((y-c)/w,2)); };
  ['front','back'].forEach(function(sd){ BODY[sd].forEach(function(m,i){ J.push(function(){ pe.setAttribute('d',m[2]); var n=26,L=pe.getTotalLength(),Q=[]; for(var k=0;k<n;k++){ var q=pe.getPointAtLength(L*k/n); Q.push([q.x,q.y]); } P[sd][i]=Q; var b=BODY_BOX[sd][i],K=limbOf(m[0],bx(sd,b[0]+b[2]/2)),W=R[K]=R[K]||{a:[],b:[]};
      for(var r=0;r<NY;r++){ var y=Y0+r*ST; for(k=0;k<n;k++){ var p=Q[k],t=Q[(k+1)%n]; if((p[1]<=y)!==(t[1]<=y)){ var x=bx(sd,p[0]+(y-p[1])/(t[1]-p[1])*(t[0]-p[0])); if(W.a[r]==null||x<W.a[r]) W.a[r]=x; if(W.b[r]==null||x>W.b[r]) W.b[r]=x; } } } }); }); });
  J.push(function(){ for(var K in R) ['a','b'].forEach(function(e){ var A=R[K][e],f=-1,l=0,r,k; for(r=0;r<NY;r++) if(A[r]!=null){ if(f<0) f=r; l=r; } for(r=f;r<=l;r++) if(A[r]==null) A[r]=A[r-1]; for(r=0;r<NY;r++) if(r<f) A[r]=A[f]; else if(r>l) A[r]=A[l]; for(k=0;k<5;k++){ var B=A.slice(); for(r=0;r<NY;r++) A[r]=(B[Math.max(0,r-2)]+B[Math.max(0,r-1)]+B[r]+B[Math.min(NY-1,r+1)]+B[Math.min(NY-1,r+2)])/5; } }); });
  var hgt=function(sd,K,X,y){ var v=Math.max(0,Math.min(NY-1.01,(y-Y0)/ST)),i=v|0,f=v-i,W=R[K],a=W.a[i]*(1-f)+W.a[i+1]*f,b=W.b[i]*(1-f)+W.b[i+1]*f,h=(b-a)/2*1.07,u=Math.min(1,Math.abs(X-(a+b)/2)/h),D=Math.min(h*.95,40+h*.22);
    D+=K==='tr'?(sd==='front'?10*g(y,375,60):20*g(y,700,65)+5*g(y,420,80)):K[0]==='l'?(sd==='front'?7*g(y,800,110):10*g(y,1060,80)):0; return D*Math.sqrt(1-Math.pow(u,2.2)); };
  // 顶点：[左右, 上下, 前后, 法线左右, 法线前后]
  var vert=function(sd,K,x,y){ var X=bx(sd,x),h=hgt(sd,K,X,y),dx=(hgt(sd,K,X+3,y)-hgt(sd,K,X-3,y))/6,l=Math.sqrt(1+dx*dx); return [X,y,sd==='front'?h:-h,-dx/l,(sd==='front'?1:-1)/l]; };
  ['front','back'].forEach(function(sd){ BODY[sd].forEach(function(m,i){ var sl=m[0],b=BODY_BOX[sd][i]; if(TSKIP.indexOf(sl)>=0||sl==='head'||sl==='hair') return; J.push(function(){ var K=limbOf(sl,bx(sd,b[0]+b[2]/2)),lm=out.limb[K]=out.limb[K]||{y0:1e9,y1:-1e9}; lm.y0=Math.min(lm.y0,b[1]); lm.y1=Math.max(lm.y1,b[1]+b[3]); var o={sl:sl,K:K,poly:P[sd][i].map(function(p){return vert(sd,K,p[0],p[1]);}),L:null},sp=muscleFib(sd,m,b); out[sd].push(o); if(!sp) return; var P2=new Path2D(m[2]),ins=function(p){ return cx.isPointInPath(P2,p[0],p[1]); };
      o.L=fibLines(sp[0],b,sp[1],AXIS[sd],TGgap).map(function(l){ var at=function(t){ var u=1-t; return [u*u*l[0]+2*u*t*l[2]+t*t*l[4],u*u*l[1]+2*u*t*l[3]+t*t*l[5]]; },N=8,S=[],cur=null,pt=0,pin=false; for(var k=0;k<=N;k++){ var t=k/N,p=at(t),q=ins(p); if(q!==pin&&k){ var a=pt,c=t; for(var z=0;z<5;z++){ var h=(a+c)/2; if(ins(at(h))===pin) a=h; else c=h; } var e=at((a+c)/2); if(q) cur=[vert(sd,K,e[0],e[1])]; else{ cur.push(vert(sd,K,e[0],e[1])); S.push(cur); cur=null; } } if(q){ if(!cur) cur=[]; cur.push(vert(sd,K,p[0],p[1])); } pt=t; pin=q; } if(cur) S.push(cur); return S; }); }); }); });
  // 每根的外形，用来挡住后面的线
  J.push(function(){ for(var K in out.limb){ var m=out.limb[K],W=R[K]; m.r=[]; for(var y=m.y0;y<=m.y1;y+=10){ var v=(y-Y0)/ST,i=v|0,f=v-i,a=W.a[i]*(1-f)+W.a[i+1]*f,b=W.b[i]*(1-f)+W.b[i+1]*f,h=(b-a)/2,e=Math.min(1,(y-m.y0)/26,(m.y1-y)/26),q=Math.sqrt(Math.max(0,e*(2-e))); m.r.push([(a+b)/2,y,h*q,Math.min(h*.95,40+h*.22)*q]); } } TG=out; }); return J;
}
function turnGeo(){ if(TG) return; if(!TJ) TJ=turnPlan(); while(TJ.length) TJ.shift()(); }
function turnWarm(){ if(TG) return; if(!TJ) TJ=turnPlan(); var t=performance.now(); while(TJ.length&&performance.now()-t<6) TJ.shift()(); if(TJ.length) setTimeout(turnWarm,18); }
// 画一帧。th 转角：0 正面，π 背面
function turnDraw(c,th,V,val,col){
  var W=c.width,H=c.height,g=c.getContext('2d'),s=Math.sin(th),k=Math.cos(th),bl=Math.min(1,Math.abs(s)*2.4),sc=V.sc*V.dpr,NB=5,g0=getComputedStyle(document.documentElement).getPropertyValue('--g').trim(); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H);
  var px=function(v){ var x=v[0]*k+v[2]*s,z=-v[0]*s+v[2]*k,p=1+z*.0007*Math.abs(s); return [(x*p+170)*sc,(v[1]-V.vy)*sc]; },fc=function(v){ return v[4]*k-v[3]*s; },al=function(f){ if(f<=0) return 0; var a=Math.min(1,f/.42); a=a*a*(3-2*a); return 1-(1-a)*bl; };
  g.lineWidth=2.3*sc; g.lineCap='butt'; g.lineJoin='bevel';
  // 从远到近画：远的胳膊和腿、躯干、近的腿和胳膊
  (s>0?['aR','lR','tr','lL','aL']:['aL','lL','tr','lR','aR']).forEach(function(K){ var D=[],Li=[],i,M=TG.limb[K].r; for(i=0;i<NB;i++){ D.push(null); Li.push(null); }
    if(bl>0){ g.globalAlpha=bl; g.fillStyle=g0; g.beginPath(); var E=function(m,d,f){ var q=px([0,m[1],0,0,0]),c=m[0]*k,h=Math.sqrt(m[2]*m[2]*k*k+m[3]*m[3]*s*s); g[f?'moveTo':'lineTo']((c+d*h+170)*sc,q[1]); }; M.forEach(function(m,n){E(m,1,!n);}); M.slice().reverse().forEach(function(m){E(m,-1);}); g.closePath(); g.fill(); }
    ['front','back'].forEach(function(sd){ TG[sd].forEach(function(o){ if(o.K!==K) return; var P=o.poly,f=0,n=P.length; for(var i=0;i<n;i++) f+=fc(P[i]); var a=al(f/n); if(a>.03){ g.globalAlpha=a; g.fillStyle=o.L?col.base:col.skin; g.beginPath(); for(i=0;i<n;i++){ var q=px(P[i]); i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } g.closePath(); g.fill(); }
      if(!o.L) return; var N=o.L.length,on=litSet(N,Math.round(Math.max(0,Math.min(1,val(o.sl)))*N)); o.L.forEach(function(S,j){ var T=on[j]?Li:D; S.forEach(function(R){ var lb=-1,pq=null; for(var i=1;i<R.length;i++){ var b=Math.round(al((fc(R[i-1])+fc(R[i]))/2)*NB)-1; if(b<0){ lb=-1; continue; } var t=T[b]||(T[b]=new Path2D()); if(b!==lb){ pq=px(R[i-1]); t.moveTo(pq[0],pq[1]); lb=b; } pq=px(R[i]); t.lineTo(pq[0],pq[1]); } }); }); }); });
    [[D,col.dim],[Li,col.lit]].forEach(function(x){ g.strokeStyle=x[1]; x[0].forEach(function(p,i){ if(!p) return; g.globalAlpha=(i+1)/NB; g.stroke(p); }); }); }); g.globalAlpha=1;
  headDraw(g,th,TGgap,function(v){ var p=1+v[2]*.0007*Math.abs(s); return [(v[0]*p+170)*sc,(v[1]-V.vy)*sc]; },col,2.3*sc);
}
var turning=false;
// 转半圈。mid 在快转完时调用，用来换上新一面的标注
function turnBody(st,V,back,val,mid,end){
  turnGeo(); var cs=getComputedStyle(document.documentElement),v=function(n){return cs.getPropertyValue(n).trim();},col={base:v('--base'),skin:v('--skin'),dim:v('--dim'),lit:v('--lit')},c=document.createElement('canvas'); size=function(d){ V.dpr=d; c.width=Math.round(V.W*d); c.height=Math.round(V.H*d); }; size(Math.min(2,window.devicePixelRatio||1)); c.className='tcv';
  var a0=back?Math.PI:0,t0=0,did=false,nf=0,ms=1150,put=function(s){ var b=s.querySelector('.bg'); if(b) b.style.visibility='hidden'; s.insertBefore(c,s.firstChild); }; turning=true; turnDraw(c,a0,V,val,col); put(st);
  requestAnimationFrame(function f(n){ if(!t0) t0=n; nf++; if(nf===5&&n-t0>130&&V.dpr>1) size(1); var p=Math.min(1,(n-t0)/ms); if(!c.isConnected){ turning=false; return; } turnDraw(c,a0+Math.PI*(.5-.5*Math.cos(Math.PI*p)),V,val,col); if(p>=.74&&!did){ did=true; var s=mid(); if(!s){ turning=false; return; } put(s); } if(p<1) requestAnimationFrame(f); else{ turning=false; end(); var b=c.parentNode&&c.parentNode.querySelector('.bg'); if(b) b.style.visibility=''; c.remove(); } });
}
