const origin='https://ngcdn001.cnr.cn'
export const stations=[
  {id:'zgzs',name:'中国之声'},
  {id:'jjzs',name:'经济之声'},
  {id:'yyzs',name:'音乐之声'}
].map(station=>({...station,url:`${origin}/live/${station.id}/index.m3u8`}))
export const preferredStation=stations.find(station=>station.id==='yyzs')

export function randomStations(current,random=Math.random){
  const remaining=stations.filter(station=>station!==current)
  for(let i=remaining.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    const station=remaining[i]
    remaining[i]=remaining[j]
    remaining[j]=station
  }
  return remaining
}
