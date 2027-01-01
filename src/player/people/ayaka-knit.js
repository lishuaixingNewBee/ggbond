import {BufferAttribute, BufferGeometry} from 'three'
import {smooth} from '../atelier.js'

// The ribcage under the bust, from the under-bust to the base of the neck,
// in metres in Ayaka's bind pose. Each row gives its height, half width,
// back and front. The bust volume is added by `bust` below, so this profile
// stays a smooth chest wall instead of bulging into a barrel.
export const chestProfile = [
  [1.16,.118,-.063,.072], [1.22,.125,-.064,.077], [1.28,.127,-.074,.081],
  [1.32,.130,-.077,.080], [1.365,.133,-.080,.072], [1.40,.134,-.078,.060],
  [1.42,.092,-.062,.050], [1.44,.058,-.050,.047], [1.455,.042,-.042,.044],
  [1.47,.030,-.031,.038]
]
const gap = .004

// Hem to neckline: the skirt and the waist as first cut, then the chest.
const dressProfile = [
  [.818,.182,-.113,.113], [.85,.183,-.115,.113], [.91,.181,-.115,.109],
  [.98,.170,-.109,.099], [1.025,.151,-.093,.080], [1.10,.113,-.072,.064],
  ...chestProfile.filter(([y]) => y <= 1.40).map(([y,x,back,front]) => [y,x+gap,back-gap,front+gap])
]

export const neckProfile = [
  [1.374,.044,-.043,.049], [1.399,.047,-.044,.052], [1.423,.038,-.040,.045],
  [1.451,.033,-.037,.042], [1.476,.032,-.033,.040], [1.495,.031,-.029,.042],
  [1.512,.032,-.027,.056], [1.530,.036,-.024,.062], [1.549,.037,-.022,.049]
]

// The bust: two broad teardrop volumes on the chest wall, mirrored about the
// sternum. The upper slope rises gently into the clavicle, the lower half is
// fuller and rounds into a soft inframammary fold, and the sternum is a shallow
// valley between them. Skin and cloth both call this exact function, so the
// cloth stays at a uniform distance from the skin in every pose.
export function bust(x, y, forward) {
  const visible = smooth(.10,.55,forward)
  if (visible <= 0) return 0
  // Soft absolute value: keeps the cleavage valley but removes the sharp
  // derivative kink at the sternum that used to draw a seam down the cloth.
  const ax = Math.sqrt(x*x+.005*.005)
  // The volume drifts slightly outward toward the axilla higher up.
  const cx = .050+.026*smooth(1.28,1.40,y)
  const dx = (ax-cx)/.062
  const dy = (y-1.292)/(y > 1.292 ? .074 : .040)
  const main = .092*Math.exp(-.95*(dx*dx+dy*dy))
  // Lower medial tissue joins the two lower hemispheres while leaving a soft
  // natural cleavage between the upper poles.
  const mx = (ax-.016)/.040, my = (y-1.252)/.045
  const fx = (ax-.050)/.052, fy = (y-1.222)/.014
  const medial = .009*Math.exp(-mx*mx-my*my)
  const fold = -.004*Math.exp(-fx*fx-fy*fy)
  return visible*(main+medial+fold)
}

// Real torsos are flatter across the front than an ellipse. Flatten the front
// only in the chest region so the waist, skirt and neck joins stay untouched.
export function frontShape(y, forward) {
  const flat = smooth(1.09,1.20,y)*(1-smooth(1.37,1.45,y))
  return Math.sign(forward)*Math.pow(Math.abs(forward),1-.18*flat)
}

// The neckline: a plunge to the sternum, by how far round the body a column
// sits. What stands above it at the front is skin.
const neckline = (forward, across) => forward > 0
  ? 1.262 + .138*Math.pow(Math.min(1, Math.abs(across)*.13/.100), 1.25)
  : 1.40

export function knitDress() {
  return tube(dressProfile, 96, .818, neckline, bust, .008, .004)
}

// The bared chest continues seamlessly into the neck, replacing the separate
// neck cylinder so there is no intersected seam under the chin.
export const upperBodyProfile = [...chestProfile, ...neckProfile.filter(([y]) => y > 1.47)]

