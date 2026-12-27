import * as T from 'three'
import {exhaust as downwash} from './interceptor-exhaust.js'
import { joint, piece, sides, distant } from '../../../src/models/actors/actors-model.js'
import { airframe } from './falcon-paint.js'
import { body, aileron, flap } from './falcon-shape.js'
import { landingGear, poseGear } from './falcon-gear.js'
import {flightStation} from './falcon-station.js'
import { cockpit, store, engine, exhaust } from './falcon-parts.js'

export function makeFalcon(livery=0){
 const plane=new T.Group(),near=new T.Group(),far=new T.Group()
 const accent=livery?0x36c9ba:0xd65b33,key='falcon-'+(livery?1:0)+'-'
 const mat=airframe(livery),fire=exhaust()
 plane.name=livery?'CityPatch • Kestrel 12':'CityPatch • Kestrel 07'
 const seat=joint(near)
 piece(near,key+'airframe',mat,tools=>body(tools,accent))
 piece(far,'falcon-distant',mat,tools=>body(tools,accent,true))
 distant(plane,near,far,61)
 const hatch=cockpit(near,mat,key,accent)
 const station=flightStation(near,seat,hatch)
 const legs=[0,...sides].map(s=>landingGear(near,s))
 const engines=sides.map(s=>engine(near,mat,s,fire))
 const controls=sides.map(s=>{
   const pivot=joint(near,0,1.8,2.2)
   const surface=piece(pivot,'falcon-aileron'+s,mat,({add})=>add(aileron(s),flap))
   surface.position.y=-1.8
   return pivot
 })
 const hardpoints=[1.98,-1.98,2.96,-2.96].map((x,i)=>joint(near,x,1.26,i<2?.55:1.45))
 const stores=hardpoints.map(h=>store(h,mat,key,accent))
 const jets=livery?sides.map(s=>{
    const pivot=joint(near,s*.72,1.18,.55)
    pivot.rotation.x=Math.PI*.5
    return downwash(pivot,false,true)
 }):[]
 function pose({t=0,dt=1/60,compression=0,mode='',speed=0,throttle=0,gear=1,bank=0,pitch=0,boost=0,missiles=4,canopy=0}={}){
   const power=Math.min(1,Math.max(0,throttle,speed/105,+boost))
   fire.uniforms.fire.value.set(power,+boost,t)
   const lift=mode==='home'?Math.max(0,1-speed/36):mode==='launch'?Math.max(0,1-speed/32):0
   for(const jet of jets)jet(t,lift,lift*.7)
   hatch.rotation.x=canopy*.761
   station(t,dt,speed,throttle,bank,pitch,gear,boost,canopy,compression)
   for(let j=0;j<2;j++){
     const s=sides[j],{axis,plume,throat}=engines[j]
     plume.visible=throat.visible=power>.015
     axis.rotation.x=pitch*.133+gear*.114-bank*s*.043
     plume.scale.z=.141+power*.58+boost*1.84
     controls[j].rotation.x=gear*.161+pitch*.159+bank*s*.342
   }
   poseGear(plane,legs,gear,dt,speed,compression)
   for(let j=0;j<stores.length;j++)stores[j].visible=j<missiles
 }
 plane.userData={seat,hardpoints,pose,legs}
 pose()
 return plane
}
