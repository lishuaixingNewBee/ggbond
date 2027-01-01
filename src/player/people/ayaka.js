import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {smooth} from '../atelier.js'
import {fittedNeck,knitDress,chestSkin} from './ayaka-knit.js'
import {laceBodySkin,laceCami} from './ayaka-lace.js'

const url = new URL('../../../art/people/ayaka/ayaka-lightweight.glb', import.meta.url).href
let loaded

const knitOnly = 'Ayaka knit dress'
const skinOnly = 'Ayaka chest skin'
const laceOnly = 'Ayaka lace camisole'
const laceSkin = 'Ayaka lace skin'
const classicOnly = new Set(['Object_7','Object_9','Object_10','Object_11'])
const neckName = 'Fitted_neck'

function actorMaterial(material, skin = '', fabric = '') {
  if (material.transparent) {
    // Film alpha is scenery coverage. Blend hair normally in RGB while
    // reducing coverage only where its texture actually draws a strand.
    material.blending = T.CustomBlending
    material.blendSrc = T.SrcAlphaFactor
    material.blendDst = T.OneMinusSrcAlphaFactor
    material.blendSrcAlpha = T.ZeroFactor
    material.blendDstAlpha = T.OneMinusSrcAlphaFactor
  }
  const dyed = {value:0}, dye = {value:new T.Color()}, hem = {value:new T.Color()}
  const inBindSpace = fabric === 'dress' || fabric === 'bodice' || fabric === 'lace' || skin === 'hands' || skin === 'chest'
  material.customProgramCacheKey = () => `ayaka-${material.transparent}-${skin}-${fabric}`
  material.onBeforeCompile = shader => {
    if (inBindSpace) {
      const laceAttr = fabric === 'lace' ? 'attribute float ayakaEdge; varying float laceEdge;\n' : ''
      shader.vertexShader = 'attribute vec3 ayakaRest; varying vec3 garment;\n'+laceAttr+shader.vertexShader
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n garment = ayakaRest;'+(fabric === 'lace' ? '\n laceEdge = ayakaEdge;' : ''))
      shader.fragmentShader = 'varying vec3 garment;\n'+(fabric === 'lace' ? 'varying float laceEdge;\n' : '')+shader.fragmentShader
    }
    if (fabric) {
      Object.assign(shader.uniforms,{dyed,dye,hem})
      shader.fragmentShader = 'uniform float dyed; uniform vec3 dye, hem;\n'+shader.fragmentShader
    }
    const skinMask = skin === 'hands' ? 'smoothstep(.29,.36,abs(garment.x))*smoothstep(.63,.75,garment.y)' : '1.0'
    const skinLift = .18
    const chestShade = skin === 'chest' ? `
      float cleavage = exp(-pow(garment.x/.026,2.0))*smoothstep(1.26,1.31,garment.y)*(1.0-smoothstep(1.37,1.43,garment.y));
      float underbust = exp(-pow((garment.y-1.218)/.018,2.0))*(1.0-smoothstep(.04,.10,abs(garment.x)));
      float collarGlow = smoothstep(1.34,1.43,garment.y);
      diffuseColor.rgb *= 1.0-.11*cleavage-.06*underbust-.10*collarGlow;
    ` : ''
    const lift = skin === 'hands' || skin === 'face'
      ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95,.83,.78), ${skinLift}*(${skinMask}));` : ''
    const tint = lift || chestShade ? `${lift}\n ${chestShade}` : ''
    const tinted = fabric === 'dress' ? `
      float rib = atan(garment.x,garment.z-.005)*54.0;
      float stitch = garment.y*730.0;
      float detail = clamp(1.0-fwidth(stitch)*.22,0.0,1.0);
      float yarn = (.12*cos(rib+.24*cos(stitch)) + .027*cos(stitch))*detail;
      float waist = smoothstep(.79,1.21,garment.y);
      diffuseColor.rgb = dye*(.84+.16*waist+yarn);
    ` : fabric === 'bodice' ? `
      float rib = garment.x*560.0;
      float yarn = cos(rib + .26*cos(garment.y*900.0))*clamp(1.0-fwidth(rib)*.3,0.0,1.0);
      float seam = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
      float waist = smoothstep(.88,1.08,garment.y);
      float fold = mix(clamp(.66+1.9*seam,.66,1.32),.7+.53*sqrt(seam),waist);
      vec3 cloth = mix(hem,dye,waist)*fold*(1.0+.14*yarn);
      diffuseColor.rgb = mix(diffuseColor.rgb,cloth,dyed*(1.0-smoothstep(.16,.25,abs(garment.x))));
    ` : fabric === 'lace' ? `
      // Fine black lace: a ~2 mm diamond net, small floral embroidery and a
      // denser band at the hem and neckline, locked to bind space.
      vec2 p = vec2(garment.x,garment.y)*620.0;
      vec2 d = vec2(p.x+p.y,p.x-p.y)*.7071;
      float detail = clamp(1.0-max(fwidth(d.x),fwidth(d.y))*.35,0.0,1.0);
      float meshLine = (1.0-smoothstep(.34,.58,min(abs(sin(d.x*3.14159)),abs(sin(d.y*3.14159)))))*detail;
      vec2 c = fract(vec2(garment.x*115.0,garment.y*115.0))-.5;
      float petals = smoothstep(.34,.18,length(c)-.075*cos(5.0*atan(c.y,c.x)));
      vec2 c2 = fract(vec2(garment.x*78.0+.37,garment.y*78.0+.13))-.5;
      float petals2 = smoothstep(.30,.14,length(c2)-.06*cos(6.0*atan(c2.y,c2.x)));
      float motif = clamp(max(petals*.45,petals2*.35),0.0,1.0);
      float weave = clamp(max(meshLine*.96,motif),0.0,1.0);
      weave = max(weave,laceEdge);
      diffuseColor.rgb = vec3(.003,.003,.005)+vec3(.005*meshLine+.008*motif);
      diffuseColor.a = mix(.78,1.0,weave);
    ` : fabric ? `
      float grain = .73 + .4*sqrt(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
      diffuseColor.rgb = mix(diffuseColor.rgb,dye*grain,dyed);
    ` : ''
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>\n ${tint}\n ${tinted}`)
    if (!material.transparent) shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.a = 0.0;')
  }
  return {dyed,dye,hem}
}

