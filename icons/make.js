// 图标：斜放的哑铃，橙色铃片、白色握把。node icons/make.js 生成 icon.svg，再用 make.py 转成 PNG
const O='#FFB066',W='#FFFFFF',r=(x,y,w,h,q,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`;
const half=r(9,54.5,12,11,3,W)+r(16,41.5,10.5,37,4.5,O)+r(28.5,32.5,14,55,5,O);
require('fs').writeFileSync(__dirname+'/icon.svg',`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#1F57B8"/><g transform="rotate(-45 60 60)">${r(26,54.5,68,11,0,W)}${half}<g transform="matrix(-1 0 0 1 120 0)">${half}</g></g></svg>`);
