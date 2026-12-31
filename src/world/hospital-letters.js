const face={kind:'ceramic',color:0xd93442,glow:.17}
const edge={kind:'paint',color:0x922632}
const size=72
const font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'

// Draw each row as continuous front faces and merge straight contour runs
// into side walls, including the contours of the holes inside letters.
function extrude(batch,columns,rows,solid,point,depth){
  const wall=(x,y,a,b)=>batch.quad(point(x,y,depth),point(a,b,depth),point(a,b,0),point(x,y,0),edge)
  function runs(length,active,emit){
    let start=-1
    for(let n=0;n<=length;n++){
      if(n<length&&active(n)){
        if(start<0)start=n
      }else if(start>=0){
        emit(start,n)
        start=-1
      }
    }
  }
  for(let y=0;y<rows;y++){
    runs(columns,x=>solid(x,y),(a,b)=>
      batch.quad(point(a,y+1,depth),point(b,y+1,depth),point(b,y,depth),point(a,y,depth),face))
    runs(columns,x=>solid(x,y)&&!solid(x,y-1),(a,b)=>wall(a,y,b,y))
    runs(columns,x=>solid(x,y)&&!solid(x,y+1),(a,b)=>wall(b,y+1,a,y+1))
  }
  for(let x=0;x<columns;x++){
    runs(rows,y=>solid(x,y)&&!solid(x-1,y),(a,b)=>wall(x,b,x,a))
    runs(rows,y=>solid(x,y)&&!solid(x+1,y),(a,b)=>wall(x+1,a,x+1,b))
  }
}

// Equal-length arms and one uninterrupted enamel face.
export function hospitalCross(batch,x,y,z,width,depth){
  const solid=(col,row)=>col>=0&&col<3&&row>=0&&row<3&&(col===1||row===1)
  const point=(col,row,d)=>[x+(col/3-.5)*width,y+(.5-row/3)*width,z+d]
  extrude(batch,3,3,solid,point,depth)
}

// Extrude the inked silhouette only. Spaces inside and around characters
// stay open, so the wall and windows remain visible through the lettering.
export function hospitalLetters(batch,name,{w,h,depth,vertical=false}){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.font='700 60px '+font
  c.textAlign='center'
  c.textBaseline='middle'
  const letters=[...name], pitch=(vertical?h:w)/letters.length
  const scale=Math.min(pitch*.99,vertical?w:h)/size
  const masks=new Map()
  letters.forEach((letter,i)=>{
    if(!masks.has(letter)){
      c.clearRect(0,0,size,size)
      c.fillText(letter,size/2,size/2)
      masks.set(letter,c.getImageData(0,0,size,size).data)
    }
    const pixels=masks.get(letter)
    const full=(x,y)=>x>=0&&x<size&&y>=0&&y<size&&pixels[(y*size+x)*4+3]>110
    const shift=(i+.5-letters.length/2)*pitch
    const ox=(vertical?0:shift)-size*scale/2,oy=(vertical?-shift:0)+size*scale/2
    const point=(x,y,z)=>[ox+x*scale,oy-y*scale,z]
    extrude(batch,size,size,full,point,depth)
  })
}
