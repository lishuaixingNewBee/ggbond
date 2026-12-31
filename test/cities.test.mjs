// Two cities: which one a page builds, the title card that names it, the
// share text and link that carry it, and the other city's board.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'

const stored=new Map()
globalThis.localStorage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,String(v))}
globalThis.__SITE__={origin:'https://example.com',title:'swing city'}
const map=await import('../src/map.js')
const {createRoutes,titleTime}=await import('../src/game/routes.js')
const share=await import('../src/game/routes/share.js')
const {leaderboard}=await import('../src/game/routes/board.js')
const loop=await import('../src/game/routes/course.js')
const {race}=await import('../worker/race.js')
const {database}=await import('./d1.mjs')

test('cities: Sunset City by default, and an explicit choice survives a reload',()=>{
  stored.clear()
  assert.equal(map.chosenMap(''),'sunset')
  stored.set('swing-map','manhattan')
  assert.equal(map.chosenMap(''),'sunset','ignore the old automatically saved default')
  map.remember('manhattan')
  assert.equal(stored.get('ggbond-map'),'manhattan')
  assert.equal(map.chosenMap(''),'manhattan')
  assert.equal(map.chosenMap('?map=sunset'),'manhattan')
  stored.set('ggbond-map','brooklyn')
  assert.equal(map.chosenMap(''),'sunset')
})

test('cities: course links still select their map, and old room links do not',()=>{
  stored.clear()
  assert.equal(map.chosenMap('','#c=1m.example'),'manhattan')
  assert.equal(map.chosenMap('','#room=manhattan-3'),'sunset')
  map.remember('manhattan')
  assert.equal(map.chosenMap('','#room=sunset-2'),'manhattan')
  stored.clear()
})

test('cities: direct hash links override the saved choice and keep the host path',()=>{
  map.remember('sunset')
  assert.equal(map.chosenMap('','#/manhattan'),'manhattan')
  assert.equal(map.routedMap('#/unknown'),null)
  assert.equal(map.cityAddress('sunset','https://example.com/ggbond/?ref=1#/manhattan'),
    'https://example.com/ggbond/?ref=1#/sunset')
  stored.clear()
})

test('cities: a browser that keeps nothing gets Sunset City',()=>{
  const kept=globalThis.localStorage
  try{
    globalThis.localStorage={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}}
    assert.equal(map.chosenMap(''),'sunset')
    assert.doesNotThrow(()=>map.remember('manhattan'))
    delete globalThis.localStorage
    assert.equal(map.chosenMap(''),'sunset')
  }finally{globalThis.localStorage=kept}
})

test('cities: only a capture build picks a city from the address',()=>{
  stored.clear()
  globalThis.__CAPTURE__=true
  try{
    assert.equal(map.chosenMap('?map=sunset'),'sunset')
    assert.equal(map.chosenMap('?map=nowhere'),'sunset')
    // A capture page keeps the city its tools were made for.
    assert.equal(map.chosenMap('?proof'),'sunset')
    assert.equal(map.chosenMap('?proof&map=manhattan'),'manhattan')
    map.remember('manhattan')
    assert.equal(map.chosenMap('?proof'),'manhattan')
    assert.equal(map.chosenMap('?proof&map=sunset'),'sunset')
    // Its switcher keeps the address naming the city it chose.
    assert.equal(map.cityAddress('sunset','https://example.com/?proof&map=manhattan#x'),'https://example.com/?proof=&map=sunset#/sunset')
    assert.equal(map.cityAddress('sunset','https://example.com/?proof'),'https://example.com/?proof=#/sunset')
  }finally{delete globalThis.__CAPTURE__;stored.clear()}
})

test('cities: display names and hash addresses',()=>{
  assert.deepEqual(map.cities.map(c=>c.label),['曼哈顿','日落城'])
  assert.equal(map.cityName('sunset'),'日落城')
  assert.equal(map.cityName('manhattan'),'曼哈顿')
  assert.equal(map.cityAddress('sunset','https://example.com/?ref=1&map=manhattan#x'),'https://example.com/?ref=1#/sunset')
  assert.equal(map.cityAddress('manhattan','https://example.com/'),'https://example.com/#/manhattan')
})

test('cities: a share names the city and the course, and links to the game alone',()=>{
  assert.equal(share.link,'https://example.com/')
  const words=share.words({time:12345})
  assert.match(words,new RegExp(map.cityName()))
  assert.match(words,/天台竞速/)
  assert.match(words,/2:03\.45/)
})

const move=(routes,input={})=>{
  const position=new Vector3(loop.start.x,loop.start.y,loop.start.z),motor={position,velocity:new Vector3(),action:{mode:'ground'}}
  routes.step(1,1/60,motor,input)
}

test('title card: up on every load, gone after a few seconds of play',()=>{
  const routes=createRoutes({shapes:[],waterAt:()=>false})
  assert.equal(routes.titled,true)
  for(let t=0;t<titleTime-.1;t+=.1){move(routes);routes.painted(.1)}
  assert.equal(routes.titled,true)
  // A paused game paints nothing new: the card keeps its time.
  routes.painted(0)
  assert.equal(routes.titled,true)
  routes.painted(.2)
  assert.equal(routes.titled,false)
  // Back on the summit, it stays gone until the next load.
  routes.reset()
  move(routes)
  assert.equal(routes.titled,false)
  // Another course gives way to the city's: up again, for as long.
  routes.retitle()
  assert.equal(routes.titled,true)
  routes.painted(titleTime-.1)
  assert.equal(routes.titled,true)
  routes.painted(.2)
  assert.equal(routes.titled,false)
  // A new page: up again, with no flag kept anywhere.
  assert.equal(createRoutes({shapes:[],waterAt:()=>false}).titled,true)
  assert.ok(![...stored.keys()].some(k=>/hint/.test(k)))
})

test('title card: the first move takes it away',()=>{
  for(const input of [{x:1},{y:-1},{jump:true},{grip:true},{dive:true}]){
    const routes=createRoutes({shapes:[],waterAt:()=>false})
    move(routes,{})
    assert.equal(routes.titled,true)
    move(routes,input)
    assert.equal(routes.titled,false,JSON.stringify(input))
  }
})

test('board: a Manhattan page reads and posts to its own board, under its own key',async()=>{
  const {choose}=await import('../src/game/routes/chosen.js')
  const island=await import('../src/game/routes/manhattan.js')
  const {db}=database()
  const asked=[]
  globalThis.fetch=async(path,init={})=>{
    asked.push(path)
    return race(new Request('https://example.com'+path,init),{PLAY:db},Date.UTC(2026,11,14,12))
  }
  choose(island)
  try{
    const board=leaderboard()
    await board.probe()
    assert.equal(board.status,'on')
    assert.deepEqual(asked,['/race/board?route='+island.version])
  }finally{choose(loop)}
})
