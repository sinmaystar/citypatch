import * as T from 'three'
import {exhaust} from './interceptor-exhaust.js'
import {joint, piece, distant, sides} from '../../../src/models/actors/actors-model.js'
import {shell, canopy} from './interceptor-skin.js'
import {landingGear, poseGear} from './falcon-gear.js'
import {flightStation} from './falcon-station.js'
import {base, nozzle, canard, store, liftVents} from './interceptor-structure.js'

const frame=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.33})

export function makeInterceptor(livery=0) {
  const foe=livery?1:0, plane=new T.Group()
  plane.name = foe ? 'Manta 83' : 'Manta 21'
  const detailed=new T.Group(),silhouette=new T.Group()
  const seat=joint(plane,0,1.228,-2.513)
  seat.scale.setScalar(.824)
  const hardpoints=[1.93,-1.93,3.03,-3.03].map((x,i)=>joint(detailed,x,1.24,i<2?1.1:2.35))
  const loadout=hardpoints.map(store)
  const elevons=shell(detailed,foe)
  base(detailed,foe);nozzle(detailed)
  const glass=canopy(detailed,true),shield=canopy(detailed,false)
  const station=foe?null:flightStation(detailed,seat,glass.jointPart,true)
  piece(glass.jointPart,'manta-hood',frame,glass.frame)
  piece(detailed,'manta-windshield',frame,shield.frame)
  const planes=sides.map(s=>canard(detailed,s,foe))
  const legs=[0,...sides].map(s=>landingGear(detailed,s,true))
  const thrust=exhaust(plane,foe)
  const hover=foe?null:liftVents(detailed,exhaust)
  let vent=0
  shell(silhouette,foe,true);base(silhouette,foe,true);canopy(silhouette,false,true)
  distant(plane,detailed,silhouette,69)
  function pose({t=0,dt=1/60,mode='',compression=0,speed=0,bank=0,pitch=0,gear=1,canopy=0,throttle=0,boost=0,missiles=4}={}){
    for(let i=0;i<4;i++)loadout[i].visible=i<missiles
    for(let i=0;i<2;i++){
      const roll=sides[i]*bank
      planes[i].rotation.x=pitch*.238+roll*.053-.098*gear
      elevons[i].rotation.x=-.226*pitch+.273*roll+.15*gear
    }
    poseGear(plane,legs,gear,dt,speed,compression,true)
    station?.(t,dt,speed,throttle,bank,pitch,gear,boost,canopy,compression)
    glass.jointPart.rotation.x=.912*canopy
    if(hover){
      const active=mode==='home'?T.MathUtils.smoothstep(gear,0,.8):mode==='launch'?1:0
      vent=dt===0&&mode==='park'?0:T.MathUtils.damp(vent,active,active>vent?13:6,dt)
      if(vent<.0005)vent=0
      hover(t,vent,speed)
    }
    thrust(t,Number(throttle),Number(boost))
  }
  plane.userData={seat,hardpoints,pose,legs}
  pose()
  return plane
}
