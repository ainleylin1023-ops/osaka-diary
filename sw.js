// 登入後，網站本體存在 app 快取，離線也能開；沒有時顯示登入頁
const FILES=['./','manifest.webmanifest','icon-180.png','icon-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open('shell').then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 if(u.href.startsWith(self.registration.scope+'visit/'))return // 訪客版不經過兩人共用版的快取
 if(e.request.mode==='navigate')e.respondWith((async()=>await (await caches.open('app')).match(self.registration.scope+'app')||fetch(e.request).then(async r=>{if(r.ok)(await caches.open('shell')).put('./',r.clone());return r}).catch(async()=>(await caches.open('shell')).match('./')))())
 // 插畫檔名帶內容雜湊，換圖就是新檔名，所以看過的可以一直留著離線用
 else if(u.pathname.includes('/assets/'))e.respondWith((async()=>{const c=await caches.open('art'),hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(e.request,r.clone()));return r})())
 else e.respondWith((async()=>await (await caches.open('shell')).match(e.request)||fetch(e.request))())
})
