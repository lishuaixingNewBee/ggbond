import { rng } from '../batch.js'

// Fleet markings are painted directly into the procedural vehicle atlases.
const didiOrange = '#ff6600'
const font = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'

function label(c,text,x,y,size,color,maxWidth) {
  c.font = `bold ${size}px ${font}`
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(text,x,y,maxWidth)
}

// Chinese wordmark with the original slanted strokes and speed lines.
// Reference: https://www.huolala.cn/index.html
const huolalaOutline = `
  M126,1 110,1 106,13 104,15 100,15 95,20 103,21 94,45 91,47 88,47 87,52 90,51 92,52 88,63 84,68 72,68 63,60 64,59 75,59 83,36 20,36 12,59 22,59 23,60 9,68 4,68 3,73 24,73 40,64 45,66 52,73 85,73 86,70 93,64 100,64 103,67 109,49 116,45 117,41 113,42 112,40 118,23 120,20 125,20 126,15 122,14Z
  M203,1 187,1 182,14 176,16 175,20 178,20 179,23 171,45 165,47 163,52 167,51 168,54 164,65 161,68 111,68 110,73 163,73 165,70 166,71 165,77 168,80 171,80 177,77 179,74 179,68 176,66 172,66 169,68 167,67 171,64 177,64 180,66 186,49 188,47 192,47 194,42 190,42 189,40 195,23 197,21 202,20 203,15 198,14Z
  M47,24 54,22 58,23 55,33 89,33 91,28 76,28 75,25 79,17 96,14 97,9 81,12 80,11 83,1 67,1 64,6 61,16 51,18 48,20Z
  M231,21 214,61 214,64 227,64 229,61 230,63 262,63 261,61 231,61 230,62 229,61 245,21Z
  M220,21 206,21 195,57 194,64 207,64 208,63Z
  M168,21 155,21 153,23 137,64 150,64Z
  M143,21 130,21 129,22 117,64 130,64 131,63Z
  M52,1 37,1 33,5 22,21 28,22 24,33 41,33 48,11 46,10Z
  M207,16 248,16 250,11 240,11 239,8 241,2 223,2 222,7 219,11 208,11Z
  M130,16 171,16 173,11 163,11 162,10 165,2 147,2 143,11 132,11Z
  M30,55 35,41 64,41 65,42 59,56 55,53 57,44 40,44 38,51 35,54 31,56Z
  M186,73 228,73 230,68 188,68Z
  M99,66 94,66 88,71 87,76 89,79 94,80 100,76 102,70Z
  M246,29 277,29 278,27 247,27Z
  M238,45 262,45 263,44 262,43 239,43Z
  M174,69 176,71 176,74 170,77 168,73 170,70Z
  M97,69 99,72 95,77 93,77 90,74 94,69Z
  M252,15 274,15 275,13 253,13Z
`

function huolalaMark(c,w,h,margin) {
  const scale = Math.min(w*margin/280,h*.76/82)
  c.translate((w-280*scale)/2,(h-82*scale)/2)
  c.scale(scale,scale)
  c.fillStyle = '#f16622'
  c.fill(new Path2D(huolalaOutline),'evenodd')
}

export function lalamove(c,w,h) {
  c.save()
  c.fillStyle = '#fff9f1'
  c.fillRect(0,0,w,h)
  c.fillStyle = '#f16622'
  c.fillRect(0,h*.90,w,h*.10)
  huolalaMark(c,w,h,.81)
  c.restore()
}

export function lalamoveBadge(c,w,h) {
  c.save()
  c.fillStyle = '#fff9f1'
  c.fillRect(0,0,w,h)
  huolalaMark(c,w,h,.88)
  c.restore()
}

// The open D has a stepped top edge and a flat inner ledge.
export function didi(c,w,h,roof=false) {
  c.save()
  c.clearRect(0,0,w,h)
  const inset = roof ? 0 : 2
  const finish = c.createLinearGradient(0,0,0,h)
  finish.addColorStop(0,roof ? '#d8c6a7' : '#dfd3bf')
  finish.addColorStop(.45,'#eee4d3')
  finish.addColorStop(1,roof ? '#baa68d' : '#c8bba8')
  c.fillStyle = finish
  c.beginPath()
  c.roundRect(inset,inset,w-inset*2,h-inset*2,roof ? 0 : h*.085)
  c.fill()
  c.clip()
  if (roof) {
    c.fillStyle = '#b7613e'
    c.fillRect(0,h*.89,w,h*.11)
  }
  const size = Math.min(h*.72,w*.17)
  c.save()
  c.translate(w*.075,(h-size*.81)/2)
  c.scale(size/100,size/100)
  c.fillStyle = didiOrange
  c.fill(new Path2D('M5 0H81V18H100V31C100 58 78 81 50 81S0 58 0 31V5Q0 0 5 0ZM19 18V31C19 48 33 63 50 63S81 48 81 31V18Z'),'evenodd')
  c.restore()
  label(c,'滴滴出行',w*.28,h*.50,Math.min(h*.66,w*.153),'#3c3631',w*.66)
  // Lightly scuff the print and let grime collect along the border.
  const random = rng(481)
  for (let i=0;i<36;i++) {
    const y = i<24 ? inset+random()*h*.14 : h-inset-random()*h*.13
    c.fillStyle = i%3 ? '#503a2b28' : '#fff3da65'
    c.fillRect(random()*w,y,.6+random()*w*.035,.45+random()*h*.045)
  }
  for (let i=0;i<18;i++) {
    c.fillStyle = i%2 ? '#fff4df36' : '#63514519'
    c.fillRect(random()*w,random()*h,.6+random()*w*.016,.45+random()*h*.025)
  }
  c.restore()
}
