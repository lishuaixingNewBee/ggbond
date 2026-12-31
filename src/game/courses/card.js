// The result card and the short note shown while a course is loading.
import { time } from '../routes/hud.js'
import { glyphs } from './maker.js'
import './card.css'

const kbd = k => '<kbd>'+k+'</kbd>'

function dialog(cls) {
  const node = document.createElement('dialog')
  node.className = 'ink-course '+cls
  document.body.append(node)
  return node
}

// Keys while a card is up go to the card alone: the game behind is still.
function keys(node,{retry,away,first}) {
  const handle = e => {
    if (!node.open) return
    if (e.target.matches?.('input')) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); away() }
      return
    }
    e.stopPropagation()
    if (e.type !== 'keydown' || e.repeat) return
    if (e.code === 'KeyR' && retry) { e.preventDefault(); retry() }
    else if (e.code === 'Escape') { e.preventDefault(); away() }
    else if (e.code === 'Enter' && !e.target.matches?.('button')) { e.preventDefault(); first()?.click() }
  }
  addEventListener('keydown',handle,{capture:true})
  addEventListener('keyup',handle,{capture:true})
  node.addEventListener('cancel',e=>{ e.preventDefault(); away() })
}

// The finish. `result`: the race's ({time, record, previous}). `own`: the
// player made it and has just tried it.
export function finishCard(acts) {
  const node = dialog('finish')
  let mine = false
  keys(node,{retry:()=>acts.retry(),away:()=>mine ? acts.edit() : acts.roam(),first:()=>node.querySelector('footer button')})
  node.addEventListener('click',e=>{
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act) acts[act]?.()
  })
  return {
    show(result,{own,where}) {
      mine = own
      // Nothing on a first finish; after that, how it stands to the best.
      const before = result.previous?.at(-1)
      const best = !before ? '' : result.record ? '刷新纪录，原纪录 '+time(before) : '最佳成绩 '+time(before)
      node.innerHTML = `<article>
        <header><h2>${own ? '挑战完成' : '完赛'}<small>${own ? '我的赛道' : '玩家赛道'} · ${where}</small></h2></header>
        <div class="clock"><time>${time(result.time)}</time></div>
        ${best ? `<p class="line">${best}</p>` : ''}
        <footer>${own ? `
          <button type="button" data-act="retry" class="main">${glyphs.undo}<span>重试</span>${kbd('R')}</button>
          <button type="button" data-act="edit">${glyphs.move}<span>返回编辑</span>${kbd('Esc')}</button>` : `
          <button type="button" data-act="retry" class="main">${glyphs.undo}<span>再跑一次</span>${kbd('R')}</button>
          <button type="button" data-act="own">${glyphs.place}<span>自建赛道</span></button>
          <button type="button" data-act="roam">${glyphs.play}<span>自由探索</span>${kbd('Esc')}</button>`}
        </footer></article>`
      if (!node.open) node.showModal()
      node.querySelector('footer .main')?.focus({preventScroll:true})
    },
    hide() { if (node.open) node.close() },
    get open() { return node.open },
    node
  }
}

// A short line at the top of the screen, for a moment or until taken down.
export function toast() {
  const node = document.createElement('p')
  node.className = 'ink-course-note'
  node.setAttribute('role','status')
  document.body.append(node)
  let timer = 0
  return {
    show(text,ms=3200) {
      node.textContent = text
      node.classList.add('on')
      clearTimeout(timer)
      if (ms) timer = setTimeout(()=>node.classList.remove('on'),ms)
    },
    hide() { clearTimeout(timer); node.classList.remove('on') }
  }
}
