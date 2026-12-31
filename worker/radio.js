import {cnrStations} from '../src/radio/cnr.js'

const playlists=new Map(cnrStations.map(({id,url})=>[id,url]))

export async function radioStream(request,fetcher=fetch){
  const path=new URL(request.url).pathname
  const match=/^\/(?:live|radio)\/([a-z]+)\/(index\.m3u8|\d{1,16}\.ts)$/.exec(path)
  const playlist=playlists.get(match?.[1])
  if(!playlist)return new Response(null,{status:404})
  if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}})

  const name=match[2]
  try{
    const upstream=new URL(name,playlist)
    const response=await fetcher(upstream,{redirect:'error',signal:AbortSignal.timeout(8000)})
    if(!response.ok)return new Response(null,{status:502})
    if(name!=='index.m3u8'){
      return new Response(response.body,{headers:{
        'Content-Type':'video/mp2t','Cache-Control':'public, max-age=30','X-Content-Type-Options':'nosniff'
      }})
    }
    const body=await response.text()
    // The three channels currently publish a media playlist of relative TS
    // segments. Keep every request within the same three upstream directories.
    const lines=body.trim().split(/\r?\n/)
    if(lines[0]!=='#EXTM3U'||!lines.some(line=>/^\d{1,16}\.ts$/.test(line))
      ||lines.some(line=>line&&!/^\d{1,16}\.ts$/.test(line)&&(!line.startsWith('#')||/URI\s*=/i.test(line)))){
      return new Response(null,{status:502})
    }
    return new Response(lines.join('\n')+'\n',{headers:{
      'Content-Type':'application/vnd.apple.mpegurl','Cache-Control':'no-store'
    }})
  }catch{
    return new Response(null,{status:502})
  }
}
