// Residential planting and paving share one 1 m classification. The CPU
// reads compact tile bytes directly for tree, flower and shrub placement.
// A rolling 8x8 R8 texture keeps the GPU data independent of island size.
import * as T from 'three'
const {floor,round}=Math
export function installGrounds(sg){
 if(sg.grounds)return sg.grounds
 const tiles=new Map(),map=new Uint8Array(2048*2048),resident=new Int32Array(64)
 const texture=new T.DataTexture(map,2048,2048,T.RedFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=texture.minFilter=T.LinearFilter;texture.needsUpdate=true
 let lastX=1e6,lastZ=1e6,point
 function unpack(raw){
   const stream=new DataView(raw)
   if(raw.byteLength%16388)throw Error('Incomplete estate survey')
   for(let i=0;i<raw.byteLength;i+=16388){
     const key=stream.getInt16(i,true)+stream.getInt16(i+2,true)*4096
     tiles.set(key,new Uint8Array(raw,i+4,16384))
   }
   if(point){lastX=1e6;update(point)}
 }
 function cover(x,z){
   const tile=tiles.get(floor(x/256)+floor(z/256)*4096)
   if(!tile)return 0
   return (tile[(floor(z)&255)*64+((floor(x)&255)>>2)]>>((floor(x)&3)*2))&3
 }
 function update(p){
   point=p
   const x=round(p.x/256),z=round(p.z/256)
   if(x===lastX&&z===lastZ)return
   lastX=x;lastZ=z
   let changed=false
   for(let j=z-4;j<z+4;j++)for(let i=x-4;i<x+4;i++){
      const key=i+j*4096,cell=(j&7)*8+(i&7)
      const tile=tiles.get(key)
      if(resident[cell]===(tile?key+1:0))continue
      resident[cell]=tile?key+1:0
      changed=true
      let offset=(j&7)*256*2048+(i&7)*256
      if(!tile){
         for(let row=0;row<256;row++,offset+=2048)map.fill(0,offset,offset+256)
         continue
      }
      let k=0
      for(let row=0;row<256;row++,offset+=2048)for(let col=0;col<256;col+=4){
         const bits=tile[k++],m=offset+col
         map[m]=(bits&3)*127;map[m+1]=((bits>>2)&3)*127
         map[m+2]=((bits>>4)&3)*127;map[m+3]=(bits>>6)*127
      }
   }
   if(changed)texture.needsUpdate=true
 }
 return sg.grounds={texture,unpack,update,cover}
}
