// 人体图：每块肌肉按纤维走向画线，练得越多亮的线越密
var FIB={
  front:{chest:['fan',214,352,-34,44],deltoids:['fan',204,428,-104,-34],biceps:['par',106],triceps:['par',108],abs:['par',90],obliques:['par',38],trapezius:['par',-32],quadriceps:['par',83],adductors:['par',74],tibialis:['par',86],calves:['par',88],forearm:['par',110],neck:['par',78]},
  back:{trapezius:['fan',972,300,4,78],'upper-back':['fan',948,392,20,86],deltoids:['fan',912,428,-88,-20],triceps:['par',106],'lower-back':['par',84],gluteal:['par',132],hamstring:['par',86],adductors:['par',80],calves:['par',88],forearm:['par',110],neck:['par',82]}
};
var AXIS={front:364,back:1084};
var ANCHOR={
  front:{deltoids:[498,338],chest:[436,362],triceps:[512,470],biceps:[526,448],abs:[392,560],obliques:[440,560],quadriceps:[452,770],adductors:[410,740],calves:[464,1100],trapezius:[424,298],forearm:[570,600]},
  back:{deltoids:[1222,350],'upper-back':[1160,460],trapezius:[1112,370],'lower-back':[1106,560],triceps:[1230,440],gluteal:[1150,700],hamstring:[1168,860],calves:[1182,1060],adductors:[1106,820],forearm:[1290,610]}
};
var _cid=0;
function muscleFib(side,m,b){ var sl=m[0],sp=FIB[side][sl]; if(!sp) return null; if(side==='back'&&sl==='upper-back'&&b[3]<100) sp=['fan',936,338,4,58]; return [sp,b[0]+b[2]/2>AXIS[side]&&!(sl==='neck'&&m[1]==='common')]; }
function fibLines(sp,b,mir,ax,gap){
  var x=b[0],y=b[1],w=b[2],h=b[3],L=[],i,n; if(mir) x=2*ax-x-w;
  if(sp[0]==='fan'){
    var cx=sp[1],cy=sp[2],a0=sp[3],a1=sp[4],R=Math.max(Math.hypot(x-cx,y-cy),Math.hypot(x+w-cx,y-cy),Math.hypot(x-cx,y+h-cy),Math.hypot(x+w-cx,y+h-cy))+4;
    n=Math.max(3,Math.floor(Math.abs(a1-a0)*Math.PI/180*R*.72/gap));
    for(i=0;i<=n;i++){ var a=(a0+(a1-a0)*i/n)*Math.PI/180,m=a+2.2*(i/n-.5)*Math.PI/180,r=R*.12; L.push([cx+r*Math.cos(a),cy+r*Math.sin(a),cx+.6*R*Math.cos(m),cy+.6*R*Math.sin(m),cx+R*Math.cos(a),cy+R*Math.sin(a)]); }
  }else{
    var t=sp[1]*Math.PI/180,dx=Math.cos(t),dy=Math.sin(t),nx=-dy,ny=dx,mx=x+w/2,my=y+h/2,half=(Math.abs(w*nx)+Math.abs(h*ny))/2,ln=(Math.abs(w*dx)+Math.abs(h*dy))/2+6;
    n=Math.max(2,Math.floor(2*half/gap));
    for(i=0;i<=n;i++){ var q=-half+2*half*i/n,bw=q*.16; L.push([mx+nx*q*.82-dx*ln,my+ny*q*.82-dy*ln,mx+nx*(q+bw),my+ny*(q+bw),mx+nx*q*.82+dx*ln,my+ny*q*.82+dy*ln]); }
  }
  return mir?L.map(function(l){ return [2*ax-l[0],l[1],2*ax-l[2],l[3],2*ax-l[4],l[5]]; }):L;
}
// 先亮哪几根。平时均匀分布；训练时用嵌套的顺序，已经亮的不会再灭
function litSet(N,q,nest){ var on={},k,O=[]; if(!nest){ for(k=0;k<q;k++) on[Math.floor((k+.5)*N/q)]=1; return on; } for(k=0;k<N;k++){ for(var r=0,x=k,b=0;b<8;b++){ r=r*2+(x&1); x>>=1; } O.push([r,k]); } O.sort(function(a,b){return a[0]-b[0];}); for(k=0;k<q;k++) on[O[k][1]]=1; return on; }
// 这一组里最长的一根，动画按它来定，整段时间都看得见线在长
function lineLen(L){ var m=0; L.forEach(function(l){ m=Math.max(m,Math.hypot(l[4]-l[0],l[5]-l[1])); }); return (m*1.02+1).toFixed(1); }
function linePath(L){ return L.map(function(l){ return 'M'+l[0].toFixed(1)+' '+l[1].toFixed(1)+'Q'+l.slice(2).map(function(v){return v.toFixed(1);}).join(' '); }).join(''); }
// val(slug) 返回 0–1；o: gap 线距, sw 线宽, skip 不画的部位, tap 是否可点, was(slug) 之前亮到多少（多出来的单独画，好做动画）
function bodySvg(side,val,o){
  o=o||{}; var gap=o.gap||6.4,sw=o.sw||2.6,skip=o.skip||[],ax=AXIS[side],s='';
  BODY[side].forEach(function(m,i){
    var sl=m[0],d=m[2],b=BODY_BOX[side][i]; if(skip.indexOf(sl)>=0) return;
    var sp=FIB[side][sl];
    if(sl==='head'){ s+=headSvg(side,gap,sw); return; } if(sl==='hair') return;
    if(!sp){ s+='<path d="'+d+'" class="b-skin"/>'; return; }
    var mf=muscleFib(side,m,b); sp=mf[0]; var mir=mf[1],L=fibLines(sp,b,mir,ax,gap),N=L.length,cl=function(v){ return Math.round(Math.max(0,Math.min(1,v||0))*N); },q=cl(val(sl)),on=litSet(N,q,!!o.was),q0=o.was?cl(o.was(sl)):q,old=o.was?litSet(N,q0,true):on;
    var id='c'+(++_cid);
    s+='<g style="--i:'+i+'"'+(q>q0?' class="pump"':'')+(o.tap?' data-a="mus:'+sl+'"':'')+'><clipPath id="'+id+'"><path d="'+d+'"/></clipPath><path d="'+d+'" class="b-base"/><g clip-path="url(#'+id+')" fill="none" stroke-width="'+sw+'" stroke-linecap="round">'
      +'<path class="b-dim" d="'+linePath(L.filter(function(l,j){return !on[j];}))+'"/><path style="--L:'+lineLen(L)+'" class="b-lit'+(q>q0?' st':'')+'" d="'+linePath(L.filter(function(l,j){return on[j]&&old[j];}))+'"/>'+(q>q0?'<path style="--L:'+lineLen(L)+'" class="b-lit nw" d="'+linePath(L.filter(function(l,j){return on[j]&&!old[j];}))+'"/>':'')+'</g></g>';
  });
  return s;
}
function sideOf(sl){ return ['upper-back','trapezius','lower-back','gluteal','hamstring'].indexOf(sl)>=0?'back':'front'; }
function zoomBox(sl,ratio){
  var sd=sideOf(sl),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  BODY[sd].forEach(function(m,i){ if(m[0]!==sl) return; var b=BODY_BOX[sd][i]; x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[0]+b[2]);y1=Math.max(y1,b[1]+b[3]); });
  var w=Math.max((x1-x0)*1.22,(y1-y0)*1.35*ratio,316),h=w/ratio;
  return {side:sd,x:(x0+x1)/2-w/2,y:(y0+y1)/2-h/2,w:w,h:h};
}
