export const restaurantName='江西小炒'
export const restaurantRed='#b51e2c'
export const restaurantKind=15

// One deterministic draw from the existing restaurant lots, shared by
// the map and storefront builders so streaming never changes the result.
const selected={
  sunset:new Set([1617511,2082555]),
  manhattan:new Set([1306305360])
}

export function servesJiangxi(seed,city){
  return selected[city].has(seed)
}

export function drawJiangxiSign(c,w,h){
  c.fillStyle=restaurantRed
  c.fillRect(0,0,w,h)
  c.fillStyle='#801722'
  c.fillRect(0,0,w,h*.07)
  c.fillRect(0,h*.93,w,h*.07)
  c.fillStyle='#fffaf2'
  c.font=`900 ${h*.74}px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif`
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(restaurantName,w/2,h/2,w*.85)
}
