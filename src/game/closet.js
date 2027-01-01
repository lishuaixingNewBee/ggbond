// The character's display name, outfit and rope color are local to this browser.
import { ayakaOutfits } from '../player/wardrobe.js'
import { webs, web, plain } from './fiber/webs.js'
import { character, characterNames } from '../player/people/index.js'

export const closetKey = 'swing-character'
// Hundredths of a second, as the race keeps time: 1:30.00.
export const goldTime = 9000
// What a locked set asks for, in words.
export const asks = {finish:'完成一次竞速', gold:'在 1 分 30 秒内完赛', checkpoints:'一次竞速中穿过 3 个检查点'}
export const checkpointUnlock = 3
const open = (set, won) => !set.unlock || won.has(set.unlock)

// What a best time earns. `best` is in hundredths, or null without a finish.
export function earned(best) {
  const won = new Set()
  if (Number.isFinite(best) && best > 0) {
    won.add('finish')
    if (best < goldTime) won.add('gold')
  }
  return won
}

export function parse(text) {
  let saved
  try { saved = JSON.parse(text) } catch { saved = null }
  const {name,ayakaOutfit,outfit,rope,web:oldWeb,won} = saved ?? {}
  const color = [rope, oldWeb !== 'silver' && oldWeb].find(id=>typeof id === 'string' && web(id))
  return {
    name:characterNames.includes(name) ? name : null,
    outfit:[ayakaOutfit,outfit].find(id=>ayakaOutfits.some(set=>set.id === id)) ?? null,
    rope:color ?? null,
    won:Array.isArray(won) ? [...new Set(won.filter(w=>Object.hasOwn(asks,w)))] : []
  }
}

const browser = {
  get(key) { return localStorage.getItem(key) },
  set(key,value) { localStorage.setItem(key,value) }
}

export function closet({store = browser, best = ()=>null, random = Math.random} = {}) {
  let text
  try { text = store.get(closetKey) } catch { /* Storage blocked. */ }
  const saved = parse(text)
  const person = {...character,name:saved.name ?? characterNames[Math.floor(random()*characterNames.length)]}
  let line = web(saved.rope) || plain, dyed = !!saved.rope
  const won = new Set(saved.won)
  let fastest
  try { fastest = best() } catch { /* No record to read. */ }
  for (const result of earned(fastest)) won.add(result)
  const wanted = ayakaOutfits.find(set=>set.id === saved.outfit)
  let picked = wanted && open(wanted, won) ? wanted : null
  function keep() {
    const record = {name:person.name,won:[...won]}
    if (picked) record.ayakaOutfit = picked.id
    if (dyed) record.rope = line.id
    try { store.set(closetKey,JSON.stringify(record)) } catch { /* This page only. */ }
  }
  if (!saved.name || won.size !== saved.won.length || (wanted && wanted !== picked)) keep()
  const worn = () => picked ?? ayakaOutfits[0]
  return {
    person,
    get worn() { return worn() },
    get list() {
      return ayakaOutfits.map(set=>({set,open:open(set,won),ask:set.unlock ? asks[set.unlock] : ''}))
    },
    webs,
    get web() { return line },
    dye(id) {
      const next = web(id)
      if (next && (next !== line || !dyed)) {
        line = next
        dyed = true
        keep()
      }
      return line
    },
    choose(id) {
      const next = ayakaOutfits.find(set=>set.id === id)
      if (!next) return {set:worn()}
      if (!open(next, won)) return {set:worn(), locked:asks[next.unlock]}
      if (next !== picked) {
        picked = next
        keep()
      }
      return {set:worn()}
    },
    finish(time) {
      const before = won.size
      for (const result of earned(time)) won.add(result)
      if (won.size !== before) keep()
    },
    // Called as each checkpoint is passed, with the count reached this run.
    // Reaching three unlocks any set that asks for it, for good.
    checkpoint(count) {
      if (count < checkpointUnlock || won.has('checkpoints')) return []
      won.add('checkpoints')
      const fresh = ayakaOutfits.filter(set=>set.unlock === 'checkpoints')
      if (fresh.length) keep()
      return fresh
    }
  }
}
