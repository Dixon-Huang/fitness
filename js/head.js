// 头：正面宽度照原来的轮廓，侧面有前额、鼻子、下巴和后脑勺。平时的图和转身用同一个形状
// 高度 → 半宽、脸的前沿、后脑的后沿
var HEAD_P=[[95.500,0,-7,-7],[96,9,3.500,-17.500],[97.500,17.500,14,-28],[99.500,25,23,-37],[102,32,31,-45],[108,43,44,-55],[114,49,51,-61],[120,52,56,-65],[126,54.500,59,-68],[132,56,61,-70],[138,57,62,-71],[144,57.500,63,-72],[150,57.500,63,-72],[156,57,64,-72],[162,56,64,-71],[168,54.500,63,-69],[174,53.500,61,-66],[180,52.500,61,-62],[186,51.500,62,-57],[192,50.500,62,-53],[198,49,62,-49],[204,47,61,-46],[210,45,60,-44],[216,44,61,-43],[222,44,60,-42],[228,43,59,-37],[234,38,60,-22],[240,31,61,0],[246,23,60,20],[251,12,57,36],[254,2,52,47]];
var NOSE_P=[[166,63],[172,63.500],[178,66.500],[184,70.500],[190,75],[195,78.500],[199,79.500],[203,77],[207,70],[211,61]];
// 发际线：从正中往后转多少度 → 高度
var HAIR_P=[[0,126],[30,128],[36,131],[40,140],[44,150],[53,163],[62,180],[72,191],[79,188],[86,174],[95,171],[115,177],[134,186],[140,194],[146,204],[155,209],[180,209]];
function lerpP(P,x,c){ if(x<=P[0][0]) return P[0][c]; for(var i=1;i<P.length;i++) if(x<=P[i][0]){ var a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]); return a[c]+(b[c]-a[c])*t; } return P[P.length-1][c]; }
function hairY(f){ var d=Math.abs(f*180/Math.PI)%360; if(d>180) d=360-d; return lerpP(HAIR_P,d,1); }
// th：0 正面，π 背面。点是 [左右, 上下, 离人多近]，左右以身体中线为 0
function headGeo(th,gap){
  var s=Math.sin(th),k=Math.cos(th),R=[],L=[],at=function(f,y){ var w=lerpP(HEAD_P,y,1),a=lerpP(HEAD_P,y,2),b=lerpP(HEAD_P,y,3),x=w*Math.sin(f),z=(a+b)/2+(a-b)/2*Math.cos(f); return [x*k+z*s,y,-x*s+z*k]; };
  for(var y=95.500;y<254.500;y+=y<98?.5:y<108?1.500:3){ var w=lerpP(HEAD_P,y,1),a=lerpP(HEAD_P,y,2),b=lerpP(HEAD_P,y,3),d=(a-b)/2,c=(a+b)/2*s,h=Math.sqrt(w*w*k*k+d*d*s*s),r=c+h,l=c-h; if(y>166&&y<210){ var n=lerpP(NOSE_P,y,1)*s; r=Math.max(r,n); l=Math.min(l,n); } R.push([r,y,0]); L.push([l,y,0]); }
  var f0=Math.atan2(55*k,66*s),dr=Math.cos(f0+Math.PI/2+th)>0?1:-1,H=[],i,yr=hairY(f0),yl=hairY(f0+dr*Math.PI); for(i=0;i<=48;i++){ var f=f0+dr*Math.PI*i/48; H.push(at(f,hairY(f))); }
  H=H.concat(L.filter(function(p){return p[1]<yl;}).reverse(),R.filter(function(p){return p[1]<yr;}));
  var N=Math.round(378/gap),LN=[]; for(i=0;i<N;i++){ var g=(i+.5)/N*Math.PI*2,nx=Math.sin(g)/55,nz=Math.cos(g)/66,q=Math.hypot(nx,nz),fc=(-nx*s+nz*k)/q; if(fc<.05) continue; var y1=hairY(g)-1.500,P=[]; for(var t=0;t<=8;t++) P.push(at(g,96.500+(y1-96.500)*Math.pow(t/8,1.700))); LN.push([P,fc]); }
  var E=[-1,1].map(function(m){ var P=[]; for(var t=0;t<18;t++){ var e=t/18*Math.PI*2,v=Math.cos(e),x=m*(54.500-v*6.500),z=-8+v*(Math.sin(e)<0?12:9.500); P.push([x*k+z*s,186+20*Math.sin(e),-x*s+z*k]); } return {P:P,near:-m*54*s-8*k>0}; });
  return {sil:R.concat(L.reverse()),hair:H,lines:LN,ears:E,turn:Math.abs(s)};
}
function headSvg(side,gap,sw,cls){ var G=headGeo(side==='front'?0:Math.PI,gap),ax=AXIS[side],D=function(P,z){ return 'M'+P.map(function(p){return (p[0]+ax).toFixed(1)+' '+p[1].toFixed(1);}).join('L')+(z?'z':''); },e=function(n){ return G.ears.filter(function(x){return x.near===n;}).map(function(x){return '<path d="'+D(x.P,1)+'" class="b-skin"/>';}).join(''); };
  return '<g>'+e(false)+'<path d="'+D(G.sil,1)+'" class="b-skin"/><path d="'+D(G.hair,1)+'" class="b-base"/><path class="b-dim" fill="none" stroke-linecap="round" stroke-width="'+(sw*.85).toFixed(2)+'" d="'+G.lines.map(function(l){return D(l[0]);}).join('')+'"/>'+e(true)+'</g>'; }
function headDraw(g,th,gap,px,col,lw){
  var G=headGeo(th,gap),path=function(P,z){ P.forEach(function(p,i){ var q=px(p); i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); }); if(z) g.closePath(); },fill=function(P,c){ g.fillStyle=c; g.beginPath(); path(P,1); g.fill(); },bl=Math.min(1,G.turn*2.4);
  g.globalAlpha=1; g.lineCap='round'; G.ears.forEach(function(e){ if(!e.near) fill(e.P,col.skin); }); fill(G.sil,col.skin); fill(G.hair,col.base);
  g.strokeStyle=col.dim; g.lineWidth=lw*.85; [[.35,.05],[.7,.2],[1,.4]].forEach(function(b,i,B){ g.globalAlpha=1-(1-b[0])*bl; g.beginPath(); G.lines.forEach(function(l){ if(l[1]>=b[1]&&(i===2||l[1]<B[i+1][1])) path(l[0]); }); g.stroke(); });
  G.ears.forEach(function(e){ if(!e.near) return; g.globalAlpha=1; fill(e.P,col.skin); g.globalAlpha=Math.min(1,G.turn*1.500); g.strokeStyle=col.base; g.lineWidth=lw*.9; g.beginPath(); path(e.P,1); g.stroke(); }); g.globalAlpha=1;
}
