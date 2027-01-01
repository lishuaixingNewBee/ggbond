import {Texture,NoColorSpace} from 'three'
import {loadPack} from './delivery.js'
import {perf} from './perf.js'
import {sized} from './render/budget.js'

async function painting(name,bytes,map=new Texture(),share=1){
  // ImageBitmap applies the UV flip at decode time. Sample the painting's
  // display RGB and straight alpha directly in the scene shaders.
  let image=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{
    imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'
  })
  // A painting sent at a share of its size (render/budget.js) is resized
  // from the decoded one, whose size is not known before.
  const [resizeWidth,resizeHeight]=sized(image.width,image.height,share)
  if(resizeWidth<image.width||resizeHeight<image.height){
    const full=image
    image=await createImageBitmap(full,{resizeWidth,resizeHeight,resizeQuality:'high',
      colorSpaceConversion:'none',premultiplyAlpha:'none'})
    full.close()
  }
  map.image=image
  map.name=name
  map.flipY=false
  map.colorSpace=NoColorSpace
  map.needsUpdate=true
  return map
}

// sheets: the painted sheets' shares on this page (render/budget.js).
export async function load(progress=()=>{},targets={},sheets=null){
  const file=await loadPack(__SCENE_PARTS__,progress)
  const fetched=perf.span('scene download')
  const size=new DataView(file).getUint32(0,true)
  const {paintings}=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size)))
  let offset=4+size,finished=0
  // A painting whose target is null is one this city never draws: its bytes
  // are passed over, not decoded.
  const wanted=paintings.filter(([name])=>targets[name]!==null).length
  const maps=paintings.flatMap(([name,length])=>{
    const bytes=new Uint8Array(file,offset,length)
    offset+=length
    if(targets[name]===null)return []
    return painting(name,bytes,targets[name],sheets?.share(name)).then(map=>{
      progress(.71+.15*++finished/wanted)
      return map
    })
  })

  const [sky,...others]=await Promise.all(maps)
  const art=Object.fromEntries(others.map(map=>[map.name,map]))
  progress(1)
  perf.span('scene decode',fetched)
  return {sky,art}
}
