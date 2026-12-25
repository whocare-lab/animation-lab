// 工具箱離線快取：頁面與資料先抓網路最新版，抓不到才用快取；3D 圖片與封面先用快取
const V='box-studio-13-v1',CORE=['directory/','directory/directory.css','directory/directory.js','img/oracle.webp','portrait/','figurine/','studio/studio.css','studio/studio.js','./','box.css','app.js','data.js','scene.js','icon-192.png','luck/','scene/luck.webp','scene/pro_luck_T.webp',...['play','film','trip','paper','work'].flatMap(c=>[c+'/',`scene/pro_${c}_20.webp`,`scene/pro_${c}_T.webp`])];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('box-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(/\.(mp4|m4a)$/.test(u.pathname)||e.request.method!=='GET'||u.origin!==location.origin)return;
 const save=r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return r};
 if(/\.webp$/.test(u.pathname))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(save)));
 else e.respondWith(fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
