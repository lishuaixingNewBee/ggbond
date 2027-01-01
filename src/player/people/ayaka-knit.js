import {BufferAttribute, BufferGeometry} from 'three'

// Hem to neckline, in metres in Ayaka's bind pose. Each ring gives
// its height, half width, back and front. The short end rings turn the
// cloth inwards so its hem and neckline have an edge in side views.
const dressProfile = [
  [.822,.174,-.107,.106], [.818,.182,-.113,.113],
  [.85,.183,-.115,.113], [.91,.181,-.115,.109], [.98,.170,-.109,.099],
  [1.025,.151,-.093,.080], [1.10,.113,-.072,.064], [1.16,.122,-.067,.074],
  [1.22,.129,-.068,.100], [1.28,.131,-.078,.129], [1.32,.134,-.081,.122],
  [1.365,.118,-.074,.082], [1.40,.076,-.048,.062],
  [1.447,.038,-.034,.044], [1.447,.034,-.029,.040]
]

const neckProfile = [
  [1.374,.044,-.043,.049], [1.399,.047,-.044,.052], [1.423,.038,-.040,.045],
  [1.451,.033,-.037,.042], [1.476,.032,-.033,.040], [1.495,.031,-.029,.042],
  [1.512,.032,-.027,.056], [1.530,.036,-.024,.062], [1.549,.037,-.022,.049]
]

export function knitDress() {
  return rings(dressProfile,64,(y,forward)=>y-.009*Math.max(0,y-1.40)/.047*Math.max(0,forward))
}

export function fittedNeck() {
  // The nape meets the skull higher than the throat. Turn the top forward
  // under the chin, and let the base widen into the collar.
  return rings(neckProfile,40,(y,forward)=>y+.014*Math.max(0,y-1.40)/.149*Math.max(0,-forward))
}

function rings(profile,around,height) {
  const positions = [], indices = []
  let row = 0
  function ring(y,x,back,front) {
    const middle = (front+back)*.5
    for (let j=0;j<around;j++) {
      const angle = j/around*Math.PI*2
      const forward = Math.cos(angle)
      positions.push(x*Math.sin(angle),height(y,forward),middle+(front-middle)*forward)
      if (row === 0) continue
      const a = (row-1)*around+j, b = (row-1)*around+(j+1)%around
      indices.push(a,b,a+around,b,b+around,a+around)
    }
    row++
  }
  ring(...profile[0])
  for (let i=1;i<profile.length;i++) {
    const start = profile[i-1], end = profile[i]
    const count = Math.max(1,Math.ceil(Math.abs(end[0]-start[0])/.014))
    for (let j=1;j<=count;j++) ring(...start.map((v,k)=>v+(end[k]-v)*j/count))
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(new Float32Array(positions),3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
