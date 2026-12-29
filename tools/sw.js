// 生成 sw.js：版本号由所有文件的内容算出，文件一改版本就变。每次改完文件后运行：node tools/sw.js
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'..');
const html=fs.readFileSync(R+'/index.html','utf8'),js=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const F=['index.html','css/app.css','fonts/hanken.woff2',...js,'manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
const h=crypto.createHash('sha256'); F.forEach(f=>h.update(f).update(fs.readFileSync(path.join(R,f))));
const out=`// 由 tools/sw.js 生成，不要手改。先用本机存的文件，没网也能打开；有新版本时在后台整套下载，下次打开生效
const CACHE='jili-${h.digest('hex').slice(0,10)}',FILES=${JSON.stringify(['./',...F])};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jili-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const q=e.request; if(q.method!=='GET'||!q.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('index.html'):null)||fetch(q))));});
`;
if(process.argv[2]==='check'){ if(fs.readFileSync(R+'/sw.js','utf8')!==out){ console.error('sw.js 过期，请运行 node tools/sw.js'); process.exit(1); } console.log('sw.js 是最新的'); } else { fs.writeFileSync(R+'/sw.js',out); console.log(out.match(/jili-\w+/)[0]); }
