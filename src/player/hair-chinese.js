// Rook's default look: sleek black hair gathered into a small high ponytail,
// with thin gold wire glasses. All geometry is cut in bind-space millimetres
// over the same head and skeleton as the rest of the figure.
import {V, PI, TAU, sin, cos, mix, abs, smooth, min, max, rng, COIL, CLOTH, METAL} from './atelier.js'
import {skull, even} from './people/scalp.js'
import {sculpt} from './figure.js'

const root = 0x07070b, deep = 0x0d0c14, blue = 0x171a27, sheen = 0x262b3d
const gold = 0xc79843, bright = 0xe6c778, wine = 0x6b1b2a, rose = 0xa64350
const deg = PI / 180
const at = (a, e) => V(sin(a) * cos(e), sin(e), cos(a) * cos(e))
const range = (n, f) => Array.from({length:n+1}, (_, i) => f(i/n, i))
const mixHex = (a, b, t) => {
  const u = max(0, min(1, t))
  return [16,8,0].reduce((c, k) => c | (Math.round(mix(a >> k & 255, b >> k & 255, u)) << k), 0)
}
function slerp(a, b, t) {
  const angle = Math.acos(max(-1, min(1, a.dot(b))))
  if (angle < 1e-4) return a.clone()
  return a.clone().multiplyScalar(sin((1 - t) * angle) / sin(angle))
    .addScaledVector(b, sin(t * angle) / sin(angle))
}

function smoothSpine(ctrl, passes = 4) {
  const pts = ctrl.map(p => p.clone())
  if (pts.length < 3) return pts
  for (let pass = 0; pass < passes; pass++)
    for (let j = 1; j < pts.length - 1; j++)
      pts[j] = pts[j - 1].clone().add(pts[j + 1]).multiplyScalar(.5).lerp(pts[j], .42)
  return pts
}

function glasses({cord}) {
  const metal = (p, v) => mixHex(gold, bright, .18 + .22 * sin(v * PI))
  // Each lens is an oval gold rim, slightly wrapped round the face and set
  // clear of the painted eye by a few millimetres.
  for (const s of [-1, 1]) {
    const cx = s * 30.4, cy = 1610.2, rx = 20.7, ry = 16.6
    const rim = range(64, (v, i) => {
      const a = i / 64 * TAU
      const x = cx + rx * cos(a), y = cy + ry * sin(a) * (1 + .04 * sin(a))
      const z = 115.4 - .0030 * (abs(x) - 30.4) ** 2 - .0018 * (y - 1610.2) ** 2
      return V(x, y, z)
    })
    cord(rim, .76, 'head', metal, METAL, {n:6})
    // A hairline high polish catching the sun along the top of the wire.
    cord(rim.slice(13, 52), .26, 'head', bright, METAL, {n:4, extra:[0,.75]})
    // Hinge block and the slim temple arm back to the ear.
    cord([V(s * 50.8, 1611.9, 114.7), V(s * 52.0, 1611.9, 113.9)], 1.35, 'head', deep, METAL, {n:6})
    const arm = [
      V(s * 52.2, 1611.8, 113.4),
      V(s * 57.2, 1612.2, 103),
      V(s * 62.4, 1612.3, 83),
      V(s * 66.4, 1612.1, 59),
      V(s * 69.6, 1611.7, 32),
      V(s * 72.1, 1611.2, 8),
      V(s * 72.0, 1610.2, -8),
      V(s * 70.6, 1602.5, -18),
      V(s * 68.0, 1595.0, -23)
    ]
    const spine = smoothSpine(arm)
    const points = even(spine, 44).map(({p}) => p)
    cord(points, .67, 'head', metal, METAL, {n:6, extra:[0, .28]})
    // A tiny nose pad arm turning in toward the bridge.
    cord([V(s * 12.0, 1605.4, 113.4), V(s * 9.7, 1601.8, 110.0), V(s * 7.3, 1599.4, 106.6)],
      .44, 'head', gold, METAL, {n:5})
    cord([V(s * 7.5, 1599.4, 106.2), V(s * 6.4, 1598.8, 105.4)], 1.25, 'head', 0xd6b999, CLOTH, {n:6, flat:.55})
  }
  // The bridge arches over the top of the nose.
  const bridge = range(16, v => {
    const t = (v - .5) * 2, x = t * 10.3
    return V(x, 1616.4 + 3.2 * (1 - t * t), 115.7 - .14 * t * t)
  })
  cord(bridge, .78, 'head', metal, METAL, {n:6})
}

