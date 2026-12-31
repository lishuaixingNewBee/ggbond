import {storeLockup} from './store-marks.js'

export const drinkSigns = [
  {brand:'luckin',name:'瑞幸咖啡',ground:'#173f96',trim:'#10285c'},
  {brand:'mixue',name:'蜜雪冰城',ground:'#c62a40',trim:'#7b1c2d'}
]

// A stable sample of existing cafes. Re-entering a district keeps its shops.
export function drinkSign(seed,{smallCity=false}={}) {
  const roll=(Math.imul(seed ^ (seed>>>16),0x45d9f3b)>>>0)%32
  if (roll===0) return 0
  if (roll===7 || (smallCity&&roll===11)) return 1
  return -1
}

export function drawDrinkSign(c,index,w,h) {
  const {brand,name,ground,trim}=drinkSigns[index]
  c.save()
  c.fillStyle=ground
  c.fillRect(0,0,w,h)
  c.fillStyle=trim
  c.fillRect(0,0,w,h*.075)
  c.fillRect(0,h*.925,w,h*.075)
  c.fillStyle='#fff3e5'
  c.font=`900 ${h*.67}px "PingFang SC","Microsoft YaHei",sans-serif`
  c.textAlign='center'
  c.textBaseline='middle'
  const size=h*.86, gap=h*.19
  const label=Math.min(c.measureText(name).width,w-size-gap-h*.3)
  const x=storeLockup(c,brand,{width:w,y:h/2,size,label,gap})
  c.fillText(name,x,h/2,label)
  c.restore()
}
