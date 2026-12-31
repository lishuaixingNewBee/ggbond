// The Controls page: every control the game binds, for each device, and
// nothing it does not bind.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GUIDE, DEVICES, markup, list } from '../src/game/input/guide.js'

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8')
const keysOf = device => GUIDE[device].rows.flatMap(([,...keys])=>keys)
const row = (device, what) => GUIDE[device].rows.find(r=>r[0] === what)?.slice(1)

test('the keyboard page lists each key the game binds, and only those',()=>{
  const controls = read('src/game/controls.js')
  // The game's own bindings, as controls.js has them.
  for (const [code, said] of [['KeyP','P'],['Escape','Esc'],['KeyR','R'],['KeyV','V'],['KeyF','F'],['KeyT','T'],['KeyH','H'],
    ['KeyM','M'],['KeyG','G'],['KeyE','E'],['Space','Space'],['KeyQ','Q'],['ControlLeft','Ctrl'],['KeyC','C']]) {
    assert.match(controls,new RegExp(code+"[:'\\s,]"),code)
    assert(keysOf('keyboard').includes(said),said)
  }
  assert.match(read('src/game/routes/plot.js'),/MAP_KEY = 'KeyN'/)
  assert.deepEqual(row('keyboard','城市大地图'),['N'])
  assert.deepEqual(row('keyboard','开关音乐'),['M'])
  assert.deepEqual(row('keyboard','打开或关闭电台面板'),['U'])
  assert.deepEqual(row('keyboard','移动'),['W','A','S','D'])
  assert.deepEqual(row('keyboard','摆荡（按住）'),['E'])
  assert(!keysOf('keyboard').includes('Tab'))
  assert.deepEqual(row('keyboard','暂停'),['Esc','P'])
  // Nothing bound that the game does not have.
  for (const key of keysOf('keyboard')) assert(!/^(B|K|L|O|I|Z|X|J)$/.test(key),key)
})

test('the gamepad page follows the standard pad as gamepad.js reads it',()=>{
  const pad = read('src/game/input/gamepad.js')
  assert.match(pad,/held\.grip\.set\('pad',bits & RT\)/)
  assert.match(pad,/held\.jump\.set\('pad',bits & A\)/)
  assert.match(pad,/held\.dive\.set\('pad',bits & B\)/)
  assert.match(pad,/pad\.run = !!\(bits & LT\)/)
  assert.match(pad,/if \(down & Y\) return invoke\('map'\)/)
  assert.match(pad,/if \(down & VIEW\) return invoke\('reset'\)/)
  assert.match(pad,/if \(down & MENU\) return invoke\('togglePause'\)/)
  assert.deepEqual(row('gamepad','摆荡（按住）'),['RT'])
  assert.deepEqual(row('gamepad','跳跃'),['A'])
  assert.deepEqual(row('gamepad','俯冲'),['B'])
  assert.deepEqual(row('gamepad','冲刺'),['LT'])
  assert.deepEqual(row('gamepad','城市大地图'),['Y'])
  assert.deepEqual(row('gamepad','重新开始'),['View'])
  assert.deepEqual(row('gamepad','暂停'),['Menu'])
  assert.deepEqual(row('gamepad','缩放'),['LB','RB'])
})

test('the touch page names the buttons on the screen and the gestures, no keys',()=>{
  const overlay = read('src/game/input/overlay.js')
  for (const [role,label] of [['jump','跳跃'],['dive','俯冲'],['grip','按住并拖动以摆荡']])
    assert.match(overlay,new RegExp("touch\\('"+role+"','"+label+"'\\)"))
  for (const key of keysOf('touch')) assert(key.startsWith('~'),key)
  assert(GUIDE.touch.rows.some(([what])=>what === '绕过楼角'))
})

test('the page: a tab for each device, the one in use chosen, its list a table of what and how',()=>{
  assert.deepEqual(DEVICES,['keyboard','touch','gamepad'])
  const html = markup('touch',true)
  assert.match(html,/<h2 id="controls-title">操作指南<\/h2>/)
  // Straight from play an X alone; from the menu Back alone.
  assert.doesNotMatch(html,/data-act="back"/)
  assert.match(html,/data-act="close"/)
  assert.doesNotMatch(markup('touch',false),/data-act="close"/)
  assert.match(markup('touch',false),/data-act="back"/)
  assert.match(html,/role="tablist" aria-label="输入设备"/)
  assert.match(html,/data-device="touch" aria-selected="true"/)
  assert.match(html,/data-device="keyboard" aria-selected="false"/)
  assert.match(list('keyboard'),/<dt>开关音乐<\/dt><dd><kbd>M<\/kbd><\/dd>/)
  assert.match(list('keyboard'),/<dt>暂停<\/dt><dd><kbd>Esc<\/kbd><i>或<\/i><kbd>P<\/kbd><\/dd>/)
  assert.match(list('touch'),/<dt>城市大地图<\/dt><dd><span>点按地图<\/span><\/dd>/)
  // Offered to the menu, opened on the device in use.
  assert.match(read('src/main.js'),/ui\.menu\.offer\(controlsPanel\(\{device:\(\)=>ui\.device,sense\}\),'controls'\)/)
})

test('the Map page: View map and the Course Builder, then every course; the course button opens it',()=>{
  const live = read('src/game/live.js'), main = read('src/main.js')
  const page = live.slice(live.indexOf('export function mapPanel'))
  assert.match(page,/data-act="view" aria-keyshortcuts="N">\$\{icon\('map'\)\}<span>查看地图<\/span><kbd>N<\/kbd>/)
  assert.match(page,/data-act="make">\$\{icon\('brick'\)\}<span>赛道编辑器<\/span>/)
  assert(page.indexOf('data-act="view"') < page.indexOf('<h3>官方赛道</h3>'))
  assert.match(main,/ui\.menu\.offer\(mapPanel\(/)
  assert.match(main,/look:\(\)=>actions\.look\(\)/)
  // View map opens the big map from the page, and closing it returns there.
  assert.match(main,/chart\.open\('map'\)/)
  assert.match(main,/if\(from==='map'\)ui\.menu\.openPanel\('menu','map'\)/)
})
