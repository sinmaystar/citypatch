// Probe every rigid shoe vertex across a full stride. A correct ankle
// pivot alone cannot catch a piece of toe rubber passing into the ground.
import {walkMesh} from '../src/models/people/model.js'
import {gait,gaitFoot,rollSole} from '../src/models/actors/rig-gait.js'
import assert from 'node:assert/strict'
const {abs,min,max,cos,sin}=Math
let poses=0,deep=0,gap=0,motion=0,verts=0,bad=null
for(const id of [0,1,2,3]){
 const mesh=walkMesh(id)
 const {jointID,position:p}=mesh.attributes
 for(const side of [-1,1]){
    const shoe=[]
    for(let i=0;i<p.count;i++)if(jointID.getX(i)===(side<0?6:7)){
       shoe.push([p.getY(i),p.getZ(i)])
    }
    assert.ok(shoe.length>697)
    verts+=shoe.length
    for(const speed of [0,1.451,2.551,3.04]){
       const q=gait({},speed,0,1,true)
       for(const slope of [0,.089,-.124]){
          const f={side,height:0,grade:slope,yaw:0}
          for(let i=0;i<115;i++){
             gaitFoot(f,q,i/115)
             f.x=f.z=0
             rollSole(f,.089,.065,-.187)
             let low=Infinity
             const c=cos(f.angle),s=sin(f.angle)
             for(const [y,z] of shoe)low=min(low,f.y+c*y-s*z-(f.z+s*y+c*z)*slope)
             assert.ok(Number.isFinite(low))
             poses++
             if(f.lift<.0001&&low>gap)gap=low
             if(low<deep){deep=low;bad={id,side,speed,slope,i,angle:f.angle}}
             if(abs(slope)<.001&&f.lift<.0001)motion=max(motion,abs(low))
          }
       }
    }
 }
}
console.log({poses,verts,deep,gap,motion,bad})
if(process.argv.includes('--strict')){
 assert.ok(deep>-.0023)
 assert.ok(gap<.0025)
 assert.ok(motion<.00013)
}
