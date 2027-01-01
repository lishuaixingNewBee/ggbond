// Bounds in the city's metres, shared by the painted floor and its interaction.
export const rooftopLyrics = {
  east:-304.15, west:-306.85, halfLength:3.35, height:38,
  songs:[
    {title:'时光机', z:-24.5},
    {title:'回到过去', z:-14.6}
  ]
}

const promptCooldown = 40_000

export function watchRooftopLyrics(now=()=>performance.now()) {
  const {east,west,halfLength,height,songs}=rooftopLyrics
  const contains=(p,song,pad=0)=>p.x>=west-pad && p.x<=east+pad &&
    Math.abs(p.z-song.z)<=halfLength+pad && Math.abs(p.y-height)<=.35+pad
  let last=null, shownAt=-Infinity
  return (position,mode)=>{
    if(last && contains(position,last,.45)) return null
    last=null
    if(mode!=='ground' && mode!=='land') return null
    last=songs.find(song=>contains(position,song)) ?? null
    if(!last) return null
    const time=now()
    if(time-shownAt<promptCooldown) return null
    shownAt=time
    return last
  }
}
