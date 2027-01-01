const revision="9f14e285e633e2e7670d7df844afafe00c4fe0e4068e3e6218d0da144e7d9421"
const scope=self.registration.scope
const prefix='ggbond:'+scope+':'
const cacheName=prefix+revision
const shell=new URL('index.html',scope).href

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.add(new Request(shell,{cache:'reload'}))))
})

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys()
    await Promise.all(names.filter(name=>name.startsWith(prefix)&&name!==cacheName).map(name=>caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('message',event=>{
  if(event.data==='SKIP_WAITING')event.waitUntil(self.skipWaiting())
})

self.addEventListener('fetch',event=>{
  const {request}=event
  if(request.method!=='GET'||!request.url.startsWith(scope)||request.headers.has('range'))return
  const path=request.url.slice(scope.length).split('?')[0]
  if(request.mode==='navigate'&&(path===''||path==='index.html')){
    event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(shell))||fetch(request)))
  }else if(/^(?:assets|scene|island)\//.test(path)||/^(?:favicon\.ico|apple-touch-icon\.png|icon-(?:192|512)\.png|manifest\.webmanifest|share\.jpg)$/.test(path)){
    event.respondWith(cacheAsset(request))
  }
})

async function cacheAsset(request){
  const cache=await caches.open(cacheName)
  const cached=await cache.match(request)
  if(cached)return cached
  const response=await fetch(request)
  if(response.ok){
    try{await cache.put(request,response.clone())}
    catch{/* The game can still use the response if storage is full. */}
  }
  return response
}
