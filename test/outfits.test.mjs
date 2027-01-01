import test from 'node:test'
import assert from 'node:assert/strict'
import {register} from 'node:module'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import {outfits,ayakaOutfits,outfit,dusk,slots,tailoring,dress,restain,garment,COAT,SHOE,CUFF,NONE} from '../src/player/wardrobe.js'
import {closet,closetKey,earned,parse,goldTime,asks} from '../src/game/closet.js'

import {webs,web,white,plain,swatch} from '../src/game/fiber/webs.js'
import {character,characterNames} from '../src/player/people/index.js'
import {looks,lookOf} from '../src/game/look.js'

// The panel imports its own style sheet, which Node does not read.
register('data:text/javascript,export async function load(u,c,n){return u.endsWith(".css")?{format:"module",source:"",shortCircuit:true}:n(u,c)}')
const {markup,webMarkup,personMarkup,step,COLUMNS}=await import('../src/game/input/outfits.js')

const INK=1,METAL=2,JACKET=9,HOOD=10,FACE=6
const unit=hex=>[(hex>>16)/255,(hex>>8&255)/255,(hex&255)/255]

test('every outfit defines every garment, under a unique id and a name',()=>{
  assert.ok(outfits.length>=5&&outfits.length<=8)
  assert.equal(new Set(outfits.map(o=>o.id)).size,outfits.length)
  for(const o of outfits){
    assert.match(o.name,/^\p{Script=Han}+$/u)
    for(const slot of slots)assert.ok(Number.isInteger(o[slot])&&o[slot]>=0&&o[slot]<=0xffffff,o.id+' '+slot)
    assert.ok(o.unlock===undefined||o.unlock in asks)
    assert.equal(outfit(o.id),o)
  }
  // One set for a finish and one for a fast finish; the rest are free.
  assert.deepEqual(outfits.filter(o=>o.unlock).map(o=>o.unlock).sort(),['finish','gold'])
  assert.equal(outfit('nothing'),undefined)
})

test('the default outfit is the figure as first cut',()=>{
  assert.equal(outfits[0],dusk)
  assert.equal(dusk.unlock,undefined)
  assert.deepEqual({jacket:dusk.jacket,lining:dusk.lining,trousers:dusk.trousers,shoes:dusk.shoes},
    {jacket:0x21213f,lining:0xed3523,trousers:0x333359,shoes:0xf44828})
  // It changes no colour, and dressing in it restores the colours exactly.
  const paint=tailoring(dusk)
  for(const c of [0x21213f,0xed3523,0x777498,0xffe6ba])for(const part of [COAT,SHOE,CUFF])assert.equal(paint(part,JACKET,unit(c)),null)
  const source=Float32Array.from([...unit(0x21213f),JACKET,...unit(0xed3523),HOOD,...unit(0xb95841),FACE,...unit(0x0c0b1a),INK])
  const parts=Uint8Array.from([COAT,COAT,NONE,COAT])
  const target=source.slice()
  dress(target,source,parts,outfit('tide'))
  assert.notDeepEqual(target,source)
  dress(target,source,parts,dusk)
  assert.deepEqual(target,source)
  const pixels=Uint8ClampedArray.from([51,51,89,255,12,200,180,255])
  assert.deepEqual(restain(pixels.slice(),dusk),pixels)
})

test('an outfit moves the garments and leaves skin, ink, metal and the small details alone',()=>{
  // Shell and its stitching, the lining and its warm trims, the leather, the cuffs.
  assert.equal(garment(COAT,JACKET,unit(0x21213f)),'jacket')
  assert.equal(garment(COAT,JACKET,unit(0x777498)),'jacket')
  assert.equal(garment(COAT,HOOD,unit(0x2c102b)),'lining')
  assert.equal(garment(COAT,JACKET,unit(0xf34826)),'lining')
  assert.equal(garment(SHOE,0,unit(0xf44828)),'shoes')
  assert.equal(garment(CUFF,0,unit(0x55527a)),'trousers')
  // Turquoise and cream details, ink lines, metal, the cream sole, skin.
  for(const [part,kind,c] of [[COAT,JACKET,0x3cded3],[COAT,JACKET,0xffe6ba],[COAT,INK,0x0c0b1a],[COAT,METAL,0xbfc0c9],
    [SHOE,0,0xffdfb6],[SHOE,0,0x291933],[NONE,FACE,0xb95841]])assert.equal(garment(part,kind,unit(c)),null,c.toString(16))
  for(const o of outfits.slice(1)){
    const paint=tailoring(o)
    const shell=paint(COAT,JACKET,unit(0x21213f))
    // The key colour lands on the outfit's own, within rounding.
    unit(o.jacket).forEach((v,i)=>assert.ok(Math.abs(shell[i]-v)<.01,o.id+' jacket'))
    unit(o.shoes).forEach((v,i)=>assert.ok(Math.abs(paint(SHOE,0,unit(0xf44828))[i]-v)<.01,o.id+' shoes'))
    for(const c of [0x9f1a26,0x777498,0x2c102b,0xff8452])
      for(const kind of [JACKET,HOOD])for(const v of paint(COAT,kind,unit(c))??[0])assert.ok(Number.isFinite(v)&&v>=0,o.id)
    // Ink lines stay ink.
    assert.equal(paint(COAT,INK,unit(0x0c0b1a)),null)
  }
})

