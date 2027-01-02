// The sign painter's block alphabets. Pen sizes are in hundredths of cap height.
const strokes = {
  A:'M9 98L35 9H45L71 98M18 70H62',
  B:'M11 50H43C73 50 77 9 43 9H11V91H46C81 91 75 50 43 50',
  C:'M69 32C66 0 9 -4 10 44V58C9 106 66 100 69 67',
  D:'M11 91V9H36Q70 9 70 43V57Q70 91 36 91Z',
  E:'M72 9H11V91H72M11 49H61',
  F:'M73 9H11V99M11 50H61',
  G:'M69 32C65 1 10 -5 10 44V58Q10 92 40 92Q69 92 69 71V54H43',
  H:'M11 1V99M69 1V99M11 49H69',
  I:'M18 1V99',
  J:'M69 1V64C69 100 10 104 10 62',
  K:'M11 1V99M71 4L10 57M34 40L73 96',
  L:'M11 1V91H72',
  M:'M11 99V9H16L41 58L66 9H71V99',
  N:'M11 99V9H14L66 91H69V1',
  O:'M70 43C71 -3 9 -3 10 43V57C9 103 71 103 70 57Z',
  P:'M11 99V9H44C79 9 79 57 44 57H11',
  Q:'M69 43C70 -3 9 -3 10 43V57C9 103 70 103 69 57ZM43 65L75 100',
  R:'M11 99V9H44C78 9 79 53 44 53H11M41 53L71 96',
  S:'M68 31C65 -4 8 5 12 31C15 54 67 44 68 69C70 98 10 101 10 68',
  T:'M3 9H77M40 9V99',
  U:'M11 1V63C10 102 70 102 69 63V1',
  V:'M9 3L36 92H44L71 3',
  W:'M8 3L24 91H29L48 39H50L68 91H73L89 3',
  X:'M10 5L70 95M10 95L70 5',
  Y:'M8 5L39 52H41L72 5M40 50V99',
  Z:'M6 9H70V12L10 88V91H75',
  a:'M12 54Q20 37 45 38Q68 39 68 62V93M68 65Q10 57 11 80Q11 103 68 85',
  b:'M12 8V95M12 56Q26 36 45 39Q69 43 68 67Q67 102 39 94Q20 91 12 78',
  c:'M65 47Q23 22 12 55Q0 85 34 94Q49 97 65 85',
  d:'M67 8V95M67 54Q48 29 24 44Q7 54 12 77Q17 103 46 92Q61 87 67 78',
  e:'M11 65H66Q68 38 39 38Q10 39 10 65Q10 107 65 85',
  f:'M24 96V34Q24 5 63 13M6 40H59',
  g:'M65 46Q28 27 14 49Q0 71 21 85Q38 97 65 76M65 39V91Q63 117 23 107',
  h:'M12 7V95M12 53Q26 38 45 38Q67 38 67 58V95',
  i:'M18 17V23M18 39V95',
  k:'M12 8V95M65 39L12 76M35 60L69 95',
  l:'M17 8V82Q17 94 27 94',
  m:'M11 95V38M11 53Q28 29 48 43Q55 49 54 61V95M54 53Q69 29 88 42Q96 49 96 60V95',
  n:'M12 95V38M12 54Q60 18 68 59V95',
  o:'M67 64Q69 37 39 38Q9 38 10 65Q10 94 39 94Q67 94 67 64Z',
  p:'M12 39V116M12 53Q40 26 60 45Q80 68 58 88Q39 106 12 79',
  r:'M12 95V38M12 56Q34 34 61 40',
  s:'M65 47Q23 25 14 47Q8 62 39 66Q73 72 65 86Q54 103 10 87',
  t:'M25 13V78Q25 99 57 91M8 40H59',
  u:'M12 39V75Q14 102 45 93Q60 89 68 76M68 39V96',
  v:'M8 38L37 93H43L71 38',
  w:'M8 39L24 94L49 45L71 94L89 39',
  x:'M9 39L70 94M69 39L9 94',
  y:'M8 39L40 91M72 39L31 115L19 118',
  0:'M70 43C71 -3 9 -3 10 43V57C9 103 71 103 70 57Z',
  3:'M11 28C19 -6 77 5 65 34Q59 50 31 50C77 47 78 76 58 88Q21 102 9 70',
  9:'M67 48C25 78 -7 37 19 16Q39 -1 60 17Q74 29 64 69Q54 102 18 87',
  '?':'M10 29Q13 7 40 7Q70 7 70 31Q70 49 49 57Q39 62 39 73M39 88V99',
  "'":'M13 8L9 31',
  '.':'M11 81V99',
  ' ':''
}
const widths = {I:36,M:83,W:97,i:36,k:77,l:35,m:104,w:97,f:68,r:67,t:68,"'":25,'.':22,' ':30}
const letter = {}

