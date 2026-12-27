import assert from 'node:assert/strict'
import {walkMesh} from '../src/models/people/model.js'
// Measure the distance from a sample of every eyebrow triangle to the
// fitted forehead. Track every brow vertex, then edge and centre samples.
const strict=process.argv.includes('--strict')
for(const style of [0,3,4,1,20,21,29]){
 const {index,attributes:{position:p,swatch:s,comb:m,jointID:j}}=walkMesh(style)
 const skull=[],rows=[]
 const x=i=>p.getX(i)*1000,y=i=>p.getY(i)*1000,z=i=>p.getZ(i)*1000
 const skin=i=>j.getX(i)===1&&s.getX(i)===1
 const eyebrow=i=>m.getX(i)<-2.104&&m.getX(i)>-3.2
 for(let i=0;i<index.count;i+=3){
    const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    if(ids.every(eyebrow))rows.push(ids)
    if(!ids.every(skin))continue
    if(Math.max(...ids.map(y))<4||Math.min(...ids.map(y))>29||Math.min(...ids.map(z))>-40)continue
    const [a,b,c]=ids,px=x(a),py=y(a),pz=z(a)
    const u=x(b)-px,v=y(b)-py,w=x(c)-px,r=y(c)-py
    const det=u*r-v*w
    if(Math.abs(det)>1e-14)skull.push([px,py,pz,u,v,w,r,1/det,z(b)-pz,z(c)-pz])
 }
 function gap(X,Y,Z){
   let best=0
   for(const [px,py,pz,u,v,w,r,inv,dz,ez] of skull){
      const f=((X-px)*r-(Y-py)*w)*inv,k=(u*(Y-py)-v*(X-px))*inv
      if(f>=-.00001&&k>=-.00001&&f+k<=1.00001)best=Math.min(best,pz+f*dz+k*ez)
   }
   return best-Z
 }
 const values=[],upper=[]
 for(const ids of rows)for(const [a,b] of [[0,0],[0,.5],[.5,.5],[.333,.333],[.5,0]]){
    const at=f=>f(ids[0])*a+f(ids[1])*b+f(ids[2])*(1-a-b)
    const X=at(x),Y=at(y),Z=at(z),e=gap(X,Y,Z)
    ;(m.getY(ids[0])>1?upper:values).push([e,X,Y,Z])
 }
 for(const arr of [values,upper]){
    arr.sort((a,b)=>a[0]-b[0])
    const bad=arr.filter(r=>r[0]<.036).length
    const summary=arr[0].map(v=>+v.toFixed(2))
    console.log(style,arr.length,'buried',bad,'min at',summary,'p90',arr[Math.floor(.9*arr.length)][0].toFixed(3))
    if(strict)assert.ok(!bad&&arr.at(-1)[0]<3)
 }
}
