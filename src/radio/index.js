import './radio.css'
import {stations} from './cnr.js'
import {liveRadio} from './player.js'

const key='swing-radio'
const read=()=>{try{return localStorage.getItem(key)??(localStorage.getItem('ggbond-live-radio')==='off'?'score':null)}catch{return null}}
const write=value=>{try{localStorage.setItem(key,value)}catch{}}
const MARK = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M2.4 9.6 21.4 8.8l-.3 11.4-18.5.5ZM11 14.8a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm3-2.6h4.6v1.4H14Zm0 3.2h4.6v1.4H14Z"/><path class="line" d="M5.6 8.8 17.8 2.6"/></svg>'
const WORD={off:'关闭',waiting:'准备就绪',tuning:'正在调谐',live:'播放中',down:'无信号，播放游戏原声'}
const SCORE={id:'score',name:'游戏原声',kind:'中国人能飞',score:true}
const band={low:0,high:stations.length-1}
const at=value=>value/band.high

// Keep the original dial and modal behavior, with the four-channel player
// handling direct audio, HLS, and failover.
export function radio({sound,paused,hold,music,keep,canOpen}){
  const list=stations, sources=[...list,SCORE]
  let tuned=sources.find(s=>s.id===read())??list[0]
  let needle=tuned.score?0:list.indexOf(tuned),status='off'
  let sweep=0,held=null,moving=false,opened=false,solo=false,visible=false
  let changing=false,started=false
  const player=liveRadio({sound,changed({state,current}){
    if(changing)return
    if(current){
      if(current!==tuned&&!moving)needle=list.indexOf(current)
      tuned=current
    }
    status={off:'off',loading:'tuning',live:'live',paused:'off',blocked:'waiting',unavailable:'down'}[state]
    paint()
  }})

  function play(){
    if(document.hidden||!sound.music)return
    started=true
    if(tuned.score){
      changing=true
      player.stop()
      changing=false
      sound.soundtrack(true)
      status='live'
      paint()
    }else player.tune(tuned)
  }
  // ---- The pill, under the map, and the tuner under it ----
  const root = document.createElement('nav')
  root.className = 'ink-radio'
  root.setAttribute('aria-label',list.length ? '电台' : '音乐')
  root.innerHTML = `<div class="radio-bar"><button type="button" class="radio-switch" aria-pressed="false" aria-keyshortcuts="M">`+
    `<i class="lamp"></i><span></span></button>`+
    `<button type="button" class="radio-now" aria-haspopup="dialog" aria-expanded="false" aria-keyshortcuts="U">`+
    `${MARK}<b></b><span class="mhz"></span><em></em>`+
    `<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button></div>`+
    `<section class="radio-tuner" aria-label="电台调谐器" hidden></section>`
  document.body.append(root)
  const pill = root.querySelector('.radio-now'), bars = [...pill.querySelectorAll('.bars i')]
  const onOff = root.querySelector('.radio-switch')
  const tuner = root.lastElementChild
  const scale = Array.from({length:41},(_,i)=>{
    const f = i/2, x = (i*2.5).toFixed(2)
    return `M${x} ${f%2 === 0 ? 1 : f%1 === 0 ? 4 : 6.5}V10`
  }).join('')
  const labels = list.map((s,i)=>`<span style="--at:${at(i).toFixed(4)}">${i+1}</span>`).join('')
  tuner.innerHTML = `
    <button class="radio-close" type="button" aria-label="关闭调谐器"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    <button class="radio-power" type="button" aria-pressed="false">${MARK}<span>${list.length ? '电台' : '音乐'}</span><b></b></button>
    <div class="radio-read">
      <div class="radio-freq"><i class="lamp"></i><b></b><small>FM</small></div>
      <div class="radio-name"><b></b> <span></span></div>
      <div class="radio-site"><a target="_blank" rel="noopener"></a><span></span></div>
    </div>
    <div class="radio-band" role="slider" tabindex="0" aria-label="调频旋钮" aria-valuemin="${band.low}" aria-valuemax="${band.high}"${list.length ? '' : ' hidden'}>
      <div class="radio-glass">
        <svg class="radio-scale" aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="${scale}"/></svg>
        <div class="radio-labels" aria-hidden="true">${labels}</div>
        ${list.map(s=>`<i class="radio-mark" data-station="${s.id}" style="--at:${at(list.indexOf(s)).toFixed(4)}"></i>`).join('')}
        <i class="radio-needle"></i>
      </div>
    </div>
    <div class="radio-presets" role="group" aria-label="电台列表"${sources.length < 2 ? ' hidden' : ''}>${sources.map(s=>
      `<button type="button" data-station="${s.id}" aria-pressed="false"${s.score ? ' class="radio-score"' : ''}><b>${s.name}</b><span>${s.score ? s.kind : s.frequency ?? ''}</span></button>`).join('')}</div>`
  const q = s => tuner.querySelector(s)
  const knob = q('.radio-band'), glass = q('.radio-glass'), power = q('.radio-power')

  function paint() {
    const on = sound.music, score = !!tuned.score, name = list.length ? '电台' : '音乐'
    const look = !on ? 'off' : status === 'off' ? 'waiting' : status
    const between = moving
    // The pill.
    root.dataset.status = look
    root.dataset.source = tuner.dataset.source = score ? 'score' : 'radio'
    pill.querySelector('b').textContent = on ? tuned.name : name
    pill.querySelector('.mhz').textContent = on ? tuned.frequency ?? '' : ''
    pill.querySelector('em').textContent = look === 'live' || look === 'waiting' || look === 'off' ? '' : WORD[look]
    pill.setAttribute('aria-label',(!on ? `${name}：关闭` : score ? `音乐：${tuned.kind} ${tuned.name}，${WORD[look]}` :
      `电台：${tuned.name} ${tuned.frequency ?? ''}，${WORD[look]}`)+'，打开调谐器')
    pill.title = `${name}：打开调谐器（U）`
    // The switch beside it, in words as well as its lamp.
    onOff.setAttribute('aria-pressed',String(on))
    onOff.setAttribute('aria-label',`${name}: ${on ? '开启' : '关闭'}`)
    onOff.title = `开关${name}（M）`
    onOff.querySelector('span').textContent = on ? 'ON' : 'OFF'
    // The tuner.
    tuner.dataset.status = look
    power.setAttribute('aria-pressed',String(on))
    power.setAttribute('aria-label',`${name}: ${on ? '开启' : '关闭'}`)
    power.querySelector('b').textContent = on ? 'ON' : 'OFF'
    q('.radio-freq b').textContent = tuned.frequency?.split(' ')[0] ?? ''
    q('.radio-freq small').hidden = !tuned.frequency
    q('.radio-name b').textContent = between ? '' : tuned.name
    q('.radio-name span').textContent = between ? '正在搜索电台' : [tuned.kind,WORD[look]].filter(Boolean).join(' · ')
    const link = q('.radio-site a')
    q('.radio-site').hidden = !tuned.listen
    link.href = tuned.listen ?? ''
    link.textContent = tuned.site ?? ''
    glass.style.setProperty('--needle',at(needle).toFixed(4))
    knob.setAttribute('aria-valuenow',String(Math.round(needle)))
    knob.setAttribute('aria-valuetext',list[Math.round(needle)].name)
    for (const b of tuner.querySelectorAll('[data-station]'))
      b.setAttribute(b.tagName === 'BUTTON' ? 'aria-pressed' : 'data-on',String(b.dataset.station === tuned.id))
  }

  // ---- Tuning ----
  // The needle sweeps to the selected preset while its stream loads.
  function tune(station) {
    if (!station) return
    const from = needle, to = station.score ? from : list.indexOf(station)
    const began = performance.now(), time = 250
    if(station!==tuned || status==='down' || status==='waiting'){
      tuned=station
      write(tuned.id)
      if(sound.music)play()
    }
    cancelAnimationFrame(sweep)
    moving = Math.abs(to-from) > .05
    const step = t => {
      const k = Math.min(1,Math.max(0,(t-began)/time)), e = k < .5 ? 2*k*k : 1-(-2*k+2)**2/2
      needle = from+(to-from)*e
      if (k >= 1) moving = false
      paint()
      if (k < 1) sweep = requestAnimationFrame(step)
    }
    sweep = requestAnimationFrame(step)
  }
  const along = x => {
    const r = glass.getBoundingClientRect()
    return band.low+Math.min(1,Math.max(0,(x-r.left)/r.width))*(band.high-band.low)
  }
  // Drag the needle, or tap the band: let go, and it finds the nearest station.
  knob.addEventListener('pointerdown',e=>{
    if (e.button) return
    cancelAnimationFrame(sweep)
    held = e.pointerId
    moving = true
    knob.focus({preventScroll:true})
    knob.setPointerCapture?.(e.pointerId)
    needle = along(e.clientX)
    paint()
    e.preventDefault()
  })
  knob.addEventListener('pointermove',e=>{
    if (e.pointerId !== held) return
    needle = along(e.clientX)
    paint()
  })
  const letGo = e=>{
    if (e.pointerId !== held) return
    held = null
    tune(list[Math.round(needle)])
  }
  knob.addEventListener('pointerup',letGo)
  knob.addEventListener('pointercancel',letGo)
  // On the dial, the arrow keys step from station to station.
  knob.addEventListener('keydown',e=>{
    const i = tuned.score ? -1 : list.indexOf(tuned)
    const to = {ArrowLeft:i-1, ArrowDown:i-1, ArrowRight:i+1, ArrowUp:i+1, Home:0, End:list.length-1}[e.code]
    if (to === undefined) return
    e.preventDefault()
    tune(list[Math.max(0,Math.min(list.length-1,to))])
  })
  q('.radio-presets').addEventListener('click',e=>{
    const hit = e.target.closest('[data-station]')
    if (!hit) return
    tune(sources.find(s => s.id === hit.dataset.station))
    // A preset turns the radio on, as a car radio's does.
    if (!sound.music) music()
  })
  power.addEventListener('click',()=>music())
  onOff.addEventListener('click',e=>{
    music()
    // The focus leaves after a tap, so Space jumps again; a key keeps it.
    if (e.detail) onOff.blur()
  })

  // ---- Opening and closing the tuner ----
  // From play it pauses the game, which shows the tuner alone over the still
  // frame; from the pause menu it opens over the card.
  const dialog = document.querySelector('.ink-controls dialog')
  function open(focus) {
    if (opened || !visible || !canOpen()) return
    solo = !paused()
    // The menu moves the radio into its dialog as it opens (keep.js), so
    // the tuner opens after.
    if (solo) hold(true)
    if (!paused()) { solo = false; return }
    opened = true
    tuner.hidden = false
    root.classList.add('open')
    dialog?.classList.toggle('radio-solo',solo)
    pill.setAttribute('aria-expanded','true')
    // Off, it comes on: the pill is how the radio is found again.
    if (!sound.music) music()
    else autoplay()
    paint()
    if (focus) (tuner.querySelector('.radio-presets:not([hidden]) [aria-pressed="true"]') ?? power).focus()
  }
  // Closed, and if it paused the game itself and `resume`, play goes on.
  // Says whether it was open.
  function close(resume) {
    if (!opened) return false
    const was = solo
    opened = solo = false
    held=null
    tuner.hidden = true
    root.classList.remove('open')
    dialog?.classList.remove('radio-solo')
    pill.setAttribute('aria-expanded','false')
    if (root.contains(document.activeElement)) document.activeElement.blur()
    if (resume && was && paused()) hold(false)
    return true
  }
  function toggle(focus) {
    if (opened) close(true)
    else open(focus)
  }
  pill.addEventListener('click',e=>{
    e.preventDefault()
    toggle(e.detail === 0)
    // The focus leaves it, so Space jumps again.
    if (e.detail) pill.blur()
  })
  q('.radio-close').addEventListener('click',()=>close(true))
  // Escape, B, Resume, a click on the backdrop: the menu asks the kept
  // pieces first. Opened from play, it closes and says nothing was, so the
  // game goes on; from the menu it closes, and the menu stays.
  keep(root,()=>{
    const was = solo
    return close(false) && !was
  })
  // A tap on another piece of the HUD closes it, the game still paused.
  // Pause acts as it is, through the menu, as above.
  addEventListener('pointerdown',e=>{
    if (!opened || root.contains(e.target) || e.target === dialog || e.target.closest?.('.corner')) return
    close(false)
  },{capture:true})
  // Shown with the rest of the HUD (H hides it).
  function reveal(on) {
    on = !!on
    if (on === visible) return
    root.classList.toggle('on',visible = on)
    if (!on) close(true)
  }

  function autoplay(){
    if(sound.music && (status==='off'||status==='waiting') && sound.context)play()
  }
  function sync(){
    if(!sound.music||document.hidden){
      if(status!=='off'){
        changing=true
        player.stop()
        changing=false
        status='off'
      }
    }else if(started&&status==='off')play()
    paint()
  }
  paint()
  return {sync,autoplay,show:reveal,toggle}
}
