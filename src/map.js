// Use the city's course link or the player's explicit choice. New browsers
// and browsers with the old automatically saved default start in Sunset City.
const key = 'ggbond-map'
const defaultMap = 'sunset'
export const cities = [
  {name:'manhattan',label:'曼哈顿'},
  {name:'sunset',label:'日落城'}
]
const names = cities.map(c=>c.name)
const capture = () => typeof __CAPTURE__ !== 'undefined' && !!__CAPTURE__
const here = () => typeof location === 'undefined' ? '' : location.search
const fragment = () => typeof location === 'undefined' ? '' : location.hash
// The city of a course in a link: its first letters, `#c=1m.` or `#c=1s.`.
const course = /^#c=1([ms])\./
export const linkedMap = (hash=fragment()) => ({m:'manhattan',s:'sunset'})[course.exec(hash)?.[1]] ?? null
export const routedMap = (hash=fragment()) => names.find(name=>hash==='#/'+name) ?? null

export function chosenMap(search=here(),hash=fragment()) {
  try {
    const asked = capture() ? new URLSearchParams(search) : null
    if (names.includes(asked?.get('map'))) return asked.get('map')
    const named=linkedMap(hash)??routedMap(hash)
    if (named) return named
    const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(key)
    if (names.includes(stored)) return stored
  } catch { /* Storage unavailable. */ }
  return defaultMap
}

// Remember the city the player selected from the map menu.
export function remember(name=mapName) {
  try { localStorage.setItem(key,name) } catch {}
}

// Keep the deployment path and query string when switching cities.
export function cityAddress(name,href=location.href) {
  const url = new URL(href)
  if (capture() && url.searchParams.has('map')) url.searchParams.set('map',name)
  else url.searchParams.delete('map')
  url.hash='/'+name
  return url.href
}

export function chooseMap(name) {
  if (!names.includes(name) || name === mapName) return
  remember(name)
  history.replaceState(history.state,'',cityAddress(name))
  location.reload()
}

export const mapName = chosenMap()
export const island = mapName === 'manhattan'
export const cityName = (name=mapName)=>cities.find(c=>c.name === name)?.label ?? ''
