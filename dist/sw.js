const revision="2686ca3121077bb6d1a8274cfa3251c263896b262a9a70f40d3226c79a76d0df"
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
