// Preview dist/ as static files, or serve a test build through the Worker.
// node scripts/serve.mjs [--build dist|test|capture|edge] [--port 4173] [--board]
// --board adds a leaderboard and play counts kept in memory until the server stops.
import {once} from 'node:events'
import {createServer} from 'node:http'
import {access,readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {parseArgs} from 'node:util'
import worker from '../worker/index.js'

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css',
  '.woff2':'font/woff2','.woff':'font/woff','.mp3':'audio/mpeg','.ico':'image/x-icon','.png':'image/png',
  '.jpg':'image/jpeg','.webp':'image/webp','.glb':'model/gltf-binary','.webmanifest':'application/manifest+json'}

// `route(request)`, if given, may answer a request before the Worker does,
// with a Response, or leave it to the Worker with nothing.
export async function serve(build,port,host='127.0.0.1',bindings={},route=null){
  const staticBuild=build==='dist'
  const home=new URL(staticBuild?'../dist/':'../out/'+build+'/',import.meta.url)
  await access(new URL('index.html',home))
  const ASSETS={
    async fetch(input){
      const {pathname}=new URL(input.url||input)
      // Like the asset host, serve page.html for /page.
      const name=pathname==='/'?'index.html':'.'+pathname+(/^\/[\w-]+$/.test(pathname)?'.html':'')
      const file=new URL(name,home)
      if(!file.href.startsWith(home.href))return new Response(null,{status:404})
      try{
        const data=await readFile(file)
        const type=types[extname(file.pathname)]||'application/octet-stream'
        const headers={'Content-Type':type}
        if(staticBuild&&(name==='index.html'||name==='./index.html'||name==='./sw.js'))headers['Cache-Control']='no-cache'
        return new Response(data,{headers})
      }catch{return new Response(null,{status:404})}
    }
  }

  const server=createServer(async(req,res)=>{
    try{
      const host=req.headers.host
      const protocol=/^(localhost|127\.0\.0\.1)(:|$)/.test(host)?'http':'https'
      const headers={}
      for(const key of ['origin','content-length','content-type'])if(req.headers[key])headers[key]=req.headers[key]
      const init={method:req.method,headers}
      if(req.method==='POST'&&Number(headers['content-length'])<=4096){
        const chunks=[]
        for await(const part of req)chunks.push(part)
        init.body=Buffer.concat(chunks)
      }
      const request=new Request(protocol+'://'+host+req.url,init)
      const result=await route?.(request)??await respond(request)
      res.writeHead(result.status,Object.fromEntries(result.headers))
      res.end(req.method==='HEAD'?undefined:Buffer.from(await result.arrayBuffer()))
    }catch{
      if(!res.headersSent)res.writeHead(400)
      res.end()
    }
  })
  function respond(request){
    const path=new URL(request.url).pathname
    if(!staticBuild||/^\/(?:live|radio)\//.test(path)||(bindings.PLAY&&/^\/(?:race\/|play|vitals)/.test(path))){
      return worker.fetch(request,{ASSETS,...bindings})
    }
    return ['GET','HEAD'].includes(request.method)?ASSETS.fetch(request):new Response(null,{status:405})
  }
  server.listen(port,host)
  await once(server,'listening')
  return server
}

if(import.meta.main){
  const {values:{build,port,board}}=parseArgs({options:{build:{type:'string',default:'dist'},port:{type:'string'},
    board:{type:'boolean'}}})
  const host=process.env.HOST||'127.0.0.1'
  const bindings=board?{PLAY:(await import('../test/d1.mjs')).database().db}:{}
  const server=await serve(build,Number(port||process.env.PORT||4173),host,bindings)
  // The board's scheduled recount, as the Worker config runs it when deployed.
  if(board){
    const recount=()=>worker.scheduled({},bindings,{waitUntil:work=>work.catch(()=>{})})
    recount()
    setInterval(recount,600000).unref()
  }
  console.log('Serving '+(build==='dist'?build:'out/'+build)+' on http://'+host+':'+server.address().port+'/')
}
