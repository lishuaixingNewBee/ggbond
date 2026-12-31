import {head,icon} from '../game/input/ink.js'
import {preferredStation} from './cnr.js'
import {liveRadio} from './player.js'
import './panel.css'

const messages={
  off:'正在播放游戏原声',
  loading:'正在连接直播…',
  live:'正在直播',
  paused:'电台已暂停',
  blocked:'浏览器需要一次点击才能播放，请再试一次。',
  unavailable:'三个频道暂时无法连接，已切回游戏原声。'
}

const preference='ggbond-live-radio'
function defaultLive(){
  try{return localStorage.getItem(preference)!=='off'}catch{return true}
}
function saveLive(on){
  try{
    if(on)localStorage.removeItem(preference)
    else localStorage.setItem(preference,'off')
  }catch{/* The choice still applies to this page. */}
}

export function radioPanel(sound,onMusic,openRadio){
  const playLabel='播放'+preferredStation.name
  let auto=defaultLive()
  const shortcut=document.createElement('button')
  shortcut.type='button'
  shortcut.className='radio-shortcut'
  shortcut.setAttribute('aria-haspopup','dialog')
  shortcut.setAttribute('aria-label','打开直播电台')
  shortcut.innerHTML=icon('radio')+'<span>直播电台</span>'
  shortcut.onclick=openRadio
  document.body.append(shortcut)
  const stationLabel=shortcut.querySelector('span')
  const node=document.createElement('section')
  node.className='radio-panel'
  node.innerHTML=head('radio-title','直播电台')+`
    <div class="radio-readout" role="status" aria-live="polite">
      ${icon('radio')}
      <div><strong>游戏原声</strong><span>${messages.off}</span></div>
    </div>
    <div class="radio-actions">
      <button type="button" data-tune>${playLabel}</button>
      <button type="button" data-stop hidden>切回游戏原声</button>
    </div>`
  const title=node.querySelector('strong')
  const note=node.querySelector('.radio-readout span')
  const tune=node.querySelector('[data-tune]')
  const stop=node.querySelector('[data-stop]')
  let back
  const player=liveRadio({sound,changed({state,current}){
    const active=state==='loading'||state==='live'
    node.dataset.state=state
    shortcut.dataset.state=state
    stationLabel.textContent=active?current.name:'直播电台'
    shortcut.setAttribute('aria-label',active?'打开直播电台：'+current.name:'打开直播电台')
    title.textContent=current?.name??'游戏原声'
    note.textContent=messages[state]
    tune.textContent=active?'随机换台':state==='off'?playLabel:'重试电台'
    stop.hidden=state==='off'||state==='unavailable'
  }})
  tune.onclick=()=>{
    auto=true
    saveLive(auto)
    player.shuffle()
    onMusic()
  }
  stop.onclick=()=>{
    auto=false
    saveLive(auto)
    player.stop()
    tune.focus({preventScroll:true})
  }
  node.querySelector('.back').onclick=()=>back()
  return {autoplay(){if(auto)player.autoplay()},sync:player.sync,page:{label:'直播电台',open(panel,returnToMenu){
    back=returnToMenu
    panel.append(node)
    tune.focus({preventScroll:true})
  }}}
}
