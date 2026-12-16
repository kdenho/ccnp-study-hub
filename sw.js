const CACHE='ccnp-study-hub-v4.5.1';
const assets=['./','./index.html'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
    await Promise.allSettled(['./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(x=>cache.add(x)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key!==CACHE&&(key.startsWith('ccnp-companion-')||key.startsWith('ccnp-study-hub-')))await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(req,{cache:'no-cache'});
      if(response.ok&&(req.mode==='navigate'||assets.some(a=>new URL(a,self.registration.scope).href===url.href))){
        await cache.put(req,response.clone());
      }
      return response;
    }catch{
      return await cache.match(req)||(req.mode==='navigate'?await cache.match(new URL('./index.html',self.registration.scope)):null)||Response.error();
    }
  })());
});
