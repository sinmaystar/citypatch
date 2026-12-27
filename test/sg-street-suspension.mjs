// Drive over the grade break at the west end of Orchard Road. Evaluate
// instantaneous wheel contact, not just the centre of the rigid body.
import {locate} from '../plugins/traffic/path.js'
import {Singapore} from '../cities/singapore/map/data.js'
import {models as commercial} from '../cities/singapore/driving/street-props.js'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import {Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const {min,max,abs,sin,cos}=Math
const theta=2.026
const x=-5749.965,z=-3421.742
const sx=sin(theta),sz=-cos(theta)
const e={f:sg.road(-5830.565,-3463.397).f}
const path=[-100,100].map(s=>({out:e,s,x:x+sx*s,z:z+sz*s}))
const summary=[]
for(const m of [...commercial,...garage]){
 const v={model:m,width:m.width,length:m.length,kind:m.kind,speed:8.73,arc:-18,path,
    p:new Vector3(),cursor:0,spin:0,steer:0,yaw:theta,pitch:0,roll:0}
 locate(sg,v,0)
 let minFront=100,minBack=100,maxSlip=0,maxHop=0,stroke=0,n=0
 for(let i=0;i<245;i++){
   const old=v.p.y
   v.arc+=v.speed/60
   locate(sg,v,1/60)
   maxHop=max(maxHop,abs(old-v.p.y))
   for(const s of [-1,1])for(const t of [-1,1]){
      const at=t<0?m.frontZ:m.rearZ,w=s*m.track*.5
      const h=v.springs[(s<0?0:2)+(t<0?0:1)]
      stroke=max(stroke,abs(h))
      const gap=(dx,dz,h)=>v.p.y+cos(v.pitch)*(h*cos(v.roll)+sin(v.roll)*dx)-dz*sin(v.pitch)-
        sg.roadY(e.f,v.p.x+v.rx*dx-v.fx*dz,v.p.z+v.rz*dx-v.fz*dz)
      maxSlip=max(maxSlip,abs(gap(w,at,h)))
      const edge=gap(w,t*(m.length*.5-.063),.199)
      if(t<0)minFront=min(minFront,edge)
      else minBack=min(minBack,edge)
      n++
   }
 }
 summary.push({m:m.id,n,minFront,minBack,maxSlip,maxHop,stroke})
}
for(const q of summary.slice(0,5))console.log(q.m,q.n,q.minFront,q.minBack,q.maxSlip,q.stroke)
for(const key of ['maxSlip','maxHop','stroke']){
 const row=summary.reduce((a,b)=>a[key]>b[key]?a:b)
 console.log(key,row[key],row.m)
}
console.log('Wheel contacts',summary.reduce((n,q)=>q.n+n,0))
assert.ok(summary.every(q=>q.maxSlip<.04&&q.maxHop<.045))
assert.ok(summary.slice(0,5).every(q=>q.minFront>.014&&q.minBack>.014))