export function chestSkin() {
  // End the skin just inside the dress opening. A full second bust under
  // the dress could overtake the fabric when animation bent its triangles.
  return tube(upperBodyProfile, 96, 1.20, () => 1.549, bust, 0, 0,
    (forward,across)=>neckline(forward,across)-.010)
}

export function fittedNeck() {
  // The nape meets the skull higher than the throat. Turn the top forward
  // under the chin, and let the base widen into the collar.
  return rings(neckProfile,40,(y,forward)=>y+.014*Math.max(0,y-1.40)/.149*Math.max(0,-forward))
}

// Inner edge of the white coat's lapels, measured from the original GLB.
// Above the waist the coat laps over the chest; anything outside this V has
// to sit behind the lapel or it will poke through when the torso leans.
export function lapelInner(y) {
  return .112 - .041*smooth(1.32,1.44,y)
}

// Push the outer edges of the bared chest back under the coat's lapels while
// keeping the centre of the neckline unchanged. Both the skin and the garments
// call this exact function, so their spacing survives the tuck.
export function tuckUnderLapel(x, y, z) {
  const over = smooth(lapelInner(y)-.020, lapelInner(y)+.025, Math.abs(x))
  const rise = smooth(1.22,1.30,y)*smooth(-.01,.03,z)
  return z - .055*over*rise
}

// The cross-section at a height: the two rows around it, mixed.
export function sample(profile, y) {
  if (y <= profile[0][0]) return profile[0]
  for (let i = 1; i < profile.length; i++) {
    if (y <= profile[i][0]) {
      const a = profile[i-1], b = profile[i], t = (y-a[0])/(b[0]-a[0])
      return a.map((v,k) => v+(b[k]-v)*t)
    }
  }
  return profile[profile.length-1]
}

// A tube of rings around the body: every column runs from `from` up to the
// height `top` gives it, so a neckline can dip. `shape` pushes a vertex
// forward, and the short end rings turn the cloth in so it has an edge.
export function tube(profile, around, from, top, shape, hem = 0, neck = 0, bottom = null) {
  const rows = Math.ceil((profile[profile.length-1][0]-from)/.012)
  return stitch(around, rows+3, (i,j) => {
    const angle = j/around*Math.PI*2, forward = Math.cos(angle), across = Math.sin(angle)
    const end = top(forward, across)
    const start = bottom ? bottom(forward,across) : from
    const y = i === 0 ? start+hem/2 : i === rows+2 ? end : start+(end-start)*(i-1)/rows
    const turn = i === 0 ? hem : i === rows+2 ? neck : 0
    const [,x,back,front] = sample(profile, y)
    const middle = (front+back)/2, px = (x-turn)*across
    const direction = frontShape(y,forward)
    const nape = .014*Math.max(0,y-1.40)/.149*Math.max(0,-forward)
    return [px, y+nape, tuckUnderLapel(px,y,middle+(front-middle-turn)*direction+shape(px,y,direction))]
  })
}

function rings(profile, around, height) {
  const rows = [profile[0]]
  for (let i=1;i<profile.length;i++) {
    const start = profile[i-1], end = profile[i]
    const count = Math.max(1,Math.ceil(Math.abs(end[0]-start[0])/.014))
    for (let j=1;j<=count;j++) rows.push(start.map((v,k)=>v+(end[k]-v)*j/count))
  }
  return stitch(around, rows.length, (i,j) => {
    const [y,x,back,front] = rows[i]
    const angle = j/around*Math.PI*2, forward = Math.cos(angle)
    return [x*Math.sin(angle), height(y,forward), (front+back)*.5+(front-back)*.5*forward]
  })
}

// Rings stitched into one closed cloth: `vertex(i,j)` is row i, column j.
export function stitch(around, rows, vertex) {
  const positions = [], indices = []
  for (let i = 0; i < rows; i++) for (let j = 0; j < around; j++) positions.push(...vertex(i,j))
  for (let i = 0; i < rows-1; i++) for (let j = 0; j < around; j++) {
    const a = i*around+j, b = i*around+(j+1)%around
    indices.push(a,b,a+around,b,b+around,a+around)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(new Float32Array(positions),3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
