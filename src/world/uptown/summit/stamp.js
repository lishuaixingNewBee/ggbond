import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

export function stampTexture(title = '抖音关注', caption = '被裁员兄弟') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ink = canvas.getContext('2d')
  const red = ink.createLinearGradient(28,18,484,228)
  red.addColorStop(0,'rgba(121, 33, 28, .84)')
  red.addColorStop(.52,'rgba(162, 54, 35, .94)')
  red.addColorStop(1,'rgba(117, 36, 27, .75)')
  ink.strokeStyle = ink.fillStyle = red
  ink.translate(256,128)
  ink.lineJoin = 'round'
  ink.lineWidth = 11
  ink.strokeRect(-232,-105,464,210)
  ink.lineWidth = 2
  ink.strokeRect(-218,-91,436,182)
  if (caption) ink.fillRect(-158,-18,316,3)
  ink.textAlign = 'center'
  ink.textBaseline = 'middle'
  const face = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
  ink.font = '700 46px '+face
  if (caption) ink.fillText(title,0,-53)
  ink.font = '900 72px '+face
  ink.fillText(caption || title,0,caption ? 40 : 2,414)
  ink.resetTransform()

  // Chipped borders, scuffs and small gaps let the terrazzo show through.
  const random = rng(56321)
  ink.globalCompositeOperation = 'destination-out'
  for (let i=0;i<3600;i++) {
    ink.globalAlpha = .2+random()*.7
    ink.fillRect(random()*512,random()*256,.55+random()*2.3,.55+random()*1.7)
  }
  for (let i=0;i<42;i++) {
    const x = random()*512, y = random()*256
    ink.globalAlpha = .58+random()*.4
    ink.beginPath()
    ink.ellipse(x,y,2+random()*8,.4+random()*1.6,-.28,0,Math.PI*2)
    ink.fill()
  }
  const map = new CanvasTexture(canvas)
  map.name = 'Weathered stamp ink'
  return map
}

export function terraceStamp(kit,x,z,top,bottom) {
  const name = 'weathered terrace stamp'
  kit.layer(name,{map:stampTexture(),shadow:false,transparent:true,alphaTest:.025})
  const corners = [[-3.15,0,1.575],[3.15,0,1.575],[3.15,0,-1.575],[-3.15,0,-1.575]]
  const paint = {kind:'paint',color:0xffffff}
  const uv = [[1,1],[0,1],[0,0],[1,0]]
  for (const [dx,dz,yaw] of [[0,-1,0],[1,0,-Math.PI/2],[0,1,Math.PI],[-1,0,Math.PI/2]]) {
    kit.draw(155,b=>{
      b.push(x+dx*10.2,top+.055,z+dz*10.2,yaw-.09)
      b.quad(...corners,paint,uv)
      b.pop()
      // The underside faces out and reads from below.
      b.push(x+dx*8.9,bottom-.40,z+dz*8.9,yaw-.09)
      b.quad(...[...corners].reverse(),{...paint,glow:.72},uv)
      b.pop()
    },name)
  }
}
