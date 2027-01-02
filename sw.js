// Önce ağ, olmazsa kayıtlı kopya: salonda internet yokken de açılır.
const AD='myfitapp-12',DOSYA=['./','stil.css','uygulama.js','kripto.js','cizimler.json','font/archivo.woff2','font/archivo-ext.woff2','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(AD).then(async c=>{await c.addAll(DOSYA);const r=await fetch('veri.json').catch(()=>0);if(r&&r.ok)await c.put('veri.json',r)}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('myfitapp-')&&x!==AD).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('yenile'))return;
  e.respondWith((async()=>{const c=await caches.open(AD);
    if(u.pathname.includes('/font/')){const k=await c.match(e.request);if(k)return k}
    const sure=new AbortController(),t=setTimeout(()=>sure.abort(),4000);
    try{const r=await fetch(e.request,{signal:sure.signal,cache:'no-cache'});if(r.ok)c.put(e.request,r.clone());return r}
    catch(h){const k=await c.match(e.request,{ignoreSearch:true});if(k)return k;throw h}finally{clearTimeout(t)}})());
});
