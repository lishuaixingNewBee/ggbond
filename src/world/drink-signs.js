export const drinkSigns = [
  {brand:'luckin',name:'瑞幸咖啡',ground:'#173f96',trim:'#10285c'},
  {brand:'mixue',name:'蜜雪冰城',ground:'#c62a40',trim:'#7b1c2d'}
]

// A stable sample of existing cafes. Re-entering a district keeps its shops.
export function drinkSign(seed) {
  const roll=(Math.imul(seed ^ (seed>>>16),0x45d9f3b)>>>0)%32
  if (roll===0) return 0
  if (roll===7) return 1
  return -1
}

export function drawDrinkSign(c,index,w,h,ink='#fff3e5') {
  const {name}=drinkSigns[index]
  c.save()
  c.translate(w*.5-h*1.02,h*.5)
  c.scale(h/48,h/48)
  c.fillStyle=c.strokeStyle=ink
  c.lineWidth=1.65
  c.lineCap=c.lineJoin='round'
  if (index===0) {
    c.stroke(new Path2D('M-12 6C-15-8-6-15 3-13C13-13 17-3 12 7C7 17-4 18-12 6Z M-5 10L-3 1L3-2L8-1L5 4L2 5L0 11 M2-2L0-9 M0-5L-4-7 M5-2L7-8L11-9'))
  } else {
    c.stroke(new Path2D('M-13 11L-13-1L-9-3 M-9 12Q-6 3-1 3Q-7 1-7-4A7 7 0 0 1 7-4Q7 1 1 3Q7 4 10 12Z M-6-9L-7-15L-2-12L1-16L4-12L8-15L6-9 M-17-4L-16-9L-13-11L-10-9L-10-6Z'))
    c.fillRect(-3,-4,1.4,1.4)
    c.fillRect(2,-4,1.4,1.4)
  }
  c.restore()
  c.save()
  c.fillStyle=ink
  c.font=`900 ${h*.67}px "PingFang SC","Microsoft YaHei",sans-serif`
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(name,w/2+h*.37,h*.5,w-h*1.65)
  c.restore()
}
