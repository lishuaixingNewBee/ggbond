import {BufferAttribute} from 'three'
import {smooth} from '../atelier.js'
import {bust, chestProfile, frontShape, neckProfile, sample, stitch, tuckUnderLapel} from './ayaka-knit.js'

// The black lace camisole of the first outfit, built from the same body
// section as the knit dress. Skin and cloth come from one parametric surface,
// so the cloth sits a constant 4 mm outside the skin at every pose and the
// neckline, straps and hem are real mesh edges rather than shader cuts.
const bodyProfile = [
  [1.060,.116,-.064,.060],
  [1.100,.113,-.068,.064],
  ...chestProfile,
  ...neckProfile.filter(([y]) => y > 1.47)
]
const GAP = .004

// Above the bust the elliptical section narrows toward the neck, while the
// real shoulder stays wide. Bring the outer columns back onto the shoulder
// ridge measured from the original GLB (~.146 m at y=1.42..1.46), then roll
// them inward above it so the trapezius meets the neck instead of forming a
// flat shelf.
function shoulderFit(y, across, x, front, back) {
  const w = smooth(.42,.88,Math.abs(across))*smooth(1.36,1.42,y)*(1-smooth(1.44,1.47,y))
  if (w <= 0) return [x,front,back]
  const ridge = .126-.55*Math.max(0,y-1.39)
  const mid = (front+back)*.5, half = (front-back)*.5
  return [x+(ridge-x)*w, mid+half*(1-.65*w), mid-half*(1-.65*w)]
}

// Columns run from `from` to their own neckline height, so the sweetheart
// edge is a real smooth mesh boundary rather than a cut through a grid.
function bodiceTube(around, from, top, gap, withEdge = false, rows = 64) {
  const count = rows+2
  const geometry = stitch(around, count, (i,j) => {
    const angle = j/around*Math.PI*2, forward = Math.cos(angle), across = Math.sin(angle)
    const end = top(Math.acos(forward))
    const y = i === rows+1 ? end : from+(end-from)*i/rows
    let [,x,back,front] = sample(bodyProfile,y)
    ;[x,front,back] = shoulderFit(y,across,x,front,back)
    const skinX = x*across
    x += gap; back -= gap; front += gap
    const middle = (front+back)*.5
    const direction = frontShape(y,forward)
    const nape = .014*Math.max(0,y-1.40)/.149*Math.max(0,-forward)
    return [x*across,y+nape,tuckUnderLapel(x*across,y,middle+(front-middle)*direction+bust(skinX,y,direction))]
  })
  if (withEdge) {
    // Bake the distance to both real mesh edges so the lace's denser border
    // follows the sweetheart neckline exactly, in bind space.
    const edge = new Float32Array(count*around)
    for (let i=0;i<count;i++) for (let j=0;j<around;j++) {
      const end = top(Math.acos(Math.cos(j/around*Math.PI*2)))
      const y = i === rows+1 ? end : from+(end-from)*i/rows
      edge[i*around+j] = 1-Math.min(Math.min(y-from,end-y)/.012,1)
    }
    geometry.setAttribute('ayakaEdge',new BufferAttribute(edge,1))
  }
  return geometry
}

// Height of the camisole's upper edge by angle from the front centre:
// a rounded sweetheart dip over the sternum, a scallop over each cup where
// the strap meets it, then straps over the shoulders and a low bare back.
export function neckline(a) {
  if (a < .72) return 1.332+.054*smooth(0,.52,a)-.018*smooth(.42,.72,a)
  if (a < 1.46) return 1.368+.024*smooth(.72,1.28,a)+.014*smooth(1.28,1.46,a)
  if (a < 1.68) return 1.406+.024*smooth(1.46,1.68,a)
  if (a < 1.86) return 1.430-.163*smooth(1.68,1.86,a)
  return 1.267
}

// Skin under the neckline, joining the fitted neck above and skirt below.
export function laceBodySkin() {
  // One continuous surface from the waist through the chest and up the neck,
  // so there is no intersected seam under the chin.
  return bodiceTube(96,1.060,()=>1.549,0,false,52)
}

// The camisole itself, including its straps as one continuous cloth.
export function laceCami() {
  return bodiceTube(120,1.072,neckline,GAP,true,60)
}
