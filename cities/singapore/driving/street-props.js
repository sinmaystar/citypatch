// Compact fleet loaded once, built lazily per distance tier. Local axes
// and material channels match the passenger garage in sg-cars.js.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {parts,models as modelData,bytes,palette as codes} from '../art/sg-street-fleet/parts.js'

function freezeMetadata(value){
 if(value&&typeof value==='object'){
   Object.values(value).forEach(freezeMetadata)
   Object.freeze(value)
 }
 return value
}
export const models=freezeMetadata(structuredClone(modelData))
const palette=codes.map(([rgb,part])=>[...new T.Color(rgb).toArray(),part])
let archive
export function roadCommercial(id,level=2){
 const q=models.find(m=>m.id===(id.id||id))
 if(!q)throw Error('Missing fleet model '+id)
 const detail=level===2||level===true?2:level===1||level==='mid'?1:0
 archive??=gunzipSync(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)))
 const [base,n,size,pivots,uv]=parts[q.id+detail]
 const view=new DataView(archive.buffer,archive.byteOffset+base)
 const position=new Float32Array(n*3),color=new Float32Array(n*3),axis=new Float32Array(n*4),surface=new Float32Array(n*3)
 let at=0
 for(let j=0;j<3;j++){
   let value=0
   for(let i=0;i<n;i++){
     value=(value+view.getUint16(at,true))&65535;at+=2
     position[3*i+j]=((value<<16)>>16)*.0005
   }
 }
 for(let i=0;i<n;i++){
   const c=palette[view.getUint8(at+i)],j=3*i
   color[j]=c[0];color[j+1]=c[1];color[j+2]=c[2];surface[j]=c[3]
   axis.set(pivots[view.getUint8(at+n+i)],4*i)
 }
 at+=2*n
 for(let i=0;i<uv.length;i+=2){
   for(let j=0;j<4;j++){
     const k=(uv[i]+j)*3
     surface[k+1]=j===0||j===3?.018:.982
     // The compact rear blind shows the same live service number as the
     // front and kerbside displays, without a second dynamic canvas.
     const rear=uv[i+1]===63
     if(rear)surface[k+1]=j===0||j===3?.007:.272
     surface[k+2]=(rear?31:uv[i+1])+(j<2?.053:.947)
   }
 }
 const ix=new Uint16Array(size)
 let previous=0
 for(let i=0;i<size;i++){
   let v=0,bit=0,b
   do{b=view.getUint8(at++);v|=(b&127)<<bit;bit+=7}while(b&128)
   previous+=(v>>1)^-(v&1)
   ix[i]=previous
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(position,3))
 g.setAttribute('color',new T.BufferAttribute(color,3))
 g.setAttribute('treatment',new T.BufferAttribute(surface,3))
 g.setAttribute('pivot',new T.BufferAttribute(axis,4))
 g.setIndex(new T.BufferAttribute(ix,1))
 g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox()
 g.name=q.title
 return g
}
