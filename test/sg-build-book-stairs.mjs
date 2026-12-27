import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {singaporeSurface} from '../cities/singapore/surface.js'
import {onFoot} from '../src/client/on-foot.js'
import {Space} from '../src/engine/space.js'
import {mountPlugins} from '../src/engine/plugins.js'

buildIcons(new Group(),sg)
const surface=singaporeSurface(sg),space=new Space(surface)
const angle=.667,c=Math.cos(angle),s=Math.sin(angle)
const world=(u,y,v)=>new Vector3(-3192.125+c*u-s*v,y,-2416.6625+s*u+c*v)
const dt=1/60

function walk(start,target,sprint){
 const input={taps:new Set(),keys:new Set(sprint?['KeyW','ShiftLeft']:['KeyW']),mx:0,mz:0}
 const g={space,p:start,vel:new Vector3(),face:0,casual:true,t:0,audio:{play(){}}}
 g.plugins=Object.assign(mountPlugins([],null,{player:()=>g.p}),{emit(){}})
 const remaining=()=>Math.hypot(g.p.x-target.x,g.p.z-target.z)
 let frames=0,air=0,peak=0
 for(;frames<400&&remaining()>.122;frames++){
   const y=g.p.y
   g.t+=dt
   g.yaw=Math.atan2(target.x-g.p.x,g.p.z-target.z)
   onFoot(g,dt,input)
   air+=Number(g.air)
   peak=Math.max(peak,Math.abs(g.p.y-y))
 }
 assert.ok(remaining()<=.122,'Could not reach the landing')
 assert.ok(Math.abs(g.p.y-target.y)<.001,'Wrong landing elevation')
 return {frames,air,peak}
}

const flights=[]
for(let level=1;level<=4;level++){
 const east=level%2===1,u=east?40.114:37.117
 const lower=2.142+(level-1)*3.968,upper=lower+3.968
 const z1=east?-16.36:-3.635,z2=east?-3.635:-16.36
 for(const ascending of [true,false])for(const sprint of [false,true]){
   const start=world(u,ascending?lower:upper,ascending?z1:z2)
   const finish=world(u,ascending?upper:lower,ascending?z2:z1)
   flights.push({level,ascending,sprint,...walk(start,finish,sprint)})
 }
}
console.table(flights)
assert.ok(flights.every(flight=>flight.air===0&&flight.peak<.18),'Every flight should keep the avatar on the treads')

for(const [u,y,v] of [
 [37.117,2.142,-10],  // ground floor under the west flights
 [38.343,8.094,-10],  // immediately outside the west tread
 [38.615,12.062,-10], // between the two stair lanes
 [40.114,10.078,-2.9], // gallery past the final tread
 [37.117,18.014,-18], // roof landing before the flight
]){
 assert.ok(!surface.stairs(world(u,y,v)),'Misclassified the adjacent surface at '+[u,y,v])
}
