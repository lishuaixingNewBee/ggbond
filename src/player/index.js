import * as T from 'three'
import joints from '../../art/people/ayaka/rig.json'
import { movement } from './movement.js'
import { spool } from './tailor.js'
import { ayakaOutfits } from './wardrobe.js'
import { droplets } from './wet.js'
import { wallContacts } from './climb.js'
import { cadence, poseHold } from './cadence.js'
import { director } from './phases.js'
import { bounded } from './bounded.js'
import { dance } from './dance.js'

const u = value => ({value})

function rig(root) {
  const bones = joints.map(({name})=>Object.assign(new T.Bone(),{name}))
  joints.forEach(({parent},i)=>(parent<0 ? root : bones[parent]).add(bones[i]))
  const bind = joints.map(({bind})=>new T.Matrix4().fromArray(bind))
  const inverses = bind.map(matrix=>matrix.clone().invert())
  const skeleton = new T.Skeleton(bones,inverses)
  const index = Object.fromEntries(joints.map(({name},i)=>[name,i]))
  const joint = name => new T.Vector3().setFromMatrixPosition(bind[index[name]]).multiplyScalar(1000)
  const exits = [1,-1].map(side => {
    const {p,w} = spool({joint},side)
    return [0,2].map(i => {
      const j = index[w[i]]
      return {point:p.clone().multiplyScalar(.001).applyMatrix4(inverses[j]),bone:bones[j],weight:w[i+1]}
    })
  })
  return {bones,bind,skeleton,exits}
}

export function makePlayer({fit}, shared) {
  const root = new T.Group()
  root.name = 'Player'
  const uniforms = {
    ...shared,look:u(new T.Vector4()),motion:u(new T.Vector4()),
    recognition:u(new T.Vector3()),damp:u(new T.Vector2(-1e4,0))
  }
  const {skeleton,bones,bind,exits} = rig(root)
  const feet = [new T.Vector3(), new T.Vector3()]
  const eyes = new T.Vector3()
  const table = {bones,bind}
  const animate = movement({table,root,uniforms,feet,eyes})
  const groove = dance(table.rig)
  const hold = poseHold(bones)
  const direct = director()
  const bounds = bounded({table,root,feet,eyes})
  const wrists = [new T.Vector3(), new T.Vector3()]
  const where = new T.Vector3()
  let spray
  const player={root,update,wear,feet,eyes,wrists,action:null,limits:null,wallContacts:wallContacts(table),cadence,pace:hold.pace,
    get outfit(){return worn},
    toggleDance:groove.toggle,playDance:groove.play,get danceName(){return groove.current},
    get dancing(){return groove.active},get travel(){return groove.travel},
    flipDance:groove.flip}
  const fitted = fit(skeleton,root,bind)
  let worn = ayakaOutfits[0]
  fitted.wear(worn)
  function wear(set) {
    const next = typeof set === 'string' ? ayakaOutfits.find(outfit=>outfit.id===set) : set
    if (ayakaOutfits.includes(next) && next !== worn) fitted.wear(worn = next)
  }
  if(typeof __CAPTURE__!=='undefined' && __CAPTURE__) {
    player.bones=bones
    player.bind=bind
    player.uniforms=uniforms
  }
  function update(t,dt,speed,reset,action) {
    player.action=action
    // The solvers read the motor's state through one place: see phases.js.
    action=direct(action,dt,reset)
    bounds.restore()
    hold.restore()
    animate(t,dt,speed,reset,action)
    // G: dance in place. Any step, jump or swing hands the figure back.
    const dancing=groove(dt,!action || action.mode==='ground',speed,reset)
    if(dancing) root.updateMatrixWorld(true)
    // A dance holds the whole figure between drawings: the hips move on every
    // beat, and a body held above live hips would shake against them. Only
    // a glide keeps its feet live, as they slide along the floor. The tick
    // the dance hands the motor its half turn is a new drawing: a held pose
    // would face the old way for a frame.
    const still=dancing && !groove.travel
    if(hold.apply(t,dt,reset,action,feet.stunt || (groove.turned ? 'turn' : still ? 'dance' : null))) root.updateMatrixWorld(true)
    // Last, so whatever pose was drawn or held, it stays out of the walls.
    if(player.limits) bounds.apply(dt,reset,action,player.limits)
    fitted.confine(player.limits,action)
    for(let i=0; i<2; i++) {
      wrists[i].setScalar(0)
      for(const {point,bone,weight} of exits[i]){
        wrists[i].addScaledVector(where.copy(point).applyMatrix4(bone.matrixWorld),weight)
      }
    }
    feet.stroke=0
    if(action?.mode==='swim' || spray?.active || (reset && spray)) {
      spray ??= droplets(root,bones,feet,uniforms)
      spray.update(t,dt,reset,action)
    }
  }
  return player
}
