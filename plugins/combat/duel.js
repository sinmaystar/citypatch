import {V,clamp,dist,dir,bearing,delta} from '../../src/engine/math.js'
import {MathUtils} from 'three'

const smooth=MathUtils.smoothstep

// Travel is measured along the floor, independent of the simulation rate.
// A blow that starts in reach has no forward impulse. A whiff still leaves
// the player free to steer rather than carrying them across the whole stage.
export function makeStep(origin,target,blade,finish,aim) {
  const gap=dist(origin,target.p)-target.r
  const reach=blade?1.38:finish?.91:.83
  const distance=clamp(gap-reach,0,blade?.82:finish?.74:.63)
  return {origin:origin.clone(),direction:dir(aim),distance,advanced:0}
}

export function duelMotion(weapon,player,dt) {
  const swing=weapon.meleeSwing,step=swing?.step
  if(!step||weapon.attack<=0||weapon.roll>0||player.swimming||weapon.selected!==swing.weapon)return
  if(!player.grounded){swing.step=null;return}
  const progress=1-weapon.attack
  const drive=smooth(progress,.012,swing.combo===2?.395:.36)
  const control=smooth(progress,.62,.96)
  const advance=step.distance*drive-step.advanced
  step.advanced+=advance
  return {
    x:step.direction.x*advance+player.velocity.x*control*dt,
    z:step.direction.z*advance+player.velocity.z*control*dt,
    velocityScale:control,
    aim:progress<.68?swing.aim:player.yaw
  }
}

function sampleArc(point,previous,current,key,t){
  // A straight chord across two samples cuts the tip's reach on a wide
  // horizontal swing. Interpolate around the moving hips instead.
  const p=previous[key],q=current[key]
  const a=previous.origin,b=current.origin
  const yaw=bearing(a,p),angle=yaw+t*delta(yaw,bearing(b,q))
  const radius=dist(p,a)*(1-t)+dist(q,b)*t
  point.lerpVectors(a,b,t)
  point.x+=radius*Math.sin(angle)
  point.z-=radius*Math.cos(angle)
  point.y=p.y+(q.y-p.y)*t
}
export function* sweepSegments(previous,current,blade) {
  const samples=previous ? Math.min(10,Math.ceil(Math.max(
    previous.a.distanceTo(current.a),previous.b.distanceTo(current.b))/.19)) : 0
  const a=V(),b=V()
  for(let i=0;i<=samples;i++){
    if(samples&&blade){
      sampleArc(a,previous,current,'a',i/samples)
      sampleArc(b,previous,current,'b',i/samples)
    }else if(samples){
      a.lerpVectors(previous.a,current.a,i/samples)
      b.lerpVectors(previous.b,current.b,i/samples)
    }else {a.copy(current.a);b.copy(current.b)}
    yield [a,b]
  }
}

export function sweepHit(previous,current,e,blade) {
  const low=e.p.y+(e.kind==='drone'?-.39:e.h*.15)
  const high=e.p.y+(e.kind==='drone'?.39:e.h*.94)
  const radius=e.r+(blade?.068:.124)
  for(const [a,b] of sweepSegments(previous,current,blade)){
    const dx=b.x-a.x,dz=b.z-a.z
    const u=clamp(((e.p.x-a.x)*dx+(e.p.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
    a.lerp(b,u)
    const dy=a.y-clamp(a.y,low,high)
    if((e.p.x-a.x)**2+(e.p.z-a.z)**2+dy*dy<=radius*radius)return a
  }
}

export function sweepScenery(origin,previous,current,trace,blade) {
  const pad=blade?0:.124
  for(const a of [origin,previous?.b]){
    if(!a)continue
    const direction=current.b.clone().sub(a),len=direction.length()
    if(len<.02)continue
    direction.multiplyScalar(1/len)
    const reach=len+pad
    const cut=trace(a,direction,reach,false)
    if(cut>=reach-.009)continue
    const position=a.clone().addScaledVector(direction,cut)
    return {a,len:reach,position,direction,distance:origin.distanceTo(position)}
  }
}