test('a finish opens one set, and a finish under 1:30.00 the gold one',()=>{
  assert.equal(goldTime,9000)
  assert.deepEqual([...earned(null)],[])
  assert.deepEqual([...earned(undefined)],[])
  assert.deepEqual([...earned(NaN)],[])
  assert.deepEqual([...earned(0)],[])
  assert.deepEqual([...earned(12345)],['finish'])
  assert.deepEqual([...earned(9000)],['finish'])
  assert.deepEqual([...earned(8999)].sort(),['finish','gold'])
  assert.equal(asks.finish,'完成一次竞速')
  assert.equal(asks.gold,'在 1 分 30 秒内完赛')
})

// A stand-in for localStorage.
function storage(initial={}){
  const data={...initial}
  return {data,get:k=>k in data?data[k]:null,set:(k,v)=>{data[k]=String(v)}}
}
test('only the new character and her wardrobe are available after migrating an old selection',()=>{
  const store=storage({[closetKey]:JSON.stringify({person:'rook',outfit:'tide',ayakaOutfit:'ayaka-night',rope:'gold',won:['finish']})})
  const c=closet({store,random:()=>.1})
  assert.equal(c.person.id,'ayaka')
  assert.equal(c.worn,ayakaOutfits[0],'a set saved before the checkpoint lock falls back until earned')
  assert.equal(c.web,web('gold'))
  assert.deepEqual(c.list.map(o=>o.set),ayakaOutfits)
  assert.equal(c.choose('tide').set,ayakaOutfits[0])
  assert.equal(c.choose('ayaka-knit').set,ayakaOutfits[1])
  assert.equal(closet({store}).worn,ayakaOutfits[1])
  assert.equal(JSON.parse(store.data[closetKey]).person,undefined)
  assert.deepEqual(parse('{"name":"绫香","outfit":"tide","web":"silver","won":["x","gold","gold"]}'),
    {name:null,outfit:null,rope:null,won:['gold']})
  assert.equal(closet({store:{get(){throw Error()},set(){throw Error()}},random:()=>.4}).person.name,'丽颖')
})

test('the new outfit swatches are named, the last locked until three checkpoints, and the worn set pressed',()=>{
  const c=closet({store:storage()})
  const html=markup(c.list,c.worn.id)
  const buttons=html.match(/<button[^>]*>/g)
  assert.equal(buttons.length,ayakaOutfits.length)
  ayakaOutfits.forEach((o,i)=>{
    assert.ok(buttons[i].includes('data-outfit="'+o.id+'"'))
    assert.ok(buttons[i].includes('aria-pressed="'+(i===0)+'"'))
    if(o.unlock){
      assert.ok(buttons[i].includes('aria-label="'+o.name+'（未解锁）：'+asks[o.unlock]+'"'))
      assert.match(buttons[i],/aria-disabled="true"/)
    }else{
      assert.ok(buttons[i].includes('aria-label="'+o.name+'"'))
      assert.doesNotMatch(buttons[i],/aria-disabled/)
    }
  })
  assert.ok(buttons[2].includes('一次竞速中穿过 3 个检查点'))
  assert.deepEqual(c.choose('ayaka-night'),{set:ayakaOutfits[0],locked:asks.checkpoints})
  assert.equal(c.worn,ayakaOutfits[0])
  assert.equal(step(3,0,-1),2)
  assert.equal(step(3,2,1),0)
  assert.equal(step(3,1,-COLUMNS),-1)
})

test('passing three checkpoints unlocks the last outfit and keeps it unlocked',()=>{
  const store=storage()
  const c=closet({store})
  assert.equal(c.list[2].open,false)
  assert.deepEqual(c.checkpoint(2),[])
  assert.equal(c.list[2].open,false)
  assert.deepEqual(c.checkpoint(3),[ayakaOutfits[2]])
  assert.equal(c.list[2].open,true)
  assert.equal(c.list[2].ask,asks.checkpoints)
  assert.deepEqual(JSON.parse(store.data[closetKey]).won,['checkpoints'])
  assert.deepEqual(c.choose('ayaka-night'),{set:ayakaOutfits[2]})
  assert.equal(c.worn,ayakaOutfits[2])
  const again=closet({store})
  assert.equal(again.worn,ayakaOutfits[2])
  assert.equal(again.list[2].open,true)
  assert.deepEqual(again.checkpoint(3),[],'unlocks only once')
  // Saving a locked set before this rule does not wear it until earned.
  const old=storage({[closetKey]:JSON.stringify({ayakaOutfit:'ayaka-night',won:['finish']})})
  const fallback=closet({store:old})
  assert.equal(fallback.worn,ayakaOutfits[0])
  assert.equal(fallback.list[2].open,false)
  assert.equal(JSON.parse(old.data[closetKey]).ayakaOutfit,undefined)
})

