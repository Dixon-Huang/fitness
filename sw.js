// 由 tools/sw.js 生成，不要手改。先用本机存的文件，没网也能打开；有新版本时在后台整套下载，下次打开生效
const CACHE='jili-0189b8df57',FILES=["./","index.html","css/app.css","fonts/hanken.woff2","js/body-data.js","js/body.js","js/head.js","js/turn.js","js/dish.js","js/train.js","js/recipes.js","js/meal.js","js/effect.js","js/store.js","js/fx.js","js/ui.js","js/views-train.js","js/views-food.js","js/views-more.js","js/views-prog.js","js/main.js","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jili-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const q=e.request; if(q.method!=='GET'||!q.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('index.html'):null)||fetch(q))));});
