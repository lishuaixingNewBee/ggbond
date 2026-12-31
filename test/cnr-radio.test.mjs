import assert from 'node:assert/strict'
import test from 'node:test'
import {stations,stationOrder,stationSource} from '../src/radio/cnr.js'
import {liveRadio} from '../src/radio/player.js'
import {radioStream} from '../worker/radio.js'

test('the four stations follow priority order after the selected preset',()=>{
  assert.deepEqual(stations.map(s=>[s.name,new URL(s.url).pathname]),[
    ['纽约公共音乐电台','/onair-hi'],
    ['音乐之声','/live/yyzs/index.m3u8'],
    ['中国之声','/live/zgzs/index.m3u8'],
    ['经济之声','/live/jjzs/index.m3u8']
  ])
  assert.deepEqual(stationOrder(),stations)
  assert.deepEqual(stationOrder(stations[2]),[stations[2],stations[0],stations[1],stations[3]])
})

test('radio uses the current origin and root live path independent of the game directory',()=>{
  const station=stations.find(s=>s.id==='yyzs')
  const page='https://gordanlee.cn/ai/ggbond/#/sunset'
  assert.equal(stationSource(station,page),'https://gordanlee.cn/live/yyzs/index.m3u8')
  assert.equal(stationSource(station,'http://127.0.0.1:4175/ai/ggbond/'),'http://127.0.0.1:4175/live/yyzs/index.m3u8')
})

test('live playback switches on failures, drops stale events, and restores the score if all fail',()=>{
  class AudioStub extends EventTarget {
    canPlayType(){return 'maybe'}
    setAttribute(){}
    removeAttribute(){this.src=''}
    load(){}
    pause(){this.paused=true}
    async play(){}
  }
  const audio=[]
  globalThis.location=new URL('https://gordanlee.cn/ai/ggbond/')
  let latest,score=true
  const player=liveRadio({
    make(){const next=new AudioStub();audio.push(next);return next},
    sound:{music:true,soundtrack(value){score=value}},
    changed(value){latest=value}
  })
  try{
    player.autoplay()
    const first=latest.current
    assert.equal(first.id,'wfuv')
    assert.equal(audio[0].src,'https://onair.wfuv.org/onair-hi')
    assert.equal(latest.state,'loading')
    player.autoplay()
    assert.equal(audio.length,1)
    audio[0].dispatchEvent(new Event('playing'))
    assert.equal(latest.state,'live')
    assert.equal(score,false)
    audio[0].dispatchEvent(new Event('ended'))
    const second=latest.current
    assert.equal(second.id,'yyzs')
    assert.equal(audio[1].src,'https://gordanlee.cn/live/yyzs/index.m3u8')
    assert(audio[0].paused)
    assert.equal(score,true)
    audio[0].dispatchEvent(new Event('error'))
    assert.equal(latest.current,second)
    audio[1].dispatchEvent(new Event('error'))
    assert.equal(latest.current.id,'zgzs')
    audio[2].dispatchEvent(new Event('error'))
    assert.equal(latest.current.id,'jjzs')
    audio[3].dispatchEvent(new Event('error'))
    assert.equal(latest.state,'unavailable')
    assert.equal(score,true)
    player.tune()
    assert.equal(latest.current,first)
    player.tune(stations[3])
    assert.equal(latest.current.id,'jjzs')
  }finally{player.stop();delete globalThis.location}
})

test('radio relay serves only approved stations and relative HLS media segments',async()=>{
  const request=(path,method)=>new Request('https://game.example'+path,{method})
  const playlist='#EXTM3U\n#EXT-X-TARGETDURATION:10\n#EXTINF:10,\n12345.ts\n'
  const fetched=[]
  const fetcher=async url=>{fetched.push(url.href);return new Response(url.pathname.endsWith('.ts')?'bytes':playlist)}
  const res=await radioStream(request('/live/zgzs/index.m3u8'),fetcher)
  assert.equal(await res.text(),playlist)
  assert.equal(res.headers.get('cache-control'),'no-store')
  const segment=await radioStream(request('/live/jjzs/12345.ts'),fetcher)
  assert.equal(await segment.text(),'bytes')
  assert.equal(segment.headers.get('content-type'),'video/mp2t')
  assert.equal((await radioStream(request('/live/other/index.m3u8'),fetcher)).status,404)
  assert.equal((await radioStream(request('/live/yyzs/index.m3u8','POST'),fetcher)).status,405)
  assert.deepEqual(fetched,[
    'https://ngcdn001.cnr.cn/live/zgzs/index.m3u8','https://ngcdn001.cnr.cn/live/jjzs/12345.ts'
  ])
  const absolute=async()=>new Response(playlist+'https://example.com/other.ts\n')
  assert.equal((await radioStream(request('/live/yyzs/index.m3u8'),absolute)).status,502)
})
