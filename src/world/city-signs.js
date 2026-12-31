import { CanvasTexture, FrontSide, MeshBasicMaterial } from 'three'
import { Batch, rng } from './batch.js'
import { directory, names, siteName } from './city-directory.js'
import { stampTexture } from './uptown/summit/stamp.js'
import { storeLockup } from './store-marks.js'
import { roofStampPositions, stampWords } from './company-stamps.js'
import { hospitalCross, hospitalLetters } from './hospital-letters.js'

const logos = {
  tencent:new URL('../../art/landmarks/tencent.webp',import.meta.url).href,
  meituan:new URL('../../art/landmarks/meituan.webp',import.meta.url).href,
  alibaba:new URL('../../art/landmarks/alibaba.webp',import.meta.url).href
}
const marks = {
  tencent:['腾讯','#d3e9f0','#075ca1'],
  byte:[names.byte,'#242334','#f8f5f1'],
  meituan:['美团','#ffc847','#27252e'],
  alibaba:['阿里巴巴','#ffe0ba','#b94720'],
  shop:['美宜佳','#fff0d2','#b43539']
}
const ink = {kind:'paint',color:0xffffff,glow:.28}
const iron = {kind:'iron',color:0x554153}
const cap = {kind:'iron',color:0xc29973}
const uv = [[0,0],[1,0],[1,1],[0,1]]
const face = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'

function douyin(c,x,y,scale=1) {
  const note = new Path2D('M55 6H70Q72 30 96 34V49Q81 49 70 40V72A26 26 0 1 1 47 46V61A11 11 0 1 0 55 72Z')
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  for (const [dx,dy,tint] of [[-4,-3,'#25f4ee'],[4,3,'#fe2c55'],[0,0,'#fff']]) {
    c.save()
    c.translate(dx,dy)
    c.fillStyle = tint
    c.fill(note)
    c.restore()
  }
  c.restore()
}

function logo(c,image,x,y,width,height) {
  if (!image) return
  const scale = Math.min(width/image.naturalWidth,height/image.naturalHeight)
  const w = image.naturalWidth*scale, h = image.naturalHeight*scale
  c.drawImage(image,x-w/2,y-h/2,w,h)
}

function enamel(brand,image) {
  const [label,paper,edge] = marks[brand]
  const page = document.createElement('canvas')
  page.width = 768
  page.height = 192
  const c = page.getContext('2d')
  const light = c.createLinearGradient(0,0,0,192)
  light.addColorStop(0,'#fff1de')
  light.addColorStop(.20,paper)
  light.addColorStop(.84,paper)
  light.addColorStop(1,'#bf9c8d')
  c.fillStyle = light
  c.fillRect(0,0,768,192)
  c.strokeStyle = edge
  c.lineWidth = 8
  c.strokeRect(8,8,752,176)
  c.fillStyle = edge
  c.fillRect(18,162,732,13)
  c.fillRect(18,17,732,7)
  if (brand === 'shop') {
    c.fillStyle = '#286343'
    c.fillRect(18,162,732,9)
  }
  const random = rng(18177)
  c.fillStyle = '#50283e25'
  for (let i=0;i<410;i++) c.fillRect(random()*768,random()*192,1+random()*4,.5+random())
  logo(c,image,212,92,345,82)
  if (brand === 'byte') douyin(c,232,45)
  c.font = '900 97px '+face
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = edge
  if (brand==='shop') {
    const x=storeLockup(c,brand,{width:768,y:93,size:122,label:300,gap:25})
    c.fillText(label,x,96,300)
  } else {
    const icon = image || brand === 'byte'
    c.fillText(label,brand === 'byte' ? 422 : icon ? 580 : 384,96,icon ? 310 : 690)
  }
  return new CanvasTexture(page)
}

function sideEnamel(brand,image) {
  const [word,paper,text] = marks[brand]
  const page = document.createElement('canvas')
  const w = page.width = 560
  const h = page.height = 300
  const c = page.getContext('2d')
  const bg = paper
  const fg = text
  const light = c.createLinearGradient(0,0,w,h)
  light.addColorStop(0,bg)
  light.addColorStop(.62,bg)
  light.addColorStop(1,bg)
  c.fillStyle = light
  c.fillRect(0,0,w,h)
  c.strokeStyle = fg
  c.globalAlpha = .42
  c.lineWidth = 4
  c.strokeRect(10,10,w-20,h-20)
  c.globalAlpha = 1
  c.fillStyle = fg
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `900 76px ${face}`
  if (brand==='byte') douyin(c,230,37,1.05)
  else logo(c,image,w/2,96,370,105)
  c.fillText(word,w/2,image||brand==='byte' ? 213 : h/2,w-50)
  return new CanvasTexture(page)
}