export function ayaka() {
  loaded ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then(({scene}) => scene).catch(error => {
    loaded = null
    throw error
  })
  return loaded
}

export async function ayakaLook() {
  const model = await ayaka()
  return {fit:(skeleton,target,bind)=>fitAyaka(model,skeleton,target,bind)}
}

// Positions are in metres, in the original outfit's A-pose. Bake the fit
// once at selection time so the GLB can ship without weight or joint arrays.
function bodyWeights(p) {
  const x = Math.abs(p.x), y = p.y
  const side = p.x >= 0 ? '_l' : '_r'
  // The fingers extend below the cuffs in this A-pose. Keep the
  // whole hand on the wrist rather than blending its tips into the hips.
  const sleeve = 1.14 - .35*smooth(.19,.43,x)
  const arm = smooth(.15,.275,x) * smooth(sleeve,sleeve+.12,y)
  const elbow = smooth(.265,.36,x), wrist = smooth(.422,.475,x)
  const belowWaist = 1-smooth(.79,1.04,y)
  const knee = 1-smooth(.43,.56,y), ankle = 1-smooth(.085,.18,y)
  const chest = smooth(1.03,1.37,y)
  const leg = belowWaist * (1-arm)
  const shirt = (1-arm)*(1-belowWaist)

  // Move the cuffs to the rig's wrist outlets; the boots meet its foot solver.
  const forearmFit = smooth(.18,.47,x)*arm
  p.x += Math.sign(p.x)*(.058*forearmFit - .050*(1-smooth(.25,.95,y)))
  p.y -= .112*forearmFit
  return [
    ['upperarm'+side,arm*(1-elbow)], ['lowerarm'+side,arm*elbow*(1-wrist)], ['hand'+side,arm*wrist],
    ['hip',shirt*(1-chest)], ['spine_03',shirt*chest],
    ['upperleg'+side,leg*(1-knee)], ['lowerleg'+side,leg*knee*(1-ankle)], ['foot'+side,leg*ankle]
  ]
}

function garmentWeights(p, isCoat) {
  const {x,y,z} = p
  const left = smooth(-.075,.075,x)
  const hem = 1-smooth(.88,1.04,y)
  const knee = isCoat ? (1-smooth(.44,.55,y))*smooth(.07,.13,Math.abs(x))*.82 : 0
  // Share the centre panels between both legs. The skirt follows the
  // thighs, while the longer coat also follows a bent knee near its hem.
  const follow = hem*(.38+.57*smooth(0,.13,Math.abs(x)))
  const clearance = hem*(isCoat ? .032 : .016)
  p.x += (2*left-1)*clearance
  p.z += (2*smooth(-.065,.065,z)-1)*clearance
  // Keep the calf-side hem aligned with the boot's fitted stance.
  if (isCoat) p.x -= (2*left-1)*.050*(1-smooth(.25,.95,y))
  return [
    ['hip',1-follow],
    ['upperleg_l',follow*left*(1-knee)], ['upperleg_r',follow*(1-left)*(1-knee)],
    ['lowerleg_l',follow*left*knee], ['lowerleg_r',follow*(1-left)*knee]
  ]
}

