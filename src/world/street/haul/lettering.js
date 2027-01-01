export function type(c,text,color,x,y,w,h,weight='bold') {
  c.save()
  c.font=weight+' 48px sans-serif'
  c.translate(x,y+h)
  c.scale(w/c.measureText(text).width,h/35)
  c.fillStyle=color
  c.fillText(text,0,0)
  c.restore()
}

export function wash(c,h,...tones) {
  const g=c.createLinearGradient(0,0,0,h)
  tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t))
  return g
}

export function line(c,ink,d,width=0) {
  const path=new Path2D(d)
  if(width) {
    c.lineWidth=width
    c.strokeStyle=ink
    c.stroke(path)
  } else {
    c.fillStyle=ink
    c.fill(path,'evenodd')
  }
}
