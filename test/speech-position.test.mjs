import test from 'node:test'
import assert from 'node:assert/strict'
import { speechPosition } from '../src/game/input/speech-position.js'

test('the opening bubble moves beside a blocked desktop anchor',()=>{
  const card = {left:470,top:145,right:810,bottom:258}
  const position = speechPosition(640,300,276,70,1280,[card])
  assert(position.y<card.top || position.x+138<card.left || position.x-138>card.right)
})

test('the portrait bubble fits above the speaker and keeps clear of the title',()=>{
  const card = {left:82,top:168,right:309,bottom:249}
  const position = speechPosition(195,345,276,70,390,[card])
  assert(position.y-70>=card.bottom || position.y<=card.top)
  assert(position.x-138>=12 && position.x+138<=378)
  assert(position.y<345)
})

test('the bubble waits for space if the HUD fills the area above the character',()=>{
  assert.equal(speechPosition(195,160,276,70,390,[{left:10,top:20,right:380,bottom:145}]),null)
})