function fittedWeights(position, part) {
  const {x,y} = position
  const ax = Math.abs(x)
  // Every upper-body layer — coat, original bodice, accessories, the fitted
  // neck and the new chest skin — shares one spine_03 -> neck -> head blend.
  // Without this, running or turning the head rotates the skin and inner
  // garment against the coat and pushes them through its lapels.
  const sleeve = 1.14 - .35*smooth(.19,.43,ax)
  const arm = smooth(.15,.275,ax)*smooth(sleeve,sleeve+.12,y)
  const collar = smooth(1.374,1.445,y)*(1-arm)
  const bend = smooth(1.453,1.516,y)
  // The inner torso is one layered surface. Keep the cloth and skin on
  // the same joints when the shoulders or arms swing past the neckline.
  if (part === neckName || part === skinOnly || part === laceSkin || part === laceOnly ||
      (part === knitOnly && y >= 1.16)) {
    return [['spine_03',1-collar],['neck',collar*(1-bend)],['head',collar*bend]]
  }
  // Every hem layer inside the coat shares the coat's own leg weights and
  // clearance. With different weights the inner skirt swings through the
  // coat's back and side panels on a stride.
  const coat = part === 'Object_16'
  const lowerPanel = y < 1.04 && (ax < .28 || y < .79)
  const innerHem = part === knitOnly || part === 'Object_7' || part === 'Object_10' || part === 'Object_11'
  if (lowerPanel && (coat || innerHem)) {
    return garmentWeights(position,true)
  }
  const weights = bodyWeights(position)
  if (collar <= 0) return weights
  return [...weights.map(([bone,weight]) => [bone,weight*(1-collar)]),
    ['neck',collar*(1-bend)],['head',collar*bend]]
}