function picture(b,w,h,z) {
  b.quad([-w/2,-h/2,z],[w/2,-h/2,z],[w/2,h/2,z],[-w/2,h/2,z],ink,uv)
}

function plaque(plain,colour,width,height,depth) {
  plain.box(0,0,-depth/2,width+.22,height+.18,depth,iron)
  plain.box(0,-height/2-.055,.012,width+.23,.11,.1,cap)
  picture(colour,width,height,.028)
}

function put(batches,{x,y,z,yaw,w,h,depth,stand=0}) {
  const [plain,colour] = batches
  plain.push(x,y,z,yaw)
  colour.push(x,y,z,yaw)
  plaque(plain,colour,w,h,depth)
  if (stand) for (const side of [-.33,.33]) plain.box(side*w,-h-stand/2,-.36,.24,stand,.25,cap)
  colour.pop()
  plain.pop()
}

function sideSign(plain,colour,item,street) {
  const w = Math.min(7.8,item.front*.32)
  const h = w*.54, depth = w*.48
  const shift = item.front*.29
  const dx = Math.sin(item.yaw), dz = Math.cos(item.yaw)
  const x = item.gx+dz*shift+dx*.12, z = item.gz-dx*shift+dz*.12
  const y = street+11.2
  plain.push(x,y,z,item.yaw)
  colour.push(x,y,z,item.yaw)
  // Steel brackets tie the projecting cabinet into the wall and frame all
  // three lit faces so it reads both across the road and up the pavement.
  plain.box(0,0,depth*.58,w+.15,h+.14,depth*.84,iron)
  for (const side of [-1,1]) plain.box(0,side*h*.38,depth*.21,w*.76,.22,depth*.75,iron)
  picture(colour,w,h,depth+.03)
  for (const dir of [-1,1]) {
    const yaw = dir*Math.PI/2
    const sideW = depth*.84-.09
    colour.push(dir*(w/2+.101),0,depth*.58,yaw)
    picture(colour,sideW,h,0)
    colour.pop()
  }
  plain.pop()
  colour.pop()
}

function mountHospital(batch,frame,item,street){
  const {gx,gz,yaw,front}=item
  const name=siteName(item), w=Math.min(front*.60,19)
  batch.push(gx,street,gz,yaw)
  // Keep the entrance name above the storefront lintel and centre the
  // cross and name as one group over the entrance.
  batch.push(.95,5.2,.67)
  hospitalLetters(batch,name,{w,h:2.1,depth:.18})
  hospitalCross(batch,-w/2-1.06,0,0,1.76,.22)
  batch.pop()

  // A corner blade faces along the pavement in both directions. The
  // individual characters mount on a slender spine with no signboard.
  const corner=front/2-3.05
  const bottom=4.8, pitch=.94, h=[...name].length*pitch
  const mid=bottom+h/2, crossY=mid+h/2+.76, projection=1.74
  for(const side of [-1,1]){
    batch.push(corner+side*.083,mid,projection,side*Math.PI/2)
    hospitalLetters(batch,name,{w:1.23,h,depth:.12,vertical:true})
    hospitalCross(batch,0,crossY-mid,0,1.25,.15)
    batch.pop()
  }
  batch.pop()

  const steel={kind:'iron',color:0x51424d}
  frame.push(gx,street,gz,yaw)
  frame.box(corner,(bottom+crossY)/2,projection,.16,crossY-bottom+.68,.15,steel)
  for(const y of [bottom+.26,crossY-.27]){
    frame.box(corner,y,(projection+.15)/2,.15,.12,projection-.15,steel)
    frame.box(corner,y,.17,.33,.41,.11,steel)
  }
  frame.pop()
}

function mountHospitalRoof(batch,frame,item){
  const {x,z,top,yaw,roofDepth}=item
  const nx=Math.sin(yaw), nz=Math.cos(yaw)
  const offset=roofDepth?roofDepth/2-2.2:19.3
  const span=roofDepth?23:19
  const cross=roofDepth?2.42:2.12
  const shift=(cross+.5)/2
  const elevation=roofDepth?2.34:2.14
  batch.push(x+nx*offset,top+elevation,z+nz*offset,yaw)
  hospitalLetters(batch,siteName(item),{w:span,h:3,depth:.28})
  hospitalCross(batch,-span/2-shift-.25,0,0,cross,.32)
  batch.pop()

  // A slim steel frame supports the separate rooftop characters. The wall
  // signs and the roof both keep open space between the letters.
  const steel={kind:'iron',color:0x51424d}
  frame.push(x+nx*offset,top,z+nz*offset,yaw)
  for(const y of [elevation-.68,elevation+.47]){
    frame.box(-shift,y,-.14,span+2*shift,.095,.16,steel)
  }
  for(const dx of [-span*.54,span*.48]){
    frame.box(dx,(elevation+.5)/2,-.42,.13,elevation+.5,.14,steel)
    frame.box(dx,.07,-.42,.56,.14,.65,steel)
  }
  frame.pop()
}

