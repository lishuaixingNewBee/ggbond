import './controls.css'
import './pages.css'
import { icon, ring } from './ink.js'
import { fill } from './stub.js'
import { markup as menuCard, key, SETTINGS, spoken, offered } from './menu.js'
import { keeper } from './keep.js'

const touch = (role, label) => `
  <button data-hold="${role}" type="button" aria-label="${label}">
    ${ring}${icon(role)}
  </button>`

function markup(options) {
  return `
    <div class="play">
      <div class="cue">
        <div class="keys">
          <span>${key('WASD')} 移动</span>
          <span>${key('Shift')} 冲刺</span>
          <span>${key('E')} 按住摆荡</span>
          <span>${key('Space')} 跳跃</span>
          <span>${key('Q')} 俯冲</span>
          <span class="roomy">${key('F')} 面向检查点</span>
          <span class="menu-key">${key('Esc')} 菜单</span>
        </div>
        <div class="gamepad">
          <span>${key('A')} 跳跃</span>
          <span>${key('RT')} 按住摆荡</span>
          <span class="menu-key">${key('Menu')} 打开菜单</span>
        </div>
      </div>
      <div class="pad">
        <div class="stick" aria-hidden="true">${ring}<i></i></div>
        ${touch('jump','跳跃')}${touch('dive','俯冲')}${touch('grip','按住并拖动以摆荡')}
      </div>
      <output></output>
    </div>
    <div class="corner" role="group" aria-label="游戏">
      <button class="pause" type="button" data-nopad data-do="togglePause" aria-label="设置" title="设置（Esc）"
              aria-keyshortcuts="P Escape" aria-haspopup="dialog">${ring}${icon('settings')}</button>
    </div>
    <dialog class="card" aria-labelledby="pause-title">
      <article>${menuCard(options)}
      </article>
      <article class="race" tabindex="-1" hidden></article>
      <article class="panel" tabindex="-1" hidden></article>
      <article class="atlas" tabindex="-1" aria-labelledby="atlas-title" hidden></article>
      <button class="settings-minimap" type="button" data-do="map" aria-label="打开大地图" aria-keyshortcuts="N" hidden></button>
    </dialog>`
}

