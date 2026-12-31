import test from 'node:test'
import assert from 'node:assert/strict'
import { directory, siteColour, siteName } from '../src/world/city-directory.js'
import { lots } from '../src/world/uptown/plan.js'
import { locate } from '../src/world/uptown/marks/layout.js'
import { layout } from '../src/world/uptown/market/layout.js'
import { frontageStyle, shops } from '../src/world/uptown/market/merchants.js'
import { drinkSigns } from '../src/world/drink-signs.js'
import { roofStampPositions, stampWords } from '../src/world/company-stamps.js'

test('both maps locate all four towers and distinct shops by their street frontage',()=>{
  for (const city of ['sunset','manhattan']) {
    const sites = directory(city)
    for (const brand of ['tencent','byte','meituan','alibaba']) {
      const [tower,...duplicates] = sites.filter(s=>s.brand===brand)
      assert(tower && !duplicates.length && tower.top>30,city+' '+brand)
      assert(Math.hypot(tower.x-tower.gx,tower.z-tower.gz)<60,city+' '+brand)
    }
    assert.deepEqual(['tencent','byte','meituan','alibaba'].map(brand=>siteName(sites.find(s=>s.brand===brand))),
      ['腾讯','抖音','美团','阿里巴巴'])
    const shops = sites.filter(s=>s.brand==='shop')
    assert(shops.length>=10,city)
    assert.equal(new Set(shops.map(siteName)).size,shops.length)
    assert(shops.every(s=>siteName(s).startsWith('美宜佳 · ')&&s.front>0),city)
  }
})

test('each city lists its own hospital under its own name',()=>{
  for (const [city,title] of [['manhattan','曼哈顿第一人民医院'],['sunset','洛杉矶第一人民医院']]) {
    const hospitals = directory(city).filter(site=>site.brand==='hospital')
    assert.deepEqual(hospitals.map(siteName),[title])
    assert(hospitals[0].top>0 && hospitals[0].front>=20)
  }
})

test('Sunset pins match the storefronts after reserving façades for signs',()=>{
  const parcels=lots()
  locate(parcels)
  const ground=parcels.filter(lot=>lot.ground)
  const businesses=shops.map(()=>[])
  for (const lot of ground) for (const face of lot.faces) {
    if (face.tenant) businesses[shops.findIndex(([name])=>name===face.tenant)]?.push(face)
  }
  const brands=new Set()
  const matched=new Set()
  const mapped=directory('sunset').filter(site=>site.brand==='luckin' || site.brand==='mixue')
  let cafes=0
  for (const lot of ground) for (const face of lot.faces) {
    if (!face.street) continue
    const {units}=layout(face,lot.district,frontageStyle(face),businesses)
    for (const {tenant,hood,x:offset} of units) {
      if (hood.sign>=shops.length&&!hood.jiangxi) {
        assert(tenant===6 || tenant===19)
        const {name,brand}=drinkSigns[hood.sign-shops.length]
        brands.add(name)
        const x=face.x+offset*Math.cos(face.yaw), z=face.z-offset*Math.sin(face.yaw)
        const pin=mapped.find(site=>site.brand===brand && Math.hypot(site.x-x,site.z-z)<.01)
        assert(pin,name+' at '+x+', '+z)
        matched.add(pin)
      } else if (tenant===6 || tenant===19) cafes++
    }
  }
  assert.deepEqual([...brands].sort(),['瑞幸咖啡','蜜雪冰城'])
  assert.equal(matched.size,mapped.length)
  assert(cafes>10)
})

test('both cities expose Jiangxi storefronts and two distinct roof stamps per tech company',()=>{
  assert.deepEqual(stampWords.map(words=>words.join(' ').trim()),['抖音关注 被裁兄弟','李胖醒到此一游'])
  for(const city of ['sunset','manhattan']){
    const sites=directory(city)
    const shops=sites.filter(site=>site.brand==='jiangxi')
    assert.equal(shops.length,city==='sunset'?2:1,city)
    assert(shops.every(site=>siteName(site).startsWith('江西小炒 · ')))
    for(const site of sites.filter(site=>site.top!=null)){
      const positions=roofStampPositions(city,site)
      if(site.brand==='hospital'){
        assert.deepEqual(positions,[])
        continue
      }
      assert.equal(positions.length,2,site.brand)
      const [[x,y,z],[a,,b]]=positions
      assert(Math.abs(y-site.top)<.1&&Math.hypot(x-a,z-b)>5,site.brand)
      assert.deepEqual(positions,roofStampPositions(city,site))
    }
  }
})

test('both brands are searchable with distinct pins on each map',()=>{
  for (const city of ['sunset','manhattan']) {
    const sites=directory(city)
    for (const {brand,name} of drinkSigns) {
      const branches=sites.filter(site=>site.brand===brand)
      assert(branches.length>=2,city+' '+name)
      assert.equal(new Set(branches.map(siteName)).size,branches.length)
      assert(branches.every(site=>siteName(site).startsWith(name+' · ') && Number.isFinite(site.yaw)))
    }
    assert.notEqual(siteColour({brand:'luckin'}),siteColour({brand:'mixue'}))
  }
})
