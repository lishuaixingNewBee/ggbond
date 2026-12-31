// What the Multiplayer panel shows (src/crowd/card.js), from plain facts.
import test from 'node:test'
import assert from 'node:assert/strict'
import {card} from '../src/crowd/card.js'

const cities=[{name:'manhattan',label:'Manhattan'},{name:'sunset',label:'Sunset City'}]
const facts=(more={})=>({on:true,from:'play',live:1234,answer:{cap:60,at:0,cities:{manhattan:[60,35,12],sunset:[4]}},
  here:{city:'manhattan',index:1,people:36,names:['Zed','Amy'],me:'Rook'},city:'manhattan',cities,cap:60,joining:null,
  say:'',share:true,...more})
const text=html=>html.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()

test('online now: everyone playing, and those in multiplayer in each city',()=>{
  const said=text(card(facts()))
  assert.match(said,/在线玩家 1,234 人在线/)
  assert.match(said,/多人模式：Manhattan 107 · Sunset City 4/)
  // Without the count of everyone, those in multiplayer.
  assert.match(text(card(facts({live:null}))),/在线玩家 111 人在线/)
  assert.match(text(card(facts({live:null,answer:null}))),/在线玩家 … /)
})

test('your room: the city, its number, its count, and only the names it has shown',()=>{
  const said=text(card(facts()))
  assert.match(said,/我的房间 Manhattan · 房间 2 36 人 Rook 你 Amy Zed \+ 33 人未显示昵称/)
  // This player's own name only once the room shows it.
  const unnamed=card(facts({here:{city:'manhattan',index:1,people:1,names:[],me:null}}))
  assert.match(text(unnamed),/房间 2 1 人 1 人未显示昵称/)
  assert(!unnamed.includes('class="names"'))
  // Names are the room's, written as text.
  const odd=card(facts({here:{city:'manhattan',index:0,people:2,names:['<b>x</b>'],me:null}}))
  assert(odd.includes('&#60;b&#62;x&#60;/b&#62;'))
  assert.match(text(card(facts({here:null}))),/我的房间 正在加入…/)
  assert.match(text(card(facts({here:null,joining:2}))),/我的房间 正在加入房间 3…/)
})

test('rooms: each with its count, a Join where there is space, and none where full or here',()=>{
  const html=card(facts())
  assert.match(text(html),/房间列表 · Manhattan 房间 1 60 \/60 已满 房间 2 36 \/60 当前房间 房间 3 12 \/60 加入/)
  const joins=[...html.matchAll(/data-act="join" data-room="(\d)"/g)].map(m=>Number(m[1]))
  assert.deepEqual(joins,[2])
  // A room being joined says so in place of its button.
  const joining=card(facts({joining:2}))
  assert(!joining.includes('data-act="join"'))
  assert.match(text(joining),/房间 3 12 \/60 正在加入…/)
  // No full button is a button: the gamepad's way round skips it.
  assert(!/<button[^>]*disabled/.test(html))
})

test('invite: shared where the page can, else copied, and only from a room',()=>{
  assert.match(text(card(facts())),/邀请好友/)
  assert.match(text(card(facts({share:false}))),/复制邀请链接/)
  assert(!card(facts({here:null})).includes('data-act="invite"'))
})

test('single player: a plain button at the foot, and in single player the panel offers multiplayer alone',()=>{
  const on=card(facts())
  assert.match(on,/<button type="button" class="solo" data-act="solo">单人模式<\/button>$/)
  assert(!/aria-pressed|class="switch"|data-act="toggle"/.test(on))
  const off=card(facts({on:false}))
  assert.match(text(off),/你正在单人模式中游玩。/)
  assert.match(off,/class="go" data-act="multi">进入多人模式</)
  assert(!off.includes('data-act="solo"'))
  for(const act of ['join','invite'])assert(!off.includes('data-act="'+act+'"'),act)
  assert(!off.includes('在线玩家'))
  // A game with no crowd now says so, and fetches nothing more of rooms.
  const resting=card(facts({answer:'off',here:null}))
  assert.match(text(resting),/多人服务暂不可用/)
  assert.match(resting,/data-act="solo">单人模式</)
  assert(!resting.includes('data-act="join"'))
})

test('an X alone back to the game when opened straight from it, Back to the menu from the menu',()=>{
  const fromPlay=card(facts())
  assert.doesNotMatch(fromPlay,/data-act="back"/)
  assert.match(fromPlay,/class="close" data-act="close" aria-label="关闭并返回游戏"/)
  const fromMenu=card(facts({from:'menu'}))
  assert.match(text(fromMenu),/多人游戏 返回/)
  assert.doesNotMatch(fromMenu,/data-act="close"/)
  assert.match(text(card(facts({say:'Room 1 is full'}))),/Room 1 is full/)
})
