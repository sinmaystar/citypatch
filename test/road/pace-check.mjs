// Replay the Finlayson Green stalemate independently of traffic spawn order.
import assert from 'node:assert/strict'
import {catalogue} from '../../src/models/vehicles/fleet/cars-list.js'
import {powertrain} from '../../plugins/driving/powertrain.js'
import {bodyGap,driverYield,protectedCars} from '../../plugins/traffic/yield.js'
import {playerContact} from '../../plugins/traffic/contact.js'
import {trafficPilot} from './pace.mjs'

export function checkPace(){
 const spec=catalogue.find(q=>q.id==='altis')
 const position={x:-3422.1924753720227,y:2.065,z:-836.9808694690234}
 const yaw=1.685
 const car={...spec,position,p:position,yaw,speed:0,occupied:true}
 const q={id:3366,position:{x:-3422.3955322924594,y:2.069,z:-834.4120279911317},
    yaw:1.3373889665586844,width:1.79,length:4.33,height:1.58,speed:0}
 const fx=Math.sin(q.yaw),fz=-Math.cos(q.yaw)
 const other={...q,p:q.position,fx,fz,rx:-fz,rz:fx}
 const protectedBody=()=>protectedCars(position,false,[car])
 assert.equal(driverYield(other,protectedBody()),0,'The other driver is yielding to us')
 // A smaller gap, a moving vehicle or a separate queue ahead still requires a stop.
 const ahead={...q,id:2,yaw,position:{x:position.x+5*Math.sin(yaw),y:position.y,z:position.z-5*Math.cos(yaw)}}
 const close={...q,position:{...q.position,z:q.position.z-.045}}
 for(const vehicles of [[close],[{...q,speed:1}],[ahead],[q,ahead],[ahead,q]]){
    assert.equal(trafficPilot()(car,vehicles,3790).limit,0,'Wait for a clear lane')
 }
 // Keep the wheel centred if the adjacent driver starts to roll again.
 const resume=trafficPilot()
 const pass=resume(car,[q],60)
 const rolling={...car,position:{...position,x:position.x+.25},speed:1}
 assert.ok(pass.straight&&pass.limit>0)
 assert.deepEqual(resume(rolling,[{...q,speed:.1}],0),pass)
 const saved={p:{},trial:{p:{}},contact:{},report:{}}
 const pace=trafficPilot(),start={...position}
 const distance=()=>Math.hypot(position.x-start.x,position.z-start.z)
 let minimum=Infinity,still=0
 for(let frame=0;frame<480&&distance()<6;frame++){
    const {limit,straight}=pace(car,[q],still)
    if(frame<60)assert.equal(limit,0,'Wait for the turning vehicle')
    if(limit>0&&distance()<4.6)assert.ok(straight&&limit<=1.5,'Pass the stopped car slowly with centred steering')
    const motion=powertrain(spec,car,1/60,0,car.speed<limit-.081?1:0,false,car.speed>limit+.187,false,0,0,0)
    position.x+=motion.dx;position.z+=motion.dz;car.yaw+=motion.angle
    still=car.speed===0?still+1:0
    assert.equal(playerContact(frame/60,car,[other],saved,()=>false),null,'Do not touch the adjacent car')
    minimum=Math.min(minimum,bodyGap(other,saved))
 }
 assert.ok(distance()>=6,'Driver yielded indefinitely at Finlayson Green')
 assert.ok(driverYield(other,protectedBody())>0,'Leave room for the other driver to restart')
 assert.equal(pace(car,[q],0).straight,false,'Resume lane tracking after the pass')
 assert.ok(minimum>.08,'Keep a physical gap through the entire pass')
 return {distance:distance(),minimum}
}
if(import.meta.main)console.log(checkPace())
