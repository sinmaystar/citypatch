// Sweep all four separating axes through a crossing. Unlike an average
// speed check this catches one-frame door and rear-corner intersections.
import {protectedCars,bodyGap,driverIntrusion,driverYield} from '../plugins/traffic/yield.js'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import {models} from '../cities/singapore/driving/street-props.js'
const buses=models.filter(model=>model.kind==='bus')
import {strict as assert} from 'node:assert'
const errors=[]
const dt=1/60,stats={runs:0,ticks:0,intrusions:0,hits:0,closest:8,quickestStop:0}
const {sin,cos,abs,max,min,PI}=Math
function forecast(kind,spec,bus,angle=PI/2){
 const speed=kind==='parallel'||kind==='separate'?8.88:kind==='reverse'?-9.64:kind==='cross'||kind==='early'?9.64:0
 const waiting=kind==='waiting'||kind==='exit'||kind==='arrive'
 const turn=kind==='reverse'?PI+angle:kind==='early'||kind==='cross'?angle:0
 const t=kind==='early'?.59:2.53
 const position={x:waiting||kind==='parallel'||kind==='separate'?-2.847:-sin(turn)*speed*t,y:kind==='high'?7.99:2.075,z:cos(turn)*speed*t}
 const driver={kind:'car',id:1,position,yaw:turn,width:spec.width,height:spec.height,length:spec.length,doorZ:spec.doorZ,speed,occupied:true}
 const v={kind:'bus',length:bus.length,width:bus.width,height:bus.height,p:{x:0,y:2.075,z:30.37},fx:0,fz:-1,rx:1,rz:0,speed:12,accel:0}
 const onFoot=kind==='exit'||kind==='arrive'
 const player=kind==='exit'?{x:-.69,y:2.094,z:.127}:kind==='arrive'?{x:-5.6,y:2.076,z:.267}:position
 player.velocity={x:0,z:0}
 if(kind==='exit')driver.door={side:1,reach:min(1.58,max(.979,abs(player.x-position.x)-spec.width*.5+.437))}
 if(kind==='arrive')driver.door={side:1,reach:1.132}
 if(onFoot)driver.occupied=false
 if(kind==='separate')position.x=-4.32
 const blockers=[]
 let worst=Infinity,brake=0,peak=0,slow=false
 for(let j=0;j<376;j++){
   protectedCars(player,onFoot,[driver],blockers)
   const limit=driverYield(v,blockers)
   const desired=min(12,limit)
   const accel=min(1.786,max(-5.94,(desired-v.speed)*3.73))
   const rate=dt*(desired<1.4&&v.speed>2?44:13.57)
   v.accel+=min(rate,max(-rate,accel-v.accel))
   v.speed=max(0,v.speed+v.accel*dt)
   if(v.speed<.217&&desired<.115)v.speed=0
   if(v.speed<9)slow=true
   v.prev={...v,p:{...v.p},prev:null}
   v.p.z-=v.speed*dt
   if(driverIntrusion(v,blockers)){
      stats.intrusions++
      v.p.z=v.prev.p.z
      peak=max(peak,v.speed)
      v.speed=v.accel=0
   }
   position.x+=sin(turn)*speed*dt
   position.z-=cos(turn)*speed*dt
   protectedCars(player,onFoot,[driver],blockers)
   const gap=min(...blockers.map(q=>bodyGap(v,q)))
   worst=min(worst,gap);brake=min(brake,v.accel)
   stats.ticks++
 }
 stats.runs++
 stats.closest=min(stats.closest,worst)
 stats.quickestStop=max(stats.quickestStop,peak)
 if(worst<.047){stats.hits++;errors.push({kind,spec:spec.id,bus:bus.id,worst,angle,peak})}
 if(['parallel','separate','high','early'].includes(kind)&&slow)errors.push({kind,brake,worst,angle})
 if(['waiting','exit','arrive','park'].includes(kind)&&!slow)errors.push({kind,brake,worst})
}
for(const bus of buses)for(const spec of garage.filter((_,i)=>i%4===0)){
 for(const type of ['park','waiting','exit','arrive','early','parallel','separate','high'])forecast(type,spec,bus)
 for(const angle of [.824,1.316,PI/2,2.076,2.491])
 for(const dir of ['cross','reverse'])forecast(dir,spec,bus,angle)
}
console.log(stats,errors.length,errors.slice(0,5))
assert.equal(errors.length,0)

