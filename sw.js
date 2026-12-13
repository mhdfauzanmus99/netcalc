const VERSION='3.5.0';
const CACHE='netcalc-v3.5.0';
const FILES=['index.html','app-v350.css','app-v350.js','pwa-v350.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const url=f=>new URL(f,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  try {
    for(const f of FILES){
      const r=await fetch(url(f),{cache:'reload'}),type=r.headers.get('content-type')||'';
      if(!r.ok||r.headers.has('cf-mitigated')||r.redirected||(f.endsWith('.js')&&!/javascript|ecmascript/.test(type))||(f.endsWith('.css')&&!type.includes('text/css'))||(f.endsWith('.png')&&!type.includes('image/png')))throw Error('Invalid asset '+f);
      if(f==='index.html'&&!(await r.clone().text()).includes('name="netcalc-version" content="'+VERSION+'"'))throw Error('HTML version mismatch');
      await c.put(url(f),r);
    }
  }catch(err){await caches.delete(CACHE);throw err;}
})()));
self.addEventListener('message',e=>{
  if(e.data==='SKIP_WAITING')e.waitUntil(self.skipWaiting());
  if(e.data==='GET_STATUS'&&e.ports[0])e.waitUntil((async()=>{
    let ready=false;try{if(await caches.has(CACHE)){const c=await caches.open(CACHE);ready=(await Promise.all(FILES.map(f=>c.match(url(f))))).every(Boolean);}}catch{}
    e.ports[0].postMessage({version:VERSION,ready});
  })());
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim();
  for(const k of await caches.keys())if(k.startsWith('netcalc-')&&k!==CACHE)await caches.delete(k);
})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
  if(r.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL(url('index.html')).pathname)){e.respondWith(caches.open(CACHE).then(c=>c.match(url('index.html'))).then(x=>x||fetch(r)));return;}
  if(FILES.some(f=>url(f)===u.href))e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(x=>x||fetch(r)));
});
