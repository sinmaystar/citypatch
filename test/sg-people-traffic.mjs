// Both directions of the traffic / pedestrian interaction. Use live
// lane decisions and turn interpolation, but skip the vehicle renderer.
import * as T from 'three'
import assert from 'node:assert/strict'
import {surveyRoads} from './fixtures/traffic-survey.mjs'
import {cityPeople} from '../cities/singapore/people/people.js'
const {sg,ride}=surveyRoads()
const g={p:new T.Vector3(),t:0,save:{quality:true},scene:new T.Scene(),
  camera:new T.PerspectiveCamera(56,1,.1,200)}
const people=cityPeople(g,sg)
const duration=Number(process.argv[2]||22),hz=Number(process.argv[3]||30),dt=1/hz
let pulse=0,overlap=0,minimum=Infinity,waits=0
for(const [name,x,z] of [
  ['Orchard Promenade',-5777,-3428],['Marina View Link',-3272,-608],['Merlion',-3074,-1295],['CBD',-3758,-1283],['Orchard',-5381,-3096],['Chinatown',-4192,-972],['Punggol',2762,-14558],
  ['Botanic',-7428,-3707],['Lavender',-2093,-4021],['Raffles',-4059,-1808]
]){
   g.p.set(x,sg.land(x,z),z);g.camera.position.copy(g.p);g.camera.position.y+=1.6
   const rig=ride({x,y:g.p.y,z})
   const {traffic}=rig
   g.plugins={bodies:(_source,...args)=>traffic.bodies(...args),query:()=>undefined}
   people(0)
   const old=overlap
   for(let k=0;k<duration*hz;k++){
      g.t+=dt
      rig.pedestrians.splice(0,rig.pedestrians.length,...sg.bystanders.flat().filter(w=>w.occupancy>.1))
      rig.step(undefined,dt)
      people(dt)
      const cars=traffic.state.vehicles
      for(const w of people.crowd){
         pulse++
         if(w.crossing>0)waits++
         for(const v of cars){
            const rx=Math.cos(v.yaw),rz=Math.sin(v.yaw),fx=rz,fz=-rx
            const dx=w.x-v.position.x,dz=w.z-v.position.z
            if(Math.abs(dx)>11||Math.abs(dz)>11||Math.abs(v.position.y-w.y)>1.69)continue
            const side=Math.abs(dx*rx+dz*rz)-v.width*.5
            const front=dx*fx+dz*fz
            const gap=Math.max(side,Math.abs(front)-v.length*.5)
            if(gap<.196&&overlap===old&&process.argv.includes('--trace')){
               for(const t of cars){
                  const dx=w.x-t.position.x,dz=w.z-t.position.z
                  if(Math.hypot(dx,dz)>7)continue
                  console.log('near',t.road,dx,dz,t.speed,t.yaw,t.length,t.width)
               }
               const sd=(dx*rx+dz*rz)<0?-1:1
               for(const a of [1,-1]){
                  const x=w.x+a*sd*rx*4.18*dt+fx*dt*(v.speed+.85),z=w.z+a*sd*rz*4.18*dt+fz*dt*(v.speed+.85)
                  console.log('evasive step',x,z,'inside',!!sg.inside(x,z),'land',sg.land(x,z),'height',w.y)
               }
            }
            if(gap<.196&&overlap===old)console.log({name,k,speed:v.speed,wait:w.crossing,wx:w.x,wz:w.z,front,side,path:w.path.f.name,road:v.road,fx:fx,fz:fz,yaw:w.yaw,walking:w.speed,vY:v.position.y,wY:w.y})
            minimum=Math.min(gap,minimum)
            if(gap<.196)overlap++
         }
      }
   }
   console.log(name,people.crowd.length,traffic.state.vehicles.length,'occupied samples',overlap-old)
   traffic.dispose()
}
console.log({pulse,overlap,minimum,waits})
assert.ok(pulse>10000)
assert.equal(overlap,0)
