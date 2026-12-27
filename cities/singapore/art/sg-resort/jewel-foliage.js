// Forest Valley leaves sit in rolling layers on the rain tree and meranti
// branches. Bend the cards around each spray's stem, using the same atlas
// and branches as Singapore's outdoor meshes.
import {BufferAttribute} from 'three'

export const jewelCrownHeights={1:13,2:18}

const {sin,cos,hypot,min,max,PI}=Math
function seed(i){
 const x=sin(i*12.9898)*43758.5453
 return x-Math.floor(x)
}

export function jewelFoliage(source,near){
 // The shared spray generator emits two corners per row, and either
 // two or three rows for these two species. Preserve all woody triangles.
 const rows=near?3:2
 const steps=rows-1
 const index=source.index.array
 const shape=source.clone()
 const {position,uv,growth,color,normal}=shape.attributes
 const added={position:[],uv:[],growth:[],color:[],normal:[]}
 const indices=[]
 for(let f=0;f<index.length;){
   const start=index[f]
   if(growth.getY(start)!==1||index[f+1]!==start+1||index[f+2]!==start+3){
     indices.push(index[f],index[f+1],index[f+2])
     f+=3
     continue
   }
   const firstY=(position.getY(start)+position.getY(start+1))*.5
   const top=start+2*steps
   const reach=hypot((position.getX(top)+position.getX(top+1)-position.getX(start)-position.getX(start+1))*.5,
     (position.getZ(top)+position.getZ(top+1)-position.getZ(start)-position.getZ(start+1))*.5)
   const lift=.36+.36*seed(start+7)
   const droop=(seed(start+71)-.57)*.44*reach
   const turn=(seed(start+813)-.5)*.47
   const twist=(seed(start+531)-.5)*1.22
   const fork=(seed(start+392)-.5)*1.08
   const fan=[]
   for(let k=0;k<rows;k++){
     const a=start+k*2,b=a+1,t=k/steps
     const ax=position.getX(a),ay=position.getY(a),az=position.getZ(a)
     const bx=position.getX(b),by=position.getY(b),bz=position.getZ(b)
     const px=(ax+bx)*.5,pz=(az+bz)*.5
     const width=hypot(bx-ax,bz-az)*.5
     const co=cos(turn*t),si=sin(turn*t)
     const taper=.68+.25*sin(PI*t)
     const dx=((bx-ax)*co-(bz-az)*si)*.5*taper
     const dz=((bx-ax)*si+(bz-az)*co)*.5*taper
     const py=firstY+((ay+by)*.5-firstY)*lift+droop*t
     const dy=(by-ay)*.34+width*(twist+fork*(t-.5))
     const high=max(ay,by),low=min(ay,by,firstY)-.39
     const y=v=>max(low,min(high,v))
     position.setXYZ(a,px-dx,y(py-dy),pz-dz)
     position.setXYZ(b,px+dx,y(py+dy),pz+dz)
     if(near){
       const mid=position.count+added.position.length/3
       added.position.push(px,y(py+width*(.18+.44*sin(PI*t))),pz)
       added.uv.push((uv.getX(a)+uv.getX(b))*.5,(uv.getY(a)+uv.getY(b))*.5)
       added.growth.push((growth.getX(a)+growth.getX(b))*.5,1)
       added.color.push((color.getX(a)+color.getX(b))*.5,(color.getY(a)+color.getY(b))*.5,(color.getZ(a)+color.getZ(b))*.5)
       added.normal.push((normal.getX(a)+normal.getX(b))*.5,(normal.getY(a)+normal.getY(b))*.5,(normal.getZ(a)+normal.getZ(b))*.5)
       fan.push([a,mid,b])
     }else fan.push([a,b])
   }
   for(let row=0;row<steps;row++)for(let j=0;j<fan[row].length-1;j++){
     const [a,b]=fan[row].slice(j,j+2)
     const [c,d]=fan[row+1].slice(j,j+2)
     indices.push(a,b,d,a,d,c)
   }
   f+=steps*6
 }
 if(near)for(const [name,extra] of Object.entries(added)){
   const {array,itemSize}=shape.attributes[name]
   const values=new Float32Array(array.length+extra.length)
   values.set(array);values.set(extra,array.length)
   shape.setAttribute(name,new BufferAttribute(values,itemSize))
 }
 shape.setIndex(indices)
 const authored=shape.getAttribute('normal')
 shape.deleteAttribute('normal')
 shape.computeVertexNormals()
 const folded=shape.getAttribute('normal')
 const leaf=shape.getAttribute('growth')
 for(let i=0;i<folded.count;i++){
   if(leaf.getY(i)!==1)continue
   const direction=folded.getY(i)<0?-.4:.4
   const x=.6*authored.getX(i)+direction*folded.getX(i)
   const y=.6*authored.getY(i)+direction*folded.getY(i)
   const z=.6*authored.getZ(i)+direction*folded.getZ(i)
   const length=hypot(x,y,z)||1
   authored.setXYZ(i,x/length,y/length,z/length)
 }
 shape.setAttribute('normal',authored)
 shape.computeBoundingSphere()
 return shape
}