export async function citySigns(ctx,city) {
  const pictures = Object.fromEntries(await Promise.all(Object.entries(logos).map(async ([name,url])=>{
    const image = new Image()
    image.src = url
    try { await image.decode(); return [name,image] }
    catch { return [name,null] } // The Chinese wordmark still identifies the tower.
  })))
  const hardware = new Batch()
  const types = new Map()
  const sides = new Map()
  const stamps=stampWords.map(()=>new Batch())
  const street = -19.2
  for (const item of directory(city)) {
    const {brand,gx,gz,yaw,front,top} = item
    // Rebranded awnings are part of the storefront meshes.
    if (item.branch && (city === 'sunset' || brand !== 'shop')) continue
    if(brand==='hospital'){
      const letters=new Batch()
      mountHospital(letters,hardware,item,street)
      mountHospitalRoof(letters,hardware,item)
      letters.build(ctx,{name:siteName(item)+' · 立体字',shadow:false},true)
      continue
    }
    if (!types.has(brand)) types.set(brand,new Batch())
    const batches = [hardware,types.get(brand)]
    const nx = Math.sin(yaw), nz = Math.cos(yaw)
    const shop = brand === 'shop', h = shop ? 1.38 : 3.05
    const offset=shop ? 1.05 : .85
    put(batches,{x:gx+nx*offset,y:street+(shop ? 4.5 : 5.45),z:gz+nz*offset,yaw,
      w:Math.min(front*.83,shop ? 9.1 : 13.8),h,depth:1.38})
    if (top != null) {
      roofStampPositions(city,item).forEach(([x,y,z,turn],index)=>{
        const b=stamps[index]
        b.push(x,y+.045,z,turn)
        b.quad([-2.4,0,1.2],[2.4,0,1.2],[2.4,0,-1.2],[-2.4,0,-1.2],ink,uv)
        b.pop()
      })
      if (!sides.has(brand)) sides.set(brand,new Batch())
      sideSign(hardware,sides.get(brand),item,street)
      const w = Math.min(21,front*.7), tall = w*.26
      // The Sunset roofs have fixtures in the middle; use the outer
      // edge so the crown sign remains visible above the street.
      const offset = item.roofDepth ? item.roofDepth/2-.8 : .45
      const stand = item.roofDepth ? 1.75 : 4.6
      for (const side of [0,Math.PI]) {
        const turn = yaw+side
        put(batches,{x:item.x+Math.sin(turn)*offset,z:item.z+Math.cos(turn)*offset,
          y:top+tall/2+stand,yaw:turn,w,h:tall,depth:.43,stand})
      }
    }
    if (brand==='byte') {
      const b = new Batch()
      b.push(gx+nx*2.65,street+.23,gz+nz*2.65,yaw)
      b.quad([-2.4,0,1.2],[2.4,0,1.2],[2.4,0,-1.2],[-2.4,0,-1.2],ink,uv)
      b.pop()
      b.build(ctx,{name:'抖音 · 地面印章',map:stampTexture('李胖醒到此一游',''),
        side:FrontSide,shadow:false,transparent:true,alphaTest:.025},true)
    }
  }
  hardware.build(ctx,{name:'中文地标 · 招牌支架',shadow:false},true)
  stamps.forEach((batch,index)=>{
    const [title,caption]=stampWords[index]
    const material=new MeshBasicMaterial({map:stampTexture(title,caption),transparent:true,
      depthWrite:false,alphaTest:.025})
    batch.build(ctx,{name:'公司楼顶 · '+title+caption,material,shadow:false,transparent:true},true)
  })
  for (const [brand,b] of types) {
    b.build(ctx,{name:names[brand],map:enamel(brand,pictures[brand]),side:FrontSide,shadow:false},true)
  }
  for (const [brand,b] of sides) {
    b.build(ctx,{name:names[brand]+' · 沿街招牌',map:sideEnamel(brand,pictures[brand]),side:FrontSide,shadow:false},true)
  }
}
