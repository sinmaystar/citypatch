// Project skinned shoulder and accessory vertices into a recorded view.
// node test/sg-people-seams.mjs FitPark 1191 592 --vertices --strict
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Matrix3,Matrix4,Vector3} from 'three'
import {walkMesh} from '../src/models/people/model.js'
import {pose} from '../cities/singapore/people/people-pose.js'
const [tag='SnapFit',x='1191',y='592']=process.argv.slice(2)
const {values,palette,t,view,projection,width=1920,height=1080}=JSON.parse(readFileSync('test/output/sg-hunt/'+tag+'/visitor.json'))
const w={...values,palette},row=new Float32Array(360)
pose(row,0,w,t)
const bones=Array.from({length:14},(_,i)=>new Matrix4().fromArray(row,16*i))
const R=new Matrix4().makeRotationY(-w.yaw).scale(new Vector3(w.width,w.height,(w.width+w.height)/2)).setPosition(w.x,w.y,w.z)
const m=new Matrix4().fromArray(projection).multiply(new Matrix4().fromArray(view)).multiply(R)
const g=walkMesh(w.style)
const {position:p,jointID:j,link,swatch}=g.attributes
const vertex=new Vector3(),other=vertex.clone()
const candidates=[]
const U=new Vector3(),V=new Vector3(),M=new Matrix3(),N=new Matrix3()
let before=0,after=0,atShoulder=0
for(let i=0;i<p.count;i++){
 const b=j.getX(i)
 if(b===1)continue
 const q=vertex.fromBufferAttribute(p,i)
 const local=q.toArray().map(a=>Math.round(a*1000))
 if((b===8||b===9)&&link.getW(i)>0){
   const elbow=link.getY(i)<.37,weight=link.getW(i)
   const correct=()=>{
     const len=U.length()
     V.copy(U).applyMatrix3(M.setFromMatrix4(bones[b]))
     N.setFromMatrix4(bones[j.getY(i)])
     V.lerp(U.clone().applyMatrix3(N),weight)
     return Math.min(.438,Math.max(0,len/Math.max(.0001,V.length())-1))
   }
   U.copy(q);U.y+=link.getY(i)
   const old=correct()*.622*U.length()
   U.copy(q);if(elbow)U.y+=link.getY(i)
   const gain=correct()*(elbow?.622:.817)
   if(!elbow){
     before=Math.max(before,old)
     after=Math.max(after,gain*U.length())
     atShoulder++
   }
   q.addScaledVector(U,gain)
 }
 other.fromBufferAttribute(link,i).add(q).applyMatrix4(bones[j.getY(i)])
 q.applyMatrix4(bones[b]).lerp(other,link.getW(i))
 const world=q.toArray().map(a=>Math.round(a*1000))
 q.applyMatrix4(m)
 const u=width*(1+q.x)/2,v=height*(1-q.y)/2
 candidates.push({d:Math.hypot(u-x,v-y),u:Math.round(u),v:Math.round(v),i,b,s:swatch.getX(i),local,world,weight:link.getW(i).toFixed(2)})
}
console.log('Sleeve displacement mm',atShoulder,before*1000,after*1000)
if(process.argv.includes('--strict'))assert(atShoulder>=300&&after<.025&&after<before)
if(process.argv.includes('--vertices'))for(const a of candidates.sort((a,b)=>a.d-b.d).slice(0,10))console.log(a.u,a.v,a.i,a.b,a.s,a.local.join(),a.world.join(),a.weight)
