// Courses players make, and the links that carry them. The game loads this
// the first time the maker is opened or a link to a course arrives, and
// never before. It runs one of these at a time:
//   build: the maker, which draws the frames itself while the game waits;
//   wait:  on the way to a course's start, while the city there arrives;
//   run:   a course raced in place of the city's, by the game's own race,
//          as a test run of the maker's (`try`) or from a link (`link`);
//   card:  its finish, over a still frame.
import { maker } from './maker.js'
import { raceOf } from './course.js'
import { encode, decode, fragment, FEET } from './code.js'
import { edgesOf, world, TILE } from './place.js'
import { refuse } from './fit.js'
import { finishCard, toast } from './card.js'
import { createRoutes } from '../routes.js'
import { course as chosen } from '../routes/chosen.js'
import { mapName, cityName } from '../../map.js'

const BENCH = 'swing-course-bench-'
const PATIENCE = 14

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}
function write(key,value) {
  try { localStorage.setItem(key,JSON.stringify(value)) } catch { /* This page only. */ }
}

export function courses(host) {
  const {ctx,game} = host
  const note = toast()
  let mode = null, kind = null, race = null, made = null, cardAt = 0
  let bench = null, wait = null, tested = false
  const card = finishCard({
    retry:()=>retry(),
    edit:()=>make(true),
    own:()=>make(false),
    roam:()=>leave()
  })
  function open() {
    bench ??= maker({ctx,game,city:mapName,
      saved:saved(),
      keep:b=>write(BENCH+mapName,{start:b.start,orbs:b.orbs,orb:true}),
      test:m=>test(m),
      exit:()=>exit()})
    return bench
  }
  // The layout last left on the bench in this city, as a link would carry
  // it, so nothing stored can hold more than a link may.
  // One kept before the start was an orb has the feet of a player standing
  // there: its orb goes round them.
  function saved() {
    const kept = read(BENCH+mapName)
    if (!kept?.start) return null
    if (!kept.orb) kept.start = {...kept.start,y:kept.start.y+FEET}
    if (!kept.orbs?.length) return {start:kept.start,orbs:[]}
    const back = decode(encode({city:mapName,start:kept.start,orbs:kept.orbs}) ?? '')
    return back ? {start:back.start,orbs:back.orbs} : null
  }

  // The maker, from the pause menu or a finish card. `resume`: back from a
  // test run, to the eye where it was.
  function make(resume = false) {
    const from = kind
    if (mode === 'build') return
    if (mode === 'run' || mode === 'card' || mode === 'wait') end()
    if (from === 'link') forget()
    host.leave(false)
    open().open(resume && tested)
    mode = 'build'
    menu()
  }
  // Leave the editor or the current run; the draft stays on this device.
  function away() {
    if (mode === 'build') bench.close()
    if (mode === 'run' || mode === 'card' || mode === 'wait') end()
    tested = false
    mode = null
    menu()
  }
  function exit() {
    bench.close()
    mode = null
    tested = false
    // The player is where they were; in a streamed city, the ground under
    // them may have gone while the eye was away.
    arrive(game.motor.position,()=>{
      mode = null
      menu()
      host.resume()
    })
  }

  // A run of the course on the bench, from its start.
  function test(m) {
    const code = encode(m)
    if (!code) return
    bench.close()
    tested = true
    begin(decode(code),'try')
  }
  function arrived(hash) {
    const course = decode(fragment(hash))
    const why = refuse(course,mapName,edgesOf(ctx))
    if (why) {
      forget()
      note.show(why === 'broken' ? '赛道链接已失效。' : '这条赛道不适用于当前城市。',5000)
      return false
    }
    begin(course,'link')
    return true
  }
  // The link is done with: the address goes back to the game's own.
  function forget() {
    if (/^#c=/.test(location.hash)) history.replaceState(history.state,'',location.pathname+location.search)
  }

  function begin(course,how) {
    made = course
    kind = how
    if (race) { game.course(null); race.dispose() }
    race = createRoutes(ctx,raceOf(course,chosen,how === 'try' ? {label:'试跑',titled:false} : {}))
    host.leave(true)
    // The city's race steps aside now, and its panel with it, even while
    // the city round the start is on its way.
    game.course(race)
    arrive(course.start,spawn)
  }
  // In the start orb, facing the first orb, the clock waiting for the
  // middle of the body to leave it: standing, where the orb's middle is a
  // standing body's, else falling from there.
  let here = null
  function spawn() {
    const s = made.start, first = made.orbs[0]
    const x = first.x-s.x, y = first.y-s.y, z = first.z-s.z
    const yaw = Math.atan2(-x,-z), pitch = Math.max(.12,Math.min(.85,Math.atan2(-y,Math.hypot(x,z))+.32))
    here ??= world(ctx,game.motor)
    const floor = here.under(s.x,s.y,s.z)
    const stand = !!floor && !floor.water && s.y-floor.y <= FEET+.6
    card.hide()
    game.reset({position:[s.x,stand ? floor.y+.02 : s.y-FEET,s.z],heading:Math.PI+yaw,view:{yaw,pitch,zoom:6.1},
      start:game.t})
    mode = 'run'
    cardAt = 0
    menu()
    host.resume()
  }
  // R, Restart or Retry during a course: its start again.
  function retry() {
    if (mode !== 'run' && mode !== 'card') return false
    const p = game.motor.position, s = made.start
    if (Math.hypot(p.x-s.x,p.z-s.z) < 500) spawn()
    else arrive(s,spawn)
    return true
  }
  // Out of the course, into free roam where the player is.
  function leave() {
    if (mode !== 'run' && mode !== 'card') return
    end()
    forget()
    mode = null
    menu()
    host.resume()
  }
  function end() {
    card.hide()
    game.course(null)
    race?.dispose()
    race = null
    kind = null
    wait = null
  }

  // In a streamed city, hold on the way to a point until the ground round
  // it has arrived (or a while has passed), drawing the city from above it.
  function arrive(p,then) {
    if (!ctx.island) return then()
    wait = {x:p.x,y:p.y,z:p.z,then,t:0,calm:0}
    mode = 'wait'
    note.show('正在加载赛道…',0)
  }
  function ready(p) {
    const r = 180
    for (const tile of ctx.island.tiles.values()) {
      const x0 = tile.i*TILE, z0 = tile.j*TILE
      const near = Math.max(x0-p.x,0,p.x-x0-TILE) < r && Math.max(z0-p.z,0,p.z-z0-TILE) < r
      if (near && tile.state !== 'shown' && tile.state !== 'solid') return false
    }
    return true
  }
  function waiting(dt) {
    const w = wait, cam = ctx.camera
    w.t += dt
    cam.position.set(w.x+30,w.y+25,w.z+30)
    cam.lookAt(w.x,w.y,w.z)
    ctx.render(game.t+w.t,dt,cam.position.clone().set(w.x,w.y,w.z),game.actor)
    w.calm = w.t > .25 && ready(w) ? w.calm+1 : 0
    if (w.calm > 4 || w.t > PATIENCE) {
      wait = null
      note.hide()
      ctx.cut?.()
      w.then()
    }
  }

  // The pause menu's row under its tiles says what a course offers now:
  // back to the builder during a test run; from a linked course, the way
  // out. The Map
  // page has the Course Builder itself.
  function menu() {
    const entry = document.querySelector('.ink-controls [data-do="maker"]')
    const out = document.querySelector('.ink-controls [data-do="leaveCourse"]')
    if (entry) entry.hidden = kind !== 'try'
    if (out) out.hidden = kind !== 'link'
  }
  return {
    make,
    arrived,
    leave,
    retry,
    // Out of the maker or a course, for the city's own (main.js resets).
    home() { away(); forget() },
    get current() {
      if (mode === 'build') return {code:null}
      return mode === 'run' || mode === 'card' || mode === 'wait' ? {code:made.code} : null
    },
    // The course pill shows the editor or the custom run when active.
    get title() {
      if (mode === 'build') return '自定义赛道'
      if (mode !== 'run' && mode !== 'card' && mode !== 'wait') return null
      return '自定义赛道'
    },
    // Each frame the game would step: whether this holds the frame instead.
    get holds() { return mode === 'build' || mode === 'wait' || mode === 'card' },
    get racing() { return mode === 'run' },
    // Whether its clock is running.
    get running() { return mode === 'run' && race?.state === 'run' },
    // `again`: the picture is to be drawn again, held still (a new size).
    frame(dt,again) {
      if (mode === 'build') bench.frame(dt)
      else if (mode === 'wait') waiting(dt)
      else if (again) game.render(0,false)
    },
    // After the game's steps: what the course's race has said.
    heard() {
      if (mode !== 'run' || !race) return
      for (let news; (news = race.poll());) {
        if (news.type === 'pass') host.bell(news.index,news.last)
        else if (news.type === 'finish') cardAt = game.t+.2
      }
      if (cardAt && game.t >= cardAt && race.finished) {
        cardAt = 0
        mode = 'card'
        card.show(race.result,{own:kind === 'try',where:cityName()})
      }
    }
  }
}