test('rope colors: white first, blue by default, each named, kept with the outfit',()=>{
  assert.equal(webs[0],white)
  assert.equal(plain,web('blue'))
  assert.equal(white.name,'白色')
  assert.equal(white.id,'white')
  assert.deepEqual(white.tint,[1,1,1])
  assert.ok(web('blue'))
  assert.ok(webs.length>=4&&webs.length<=6)
  assert.equal(new Set(webs.map(r=>r.id)).size,webs.length)
  for(const r of webs){
    assert.match(r.name,/^\p{Script=Han}+$/u)
    assert.equal(web(r.id),r)
    // Bright enough to read in a dark street: no channel is dimmed below
    // half, and at least one is at full strength or above.
    assert.ok(Math.min(...r.tint)>=.4&&Math.max(...r.tint)>=1,r.id)
    // And within a tenth of white's brightness, weighted as the eye sees it.
    const tone=r=>[.2126,.7152,.0722].reduce((s,w,i)=>s+w*[.74,.86,.98][i]*r.tint[i],0)
    assert.ok(tone(r)>=.9*tone(white),r.id)
    assert.match(swatch(r),/^#[\da-f]{6}$/)
  }
  // No player-facing word for the line but rope.
  for(const r of webs)assert.doesNotMatch(r.name,/web|rope/i)
  const store=storage()
  const c=closet({store})
  assert.equal(c.web,plain)
  assert.ok(characterNames.includes(JSON.parse(store.data[closetKey]).name))
  assert.equal(c.dye('gold'),web('gold'))
  assert.equal(c.dye('plaid'),web('gold'))
  assert.equal(JSON.parse(store.data[closetKey]).rope,'gold')
  assert.equal(closet({store}).web,web('gold'))
  assert.equal(closet({store:storage({[closetKey]:'{"rope":"plaid"}'})}).web,plain)
  // White picked is kept, as a pick.
  c.dye('white')
  assert.equal(closet({store}).web,white)
  assert.equal(JSON.parse(store.data[closetKey]).rope,'white')
  const again=storage(),d=closet({store:again})
  d.dye('white')
  assert.equal(JSON.parse(again.data[closetKey]).rope,'white')
  // Nobody loses a pick from before: a stored color other than white stays,
  // and the white every record carried then was no pick, so the default.
  assert.equal(closet({store:storage({[closetKey]:'{"web":"violet","won":["finish"]}'})}).web,web('violet'))
  const old=storage({[closetKey]:'{"web":"silver","won":["finish"]}'}),e=closet({store:old})
  assert.equal(e.web,plain)
  e.finish(8000)
  assert.deepEqual(JSON.parse(old.data[closetKey]).won,['finish','gold'])
  const html=webMarkup(webs.map(r=>({id:r.id,name:r.name,swatch:swatch(r)})),'gold')
  assert.equal((html.match(/data-web=/g)||[]).length,webs.length)
  assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1)
  assert.match(html,/data-web="gold" aria-pressed="true"/)
})

test('every random name is reachable and the browser keeps its first pick',()=>{
  assert.deepEqual(characterNames,['孙千','丽颖','冰冰','若楠'])
  for(const [i,name] of characterNames.entries()){
    const store=storage()
    const first=closet({store,random:()=>(i+.5)/characterNames.length})
    assert.equal(first.person.name,name)
    assert.equal(closet({store,random:()=>{throw Error('already picked')}}).person.name,name)
    const html=personMarkup([first.person],first.person.id)
    assert.equal((html.match(/data-person=/g)||[]).length,1)
    assert.match(html,/data-person="ayaka" aria-pressed="true"/)
    assert.ok(html.includes(name))
  }
  const bytes=readFileSync(fileURLToPath(character.picture))
  assert.equal(bytes.toString('latin1',8,12),'WEBP')
  assert.ok(bytes.length<=15000)
})

test('the look a record carries names the people, outfits and ropes the game has',()=>{
  assert.ok(looks.person.includes(character.id))
  assert.deepEqual(looks.outfit,[...outfits.map(o=>o.id),'ayaka',...ayakaOutfits.map(o=>o.id)])
  assert.deepEqual(looks.rope,webs.map(r=>r.id))
  assert.deepEqual(lookOf({person:character,worn:outfits[0],web:webs[1]}),
    {person:character.id,outfit:outfits[0].id,rope:webs[1].id})
})
