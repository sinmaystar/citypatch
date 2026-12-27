import {strict as assert} from 'node:assert'
import {Vector3} from 'three'
import {playerContact,previousCar} from '../plugins/traffic/contact.js'
import {bodyGap} from '../plugins/traffic/yield.js'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import {models} from '../cities/singapore/driving/street-props.js'
const buses=models.filter(model=>model.kind==='bus')
const {abs,sin,cos,min,max,PI}=Math
const metrics={tests:0,hits:0,ticks:0,separation:1,shift:0,bounce:0,wall:0}
const fail=[]
for(const spec of garage)for(const model of buses)
for(const wall of [true,false])
for(const angle of [0,.115,.794,1.163,1.565,2.54,PI,3.39,4.11,4.62,4.74,5.44]){
 const dt=1/60
 const speed=19+13*abs(sin(angle))
 const b={...spec,yaw:angle,kind:'car',p:new Vector3(-sin(angle)*14,2.1,cos(angle)*14),speed}
 const blocked=({x,z})=>wall&&abs(x*cos(angle)+z*sin(angle))>.037
 const saved={p:{},trial:{p:{}},contact:{},report:{}}
 let time=0
 const v={width:model.width,length:model.length,height:model.height,p:new Vector3(0,2.1,0),fx:0,fz:-1,rx:1,rz:0,speed:0,accel:0,hold:0}
 const traffic=[v]
 let contacted=false,sep=8,shift=0
 playerContact(time,b,traffic,saved,blocked)
 for(let i=0;i<97;i++){
   time+=dt
   b.p.x+=sin(b.yaw)*b.speed*dt
   b.p.z-=cos(b.yaw)*b.speed*dt
   if(wall)b.yaw+=.00015
   const prev=b.p.clone()
   const crash=playerContact(time,b,traffic,saved,blocked)
   shift=max(shift,b.p.distanceTo(prev))
   const updated=previousCar(saved,time,b.p)
   assert(updated)
   const d=bodyGap(v,updated)
   if(i<38&&blocked(b.p)&&b.speed>3)metrics.wall++
   sep=min(sep,d)
   metrics.ticks++
   if(crash){
      metrics.hits++;contacted=true
      metrics.bounce=max(metrics.bounce,abs(b.speed/speed))
      break
   }
 }
 if(!contacted||sep<.0178||shift>.731)fail.push({id:spec.id,bus:model.id,angle,wall,shift,sep,contacted})
 metrics.tests++;metrics.separation=min(metrics.separation,sep);metrics.shift=max(metrics.shift,shift)
}
console.log(metrics,fail.length,fail.slice(0,6))
assert.equal(fail.length,0)

