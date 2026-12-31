// The pause menu's main page: the heading and Resume; five tiles, each the
// way to a page of the menu or a thing to do, in this order: Account (the
// panel the game offers, overlay.js), the Leaderboard, Map
// (the courses and the big map), Controls and Restart; a row under them,
// shown only with a course from a link on or a test run of the builder;
// and the settings as a row of round switches. Then the stub, Get Updates
// and the five links (ink.js, stub.js), under the page on an upright
// screen and beside it on a wide one (controls.css). Plain markup, kept
// apart from the page so it can be read and tested.
import { icon, stubMarkup } from './ink.js'

export const key = text => '<kbd>'+text+'</kbd>'
// A tile to a page of the menu (overlay.js offer()), hidden until the
// game offers it. Account shows the portrait of the person playing.
const tile = (page, label, glyph) => `
  <button data-panel="${page}" type="button" aria-haspopup="dialog" hidden>
    ${glyph === 'swatch' ? '<i class="swatch"></i>' : icon(glyph)}<span>${label}</span>
  </button>`
const button = (action, label, glyph, code='') => `
  <button data-do="${action}" type="button"${code ? ` aria-keyshortcuts="${code === 'Esc'?'Escape':code}"` : ''}>
    ${icon(glyph)}<span>${label}</span>${code ? key(code) : ''}
  </button>`

// A switch that is on or off: lit when on, faded and struck through when off.
const onOff = (field, on, off) => s => s[field] ? {on:true, value:'开启', icon:on} : {on:false, value:'关闭', icon:off}
const qualityLabel = {auto:'自动', high:'高', low:'低'}

// The settings, in order. Adding one is one entry here: `do` is the action
// a tap invokes, `name` the short word on it and `label` its full name for
// a screen reader when the word is not enough. `show(state)` gives its
// look: `value`, the word under the name; `icon`, a mark from ink.js; and
// `on`, true or false for a switch (its aria-pressed), left out for a
// choice such as the graphics, which is never "off". `choice:true` keeps a
// two-way choice lit both ways. `only` lists the players it is shown to
// ('touch', 'keys', 'controller'; all when left out), and `able(device, mode)`
// false leaves it out where the device cannot do it.
export const SETTINGS = [
  {do:'toggleSound', name:'音效', show:onOff('sound','sound','muted')},
  {do:'toggleNight', name:'天色', choice:true,
    show:s=>({on:!!s.night, value:s.night?'暮色':'夕阳', icon:s.night?'moon':'sun'})},
  {do:'quality', name:'画质', choice:true, show:s=>({value:qualityLabel[s.quality] ?? qualityLabel.auto, icon:'gauge'})},
  // The camera assist: on, the view turns by itself to follow the player.
  {do:'toggleAssist', name:'自动镜头', label:'自动镜头跟随', show:onOff('assist','auto','manual')},
  // One switch for the phone's pulse and the gamepad's rumble: shown where
  // the phone can vibrate (navigator.vibrate, which an iPhone lacks) or the
  // pad in use can rumble.
  {do:'toggleHaptics', name:'振动', label:'振动', only:['touch','controller'],
    able:(device,mode)=>mode === 'touch' ? device.pulse : device.rumble, show:onOff('haptics','pulse','still')},
  // Fullscreen for a keyboard or a gamepad, where the browser offers it; a
  // phone's own screen needs none.
  {do:'fullscreen', name:'全屏', only:['keys','controller'], able:device=>device.fullscreen,
    show:onOff('fullscreen','full','full')},
  // The game's soundtrack, on or off, as M does.
  {do:'toggleMusic', name:'音乐', label:'音乐', show:onOff('music','sound','muted')}
]

// What a screen reader hears: the name, and for a choice its value too.
// A switch says on or off by its pressed state.
export const spoken = (entry, look) => (entry.label||entry.name)+('on' in look && !entry.choice ? '' : ': '+look.value)

// Whether a setting is offered to this kind of player on this device.
export const offered = (entry, mode, device={}) =>
  (!entry.only || entry.only.includes(mode)) && (!entry.able || !!entry.able(device,mode))

export function setting(entry, state, device={}, mode='keys') {
  const look = entry.show(state)
  const kind = entry.choice ? 'choice' : 'switch'
  const hidden = offered(entry,mode,device) ? '' : ' hidden'
  const pressed = 'on' in look ? ` aria-pressed="${look.on}"` : ''
  return `<button data-do="${entry.do}" type="button" class="${kind}"${pressed} aria-label="${spoken(entry,look)}"${hidden}>`+
    `${icon(look.icon)}<span>${entry.name}</span><b>${look.value}</b></button>`
}

// `signup` leaves room for Get Updates; `device` says what this device can
// do ({pulse, fullscreen}), `mode` which kind of player starts ('touch',
// 'keys' or 'controller'), and `state` sets the switches as they start.
export function markup({signup=false, state={}, device={}, mode='keys'}={}) {
  return `
        <div class="page">
        <header>
          <h2 id="pause-title">游戏暂停</h2>
          ${button('resume','继续游戏','play','Esc')}
        </header>
        <div class="actions" role="group" aria-label="菜单">
          ${tile('entry','账号与装扮','swatch')}
          ${button('board','排行榜','trophy','Tab')}
          ${tile('map','地图','map')}
          ${tile('controls','操作指南','keys')}
          ${tile('radio','直播电台','radio')}
          ${button('reset','重新开始','reset','R')}
        </div>
        <div class="actions make">
          <button data-do="maker" type="button" hidden>${icon('brick')}<span>返回赛道编辑器</span></button>
          <button data-do="leaveCourse" type="button" hidden>${icon('exit')}<span>离开赛道</span></button>
        </div>
        <div class="settings" role="group" aria-label="设置">
          ${SETTINGS.map(entry=>setting(entry,state,device,mode)).join('\n          ')}
        </div>
        </div>
        ${stubMarkup(signup)}`
}