export function overlay(on, state, invoke, canPulse=false) {
  const root = document.createElement('div')
  root.className = 'ink-controls'
  // What the settings show: the game's state, and whether the page is
  // fullscreen. What this device can do decides which are offered at all.
  const fullActive = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
  const looks = () => ({...state, fullscreen:fullActive()})
  // `rumble`: whether the gamepad in use can rumble, asked of the pad (controls.js).
  let rumbles = () => false
  const device = {pulse:canPulse, fullscreen:!!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
    get rumble(){ return !!rumbles() }}
  const initial = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'
  root.innerHTML = markup({signup:__SIGNUP__, state:looks(), device, mode:initial})
  const get = query => root.querySelector(query)
  const menu = get('dialog'), pad = get('.pad'), cue = get('.cue')
  // What the dialog holds over its backdrop while it is open, the radio's
  // tuner (keep.js). The rest of the HUD steps back while paused: every
  // page of the menu has the way to what it offered (controls.css).
  const kept = keeper(menu, document.body), {keep, place} = kept
  const corner = get('.corner')
  // The top-right row: Multiplayer and the course (live.js), each the way
  // straight to its page of the menu, docked before Pause in that order.
  function dock(node) {
    corner.insertBefore(node, corner.querySelector('.pause'))
  }
  const output = get('output'), base = get('.stick'), knob = get('.stick i')
  const swing = get('[data-hold="grip"] svg:last-child')
  const settings = get('.settings'), full = get('.settings [data-do="fullscreen"]')
  const switches = SETTINGS.map(entry=>[entry,get('.settings [data-do="'+entry.do+'"]')])
  let mode = initial
  let lastSound = state.sound, lastMusic = state.music, hidden = state.hide, fade, summit = false, shown = false
  const notice = () => {
    output.textContent = state.boundary ? '已到城市边界，请掉头' : ''
  }
  root.classList.add(mode)
  document.body.append(root)

  // Each switch shows its state: the word under its name, its mark, and
  // for one that is on or off, its pressed state (menu.js).
  function paint() {
    const now = looks()
    for (const [entry,button] of switches) {
      const look = entry.show(now)
      if ('on' in look) button.setAttribute('aria-pressed',String(look.on))
      button.setAttribute('aria-label',spoken(entry,look))
      const word = button.querySelector('b')
      if (word.textContent !== look.value) word.textContent = look.value
      if (button.dataset.icon !== look.icon) {
        button.querySelector('svg').outerHTML = icon(look.icon)
        button.dataset.icon = look.icon
      }
    }
  }
  const showFull = paint
  const actions = get('.actions'), resume = get('[data-do="resume"]')
  const pauseCard = get('article'), raceCard = get('article.race'), atlasCard = get('article.atlas')
  const mapButton = get('.settings-minimap')
  let minimap, mapHome
  // A modal makes the page outside it inert. Move the live canvas into its
  // button while the desktop settings card is open, then put it back.
  function placeMinimap() {
    const show=initial!=='touch'&&menu.open&&!pauseCard.hidden&&!state.hide&&minimap&&!minimap.hidden
    mapButton.hidden=!show
    if(show) {
      if(minimap.parentNode!==mapButton) mapButton.append(minimap)
    } else if(minimap?.parentNode===mapButton) mapHome.append(minimap)
  }
  function setMinimap(canvas) {
    if(canvas!==minimap) {
      if(minimap?.parentNode===mapButton)mapHome.append(minimap)
      minimap=canvas
      mapHome=canvas?.parentNode
    }
    placeMinimap()
  }
  // The pages of the menu, each behind a tile of the main page: Account
  // ('entry'), Map ('map') and Controls ('controls').
  // offer({label, open(panel, back, from, close), swatch?(), navigate?(step)},
  // at) shows the tile; a tap empties the panel and calls open(), and the
  // page takes the main page's place until back() (its Back) returns there.
  // `swatch()` gives the CSS background of the tile's round mark (Account's
  // portrait). openPanel(from, at) opens a page from elsewhere: 'race',
  // from the results card, where Back returns; 'play', straight from the
  // game (the top row's Multiplayer and course): there Back still goes to
  // the main page, and Escape, B, a click outside and the page's X,
  // close(), return to play. A page with a navigate(step) of its own is
  // given the gamepad while it is open, for the steps it takes.
  const tiles = Object.fromEntries([...pauseCard.querySelectorAll('button[data-panel]')].map(b=>[b.dataset.panel,b]))
  const entry = tiles.entry, panel = get('article.panel')
  const extras = {}
  let origin = 'menu', showing = 'entry'
  function swatch() {
    if (extras.entry) entry.querySelector('.swatch').style.background = extras.entry.swatch?.() || ''
  }
  function offer(item, at = 'entry') {
    extras[at] = item || null
    if (!tiles[at]) return
    tiles[at].hidden = !item
    if (item && at === 'entry') swatch()
    arrange()
  }
  function openPanel(from = 'menu', at = 'entry') {
    if (!extras[at]) return
    origin = from
    showing = at
    panel.replaceChildren()
    panel.dataset.page = at
    view('panel')
    extras[at].open(panel, home, from, () => invoke('togglePause'))
    if (!panel.contains(document.activeElement)) panel.focus({preventScroll:true})
  }
  // A page's Back: to the results it came from, else the main page, with
  // focus on the page's tile.
  function home() {
    if (!menu.open || panel.hidden) return false
    if (origin === 'race') view('race')
    else view('menu', tiles[showing] || resume)
    origin = 'menu'
    swatch()
    return true
  }
  // Escape, B and a click outside the card come here first, and close what
  // a kept piece has open before anything else; then from a page one step
  // back, the way it came: to the main page, the results, or (straight from
  // play) nowhere, so the game goes on. Says whether it went back.
  function back() {
    if (!menu.open) return false
    if (kept.back()) return true
    if (panel.hidden || origin === 'play') return false
    return home()
  }
  // Get Updates, in the card's stub, in a build that has it. Once the
  // address is on the list it says so instead.
  const signup = __SIGNUP__ ? fill(get('article .stub'), 'menu') : null
  let raceKeys = null
  // A setting shows only to
  // the players it is for (a touch screen's own while touch is in use) and
  // where the device can do it. They share one row, or two when there are
  // too many for one: the count sets the columns (controls.css).
  function arrange() {
    actions.dataset.n = [...actions.children].filter(b=>!b.hidden).length
    for (const [entry,button] of switches) button.hidden = !offered(entry,mode,device)
    const shown = switches.filter(([,button])=>!button.hidden).length
    settings.dataset.n = shown
    settings.style.setProperty('--n',shown)
  }
  arrange()
  // The dialog shows the pause card, the race's results and leaderboard,
  // the offered panel or the big map. Back on the card, the focus goes to `to`.
  function view(name, to=resume) {
    menu.classList.toggle('card', name === 'menu')
    menu.dataset.page = name
    raceCard.hidden = name !== 'race'
    panel.hidden = name !== 'panel'
    atlasCard.hidden = name !== 'atlas'
    pauseCard.hidden = name !== 'menu'
    placeMinimap()
    if (name === 'menu' && menu.open) to.focus()
  }
  on(document,'fullscreenchange',showFull)
  on(document,'webkitfullscreenchange',showFull)
  showFull()

  async function fullscreen() {
    if (full.hidden) return
    const doc = document, page = doc.documentElement
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        await (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc)
      } else {
        await (page.requestFullscreen || page.webkitRequestFullscreen).call(page)
      }
    } catch { showFull() }
  }
  on(root,'click',e=>{
    if (e.target === menu) invoke('togglePause')
    else {
      const tile = e.target.closest('button[data-panel]')
      if (tile) return openPanel(pauseCard.hidden ? 'race' : 'menu', tile.dataset.panel)
      const hit = e.target.closest('[data-do]'), action = hit?.dataset.do
      if (action) invoke(action,e)
    }
  })
  on(menu,'cancel',e=>{
    e.preventDefault()
    invoke('togglePause',e)
  })
  function update() {
    get('.play').hidden = state.hide || state.paused
    corner.hidden = state.hide
    if (summit !== state.summit) {
      summit = state.summit
      if (summit && !shown && !state.hide && !state.paused) {
        cue.hidden = false
        cue.classList.remove('done')
        shown = true
      }
    }
    if (state.hide || state.paused) cue.hidden = true
    else if (hidden) {
      cue.hidden = false
      cue.classList.remove('done')
    }
    hidden = state.hide
    if (menu.open !== state.paused) {
      if (state.paused) {
        arrange()
        swatch()
        menu.showModal()
        place()
      }
      else {
        menu.close()
        if (root.contains(document.activeElement)) document.activeElement.blur()
        view('menu')
        place()
      }
    }
    placeMinimap()
    if (state.paused) signup?.paint()
    const {sound} = state, score = lastMusic
    lastMusic = state.music
    paint()
    if (fade && (state.boundary || state.paused || state.hide)) {
      clearTimeout(fade)
      fade = null
    }
    if (!fade) notice()
    if (lastSound !== sound || score !== lastMusic) {
      const said = lastSound !== sound ? '音效已'+(sound ? '开启' : '关闭') : '音乐已'+(lastMusic ? '开启' : '关闭')
      lastSound = sound
      say(said)
    }
  }
  // A short note at the foot of the screen, in place of the controls strip,
  // such as Sound on. Never over the menu or the city limit. It returns a
  // function that takes this note back early, if it still shows.
  function say(text, time=1300) {
    if (state.paused || state.hide || state.boundary) return () => {}
    cue.hidden = true
    output.textContent = text
    clearTimeout(fade)
    const own = fade = setTimeout(()=>{ fade=null; notice() },time)
    return () => {
      if (fade !== own) return
      clearTimeout(fade)
      fade = null
      notice()
    }
  }
  function activity(device) {
    if (mode !== device) {
      if (mode === 'touch' && pad.querySelector('.down,.moving')) return
      root.classList.replace(mode,device)
      mode = device
      arrange()
      if (mode === 'controller' && !state.paused && !state.hide) {
        cue.hidden = false
        cue.classList.remove('done')
      }
    }
    if (mode !== 'controller') cue.classList.add('done')
  }
  function unplug() {
    if (mode === 'controller') activity(initial)
  }
  function navigate(step) {
    if (!raceCard.hidden) return raceKeys?.(step)
    // A panel's own steps first, where it has them; a step it leaves
    // (false) is the walk's below.
    const own = !panel.hidden && extras[showing]?.navigate
    if (own && own(step) !== false) return
    // The buttons on show, in reading order, on the card or the offered
    // panel: none that is hidden or meant for another kind of player, and
    // a link marked for the pad.
    const card = panel.hidden ? pauseCard : panel
    const buttons = [...card.querySelectorAll('button,a[data-pad]')].filter(b=>b.getClientRects().length && getComputedStyle(b).visibility === 'visible')
    if (!buttons.length) return
    const i = Math.max(0,buttons.indexOf(document.activeElement))
    if (!step) return buttons[i].click()
    if (Math.abs(step) === 1) {
      buttons[(i+step+buttons.length)%buttons.length].focus()
      return
    }
    // Up and down: the nearest row of buttons that way, and in it the one
    // nearest across. Past the last row, round to the first. Rows are read
    // from where the buttons sit, so a card in two columns works too.
    const centre = b => {
      const r = b.getBoundingClientRect()
      return {b, x:r.left+r.width/2, y:r.top+r.height/2}
    }
    const here = centre(buttons[i]), sign = Math.sign(step)
    const others = buttons.filter(b=>b !== buttons[i]).map(centre)
    if (!others.length) return
    const ahead = others.filter(o=>(o.y-here.y)*sign > 8)
    const pool = ahead.length ? ahead : others
    const ys = pool.map(o=>o.y)
    const line = sign > 0 ? Math.min(...ys) : Math.max(...ys)
    const row = pool.filter(o=>Math.abs(o.y-line) <= 12)
    row.sort((m,n)=>Math.abs(m.x-here.x)-Math.abs(n.x-here.x))
    row[0].b.focus()
  }
  function stick(x,y,dx,dy,run) {
    if (x === undefined) {
      base.classList.remove('moving','run')
      base.style.transform = knob.style.transform = ''
      return
    }
    base.classList.add('moving')
    base.classList.toggle('run',run)
    base.style.transform = 'translate('+x+'px,'+y+'px)'
    knob.style.transform = 'translate('+dx+'px,'+dy+'px)'
  }
  function aim(x,y) {
    swing.style.transform = 'translate('+x*16+'px,'+y*16+'px)'
  }
  function press(role, pressed) {
    get('[data-hold="'+role+'"]').classList.toggle('down',pressed)
  }
  function dispose() {
    clearTimeout(fade)
    if (menu.open) menu.close()
    placeMinimap()
    root.remove()
  }
  update()
  // A setting's short name, as the game finds out what it is.
  function rename(action, name) {
    const word = get('.settings [data-do="'+action+'"] span')
    if (word) word.textContent = name
    const entry = SETTINGS.find(e=>e.do === action)
    if (entry) entry.name = entry.label = name
    paint()
  }
  return {pad, update, say, rename, fullscreen, activity, stick, aim, press, navigate, unplug, dispose, view, offer, openPanel, back, home, keep, dock, setMinimap,
    // Whether the pause card itself is up: not the results, a board or a panel.
    get card(){return menu.open && !pauseCard.hidden},
    raceCard, atlasCard, set raceKeys(fn){raceKeys=fn}, set rumbles(fn){rumbles=fn; arrange()},
    // Which page of the menu is open, if one is: 'entry', 'map' or 'controls'.
    get page(){return menu.open && !panel.hidden ? showing : null},
    // Which the dialog shows while it is open: 'menu', 'race', 'panel' or 'atlas'.
    get viewing(){return !menu.open ? null : !pauseCard.hidden ? 'menu' : !raceCard.hidden ? 'race' : !panel.hidden ? 'panel' : 'atlas'},
    get device(){return mode==='controller'?'gamepad':mode==='touch'?'touch':'keyboard'}}
}
