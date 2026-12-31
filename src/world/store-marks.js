const urls = {
  shop:new URL('../../art/landmarks/meiyijia.webp',import.meta.url).href,
  luckin:new URL('../../art/landmarks/luckin.webp',import.meta.url).href,
  mixue:new URL('../../art/landmarks/mixue.webp',import.meta.url).href
}
const marks = new Map()
let ready

export function loadStoreMarks() {
  return ready ??= Promise.all(Object.entries(urls).map(async ([brand,url])=>{
    try{
      let image
      if(typeof Image==='function'){
        image=new Image()
        image.src=url
        await image.decode()
      }else{
        // Sunset generates the storefront atlas in a district worker.
        const response=await fetch(url)
        if(!response.ok)return
        image=await createImageBitmap(await response.blob())
      }
      marks.set(brand,image)
    }
    catch{/* The brand lettering remains readable. */}
  }))
}

export function drawStoreMark(c,brand,x,y,height) {
  const image=marks.get(brand)
  if(!image)return false
  const width=height*image.width/image.height
  c.drawImage(image,x-width/2,y-height/2,width,height)
  return true
}

// Centre the logo and name as a unit, with a fixed gap between them.
export function storeLockup(c,brand,{width,y,size,label,gap}) {
  const visible=drawStoreMark(c,brand,(width-label-gap)/2,y,size)
  return (width+(visible?size+gap:0))/2
}
