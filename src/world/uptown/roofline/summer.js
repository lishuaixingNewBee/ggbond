import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { chalkGlyph, drawChalkNote } from './chalk-note.js'
import { rooftopLyrics } from '../../../game/rooftop-songs.js'

const songs = [
  {color:'#f2dfb4', lines:[
    '我用铅笔 画得很仔细',
    '素描那年天气 蝉鸣的夏季 我想遇见你',
    '那童年的希望是一台时光机'
  ], edits: [{铅:'签'},{蝉:'禅'},{童:'同'}]},
  {color:'#ead3cd', lines:[
    '一盏黄黄旧旧的灯',
    '时间在旁闷不吭声',
    '寂寞下手毫无分寸',
    '不懂得轻重之分',
    '沉默支撑跃过陌生'
  ], edits: [{盏:'展'},{吭:'坑'}]}
]
const width=1024, height=384
const wallWidth=512, wallHeight=192, wallTop=height*songs.length
const atlasHeight=wallTop+wallHeight
const layer='Summer Rooftop chalk'
const paint={kind:'paint',color:0xffffff}

function chalkTexture() {
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=atlasHeight
  const c=canvas.getContext('2d')
  const random=rng(5298)

  function glyph(ch,x,y,size,color,opacity=1) {
    c.save()
    c.translate(x,y)
    c.rotate((random()-.5)*.27)
    const scale=size/64
    c.scale(scale*(.86+random()*.25),scale*(.89+random()*.25))
    c.translate(0,-32)
    c.strokeStyle=color
    c.lineCap=c.lineJoin='round'
    c.lineWidth=2.2+random()*1.7
    c.globalAlpha=opacity*(.65+random()*.32)
    chalkGlyph(c,ch)
    c.restore()
  }

  function revise(ch,wrong,x,y,size,color) {
    glyph(wrong,x,y,size,color,.58)
    c.save()
    c.translate(x,y)
    c.strokeStyle=color
    c.lineCap='round'
    c.lineWidth=2.1
    c.globalAlpha=.78
    c.beginPath()
    c.moveTo(-2,-size*.16)
    c.quadraticCurveTo(size*.44,-size*.23,size*.99,size*.12)
    c.moveTo(size*.95,-size*.18)
    c.lineTo(size*.10,size*.21)
    c.stroke()
    c.restore()
    glyph(ch,x+size*.13,y-size*.69,size*.76,color)
  }

  function write(text,x,y,size,color,edits={}) {
    let drift=0
    for(const ch of text) {
      const lift=y+drift+(random()-.5)*size*.26
      const wrong=edits[ch]
      if(wrong) revise(ch,wrong,x,lift,size,color)
      else glyph(ch,x,lift,size,color)
      x+=size*(ch===' '?.48:.94+random()*.14)+2
      drift=Math.max(-7,Math.min(9,drift+(random()-.44)*5))
    }
  }

  songs.forEach(({color,lines,edits},i)=>{
    const {title}=rooftopLyrics.songs[i]
    c.save()
    c.translate(0,i*height)
    write(title,66,55,58,color)
    write('— 周杰伦',83+title.length*61,63,35,color)
    c.strokeStyle=color
    c.globalAlpha=.65
    c.lineWidth=2.4
    c.beginPath()
    c.moveTo(70,91)
    c.quadraticCurveTo(179,96,65+title.length*62,88)
    c.stroke()
    c.globalAlpha=1
    lines.forEach((line,row)=>write(line,68+random()*25,140+row*(i ? 47 : 65),i ? 39 : 42,color,edits[row]))
    c.restore()
  })

  c.save()
  c.translate(0,wallTop)
  drawChalkNote(c,rng(9182))
  c.restore()

  // Specks lift chalk out of the strokes, and wider worn streaks expose the felt.
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<24000;i++) {
    c.globalAlpha=.2+random()*.69
    c.fillRect(random()*width,random()*canvas.height,1+random()*3,1+random()*2)
  }
  for(let i=0;i<105;i++) {
    c.globalAlpha=.2+random()*.5
    c.beginPath()
    c.ellipse(random()*width,random()*canvas.height,3+random()*13,.5+random()*2,-.25,0,Math.PI*2)
    c.fill()
  }
  const texture=new CanvasTexture(canvas)
  texture.name='Summer Rooftop · chalk lettering'
  texture.anisotropy=4
  return texture
}

export function summerRooftop(kit,top) {
  kit.layer(layer,{map:chalkTexture(),shadow:false,alphaTest:.19})
  // The clear strip along the west parapet, between it and the kite and stairwell.
  const {east,west,halfLength}=rooftopLyrics
  for(const [i,{z}] of rooftopLyrics.songs.entries()) kit.draw(122,b=>{
    const y=top+.035, a=z+halfLength, d=z-halfLength
    const upper=1-(i*height+2)/atlasHeight
    const lower=1-((i+1)*height-2)/atlasHeight
    b.quad([east,y,a],[east,y,d],[west,y,d],[west,y,a],
      paint,[[0,lower],[1,lower],[1,upper],[0,upper]])
  },layer)
}


export function summerDoorChalk(kit,top,{x,z,yaw,depth}) {
  kit.draw(55,b=>{
    b.push(x,top,z,yaw)
    // The patch of wall between the door frame and the cutoff cabinet.
    const face=depth/2+.025, u=(wallWidth-2)/width
    const upper=1-(wallTop+2)/atlasHeight, lower=2/atlasHeight
    b.quad([-1.4,.88,face],[.1,.88,face],[.1,1.47,face],[-1.4,1.47,face],
      paint,[[2/width,lower],[u,lower],[u,upper],[2/width,upper]])
    b.pop()
  },layer)
}
