import {preferredStation,randomStations,stationSource} from './cnr.js'

const hlsType='application/vnd.apple.mpegurl'
const connectionTimeout=14000
const stallTimeout=12000

export function liveRadio({sound,changed,make=()=>new Audio(),loadHls=()=>import('hls.js').then(m=>m.default)}){
  let current=null, queue=[], session=null, timer, state='off', enabled=false
  let musicWasOn=sound.music
  function publish(next){
    state=next
    sound.soundtrack(next!=='live')
    changed({state,current})
  }
  function release(){
    clearTimeout(timer)
    const old=session
    session=null
    if(!old)return
    old.cancel.abort()
    old.hls?.destroy()
    old.audio.pause()
    old.audio.removeAttribute('src')
    old.audio.load()
  }
  function arm(attempt,delay){
    clearTimeout(timer)
    timer=setTimeout(()=>fail(attempt),delay)
  }
  function fail(attempt){
    if(session===attempt)advance()
  }
  function advance(){
    release()
    current=queue.shift()??null
    if(!current)return publish('unavailable')
    const audio=make()
    audio.preload='none'
    audio.volume=.65
    audio.setAttribute('playsinline','')
    const attempt=session={audio,cancel:new AbortController(),hls:null}
    const signal=attempt.cancel.signal
    const on=(name,fn)=>audio.addEventListener(name,fn,{signal})
    on('playing',()=>{
      if(session!==attempt)return
      arm(attempt,stallTimeout)
      publish('live')
    })
    on('timeupdate',()=>{
      if(session===attempt&&state==='live'&&audio.currentTime!==attempt.time){
        attempt.time=audio.currentTime
        arm(attempt,stallTimeout)
      }
    })
    for(const type of ['error','ended'])on(type,()=>fail(attempt))
    publish('loading')
    arm(attempt,connectionTimeout)
    connect(attempt,current)
  }
  async function connect(attempt,station){
    const {audio}=attempt
    try{
      // Chromium may report "maybe" for native HLS without being able to
      // play these cross-origin streams. Use its Media Source path instead.
      const native=audio.canPlayType(hlsType)
      if(native&&(!globalThis.MediaSource||globalThis.navigator?.vendor==='Apple Computer, Inc.')){
        audio.src=station.url
        await audio.play()
        return
      }
      const Hls=await loadHls()
      if(session!==attempt)return
      if(!Hls.isSupported()){
        if(!native)return fail(attempt)
        audio.src=station.url
        await audio.play()
        return
      }
      const hls=attempt.hls=new Hls({enableWorker:false,maxBufferLength:20,backBufferLength:10})
      hls.on(Hls.Events.ERROR,(_event,data)=>{if(data.fatal)fail(attempt)})
      hls.once(Hls.Events.MEDIA_ATTACHED,()=>hls.loadSource(
        stationSource(station,location.href,__RADIO_RELAY_URL__,__EDGE__)
      ))
      hls.once(Hls.Events.MANIFEST_PARSED,()=>audio.play().catch(error=>rejected(attempt,error)))
      hls.attachMedia(audio)
    }catch(error){rejected(attempt,error)}
  }
  function rejected(attempt,error){
    if(session!==attempt)return
    if(error?.name!=='NotAllowedError')return fail(attempt)
    release()
    publish('blocked')
  }
  function shuffle(){
    if(!sound.music) sound.toggleMusic()
    musicWasOn=sound.music
    enabled=true
    const previous=state==='loading'||state==='live'?current:null
    queue=randomStations(previous??preferredStation)
    if(previous)queue.push(previous)
    else queue.unshift(preferredStation)
    advance()
  }
  function autoplay(){
    if(state==='off'&&sound.music&&!globalThis.document?.hidden)shuffle()
  }
  function stop(){
    enabled=false
    release()
    current=null
    queue=[]
    publish('off')
  }
  function sync(){
    const on=sound.music
    const restarted=on&&!musicWasOn
    musicWasOn=on
    if(!on||document.hidden){
      if(session){
        release()
        publish('paused')
      }
    }else if(enabled&&(restarted||state==='paused')){
      const next=current??preferredStation
      queue=[next,...randomStations(next)]
      advance()
    }
  }
  return {autoplay,shuffle,stop,sync}
}