export function hair(table) {
  const {put, panel, cord} = table
  const random = rng(20261231)
  // Read the head through the same face sculpt the skin uses, so the hair
  // cap follows the lifted brow and tapered cheeks instead of sitting inside.
  const shaped = {...table, vertex: i => {
    const p = table.vertex(i)
    sculpt(p, V(0, 0, 1), [])
    return p
  }}
  const head = skull(shaped, V(0, 1632, -4))

  // The hairline over the brow, above the ears, around the nape.
  const hairline = a => {
    const b = abs(a)
    return (31 - 5 * smooth(0, .55, b) - 12 * smooth(.45, 1.05, b)
      - 18 * smooth(1, 1.15, b) * smooth(1.42, 1.3, b) - 72 * smooth(1.85, 2.55, b)) * deg
  }

  // A black cap combed smoothly back to the tie, full over the crown, with
  // a soft side part from which the fringe curtains fall.
  const part = .06
  panel(76, 26, (u, v) => {
    const a = (u - .5) * TAU
    const e = mix(hairline(a) - 1.5 * deg, 89.4 * deg, v)
    const lift = 2.8 + 4.0 * smooth(.08, .86, v) + .45 * sin(a * 4 + v * 3.1)
    const p = head.surface(at(a, e), lift)
    const seam = Math.exp(-(((a - part) / .06) ** 2)) * .6
    const tone = mixHex(deep, blue, .14 + .34 * smooth(.22, .95, v) * (1 - seam) + .11 * sin(a * 2.1 + v * 4))
    return put(p, 'head', mixHex(tone, root, seam), COIL, [10 * u, v], [.025 + .05 * v, .12 + .32 * sin(v * PI)])
  }, {closed:true})

  // Curtain bangs parted to one side: the locks sweep outward from the
  // part and lengthen toward the temples, leaving the centre of the forehead
  // open and the ends tapering to soft wisps in front of the ears.
  const partStart = at(part, 55 * deg)
  const fringe = (endA, endE, w, tone, seed, sway = 0) => {
    const start = slerp(partStart, at(part * .6, 58 * deg), seed).normalize()
    const end = at(endA, endE)
    const pts = range(20, v => {
      const d = slerp(start, end, v).normalize()
      const lift = 3.2 + 4.5 * sin(PI * v) + 1.4 * smooth(.55, 1, v) + .3 * sin(seed * 9 + v * 5)
      const p = head.surface(d, lift)
      p.addScaledVector(V(Math.cos(endA), 0, -Math.sin(endA)), sway * v * v)
      return p
    })
    const widths = pts.map((_, i) => {
      const v = i / 20
      return w * (.66 + .36 * sin(PI * v)) * (1 - .82 * smooth(.72, 1, v))
    })
    cord(pts, widths, 'head', (p, v) => mixHex(tone, sheen, .08 + .20 * sin(PI * v) * seed), COIL,
      {n:5, flat:.5, extra:(p, v) => [.035 + .06 * sin(PI * v), .16 + .34 * sin(PI * v)]})
  }
  // Curtain bangs: from the centre part each lock sweeps outward, short by
  // the part and lengthening to frame the temples and cheekbones.
  for (let k = 0; k < 15; k++) {
    const u = (k + .3 + random() * .4) / 15
    const endA = mix(-.12, -.99, u) + (random() - .5) * .03
    const endE = mix(26.0, -10.5, smooth(0, 1, u) ** 1.1) * deg + (random() - .5) * 1.1 * deg
    const tone = k % 5 === 0 ? blue : k % 3 === 0 ? sheen : k % 2 ? deep : root
    fringe(endA, endE, 5.7 + random() * 1.7, tone, random(), -(random() - .3) * 2.5)
  }
  for (let k = 0; k < 12; k++) {
    const u = (k + .3 + random() * .4) / 12
    const endA = mix(.17, .99, u) + (random() - .5) * .03
    const endE = mix(26.0, -8.0, smooth(0, 1, u) ** 1.1) * deg + (random() - .5) * 1.1 * deg
    const tone = k % 4 === 0 ? blue : k % 3 === 0 ? deep : k % 2 ? sheen : root
    fringe(endA, endE, 5.5 + random() * 1.6, tone, random(), (random() - .3) * 2.5)
  }
  // Fine wisps soften the opening of the curtains.
  for (let k = 0; k < 5; k++) {
    const left = k % 2 === 0
    const endA = left ? mix(-.42, -.08, random()) : mix(.1, .45, random())
    const endE = (24 + random() * 6) * deg
    fringe(endA, endE, .8 + random() * .6, k % 3 ? deep : blue, random())
  }

  // Fine strokes combed from the hairline toward the tie: they give the
  // crown its direction and draw a quiet blue-black sheen at glancing angles.
  const tieDir = at(PI, 52 * deg)
  for (let j = 0; j < 64; j++) {
    const a = ((j + random() * .8) / 64 - .5) * 2 * PI
    const from = at(a, hairline(a) + (.8 + 1.4 * random()) * deg)
    const end = slerp(tieDir, from, .1 + .08 * random()).normalize()
    const pts = [], ns = []
    const len = 9 + Math.floor(random() * 6)
    for (let i = 0; i <= len; i++) {
      const t = i / len
      const d = slerp(end, from, t)
      const lift = 2.1 + 1.4 * sin(PI * t) + .35 * (1 - t)
      const p = head.surface(d, lift)
      const n = d.clone()
      pts.push(p); ns.push(n)
    }
    const light = random() < .3 ? sheen : random() < .5 ? blue : deep
    cord(pts, .75, 'head', light, COIL, {n:4, flat:.42, extra:[.025, .15 + .25 * sin(j * 1.7)]})
  }

  // Soft baby hairs along the front of the hairline.
  for (let k = 0; k < 34; k++) {
    const a = (random() - .5) * 2.4, e = hairline(a) - (.3 + 1.5 * random()) * deg
    const len = 2.5 + 4.5 * random(), turn = (random() - .5) * 1.3 + Math.sign(a || 1) * .45
    const pts = [0, .33, .66, 1].map(t => head.surface(at(a + turn * t * len / 95, e - t * len / 95), 1.4 + .4 * t))
    cord(pts, [.55, .48, .34, .12], 'head', random() < .7 ? root : blue, COIL, {n:3, flat:.35, extra:[0, .12]})
  }

  // Side wisps in front of the ears frame the oval face.
  for (const s of [-1, 1]) {
    for (const [a0, e0, e1, w, side] of [[1.3, 30 * deg, -12 * deg, 1.55, .12], [1.46, 24 * deg, -4 * deg, 1.05, .22]]) {
      const dir0 = at(s * a0, e0), dir1 = at(s * (a0 - side * .38), e1)
      const pts = range(12, v => {
        const d = slerp(dir0, dir1, v).normalize()
        const lift = 3.1 + 1.0 * sin(PI * v) - 1.1 * smooth(.7, 1, v)
        return head.surface(d, lift)
      })
      const widths = pts.map((_, i) => w * (.68 + .38 * sin(PI * i / 12)) * (1 - .55 * (i / 12) ** 2))
      cord(pts, widths, 'head', (p, v) => mixHex(root, blue, .18 + .28 * sin(PI * v)), COIL,
        {n:4, flat:.6, extra:(p, v) => [.06 + .08 * sin(PI * v), .2]})
    }
  }

  // Small high ponytail: a short curved spine behind the crown, built from
  // layered black locks with blue sheen and a wine-red tie.
  const tie = head.surface(tieDir, 8)
  const out = tieDir.clone()
  const ctrl = [
    tie.clone(),
    tie.clone().addScaledVector(out, 17).add(V(0, 19, 0)),
    tie.clone().addScaledVector(out, 43).add(V(0, 9, 0)),
    tie.clone().addScaledVector(out, 61).add(V(0, -22, 0)),
    tie.clone().addScaledVector(out, 64).add(V(0, -64, 0)),
    tie.clone().addScaledVector(out, 51).add(V(0, -104, 0)),
    tie.clone().addScaledVector(out, 32).add(V(0, -140, 0)),
    tie.clone().addScaledVector(out, 14).add(V(0, -166, 0))
  ]
  const spine = even(smoothSpine(ctrl), 46).map(({p}) => p)
  const lengths = [0]
  for (let i = 1; i < spine.length; i++) lengths.push(lengths[i - 1] + spine[i].distanceTo(spine[i - 1]))
  const frame = j => {
    const t = spine[min(spine.length - 1, j + 1)].clone().sub(spine[max(0, j - 1)]).normalize()
    const side = V(1, 0, 0).addScaledVector(t, -t.x).normalize()
    const normal = t.clone().cross(side).normalize()
    return {t, side, normal}
  }
  const radiusAt = v => mix(7.6, 13.6, smooth(0, .28, v)) + 7.4 * smooth(.3, .68, v) - 12.4 * smooth(.62, 1, v)
  for (let k = 0; k < 44; k++) {
    const ang = random() * TAU, r = .30 + .70 * Math.sqrt(random())
    const drift = (random() - .5) * 1.2
    const pts = [], widths = []
    const stop = spine.length - (random() < .25 ? Math.floor(random() * 5) : 0)
    for (let j = 0; j < stop; j++) {
      const v = j / (spine.length - 1)
      const {side, normal} = frame(j)
      const rad = radiusAt(v) * (1 + .12 * sin(v * 14 + k * 2.1)) * r
      pts.push(spine[j].clone().addScaledVector(side, rad * cos(ang + drift * v))
        .addScaledVector(normal, rad * .86 * sin(ang + drift * v)))
      widths.push(mix(1.85, 3.55, sin(PI * min(1, v * .95 + .03))) * (.72 + .32 * random()))
    }
    const outer = .5 + .5 * cos(ang)
    const tint = random() < .26 ? sheen : random() < .55 ? blue : random() < .7 ? deep : root
    const col = mixHex(tint, blue, .22 * outer * (1 - .5 * r))
    cord(pts, widths, 'head', col, COIL, {
      n:5, flat:.86,
      extra:(p, v) => [smooth(.02, .75, v) * 1.02, .12 + .22 * outer + .3 * sin(PI * v)]
    })
  }
  // A few fine escaped hairs along the tail and at its tip.
  for (let k = 0; k < 9; k++) {
    const {side, normal} = frame(2)
    const ang = random() * TAU, off = 12 + 6 * random()
    const pts = []
    for (let j = 0; j < 24; j++) {
      const v = j / 23
      const jj = max(0, min(spine.length - 1, Math.round(v * (spine.length - 1))))
      const {side:s2, normal:n2} = frame(jj)
      const rad = radiusAt(v) * .9 + off * sin(PI * v) * .35 + 6 * v * v
      pts.push(spine[jj].clone().addScaledVector(s2, rad * cos(ang + 1.3 * v))
        .addScaledVector(n2, rad * .86 * sin(ang + 1.3 * v)).addScaledVector(normal, 2 * sin(v * 5 + k)))
    }
    const col = k % 3 === 0 ? sheen : k % 2 ? blue : deep
    cord(pts, widthProfile(24, .36 + .28 * random()), 'head', col, COIL, {n:3, flat:.45,
      extra:(p, v) => [smooth(.15, .95, v) * 1.15, .18 + .2 * sin(PI * v)]})
  }
  // The tie: a small ribbed wine wrap round the root of the tail.
  {
    const j = Math.round(5 / 46 * (spine.length - 1))
    const {t, side, normal} = frame(j)
    const centre = spine[j].clone()
    const ring = range(26, (_, i) => {
      const a = i / 26 * TAU, R = 11.7 + .35 * sin(a * 5)
      return centre.clone().addScaledVector(side, R * cos(a)).addScaledVector(normal, R * .86 * sin(a))
    })
    cord(ring, 2.05, 'head', (p, v) => mixHex(wine, rose, .18 + .22 * sin(v * TAU * 4)), CLOTH, {n:5, flat:.9})
    cord(ring.map(p => p.clone().addScaledVector(t, .6)), .5, 'head', 0xd66a77, CLOTH, {n:4})
  }

  glasses(table)
}

function widthProfile(n, base) {
  return Array.from({length:n}, (_, i) => base * (.82 + .25 * sin(PI * i / (n - 1))))
}
