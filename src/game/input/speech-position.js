// Find the nearest position above the speaker that leaves space for the tail
// and keeps the speech bubble clear of the visible gameplay HUD.
export function speechPosition(x,y,width,height,viewportWidth,blockers) {
  const half = width/2, inset = 12, gap = 14
  const clampX = value => Math.max(half+inset,Math.min(viewportWidth-half-inset,value))
  const bottom = y-gap
  if (bottom-height<inset || width+2*inset>viewportWidth) return null

  const xs = [clampX(x)]
  const ys = [bottom]
  for (const b of blockers) {
    xs.push(clampX(b.left-half-gap),clampX(b.right+half+gap))
    ys.push(b.top-gap,b.bottom+height+gap)
  }
  let position = null, nearest = Infinity
  for (const cy of ys) for (const cx of xs) {
    if (cy>bottom || cy-height<inset) continue
    if (blockers.some(b=>cx-half<b.right+gap && cx+half>b.left-gap &&
      cy-height<b.bottom+gap && cy>b.top-gap)) continue
    const distance = Math.hypot(cx-x,(cy-bottom)*1.25)
    if (distance>=nearest) continue
    nearest = distance
    position = {x:cx,y:cy,tail:Math.max(18-half,Math.min(half-18,x-cx))}
  }
  return position
}