function fitAyaka(source, skeleton, target, bind) {
  const byName = Object.fromEntries(skeleton.bones.map((bone,i) => [bone.name,i]))
  const head = skeleton.bones[byName.head]
  const costume = new T.Group()
  costume.name = 'Ayaka lightweight'
  target.add(costume)
  source.updateMatrixWorld(true)

  const portrait = new T.Group()
  portrait.name = 'Ayaka head'
  for (const part of source.children) {
    if (part.name === 'Base_body_and_clothing' || part.name === neckName) continue
    const piece = part.clone()
    piece.traverse(mesh => {
      if (!mesh.isMesh) return
      mesh.material = mesh.material.clone()
      actorMaterial(mesh.material,mesh.material.name === 'Default_OBJ.001' ? 'face' : '')
    })
    if (piece.isMesh && piece.material.name === 'Gold wire') {
      // Fit every connected wire in the same head-local space. Bring the
      // bridge towards the nose and sweep the outer rims towards the temples.
      // Bake floats: the source mesh uses normalized, quantized positions.
      piece.geometry = piece.geometry.clone()
      const attr = piece.geometry.attributes.position
      const fitted = new Float32Array(attr.count*3), point = new T.Vector3()
      piece.updateMatrix()
      const inverse = piece.matrix.clone().invert()
      for (let i=0;i<attr.count;i++) {
        point.fromBufferAttribute(attr,i).applyMatrix4(piece.matrix)
        const x=Math.abs(point.x)
        const behind = .005 + .006*(1-smooth(.002,.012,x)) + .009*smooth(.027,.058,x)
        const front = smooth(.040,.095,point.z)
        point.z -= behind*front
        point.x *= 1-.035*smooth(.045,.069,x)*front
        point.applyMatrix4(inverse).toArray(fitted,i*3)
      }
      piece.geometry.setAttribute('position',new T.BufferAttribute(fitted,3))
      piece.geometry.computeVertexNormals()
      piece.geometry.computeBoundingSphere()
    }
    portrait.add(piece)
  }
  portrait.applyMatrix4(bind[byName.head].clone().invert())
  head.add(portrait)

  const key = new T.PointLight(0xffead5,3.8,4)
  key.position.set(-.82,2.12,1.05)
  costume.add(new T.AmbientLight(0xf6f1ff,2.05),key)
  const position = new T.Vector3(), normal = new T.Vector3(), normals = new T.Matrix3()
  const body = []
  function skinMesh(name, geometry, material, matrix) {
    const a = geometry.attributes.position, n = geometry.attributes.normal
    const points = new Float32Array(a.count*3), directions = new Float32Array(a.count*3)
    const joints = new Uint16Array(a.count*4), weights = new Float32Array(a.count*4)
    normals.getNormalMatrix(matrix)
    for (let i = 0; i < a.count; i++) {
      position.fromBufferAttribute(a,i).applyMatrix4(matrix)
      const influences = fittedWeights(position,name).sort((a,b) => b[1]-a[1]).slice(0,4)
      if (name === 'Object_16') {
        // Reserve actual cloth thickness outside the shared body fit. Taper
        // it to zero at the cuffs and collar so those joins stay fitted.
        const r = Math.hypot(position.x,position.z)
        const hipEase = .010*smooth(.10,.17,Math.abs(position.x))*smooth(.68,.78,position.y)*(1-smooth(.93,1.03,position.y))
        const room = (.016+hipEase)*smooth(.28,.55,position.y)*(1-smooth(1.39,1.46,position.y))*
          (1-smooth(.19,.31,Math.abs(position.x)))
        if (r > .035) {
          position.x += room*position.x/r
          position.z += room*position.z/r
        }
      }
      const total = influences.reduce((sum,[,weight]) => sum+weight,0)
      for (const [j,[bone, weight]] of influences.entries()) {
        joints[i*4+j] = byName[bone]
        weights[i*4+j] = weight/total
      }
      position.toArray(points,i*3)
      if (n) normal.fromBufferAttribute(n,i).applyNormalMatrix(normals).toArray(directions,i*3)
    }
    geometry.setAttribute('position',new T.BufferAttribute(points,3))
    if (n) geometry.setAttribute('normal',new T.BufferAttribute(directions,3))
    else geometry.computeVertexNormals()
    geometry.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
    geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
    const rest = points.slice()
    const skin = name === 'Object_8' ? 'hands' : name === skinOnly || name === laceSkin || name === neckName ? 'chest' : ''
    const fabric = name === 'Object_16' ? 'coat' : name === knitOnly ? 'dress' : name === laceOnly ? 'lace' : name === 'Object_7' ? 'bodice' : ''
    const color = actorMaterial(material,skin,fabric)
    if (name === knitOnly || name === laceOnly || fabric === 'bodice' || skin) {
      geometry.setAttribute('ayakaRest',new T.BufferAttribute(rest,3))
    }
    const mesh = new T.SkinnedMesh(geometry,material)
    mesh.name = name
    mesh.bind(skeleton,new T.Matrix4())
    mesh.frustumCulled = false
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0,.95,0),1.35)
    mesh.castShadow = !material.transparent
    costume.add(mesh)
    body.push({mesh, rest, fabric, color, changed:false, touched:new Uint8Array(a.count)})
    return mesh
  }

  function selectTriangles(mesh, keep) {
    const {index,attributes:{position}} = mesh.geometry
    const selected = []
    for (let i=0;i<index.count;i+=3) {
      const a = index.getX(i), b = index.getX(i+1), c = index.getX(i+2)
      if (keep(position,a) && keep(position,b) && keep(position,c)) selected.push(a,b,c)
    }
    return new T.BufferAttribute(new Uint16Array(selected),1)
  }

  const trims = []
  source.getObjectByName('Base_body_and_clothing').traverse(part => {
    if (!part.isMesh) return
    // Imported colour maps include the garment details. Give their formerly
    // unlit surfaces a broad cloth highlight or the tighter sheen of a boot.
    const original = part.material
    const material = original.isMeshBasicMaterial ? new T.MeshStandardMaterial({
      name:original.name, color:original.color, map:original.map, side:original.side,
      roughness:part.name === 'Object_6' ? .49 : part.name === 'Object_8' ? .69 : .86,
      metalness:0, vertexColors:original.vertexColors
    }) : original.clone()
    const mesh = skinMesh(part.name,part.geometry.clone(),material,part.matrixWorld)
    if (part.name === 'Object_6') {
      trims.push({mesh,classic:mesh.geometry.index,knit:selectTriangles(mesh,(p,i)=>p.getY(i)<.60)})
    }
    if (['Object_7','Object_10','Object_11'].includes(part.name)) {
      // The scan combines inner sleeves and cuffs with the torso/skirt.
      // The outer coat already supplies the entire sleeve in every outfit.
      // Cut those hidden panels in bind space, before arms swing past the hip.
      mesh.geometry.setIndex(selectTriangles(mesh,(p,i)=>
        Math.abs(p.getX(i)) < (p.getY(i)>1.10 ? .188 : .30) || p.getY(i) < .78))
    }
    if (part.name === 'Object_7') {
      // The lace set keeps only the skirt below the waist; the upper bodice
      // becomes bare skin under the black lace camisole.
      trims.push({mesh,classic:mesh.geometry.index,knit:mesh.geometry.index,
        lace:selectTriangles(mesh,(p,i)=>p.getY(i)<1.075)})
    }
    if (part.name === 'Object_10' || part.name === 'Object_11') {
      trims.push({mesh,classic:mesh.geometry.index,knit:mesh.geometry.index,
        lace:selectTriangles(mesh,(p,i)=>p.getY(i)<1.085)})
    }
    if (part.name === 'Object_8') {
      // Keep both stockings up to their actual top seam. Their upper edges
      // can become visible from below as a knee rises under the knit skirt.
      // Only the duplicate neck belongs to the separate fitted skin.
      mesh.geometry.setIndex(selectTriangles(mesh,(p,i)=>p.getY(i)<1.35))
    }
  })
  skinMesh(neckName,fittedNeck(),new T.MeshStandardMaterial({
    color:0xf2c5b0, roughness:.78, emissive:0xb17862, emissiveIntensity:.09
  }),new T.Matrix4())
  // The chest the low neckline bares: drawn only under the knit dress.
  skinMesh(skinOnly,chestSkin(),new T.MeshStandardMaterial({
    color:0xf2c5b0, roughness:.78, emissive:0xb17862, emissiveIntensity:.09
  }),new T.Matrix4())
  const dress = skinMesh(knitOnly,knitDress(),new T.MeshStandardMaterial({roughness:.93,side:T.DoubleSide}),new T.Matrix4())
  skinMesh(laceSkin,laceBodySkin(),new T.MeshStandardMaterial({
    color:0xf2c5b0, roughness:.78, emissive:0xb17862, emissiveIntensity:.09
  }),new T.Matrix4())
  skinMesh(laceOnly,laceCami(),new T.MeshStandardMaterial({
    color:0xffffff, roughness:.78, metalness:0, transparent:true, side:T.DoubleSide, depthWrite:false
  }),new T.Matrix4())
  const transforms = skeleton.bones.map(() => new T.Matrix3())
  const boneMatrix = new T.Matrix4(), skin = new T.Matrix3()
  const posed = new T.Vector3(), clear = new T.Vector3()
  const nearest = new T.Vector3(), away = new T.Vector3(), side = new T.Vector3()
  const outward = new T.Vector3(), normalToLeg = new T.Vector3()
  const coatPart = body.find(part => part.fabric === 'coat')
  const invTarget = new T.Matrix4()
  const local = new T.Vector3()
  const hemBin = y => Math.floor(y/.05)
  const hemAngle = (x,z) => Math.floor(((Math.atan2(z,x)+Math.PI)/(Math.PI*2))*36)%36
  const innerHems = new Set([knitOnly,'Object_7','Object_10','Object_11'])
  const coatVerts = new Float32Array(coatPart.mesh.geometry.attributes.position.count*3)
  const coatTriangle = new Float64Array(9)
  const torsoPanel = i => Math.abs(coatPart.rest[i*3]) < .22 || coatPart.rest[i*3+1] < .80
  const hemTris = [], hemBuckets = Array.from({length:30*36},()=>[])
  const hemPush = new Float32Array(30*36)
  const legs = ['_l','_r'].flatMap((suffix,i) =>
    [['upperleg','lowerleg',.087,.076],['lowerleg','foot',.076,.063]].map(([from,to,upper,lower]) => ({
      from:skeleton.bones[byName[from+suffix]], to:skeleton.bones[byName[to+suffix]],
      a:new T.Vector3(), axis:new T.Vector3(), upper, lower, sign:i ? -1 : 1
    })))

  function clearLeg(point, leg, direction) {
    const t = T.MathUtils.clamp(nearest.subVectors(point,leg.a).dot(leg.axis)*leg.inverse,0,1)
    nearest.copy(leg.a).addScaledVector(leg.axis,t)
    away.subVectors(point,nearest)
    const distance = away.length()
    const radius = T.MathUtils.lerp(leg.upper,leg.lower,t) + (direction ? .015 : 0)
    if (distance >= radius) return
    if (direction) {
      // The skirt has a continuous front and back. Push a panel toward its
      // outside rather than letting a knee send adjacent vertices opposite ways.
      normalToLeg.copy(direction).addScaledVector(leg.axis,-direction.dot(leg.axis)*leg.inverse)
      if (normalToLeg.lengthSq() > .01) {
        normalToLeg.normalize()
        const along = away.dot(normalToLeg)
        point.addScaledVector(normalToLeg,Math.sqrt(along*along+radius*radius-distance*distance)-along)
        return
      }
    }
    if (distance < 1e-5) away.copy(side).multiplyScalar(leg.sign)
    else away.multiplyScalar(1/distance)
    point.addScaledVector(away,radius-distance)
  }

  function insideLeg(point) {
    for (const leg of legs) {
      const t = T.MathUtils.clamp(nearest.subVectors(point,leg.a).dot(leg.axis)*leg.inverse,0,1)
      nearest.copy(leg.a).addScaledVector(leg.axis,t)
      if (away.subVectors(point,nearest).lengthSq() < .088*.088) return true
    }
    return false
  }

  // Horizontal ray from the torso axis against the posed coat's triangles.
  function hemHit(y, dx, dz, maxT) {
    const list = hemBuckets[hemBin(y)*36 + hemAngle(dx,dz)]
    if (!list?.length) return Infinity
    let best = Infinity
    for (let k = 0; k < list.length; k++) {
      const o = list[k]*9
      const ax = hemTris[o], ay = hemTris[o+1], az = hemTris[o+2]
      const e1x = hemTris[o+3]-ax, e1y = hemTris[o+4]-ay, e1z = hemTris[o+5]-az
      const e2x = hemTris[o+6]-ax, e2y = hemTris[o+7]-ay, e2z = hemTris[o+8]-az
      const hx = -dz*e2y, hy = dz*e2x-dx*e2z, hz = dx*e2y
      const det = e1x*hx+e1y*hy+e1z*hz
      if (Math.abs(det) < 1e-9) continue
      const inv = 1/det, sx = -ax, sy = y-ay, sz = -az
      const u = (sx*hx+sy*hy+sz*hz)*inv
      if (u < -1e-5 || u > 1+1e-5) continue
      const qx = sy*e1z-sz*e1y, qy = sz*e1x-sx*e1z, qz = sx*e1y-sy*e1x
      const v = (dx*qx+dz*qz)*inv
      if (v < -1e-5 || u+v > 1+1e-5) continue
      const t = (e2x*qx+e2y*qy+e2z*qz)*inv
      if (t > 1e-4 && t < maxT && t < best) best = t
    }
    return best
  }

  // Keep every inner hem behind the coat's surface in the actor's own frame.
  // The coat's posed triangles are binned once per tick, so the skirt follows
  // its actual folds instead of poking through sparse back and side panels.
  function confineHem(limits, againstWall) {
    if (!coatPart?.mesh.visible) return
    target.updateMatrixWorld(true)
    invTarget.copy(target.matrixWorld).invert()
    const coatGeom = coatPart.mesh.geometry
    const coatPos = coatGeom.attributes.position, coatIdx = coatGeom.index
    const verts = coatVerts
    for (let i = 0; i < coatPos.count; i++) {
      coatPart.mesh.getVertexPosition(i,posed).applyMatrix4(coatPart.mesh.matrixWorld).applyMatrix4(invTarget)
      verts[i*3] = posed.x; verts[i*3+1] = posed.y; verts[i*3+2] = posed.z
    }
    hemTris.length = 0
    for (let k = 0; k < hemBuckets.length; k++) hemBuckets[k].length = 0
    hemPush.fill(0)
    const n = coatIdx ? coatIdx.count : coatPos.count
    for (let t = 0; t < n; t += 3) {
      // A swinging sleeve can cross the torso axis in projection. It must
      // never act as the enclosing surface for a skirt or chest panel.
      const first=coatIdx ? coatIdx.getX(t) : t
      if (!torsoPanel(first) || !torsoPanel(coatIdx ? coatIdx.getX(t+1) : t+1) ||
          !torsoPanel(coatIdx ? coatIdx.getX(t+2) : t+2)) continue
      const v = coatTriangle
      for (let j=0;j<3;j++) {
        const offset = (coatIdx ? coatIdx.getX(t+j) : t+j)*3
        v[3*j]=verts[offset]; v[3*j+1]=verts[offset+1]; v[3*j+2]=verts[offset+2]
      }
      const low = Math.min(v[1],v[4],v[7]), high = Math.max(v[1],v[4],v[7])
      if (high < .12 || low > 1.48) continue
      const ti = hemTris.length/9
      for (let k = 0; k < 9; k++) hemTris.push(v[k])
      const a=hemAngle(v[0],v[2]), b=hemAngle(v[3],v[5]), c=hemAngle(v[6],v[8])
      let a0=Math.min(a,b,c)-2, a1=Math.max(a,b,c)+2
      if (a1-a0 > 18) { a0 = 0; a1 = 35 }
      const y0 = Math.max(0,hemBin(low)-1), y1 = Math.min(29,hemBin(high)+1)
      for (let yy = y0; yy <= y1; yy++)
        for (let aa = a0; aa <= a1; aa++) hemBuckets[yy*36 + (aa+36)%36].push(ti)
    }
    for (const part of body) {
      if (!part.mesh.visible || part === coatPart || !innerHems.has(part.mesh.name)) continue
      const {mesh,touched,rest} = part
      const {position,skinIndex,skinWeight} = mesh.geometry.attributes
      const indices = skinIndex.array, weights = skinWeight.array
      let changed = false
      for (let i = 0; i < position.count; i++) {
        // The fitted upper knit shares the skin's motion. Pulling its front
        // inward independently here used to expose a patch of skin mid-stride.
        if (mesh === dress && rest[i*3+1] >= 1.10) continue
        mesh.getVertexPosition(i,posed).applyMatrix4(mesh.matrixWorld)
        local.copy(posed).applyMatrix4(invTarget)
        if (local.y > 1.46 || local.y < .16 || Math.abs(local.x) > .28) continue
        const r = Math.hypot(local.x,local.z)
        if (r < .05) continue
        const hit = hemHit(local.y,local.x/r,local.z/r,r+.04)
        if (!Number.isFinite(hit) || r <= hit-.014) continue
        // Knee clearance wins: instead of pulling the skirt back through the
        // leg, widen the coat at that spot so both constraints hold.
        if (touched[i]) {
          const k = hemBin(local.y)*36 + hemAngle(local.x,local.z)
          hemPush[k] = Math.min(.03,Math.max(hemPush[k],r-hit+.014))
          continue
        }
        // On a tuck or flip the ray may also cross the far fold of the
        // open coat. Do not collapse an entire panel onto that fold.
        const scale = 1-Math.min(.032,r-hit+.014)/r
        local.x *= scale; local.z *= scale
        clear.copy(local).applyMatrix4(target.matrixWorld)
        if (insideLeg(clear)) {
          const k = hemBin(local.y)*36 + hemAngle(local.x,local.z)
          hemPush[k] = Math.min(.03,Math.max(hemPush[k],r-hit+.014))
          continue
        }
        const matrix = skin.elements
        matrix.fill(0)
        for (let j = i*4; j < i*4+4 && weights[j] > 0; j++) {
          const transform = transforms[indices[j]].elements
          for (let k = 0; k < 9; k++) matrix[k] += weights[j]*transform[k]
        }
        if (Math.abs(skin.determinant()) < 1e-5) continue
        clear.sub(posed).applyMatrix3(skin.invert())
        position.setXYZ(i,position.getX(i)+clear.x,position.getY(i)+clear.y,position.getZ(i)+clear.z)
        changed = true
      }
      if (changed) { position.needsUpdate = true; part.changed = true }
    }
    if (!hemPush.some(v => v > 0)) return
    const coat = coatPart.mesh
    const {position,skinIndex,skinWeight} = coat.geometry.attributes
    const indices = skinIndex.array, weights = skinWeight.array
    let widened = false
    for (let i = 0; i < position.count; i++) {
      coat.getVertexPosition(i,posed).applyMatrix4(coat.matrixWorld)
      local.copy(posed).applyMatrix4(invTarget)
      if (local.y > 1.48 || local.y < .16) continue
      const yi = hemBin(local.y), ai = hemAngle(local.x,local.z)
      let push = 0
      for (let dy = -1; dy <= 1; dy++) for (let da = -1; da <= 1; da++) {
        const row = yi+dy
        if (row < 0 || row >= 30) continue
        push = Math.max(push,hemPush[row*36 + (ai+da+36)%36])
      }
      if (push <= 0) continue
      const r = Math.hypot(local.x,local.z)
      if (r < .05) continue
      const scale = (r+push)/r
      local.x *= scale; local.z *= scale
      clear.copy(local).applyMatrix4(target.matrixWorld)
      if (againstWall) limits.confine(clear,.006)
      const matrix = skin.elements
      matrix.fill(0)
      for (let j = i*4; j < i*4+4 && weights[j] > 0; j++) {
        const transform = transforms[indices[j]].elements
        for (let k = 0; k < 9; k++) matrix[k] += weights[j]*transform[k]
      }
      if (Math.abs(skin.determinant()) < 1e-5) continue
      clear.sub(posed).applyMatrix3(skin.invert())
      position.setXYZ(i,position.getX(i)+clear.x,position.getY(i)+clear.y,position.getZ(i)+clear.z)
      widened = true
    }
    if (widened) { position.needsUpdate = true; coatPart.changed = true }
  }

  function confine(limits, action) {
    const mode = action?.mode
    const climbing = mode === 'wall' || mode === 'vault' || action?.move === 'wallrun' || action?.move === 'corner'
    const againstWall = limits?.solids.length && (climbing || action?.move === 'zip' || action?.move === 'point')
    {
      side.set(1,0,0).transformDirection(target.matrixWorld)
      for (const leg of legs) {
        leg.from.getWorldPosition(leg.a)
        leg.to.getWorldPosition(leg.axis).sub(leg.a)
        leg.inverse = 1/leg.axis.lengthSq()
      }
    }
    skeleton.bones.forEach((bone,i) => {
      transforms[i].setFromMatrix4(boneMatrix.multiplyMatrices(bone.matrixWorld,skeleton.boneInverses[i]))
    })
    for (const part of body) {
      if (!part.mesh.visible) continue
      const {mesh,rest,fabric} = part
      if (!climbing && !againstWall && fabric !== 'dress' && !part.changed) continue
      const {position,skinIndex,skinWeight} = mesh.geometry.attributes
      const indices = skinIndex.array, weights = skinWeight.array
      if (part.changed) position.array.set(rest)
      part.touched.fill(0)
      let changed = false
      for (let i = 0; i < position.count; i++) {
        const skirt = fabric === 'dress'
        const hem = (skirt || climbing && (fabric === 'coat' || mesh.name === 'Object_7')) && rest[i*3+1] < 1.04
        if (!hem && !againstWall) continue
        mesh.getVertexPosition(i,posed).applyMatrix4(mesh.matrixWorld)
        clear.copy(posed)
        // Keep the skirt and coat outside the bent legs before fitting them
        // against the facade. The correction follows the new pose each tick.
        if (hem) {
          if (skirt) outward.set(rest[i*3]*.7,0,rest[i*3+2]-.005).transformDirection(target.matrixWorld)
          for (const leg of legs) clearLeg(clear,leg,skirt ? outward : null)
        }
        if (againstWall) limits.confine(clear,.006)
        if (clear.distanceToSquared(posed) < 1e-10) continue
        // Convert the world-space correction back through the same weighted
        // bone transforms so it also applies to the outfit's cast shadow.
        const matrix = skin.elements
        matrix.fill(0)
        for (let j = i*4; j < i*4+4 && weights[j] > 0; j++) {
          const transform = transforms[indices[j]].elements
          for (let k = 0; k < 9; k++) matrix[k] += weights[j]*transform[k]
        }
        if (Math.abs(skin.determinant()) < 1e-5) continue
        clear.sub(posed).applyMatrix3(skin.invert())
        // Airborne leg twists can make the inverse blend ill-conditioned.
        // Limit the skirt displacement in bind space before it folds over.
        if (skirt && !againstWall && !climbing) clear.clampLength(0,.045)
        position.setXYZ(i,rest[i*3]+clear.x,rest[i*3+1]+clear.y,rest[i*3+2]+clear.z)
        part.touched[i] = 1
        changed = true
      }
      if (changed || part.changed) position.needsUpdate = true
      part.changed = changed
    }
    confineHem(limits,againstWall)
  }
  return {
    wear(set) {
      const knit = !!set.knit, night = set.id === 'ayaka-night', lace = set.id === 'ayaka-classic'
      for (const trim of trims) trim.mesh.geometry.setIndex(lace ? (trim.lace ?? trim.classic) : knit ? trim.knit : trim.classic)
      for (const {mesh,fabric,color} of body) {
        if (classicOnly.has(mesh.name)) mesh.visible = !knit && !(night && mesh.name === 'Object_9')
        if (mesh.name === 'Object_9' && lace) mesh.visible = false
        if (mesh.name === skinOnly) mesh.visible = knit
        if (mesh.name === laceSkin || mesh.name === laceOnly) mesh.visible = lace
        // The lace and knit sets grow their own neck out of the chest skin.
        if (mesh.name === neckName) mesh.visible = !lace && !knit
        if (fabric === 'dress') {
          mesh.visible = knit
          color.dye.value.setHex(set.lining)
        } else if (fabric === 'coat') {
          color.dyed.value = Number(night)
          color.dye.value.setHex(set.jacket)
        } else if (fabric === 'bodice') {
          color.dyed.value = Number(night)
          color.dye.value.setHex(set.lining)
          color.hem.value.setHex(set.trousers)
        }
      }
    },
    confine
  }
}
