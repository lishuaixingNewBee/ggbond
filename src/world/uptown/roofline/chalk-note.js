import { lyricStrokes } from './chalk-lyrics.js'

// Freehand centerlines in a 64-unit box. Joined strokes, hooks and unequal
// radicals keep the note looking like quick chalk marks on the wall.
const strokes={
  告:'M18 5q-3 12-12 18m10-8q16 1 34-3M33 3l-1 27M4 31q26-4 55-3M17 37l2 20m0-18q18-3 31-1l-5 16-24 1',
  诉:'M7 8l9 6M3 27l15-3-2 28 8-8M50 6q-16 7-22 8 0 24-8 41m10-31q14-5 28-3M43 22l-2 38M49 35l10 8',
  大:'M6 24q22-2 51-5M34 3q0 35-26 52m27-29q6 16 22 28',
  家:'M29 4l6 7M10 12l-4 14m5-10q24-5 48-4l-6 11M15 28l34-4m-15 4-20 12m15-9q13 13 8 25l-7 5-7-4m6-18L11 49m23-4-23 12m32-16 10-9m-13 10q8 10 20 14',
  李:'M5 16q22-3 53-3M32 3l-1 31M29 15Q17 29 5 33m28-18q11 10 23 14M18 37l27-3-14 10 1 12-5 3-5-3M8 46q22-3 49-3',
  胖:'M8 8q-2 29-6 50M8 9l17-2-1 48-6 3-4-4M8 23l17-2M7 36l17-2M34 9l6 9m12-11-7 13M30 26l29-4M29 40l33-4M45 23l-1 38',
  醒:'M2 10l26-2M5 22l0 35 21-2 1-35-23 2m10-12q1 20-6 27m12-26-1 22 6-1M7 44l17-2M35 6l22-2-1 19-20 2-1-19m2 10 19-2m-17 14-8 13m8-8 21-1m-14-7-2 30m-9-11 25-3m-30 15 33-2',
  又:'M10 11q24-3 43-2Q49 35 10 56m8-37q10 21 39 36',
  尿:'M12 7l43-2-3 16-39 2M12 9q3 26-9 48m32-30-2 29-5 4-5-4m-7-19 13-3q-2 12-14 21m25-17 13-9m-15 11q9 10 21 15',
  床:'M29 4l5 7M11 16l48-4M11 17q4 22-8 40m14-23 39-4M36 21l-1 39m-2-26Q24 47 12 52m26-18q8 9 20 16',
  了:'M10 12q19-2 43-4L33 26q10 19-2 31-6 4-13-2'
}

export function chalkGlyph(c,ch) {
  const path=strokes[ch]??lyricStrokes[ch]
  if(path)c.stroke(new Path2D(path))
}

export function drawChalkNote(c,random) {
  c.strokeStyle='#f4e1b7'
  c.lineCap=c.lineJoin='round'
  const lines=['告诉大家','李胖醒又尿床了']
  lines.forEach((text,row)=>{
    let x=row ? 37 : 18
    for(const ch of text) {
      const scale=.75+random()*.19
      c.save()
      c.translate(x, (row ? 107 : 21)+(random()-.5)*15)
      c.rotate((random()-.5)*.33)
      c.scale(scale,scale*(.9+random()*.22))
      c.lineWidth=2.3+random()*1.15
      c.globalAlpha=.65+random()*.28
      chalkGlyph(c,ch)
      c.restore()
      x+=52+random()*11
    }
  })
}
