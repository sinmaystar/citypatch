import * as T from 'three'
import {separatePads} from './rig-grasp.js'

export function palmGeometry(encoded,options){
 let blob
 return side=>{
   blob??=new DataView(Uint8Array.from(atob(encoded),x=>x.charCodeAt(0)).buffer)
   return decodePalm(side,blob,options)
 }
}
export function decodePalm(side,blob,{grip=false}={}){
 const n=blob.getUint16(0,true),f=blob.getUint16(2,true)
 const p=new Float32Array(n*3),normal=new Float32Array(n*3)
 const index=new Uint16Array(f*3),tone=new Float32Array(n),keratin=new Uint8Array(n)
 let offset=4
 for(let i=0;i<n;i++){
     const j=i*3
     p[j]=side*blob.getInt16(offset,true)*.00001
     p[j+1]=blob.getInt16(offset+2,true)*.00001-.319
     p[j+2]=blob.getInt16(offset+4,true)*.00001
     normal[j]=side*blob.getInt8(offset+6)/127
     normal[j+1]=blob.getInt8(offset+7)/127
     normal[j+2]=blob.getInt8(offset+8)/127
     keratin[i]=blob.getUint8(offset+10)
     tone[i]=(blob.getUint8(offset+9)+.078*keratin[i])/170
     offset+=11
 }
 for(let i=0;i<index.length;i+=3){
    index[i]=blob.getUint16(offset,true)
    index[i+1]=blob.getUint16(offset+(side>0?2:4),true)
    index[i+2]=blob.getUint16(offset+(side>0?4:2),true)
    offset+=6
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('normal',new T.BufferAttribute(normal,3))
 g.setAttribute('occlusion',new T.BufferAttribute(tone,1))
 g.setIndex(new T.BufferAttribute(index,1))
 if(grip)separatePads(g,side)
 const mask=new Uint8Array(g.attributes.position.count)
 mask.set(keratin)
 return g.setAttribute('keratin',new T.Uint8BufferAttribute(mask,1))
}
