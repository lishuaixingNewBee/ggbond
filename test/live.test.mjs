import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {live,span,fresh} from '../worker/live.js'
import worker from '../worker/index.js'
import {database} from './d1.mjs'

const now=Date.UTC(2026,11,14,12)
const seconds=Math.floor(now/1000)
const cols='session_id,player_id,day,started_at,updated_at,input_type,revision,live,active_ms,frames,swings,dives,jumps,climbs,resets,challenges,finishes,metres,peak_cms,swing_ms,run_ms,air_ms,climb_ms,swim_ms'
// A play session as /play leaves it: `ago` seconds since its last report.
function played(sql,session,player,ago,on=1){
  sql.prepare(`INSERT INTO play_sessions (${cols}) VALUES (?,?,'2026-12-14',?,?,'touch',2,?,60000,0,0,0,0,0,0,0,0,0,0,60000,0,0,0,0)`)
    .run(session,player,seconds-ago-60,seconds-ago,on)
}
// A shared cache like the edge's, in memory: the stored responses by URL.
function edge(){
  const kept=new Map
  return {kept,
    async match(request){return kept.get(request.url)?.clone()},
    async put(request,response){kept.set(request.url,response.clone())}}
}
// The binding, counting the statements that reach it.
function counted(db){
  const seen={n:0}
  return {seen,db:{prepare(q){seen.n++;return db.prepare(q)}}}
}
const get=(path='/play/live')=>new Request('https://swing.example'+path)

test('live: counts browsers in play in the last 75 seconds, once each',async()=>{
  const {db,sql}=database()
  played(sql,'a1','alice',5)
  played(sql,'a2','alice',30)           // the same browser in a second tab
  played(sql,'b1','bob',span-1)
  played(sql,'c1','carol',span)         // just outside the window
  played(sql,'d1','dan',10,0)           // stopped playing: not live
  played(sql,'e1','erin',3600)          // an hour ago
  const response=await live(get(),db,now,null)
  assert.equal(response.status,200)
  assert.equal(response.headers.get('Content-Type'),'application/json')
  assert.deepEqual(await response.json(),{live:2,at:seconds})
})

test('live: one count every ten seconds for the whole game, one row read per location, and never older than ten seconds',async()=>{
  const {db:base,sql}=database()
  for(let i=0;i<150;i++)played(sql,'s'+i,'p'+i,i%60)
  const {db,seen}=counted(base),cache=edge()
  const counts=()=>sql.prepare("SELECT COUNT(*) AS n FROM race_stats WHERE key='live'").get().n
  const first=await live(get(),db,now,cache)
  assert.deepEqual(await first.json(),{live:150,at:seconds})
  assert.equal(first.headers.get('Cache-Control'),'public, max-age='+fresh)
  // The stored answer, then the count that stores a new one.
  assert.equal(seen.n,2)
  assert.equal(counts(),1)
  // More players arrive; within ten seconds everyone here gets the shared
  // answer, and a browser may keep it only for what is left of the ten.
  for(let i=150;i<160;i++)played(sql,'s'+i,'p'+i,0)
  for(const later of [1,4,9]){
    const r=await live(get('/play/live?x='+later),db,now+later*1000,cache)
    assert.deepEqual(await r.json(),{live:150,at:seconds})
    assert.equal(r.headers.get('Cache-Control'),'public, max-age='+(fresh-later))
  }
  assert.equal(seen.n,2,'The database is not asked again here in ten seconds')
  // Another location within the ten seconds: one row read, no count, the
  // same answer, for what is left of the ten.
  const there=await live(get(),db,now+3000,edge())
  assert.deepEqual(await there.json(),{live:150,at:seconds})
  assert.equal(there.headers.get('Cache-Control'),'public, max-age='+(fresh-3))
  assert.equal(seen.n,3)
  const fresher=await live(get(),db,now+fresh*1000,cache)
  assert.deepEqual(await fresher.json(),{live:160,at:seconds+fresh})
  assert.equal(seen.n,5)
  // A stored answer from the future, as after a clock step, is not trusted.
  const back=await live(get(),db,now,edge())
  assert.deepEqual(await back.json(),{live:160,at:seconds})
  assert.equal(counts(),1)
  // Without race_stats, each location counts for itself, as before.
  sql.exec('DROP TABLE race_stats')
  assert.deepEqual(await (await live(get(),db,now,edge())).json(),{live:160,at:seconds})
})

test('live: reads only the last moments through the play_recent index, and works without it',async()=>{
  const {db,sql}=database()
  const query='SELECT COUNT(DISTINCT player_id) AS n FROM play_sessions WHERE live=1 AND updated_at>?'
  const plan=()=>sql.prepare('EXPLAIN QUERY PLAN '+query).all(seconds-span).map(r=>r.detail).join(' | ')
  for(let i=0;i<500;i++)played(sql,'old'+i,'q'+i,3600+i*60,i%2)
  for(let i=0;i<120;i++)played(sql,'s'+i,'p'+i,i%70)
  assert.match(plan(),/SEARCH play_sessions USING INDEX play_recent \(updated_at>\?\)/)
  sql.exec('ANALYZE')
  assert.match(plan(),/USING INDEX play_recent/)
  assert.deepEqual(await (await live(get(),db,now,null)).json(),{live:120,at:seconds})
  // A database made before the index: the same answer, from every row.
  sql.exec('DROP INDEX play_recent')
  assert.match(plan(),/SCAN play_sessions/)
  assert.deepEqual(await (await live(get(),db,now,null)).json(),{live:120,at:seconds})
})

test('live: no database, another method or a failing database',async()=>{
  const none=await live(get(),undefined,now,null)
  assert.equal(none.status,204)
  assert.equal(none.headers.get('Cache-Control'),'no-store')
  const {db}=database()
  assert.equal((await live(new Request('https://swing.example/play/live',{method:'POST',body:'{}'}),db,now,null)).status,404)
  const broken={prepare(){return {bind(){return {async first(){throw new Error('D1_ERROR')}}}}}}
  const cache=edge()
  const down=await live(get(),broken,now,cache)
  assert.equal(down.status,503)
  assert.equal(down.headers.get('Cache-Control'),'no-store')
  assert.equal(cache.kept.size,0,'A failure is not shared')
  // A cache that fails is only a slower count.
  const flaky={async match(){throw new Error('cache')},async put(){throw new Error('cache')}}
  assert.equal((await live(get(),db,now,flaky)).status,200)
})

test('live: the Worker answers /play/live wherever it is asked, home or not',async()=>{
  const {db,sql}=database()
  // The Worker reads the real clock, so this one's report is a second before it.
  played(sql,'a1','alice',seconds-Math.floor(Date.now()/1000)+1)
  const response=await worker.fetch(new Request('https://old.example/play/live'),{PLAY:db,HOME:'https://swing.example'})
  assert.equal(response.status,200)
  assert.equal((await response.json()).live,1)
  assert.equal((await worker.fetch(new Request('https://swing.example/play/live'),{})).status,204)
})

test('the course button opens the map from the top-right row',()=>{
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
  const overlay=readFileSync(new URL('../src/game/input/overlay.js',import.meta.url),'utf8')
  assert.match(main,/ui\.menu\.dock\(course\.node\)/)
  assert.match(overlay,/corner\.insertBefore\(node, corner\.querySelector\('\.pause'\)\)/)
  assert.match(main,/courseButton\(\{open:\(\)=>page\('map'\)\}\)/)
  assert.match(main,/ui\.menu\.openPanel\('play',at\)/)
})
