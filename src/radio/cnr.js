import {stations as originalStations} from './stations.js'

const origin='https://ngcdn001.cnr.cn'
export const cnrStations=[
  {id:'yyzs',name:'音乐之声'},
  {id:'zgzs',name:'中国之声'},
  {id:'jjzs',name:'经济之声'}
].map(station=>({...station,hls:true,url:`${origin}/live/${station.id}/index.m3u8`}))

const wfuv=originalStations[0]
export const stations=[
  {id:wfuv.id,name:'纽约公共音乐电台',frequency:'90.7 FM',kind:wfuv.kind,site:wfuv.site,listen:wfuv.listen,
    url:wfuv.streams.find(stream=>stream.type==='audio/mpeg').url},
  ...cnrStations
]
export const preferredStation=stations[0]

export function stationSource(station,pageUrl){
  return station.hls ? new URL(`/live/${station.id}/index.m3u8`,pageUrl).href : station.url
}

export function stationOrder(first=preferredStation){
  return [first,...stations.filter(station=>station!==first)]
}
