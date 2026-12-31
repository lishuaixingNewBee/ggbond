// Local race results, displayed on the pause dialog after a finish.
import './race.css'
import {icon,stubMarkup} from '../input/ink.js'
import {fill} from '../input/stub.js'
import {course} from './chosen.js'
import {time} from './hud.js'
import {cityName} from '../../map.js'
import {css} from '../../player/wardrobe.js'

const markup=`
  <section class="results" aria-labelledby="race-title">
    <header><h2 id="race-title">完赛<small class="where"></small></h2></header>
    <div class="clock"><time></time></div>
    <div class="standing" role="status"><span class="versus"></span></div>
    <p class="prize" role="status" hidden></p>
    <footer>
      <button type="button" class="again" data-do="reset">${icon('reset')}<span>再跑一次</span><kbd>R</kbd></button>
      <button type="button" class="roam" data-do="resume">${icon('play')}<span>自由探索</span><kbd>Esc</kbd></button>
    </footer>
  </section>
  ${stubMarkup(__SIGNUP__)}`

export function racePanel({host,view,outfits}){
  host.innerHTML=markup
  const get=q=>host.querySelector(q)
  const clock=get('.clock time'), versus=get('.versus'), prize=get('.prize'), again=get('.again')
  const signup = __SIGNUP__ ? fill(get(':scope > .stub'), 'results') : null
  let opened=0

  function results(next,sets=[]){
    opened=performance.now()
    host.dataset.from='results'
    get('.where').textContent=cityName()+'  ·  '+course.title
    clock.textContent=time(next.time)
    versus.textContent=!next.previous?'首次完赛':next.record?'刷新纪录':'最佳成绩 '+time(next.previous.at(-1))
    versus.classList.toggle('ahead',Boolean(next.previous&&next.record))
    prize.hidden=!sets.length
    prize.replaceChildren()
    if(sets.length){
      const mark=document.createElement('i'), names=document.createElement('button')
      mark.style.setProperty('--main',css(sets[0].jacket))
      mark.style.setProperty('--accent',css(sets[0].lining))
      names.type='button'
      names.className='wear'
      names.textContent=sets.map(set=>set.name).join(' & ')
      names.setAttribute('aria-haspopup','dialog')
      names.onclick=outfits
      prize.append(mark,'解锁新服装：',names)
    }
    signup?.paint(true)
    view('race')
    queueMicrotask(()=>again.focus({preventScroll:true}))
  }

  host.addEventListener('keydown',event=>{
    if(event.repeat&&event.target.matches('button'))event.preventDefault()
  })

  function navigate(step){
    if(performance.now()-opened<450)return
    const visible=[...host.querySelectorAll('button,input,a[data-pad]')].filter(node=>node.offsetParent&&!node.disabled)
    if(!visible.length)return
    const focus=document.activeElement
    if(!step){
      if(visible.includes(focus)&&!focus.matches('input'))focus.click()
      return
    }
    const index=visible.indexOf(focus)
    if(index<0)return visible[0].focus()
    const dir=Math.sign(step)
    if(Math.abs(step)===2){
      const rect=focus.getBoundingClientRect()
      const rows=visible.map(node=>({node,rect:node.getBoundingClientRect()}))
        .filter(row=>(row.rect.top-rect.top)*dir>6)
      rows.sort((a,b)=>((a.rect.top-b.rect.top)*dir)||Math.abs(a.rect.left-rect.left)-Math.abs(b.rect.left-rect.left))
      if(rows.length)return rows[0].node.focus()
    }
    visible[(index+dir+visible.length)%visible.length].focus()
  }

  return {results,navigate}
}
