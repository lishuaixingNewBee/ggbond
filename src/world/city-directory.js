import { lots } from './uptown/plan.js'
import { locate } from './uptown/marks/layout.js'
import { layout } from './uptown/market/layout.js'
import { frontageStyle, groceryTenants, shops } from './uptown/market/merchants.js'
import { drinkSigns } from './drink-signs.js'
import { manhattanDrinks } from './manhattan/drink-locations.js'
import {restaurantName} from './jx-sign.js'

export const names = {
  tencent:'腾讯', byte:'抖音', meituan:'美团',
  alibaba:'阿里巴巴', hospital:'曼哈顿第一人民医院', shop:'美宜佳',
  jiangxi:restaurantName,
  ...Object.fromEntries(drinkSigns.map(({brand,name})=>[brand,name]))
}
const storeColours = {shop:'#ff8c83',luckin:'#8dceff',mixue:'#ffa5ca',jiangxi:'#ff725e'}
export const siteColour = item => storeColours[item.brand] ?? '#ffbd75'
const street = -19.2
const byCity = new Map()

// The ground marquee follows the real footprint edge; the crown sign uses
// the centre and height of the existing roof.
function site(brand,x,z,gx,gz,yaw,front,top,branch) {
  return {brand,x,z,gx,gz,yaw,front,top,branch}
}

function sunset() {
  const parcels = lots()
  // The world reserves façades for landmark signs before laying out shops.
  // Apply those same reservations before collecting the storefront pins.
  locate(parcels)
  const ground = parcels.filter(lot=>lot.ground)
  const towers = [['tencent',1498760],['byte',1759204],['meituan',1287331],['alibaba',2008675],
    ['hospital',2138897,'洛杉矶第一人民医院']]
  const buildings = towers.map(([brand,key,label])=>{
    const lot = ground.find(lot=>lot.key===key)
    const face = lot.faces.find(face=>face.dir==='-z')
    let cap = lot
    while (cap.upper) cap = cap.upper
    return {...site(brand,cap.x,cap.z,face.x,face.z,face.yaw,face.width,cap.top),roofDepth:cap.d,roofWidth:cap.w,label}
  })
  const businesses = shops.map(()=>[])
  for (const lot of ground) for (const face of lot.faces) {
    if (face.tenant) businesses[shops.findIndex(([name])=>name===face.tenant)]?.push(face)
  }
  const stores = []
  const drinks = []
  const drinkCounts = new Map()
  const districts = {docks:'滨水',park:'滨河',opera:'歌剧院',parade:'中心街',exchange:'交易区'}
  for (const lot of ground) for (const face of lot.faces) {
    if (!face.street) continue
    const {units} = layout(face,lot.district,frontageStyle(face),businesses)
    for (const unit of units) {
      const grocery = groceryTenants.has(unit.tenant)
      const drink = drinkSigns[unit.hood.sign-shops.length]
      const brand=unit.hood.jiangxi?'jiangxi':drink?.brand
      if (!grocery && !brand) continue
      const x = face.x+unit.x*Math.cos(face.yaw), z = face.z-unit.x*Math.sin(face.yaw)
      const district = districts[lot.district]
      if (grocery) stores.push(site('shop',x,z,x,z,face.yaw,unit.w,null,district+(stores.length+1)+'店'))
      else {
        const index = (drinkCounts.get(brand) ?? 0)+1
        drinkCounts.set(brand,index)
        drinks.push(site(brand,x,z,x,z,face.yaw,unit.w,null,district+index+'店'))
      }
    }
  }
  return [...buildings,...stores,...drinks]
}

// Manhattan coordinates are in the island frame. Facades come from the
// listed frontage's footprint in data/island; tops include its height lift.
const manhattanTowers = [
  ['tencent',-235.39,140.29,-204.12,130.06,1.571,61.5,107.85],
  ['byte',-5.65,442.36,26.41,465.13,1.61,36.52,234.30],
  ['meituan',557.69,277.69,532.66,278.28,-1.57,53.31,148.77],
  ['alibaba',-535.42,-442.42,-518.06,-441.59,1.57,26.44,88.61],
  ['hospital',1138.16,632.72,1159.28,632.75,1.57,30.50,94.32]
]
const manhattanStores = [
  ['帝国大厦店',30.44,-65.25,1.49,10.79],
  ['时装区店',278.06,-356.66,1.57,20.19],
  ['中央车站东店',920.66,499.34,1.57,18],
  ['默里山南店',-264.28,527.91,-1.57,24.56],
  ['格拉梅西东店',-657.19,368.28,-1.57,22.56],
  ['切尔西店',-1150.12,-265,1.57,20],
  ['中城东店',1654.91,461.25,-1.56,10.38],
  ['中央公园南店',2526.28,-380.59,1.39,9.98],
  ['上西区店',4073.34,-1291.62,1.57,26.38],
  ['华埠店',-3424.25,430.53,1.53,8.2]
]

export function directory(city) {
  if (!byCity.has(city)) {
    const counts = [0,0,0]
    byCity.set(city,city==='sunset' ? sunset() : [
      ...manhattanTowers.map(([brand,x,z,gx,gz,yaw,w,h])=>site(brand,x,z,gx,gz,yaw,w,street+h)),
      ...manhattanStores.map(([branch,x,z,yaw,w])=>site('shop',x,z,x,z,yaw,w,null,branch)),
      ...manhattanDrinks.map(([index,x,z,yaw])=>site(drinkSigns[index]?.brand??'jiangxi',x,z,x,z,yaw,0,null,++counts[index]+'号店'))
    ])
  }
  return byCity.get(city)
}

export const siteName = item => item.branch ? `${names[item.brand]} · ${item.branch}` : item.label ?? names[item.brand]
