import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {smooth} from '../atelier.js'
import {fittedNeck,knitDress} from './ayaka-knit.js'

const url = new URL('../../../art/people/ayaka/ayaka-lightweight.glb', import.meta.url).href
let loaded

const knitOnly = 'Ayaka knit dress'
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
  const inBindSpace = fabric === 'dress' || fabric === 'bodice' || skin === 'hands'
  material.customProgramCacheKey = () => `ayaka-${material.transparent}-${skin}-${fabric}`
  material.onBeforeCompile = shader => {
    if (inBindSpace) {
      shader.vertexShader = 'attribute vec3 ayakaRest; varying vec3 garment;\n'+shader.vertexShader
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n garment = ayakaRest;')
      shader.fragmentShader = 'varying vec3 garment;\n'+shader.fragmentShader
    }
    if (fabric) {
      Object.assign(shader.uniforms,{dyed,dye,hem})
      shader.fragmentShader = 'uniform float dyed; uniform vec3 dye, hem;\n'+shader.fragmentShader
    }
    const skinMask = skin === 'hands' ? 'smoothstep(.29,.36,abs(garment.x))*smoothstep(.63,.75,garment.y)' : '1.0'
    const skinLift = .18
    const lift = skin ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95,.83,.78), ${skinLift}*(${skinMask}));` : ''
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
    ` : fabric ? `
      float grain = .73 + .4*sqrt(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
      diffuseColor.rgb = mix(diffuseColor.rgb,dye*grain,dyed);
    ` : ''
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>\n ${lift}\n ${tinted}`)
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
  if (part === neckName) {
    const bend = smooth(1.453,1.516,y), collar = smooth(1.374,1.445,y)
    return [['spine_03',1-collar],['neck',collar*(1-bend)],['head',collar*bend]]
  }
  const coat = part === 'Object_16'
  const lowerPanel = y < 1.04 && (Math.abs(x) < .28 || y < .79)
  if (lowerPanel && (coat || part === knitOnly || (part === 'Object_7' && y > .74))) {
    return garmentWeights(position,coat)
  }
  return bodyWeights(position)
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
    portrait.add(piece)
  }
  portrait.applyMatrix4(bind[byName.head].clone().invert())
  head.add(portrait)

  const key = new T.PointLight(0xfff8f1,1.65,3)
  key.position.set(.35,2.04,.62)
  costume.add(new T.AmbientLight(0xf5f7ff,1.2),key)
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
    const skin = name === 'Object_8' ? 'hands' : ''
    const fabric = name === 'Object_16' ? 'coat' : name === knitOnly ? 'dress' : name === 'Object_7' ? 'bodice' : ''
    const color = actorMaterial(material,skin,fabric)
    if (name === knitOnly || fabric === 'bodice' || skin === 'hands') {
      geometry.setAttribute('ayakaRest',new T.BufferAttribute(rest,3))
    }
    const mesh = new T.SkinnedMesh(geometry,material)
    mesh.name = name
    mesh.bind(skeleton,new T.Matrix4())
    mesh.frustumCulled = false
    mesh.boundingSphere = new T.Sphere()
    mesh.castShadow = !material.transparent
    costume.add(mesh)
    body.push({mesh, rest, fabric, color, changed:false})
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
    const mesh = skinMesh(part.name,part.geometry.clone(),part.material.clone(),part.matrixWorld)
    if (part.name === 'Object_6') {
      trims.push({mesh,classic:mesh.geometry.index,knit:selectTriangles(mesh,(p,i)=>p.getY(i)<.60)})
    }
    if (part.name === 'Object_8') {
      // Only the gloves and stockings are shared with the fitted neck.
      const classic = selectTriangles(mesh,(p,i)=>p.getY(i)<1.35)
      mesh.geometry.setIndex(classic)
      // The upper legs under the knit skirt end inside it on a high stride.
      const knit = selectTriangles(mesh,(p,i)=>p.getY(i)<.90 || Math.abs(p.getX(i))>.32)
      trims.push({mesh,classic,knit})
    }
  })
  skinMesh(neckName,fittedNeck(),new T.MeshStandardMaterial({
    color:0xf2c5b0, roughness:.78, emissive:0xb17862, emissiveIntensity:.09
  }),new T.Matrix4())
  const dress = skinMesh(knitOnly,knitDress(),new T.MeshStandardMaterial({roughness:.93}),new T.Matrix4())
  const transforms = skeleton.bones.map(() => new T.Matrix3())
  const boneMatrix = new T.Matrix4(), skin = new T.Matrix3()
  const posed = new T.Vector3(), clear = new T.Vector3()
  const nearest = new T.Vector3(), away = new T.Vector3(), side = new T.Vector3()
  const outward = new T.Vector3(), normalToLeg = new T.Vector3()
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

  function confine(limits, action) {
    const mode = action?.mode
    const climbing = mode === 'wall' || mode === 'vault' || action?.move === 'wallrun' || action?.move === 'corner'
    const againstWall = limits?.solids.length && (climbing || action?.move === 'zip' || action?.move === 'point')
    const knit = dress.visible
    if (climbing || knit) {
      side.set(1,0,0).transformDirection(target.matrixWorld)
      for (const leg of legs) {
        leg.from.getWorldPosition(leg.a)
        leg.to.getWorldPosition(leg.axis).sub(leg.a)
        leg.inverse = 1/leg.axis.lengthSq()
      }
    }
    const correcting = climbing || againstWall || knit
    if (correcting) {
      skeleton.bones.forEach((bone,i) => {
        transforms[i].setFromMatrix4(boneMatrix.multiplyMatrices(bone.matrixWorld,skeleton.boneInverses[i]))
      })
    }
    for (const part of body) {
      if (!part.mesh.visible || (!correcting && !part.changed)) continue
      const {mesh,rest,fabric} = part
      if (!climbing && !againstWall && fabric !== 'dress' && !part.changed) continue
      const {position,skinIndex,skinWeight} = mesh.geometry.attributes
      const indices = skinIndex.array, weights = skinWeight.array
      if (part.changed) position.array.set(rest)
      let changed = false
      if (correcting) for (let i = 0; i < position.count; i++) {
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
        position.setXYZ(i,rest[i*3]+clear.x,rest[i*3+1]+clear.y,rest[i*3+2]+clear.z)
        changed = true
      }
      if (changed || part.changed) position.needsUpdate = true
      part.changed = changed
    }
  }
  return {
    wear(set) {
      const knit = !!set.knit, night = set.id === 'ayaka-night'
      for (const trim of trims) trim.mesh.geometry.setIndex(knit ? trim.knit : trim.classic)
      for (const {mesh,fabric,color} of body) {
        if (classicOnly.has(mesh.name)) mesh.visible = !knit && !(night && mesh.name === 'Object_9')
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