export function caps(c, word, x,y,w,h, color, pen=18, spacing=10, slope=0) {
  let span=-spacing
  for (const a of word) span+=(widths[a]??80)+spacing
  c.save()
  c.transform(w/span,0,-slope*h/100,h/100,x+slope*h,y)
  c.lineWidth=pen
  c.strokeStyle=color
  c.lineJoin='round'
  c.lineCap='butt'
  for (const a of word) {
    c.stroke(letter[a]??=new Path2D(strokes[a]))
    c.translate((widths[a]??80)+spacing,0)
  }
  c.restore()
}

export function path(c,color,contour,pen=0) {
  const p=new Path2D(contour)
  if (pen) {
    c.lineWidth=pen
    c.strokeStyle=color
    c.stroke(p)
  } else {
    c.fillStyle=color
    c.fill(p,'evenodd')
  }
}

// Brush-cut strokes for the Chinese words on the printed advertisements.
const signStrokes = {
  江:'M8 11L16 17M4 27L14 30M7 53L18 38M24 13L56 11M39 13L39 51M20 54L60 51',
  西:'M4 10L59 8M10 24L55 22L54 54L10 57ZM25 11L24 29Q24 39 15 45M39 11L39 36Q39 42 49 38M11 55L53 53',
  老:'M13 14L49 12M33 5L31 28M4 29L58 26M53 9Q37 30 7 45M25 37L25 51Q25 60 48 56Q53 55 55 47M27 44Q43 42 52 34',
  表:'M9 13L53 11M16 23L48 21M5 33L59 30M32 4L31 31M30 32Q20 44 6 48M23 40L23 57L39 50M34 34Q43 50 59 57M51 37L42 43',
  摸:'M5 19L23 18M14 6L13 54Q13 61 7 55M4 42L23 32M27 12L59 10M35 5L35 18M50 4L49 17M30 22L56 20L55 38L30 40ZM31 31L55 29M26 46L59 44M44 40Q42 54 27 60M44 46Q49 55 60 59',
  鱼:'M25 5Q19 15 7 20M20 13L44 11L36 22M14 25L52 22L51 47L14 49ZM15 36L51 34M33 24L33 47M5 58L60 55'
}

export function brushWord(c,text,x,y,size,color,weight=5) {
  c.save()
  c.translate(x,y)
  c.scale(size/64,size/64)
  c.lineCap=c.lineJoin='round'
  for(const character of text) {
    path(c,color,signStrokes[character],weight)
    c.translate(66,0)
  }
  c.restore()
}

export function dot(c,color,x,y,rx,ry=rx,tilt=0) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,tilt,0,Math.PI*2)
  c.fillStyle=color
  c.fill()
}

export function rect(c,color,x,y,w,h) {
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}

export function wash(c,x,y,w,h, ...colors) {
  const g=c.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((ink,i)=>g.addColorStop(i/(colors.length-1),ink))
  return g
}

export function glint(c,color,x,y,r) {
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  path(c,color,'M-1 0Q0-.04 0-1.6Q0-.04 1 0Q0 .04 0 1.6Q0 .04-1 0')
  c.restore()
}
