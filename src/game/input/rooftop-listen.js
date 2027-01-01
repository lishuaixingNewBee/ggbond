import { icon } from './ink.js'
import { supportCorgi } from './support-corgi.js'
import './rooftop-listen.css'

export function rooftopListen(song) {
  return {label:song.title,open(panel,_back,_from,close){
    const node=document.createElement('section')
    node.className='rooftop-listen'
    node.setAttribute('aria-labelledby','rooftop-listen-title')
    node.innerHTML=`
      <h2 id="rooftop-listen-title">是否播放 周杰伦的《${song.title}》？</h2>
      <div class="listen-actions">
        <button type="button" class="listen-play">${icon('play')}播放</button>
        <button type="button" class="listen-later">下次再听</button>
      </div>`
    panel.append(node)
    const play=node.querySelector('.listen-play')
    node.querySelector('.listen-later').onclick=close
    play.onclick=()=>{
      node.innerHTML=`
        ${supportCorgi('需要开通QQ音乐会员，V我50支持','rooftop-listen-title')}
        <div class="listen-actions"><button type="button" class="listen-later">返回游戏</button></div>`
      const done=node.querySelector('.listen-later')
      done.onclick=close
      done.focus({preventScroll:true})
    }
    play.focus({preventScroll:true})
  }}
}
