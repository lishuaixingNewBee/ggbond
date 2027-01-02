import { cities, mapName, chooseMap } from '../map.js'
import { icon, head } from './input/ink.js'

const style = `
.ink-city .chip {
  display:flex;
  align-items:center;
  gap:7px;
  height:36px;
  padding:0 13px 0 11px;
  border-radius:999px;
  background:rgba(22,19,40,.78);
  box-shadow:0 2px 10px rgba(0,0,0,.25);
  white-space:nowrap;
  transition:background .15s;
}
.ink-city .chip svg {width:17px;height:17px;fill:#ffbd75;flex:none}
.ink-city {
  position:relative;
  flex:none;
  display:flex;
  font:italic 800 17px/1 'Barlow Condensed',sans-serif;
  letter-spacing:.02em;
  text-transform:uppercase;
  color:#fff3dc;
  user-select:none;
  -webkit-user-select:none;
  opacity:0;
  visibility:hidden;
  transition:opacity .45s ease,visibility 0s .45s;
}
.ink-city:not(.on) {position:absolute;right:100%}
.ink-city.on {opacity:1;visibility:visible;transition:opacity .45s ease}
.ink-city button {
  display:flex;
  align-items:center;
  min-height:44px;
  min-width:0;
  max-width:100%;
  margin:0;
  padding:0;
  border:0;
  background:none;
  color:inherit;
  font:inherit;
  letter-spacing:inherit;
  text-transform:inherit;
  cursor:pointer;
  pointer-events:auto;
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
}
.ink-city button:focus {outline:none}
.ink-city .chip {min-width:0;max-width:100%}
.ink-controls.touch .ink-city {font-size:15px}
.ink-controls.touch .ink-city .chip {height:34px;padding:0 11px 0 10px;gap:6px}
/* A long course name is cut short before the row runs into the map. */
.ink-city .toggle .name {min-width:0;max-width:min(260px,calc(100vw - 360px));overflow:hidden;text-overflow:ellipsis}
.ink-controls.touch .ink-city .toggle .name {max-width:min(240px,calc(100vw - 300px))}
/* Keep the course button to the right of the map on narrow screens. */
@media (max-width:599px) {
  body:not(:has(>#open-full)) .ink-controls .corner {left:calc(var(--left) + var(--gx) + var(--map) + 8px)}
  .ink-controls .corner>.ink-city.on {flex:0 1 auto;min-width:0}
}
.ink-city .toggle:focus-visible .chip {outline:2px solid #ef6161;outline-offset:3px}
@media (hover:hover) {.ink-city .toggle:hover .chip {background:rgba(22,19,40,.92)}}
body:has(>#open-full) .ink-city {display:none}
@media (prefers-reduced-motion:reduce) {
  .ink-city,.ink-city.on,.ink-city .chip {transition:none}
}
`

const mapMark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.2 5.6 7.7 3.3l-.2 15.5-5.4 2.3zM9 3.2l6.1 2.3.1 15.4-6.4-2.2zm7.5 2.2 5.4-2.3-.2 15.5-5.3 2.3z"/></svg>'

let styled = null
function styles() {
  if (styled?.isConnected) return
  styled = document.createElement('style')
  styled.textContent = style
  document.head.append(styled)
}

// The course button: the course raced now, or the
// city's own. A click or a tap opens the Map page of the pause menu straight
// away (`open`). `show(allowed)`: while the HUD is up.
export function courseButton({open, current = mapName} = {}) {
  styles()
  const here = cities.find(c=>c.name === current) ?? cities[0]
  const root = document.createElement('nav')
  root.className = 'ink-city'
  root.setAttribute('aria-label','赛道')
  root.innerHTML = `<button type="button" class="toggle" aria-haspopup="dialog">`+
    `<span class="chip">${mapMark}<span class="name"></span></span></button>`
  const toggle = root.querySelector('.toggle'), label = toggle.querySelector('.name')
  let visible = false, titled = null
  document.body.append(root)
  name(null)

  // The pill's words: the course raced now, or the city's own.
  function name(title) {
    const text = title || here.label
    if (text === titled) return
    titled = text
    label.textContent = text
    toggle.setAttribute('aria-label','赛道：'+text+'。打开地图和赛道列表')
  }
  toggle.addEventListener('click',e=>{
    e.preventDefault()
    // The focus leaves, so Space jumps again after the page.
    if (e.detail) toggle.blur()
    open?.()
  })
  function show(allowed) {
    const on = !!allowed
    if (on === visible) return
    root.classList.toggle('on',visible = on)
  }
  return {show, name, node:root, get city() { return here.name }, end() { root.remove() }}
}

// The map panel lists only the built-in courses and opens the local editor.
export function mapPanel({courses, look, resume, current = mapName, choose = chooseMap}) {
  const here = cities.find(c=>c.name === current) ?? cities[0]
  const node = document.createElement('div')
  node.className = 'map-page'
  node.setAttribute('role','group')
  node.setAttribute('aria-labelledby','map-title')
  const body = `<div class="go">`+
    `<button type="button" class="view" data-act="view" aria-keyshortcuts="N">${icon('map')}<span>查看地图</span><kbd>N</kbd></button>`+
    `<button type="button" class="build" data-act="make">${icon('brick')}<span>赛道编辑器</span></button></div>`+
    `<div class="courses" role="menu" aria-label="赛道"><h3>官方赛道</h3>${cities.map(c=>
      `<button type="button" class="row" role="menuitemradio" data-city="${c.name}" aria-checked="false">`+
      `<span class="rank">★</span><span class="what"><span class="name"></span><span class="by">默认赛道</span></span>`+
      `<span class="done"></span></button>`).join('')}</div>`
  node.innerHTML = head('map-title','地图')+body
  for (const c of cities) node.querySelector(`[data-city="${c.name}"] .name`).textContent = c.label
  const list = node.querySelector('.courses')
  let back = () => {}, close = () => {}

  function open(panel, done, from = 'menu', shut = done) {
    back = done
    close = shut
    // The head again, with an X where it was opened straight from play.
    node.querySelector('header').outerHTML = head('map-title','地图',from === 'play')
    const now = courses?.current() ?? null
    for (const row of list.querySelectorAll('[data-city]')) row.setAttribute('aria-checked',String(!now && row.dataset.city === here.name))
    panel.append(node)
    ;(list.querySelector('[aria-checked="true"]') ?? node.querySelector('.view')).focus({preventScroll:true})
  }
  node.addEventListener('click',e=>{
    const hit = e.target.closest('button')
    if (!hit) return
    const act = hit.dataset.act
    if (act === 'back') return back()
    if (act === 'close') return close()
    if (act === 'view') return look?.()
    if (act === 'make') return courses?.make()
    // A city's own course: here, from its start; the other city's, there.
    const row = hit.closest('[data-city]')
    if (!row) return
    e.preventDefault()
    if (row.dataset.city !== here.name) choose(row.dataset.city)
    else courses?.main()
    resume?.()
  })
  return {node, open, label:'地图'}
}
