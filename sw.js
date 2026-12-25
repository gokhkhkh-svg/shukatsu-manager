const CACHE='shukatsu-manager-shell-1.0.0';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./stage-settings.js','./sync.js','./polish.css'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('shukatsu-manager-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url),scope=new URL(self.registration.scope);
 // Supabase and all other remote requests must always reach the network.
 if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const shell=request.mode==='navigate'||ASSETS.some(path=>new URL(path,scope).pathname===url.pathname);
 if(!shell)return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(request,{cache:'no-cache'});if(response.status>=500)throw Error('server');if(response.ok){const key=request.mode==='navigate'?new URL('./index.html',scope).href:request;await cache.put(key,response.clone())}return response}catch(error){const cached=await cache.match(request)||request.mode==='navigate'&&await cache.match('./index.html');if(cached)return cached;throw error}})());
});
self.addEventListener('push',event=>event.waitUntil(self.registration.showNotification('就活管理',{body:event.data?.json()?.advance?'予定の事前通知です。内容と時刻を確認してください':event.data?.json()?.test?'テスト通知が届きました':'本日の面接・提出期限・結果連絡などの予定を確認してください',tag:'career48',icon:'./icon-192.png'})))
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.openWindow(self.registration.scope))})
