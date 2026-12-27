import {clamp,delta,ease,V} from './math.js'

// Pull the camera towards eye level along a clear approach. A pavement
// behind an unbroken wall must keep its normal third-person camera.
export function interiorWeight(point,places,space) {
  let nearest=3.5
  for(const place of places){
    if(!place.area.covers(point.x,point.z,nearest))continue
    for(const zone of place.zones){
      if(point.y+.24<=zone.local.min.y||point.y+.6>=zone.local.max.y)continue
      if(zone.covers(point.x,point.z))return 1
      const [x,z]=zone.closest(point.x,point.z)
      const d=Math.hypot(x-point.x,z-point.z)
      if(d>=nearest)continue
      const eye=V(point.x,point.y+1.45,point.z)
      const towards=V(x-point.x,0,z-point.z).normalize()
      if(space.trace(eye,towards,d,false)+.002>=d)nearest=d
    }
  }
  const t=clamp((3.5-nearest)/3.1,0,1)
  return t*t*(3-2*t)
}

// Framing the switch never changes the walking direction. A manual look
// takes over from the actual view and suppresses auto-framing until exit.
export function takeLook(g){
  g.yaw+=g.glance||0
  g.pitch+=g.glancePitch||0
  g.glance=g.glancePitch=0
  g.manualRoom=!!g.roomWeight
  g.lastLook=g.t
}

export function frameInterior(g,dt,walking,instant=false){
  const weight=walking&&g.places?interiorWeight(g.p,g.places.list,g.space):0
  if(!weight||instant)g.manualRoom=false
  g.roomWeight=weight
  let turn=0,tilt=0
  if(weight===1&&!g.reducedMotion&&!g.manualRoom&&g.t-g.lastLook>1.35&&g.vel.lengthSq()<.042){
    const focus=g.plugins?.near()?.focus
    if(Number.isFinite(focus?.x+focus?.y+focus?.z)){
      const x=focus.x-g.p.x,z=focus.z-g.p.z
      const offset=delta(g.yaw,Math.atan2(x,-z))
      if(Math.abs(offset)<1.45){
        turn=offset*(g.camera.aspect<1.18?.91:.62)
        tilt=clamp(Math.atan2(focus.y-g.p.y-1.55,Math.hypot(x,z))-g.pitch,-.38,.38)
      }
    }
  }
  const snap=instant||!walking
  g.glance=snap?0:ease(g.glance||0,turn,6.68,dt)
  g.glancePitch=snap?0:ease(g.glancePitch||0,tilt,6.68,dt)
  return weight
}
