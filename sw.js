const id='starschool15-v1:'+self.registration.scope
const CORE=['./index.html','./app.webmanifest','./192.png','./512.png']
self.oninstall=e=>e.waitUntil(caches.open(id).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==id&&k.startsWith('starschool')&&k.endsWith(':'+self.registration.scope)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
  const req=e.request
  if(req.method!=='GET')return
  const u=req.url
  if(!u.startsWith(self.registration.scope))return
  const url=new URL(u)
  const scopePath=new URL(self.registration.scope).pathname
  const isDoc=req.mode==='navigate'||url.pathname===scopePath||url.pathname===scopePath+'index.html'
  const isManifest=url.pathname===scopePath+'app.webmanifest'
  if(isDoc||isManifest){
    const cacheKey=isDoc?'./index.html':'./app.webmanifest'
    e.respondWith(fetch(req).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(id).then(c=>c.put(cacheKey,copy))}
      return res
    }).catch(()=>caches.open(id).then(c=>c.match(cacheKey,{ignoreSearch:true}))))
    return
  }
  e.respondWith(caches.open(id).then(c=>c.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(res=>{
    if(res&&res.ok){const copy=res.clone();c.put(req,copy)}
    return res
  }))))
}
