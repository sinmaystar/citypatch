// Millimetre Blender meshes go straight into the same instanced tree and
// shadow batches as the branch system. No per-fern scene nodes or textures.
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {parts,bytes} from '../../../art/sg-flora/sculpt.js'
let buffer
const {cos,sin,hypot}=Math
export function sculpt(m,name,p=[0,0,0],angle=0,w=1,h=w){
 buffer??=gunzipSync(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)))
 const [start,n,ix]=parts[name]
 const d=new DataView(buffer.buffer,buffer.byteOffset+start),offset=m.p.length/3
 const c=cos(angle),s=sin(angle),fern=name==='nest'||name==='young'
 for(let i=0;i<n;i++){
   const q=i*16,x=d.getInt16(q,true)*w*.001,y=d.getInt16(q+2,true)*h*.001,z=d.getInt16(q+4,true)*w*.001
   const a=d.getInt8(q+6),b=d.getInt8(q+7)*w/h,k=d.getInt8(q+8)
   const l=hypot(a,b,k)||1
   const u=d.getInt16(q+12,true)/2048,v=d.getInt16(q+14,true)/2048
   m.put([p[0]+c*x-s*z,p[1]+y,p[2]+s*x+c*z],
     [(c*a-s*k)/l,b/l,(s*a+c*k)/l],
     [d.getUint8(q+9)/184,d.getUint8(q+10)/184,d.getUint8(q+11)/184],
     u,v,fern?.057*v*v:0,fern?2.119:0)
 }
 for(let i=0;i<ix;i++)m.ix.push(offset+d.getUint16(n*16+i*2,true))
}

