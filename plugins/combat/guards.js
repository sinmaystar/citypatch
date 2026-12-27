import {V,clamp,dir,dist,rnd,bearing} from '../../src/engine/math.js'

export const lockTime=.216
const straight={wind:.49,reach:2.04,arc:.69,cooldown:.95}
const kick={wind:.63,reach:1.93,arc:.89,cooldown:1.21}
export const heavyMove=e=>e.combo===2?kick:straight
const lungeLength=distance=>clamp(distance-1.53,0,.96)
const remaining=wind=>.5-.5*Math.cos(Math.PI*clamp(wind/lockTime,0,1))
export function dangerZone(e,distance){
  const move=heavyMove(e)
  const advance=(e.lunge??lungeLength(distance))*remaining(e.wind)
  return {reach:move.reach+advance,arc:move.arc,locked:e.wind<=lockTime}
}

// Reserve space for the shoulders and helmet before applying the last
// impulse. Hit a wall and the guard folds along it instead of through it.
export function knockdown(trace,ground,e){
  const body=e.h*.635,speed=Math.min(4.9,e.knock.length())
  const reach=body+speed*.14,from=e.p.clone()
  from.y+=.43
  let best=-Infinity
  for(const turn of [0,.64,-.64,1.13,-1.13,1.54,-1.54]){
    const angle=e.a+e.hitAngle+Math.PI+turn*e.side
    const axis=dir(angle)
    const side=dir(angle+Math.PI/2).multiplyScalar(.2)
    const room=Math.min(trace(from.clone().add(side),axis,reach),
      trace(from.clone().sub(side),axis,reach))
    const slope=ground(e.p.x+axis.x*room,e.p.z+axis.z*room,e.p.y+.49)-e.p.y
    const score=Math.min(room,body)-Math.abs(turn)*.1-Math.max(0,Math.abs(slope)-.17)
    if(score>best){
      best=score
      e.fallBias=turn*e.side
      e.knock.copy(axis).multiplyScalar(clamp((room-body)/.14,0,speed))
    }
    if(best>=body)break
  }
}

// The real, cover-clipped flight path makes three noises: the muzzle
// report, the passing round and the impact. A barricade can muffle the
// report; an incoming round on this side of it still gives a warning.
export function hearShot(enemies,trace,time,a,b,scope,victim,landed){
  const line=b.clone().sub(a),lengthSq=line.lengthSq()
  const ear=V(),toEar=V(),closest=V()
  for(const e of enemies){
    if(e.hp<=0||e.kind!=='gunner'&&e.kind!=='brute')continue
    ear.copy(e.p);ear.y+=e.h*.82
    toEar.subVectors(ear,a)
    const muzzle=toEar.length(),impact=ear.distanceTo(b)
    const fraction=lengthSq?clamp(toEar.dot(line)/lengthSq,0,1):0
    closest.copy(a).addScaledVector(line,fraction)
    const pass=ear.distanceTo(closest)
    const ally=victim?.home&&victim.home===e.home&&impact<19
    const hit=landed&&impact<(scope?13:9)||ally,near=pass<(scope?4.6:3)
    if(!hit&&!near){
      const range=scope?47:32
      if(muzzle>range||muzzle>range*.43&&trace(a,toEar.normalize(),muzzle)<muzzle-.1)continue
    }
    const fresh=!(e.watchUntil>time)
    e.watchUntil=time+(scope||ally?6.6:4.7)
    // Refreshing a burst doesn't keep resetting the reaction or the aim.
    if(!fresh&&e.heardAt>time-.54)continue
    e.heardAt=time
    if(fresh&&!e.sees){
      e.sightIn=rnd(.14,.33)
      e.cd=Math.max(e.cd,rnd(.58,1.07))
    }
    if(!e.sees){
      // Search toward the bearing of the noise. Never feed hidden player
      // movement into this position, even when they are sprinting away.
      const toward=bearing(e.p,a),side=e.side
      const step=Math.min(muzzle*.8,e.kind==='brute'?11:15)
      const offset=side*Math.min(muzzle*.14,rnd(1.8,4.5))
      e.seen.copy(e.p).addScaledVector(dir(toward),step).addScaledVector(dir(toward+Math.PI/2),offset)
      e.route=null
    }
    e.alert=Math.max(e.alert,e.watchUntil-time)
    if((near||hit)&&muzzle>12&&!(e.evadeAgain>time)){
      // Move clear of the shot line before returning fire. Two infantry
      // on opposite sides peel away from one another.
      const cross=line.x*(ear.z-closest.z)-line.z*(ear.x-closest.x)
      e.breakSide=Math.sign(-cross)||e.side
      e.breakUntil=time+rnd(.48,.81)
      e.evadeAgain=time+rnd(2.2,3.4)
    }
  }
}

// Find a short detour only after a ground guard has actually met a
// barrier. Probe in sub-steps smaller than the guard radius, with the same
// clearance, step, cliff and parking checks as the actual move. Use the
// last seen location, not the pilot's hidden position.
function detour(move,ground,e,target){
  const start={p:e.p.clone(),x:0,z:0,cost:0,score:0}
  const fringe=[start],costs=new Map([[0,0]])
  const grid=.92
  let best=start
  for(let i=0;i<140&&fringe.length;i++){
    let index=0
    for(let j=1;j<fringe.length;j++)if(fringe[j].score<fringe[index].score)index=j
    const node=fringe.splice(index,1)[0]
    const remaining=dist(node.p,target)
    if(remaining<dist(best.p,target))best=node
    if(remaining<.99)break
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      if(!dx&&!dz)continue
      const x=node.x+dx,z=node.z+dz,key=x*500+z
      const cost=node.cost+grid*(dx&&dz?Math.SQRT2:1)
      if((costs.get(key)??Infinity)<=cost+.001)continue
      const p=node.p.clone()
      let ok=true
      const steps=dx&&dz?4:3
      for(let k=1;k<=steps;k++){
        move(p,dx*grid/steps,dz*grid/steps,e.r*.9,e.h,.44)
        if(Math.abs(p.x-node.p.x-dx*grid*k/steps)>.017||Math.abs(p.z-node.p.z-dz*grid*k/steps)>.017){ok=false;break}
        const y=ground(p.x,p.z,p.y+.46)
        if(y<-.1||y<p.y-1.25){ok=false;break}
        p.y=y
      }
      if(!ok)continue
      costs.set(key,cost)
      fringe.push({x,z,p,prev:node,cost,score:cost+dist(p,target)*1.13})
    }
  }
  const path=[]
  while(best.prev){path.unshift(best.p);best=best.prev}
  return path
}

function flank(time,e){
  // Deliberate bursts of motion with periods of planted fire. Fighters
  // don't reverse in unison or slide sideways while taking aim.
  if(!(e.nextMove>time)){
    const moving=e.lane===0||e.lane==null
    e.lane=moving?e.side*rnd(.53,.83):0
    if(moving&&Math.random()<.72)e.side*=-1
    e.nextMove=time+(moving?rnd(.82,1.63):rnd(.49,1.14))
  }
  return e.lane
}

export function guardMotion(enemies,time,e,target,angle,distance,inRange,dt){
  const brute=e.kind==='brute',boss=e.kind==='boss'
  const v=V()
  if(e.hit>.03||e.stagger>time||brute&&e.attack>.23)return v
  if(e.wind>0){
    // Commit the last part of the heavy's step along its telegraph.
    // No sideways steering or tracking through a successful sidestep.
    if(brute&&e.wind<=lockTime){
      e.lunge??=lungeLength(distance)
      const speed=e.lunge*(remaining(e.wind)-remaining(e.wind-dt))/Math.max(dt,.001)
      return v.copy(dir(e.a)).multiplyScalar(speed)
    }
    return v
  }
  if(e.breakUntil>time){
    const side=dir(angle+Math.PI/2).multiplyScalar(e.breakSide)
    v.copy(side).addScaledVector(dir(angle),.32).normalize().multiplyScalar(e.speed)
  }else if(inRange){
    e.route=null
    if(!brute){
      const strafe=flank(time,e)
      const forward=boss?0:distance<5?-.54:distance>15?.39:0
      v.copy(dir(angle)).multiplyScalar(forward).addScaledVector(dir(angle+Math.PI/2),strafe).multiplyScalar(e.speed)
    }
  }else if(distance>.83){
    if(e.route&&dist(e.route.goal,target)>3.8)e.route=null
    const path=e.route?.path
    while(path?.length&&dist(path[0],e.p)<.215)path.shift()
    const walkTo=path?.length?bearing(e.p,path[0]):angle
    v.copy(dir(walkTo)).multiplyScalar(e.speed)
  }
  // Let a pair of heavies approach from either flank instead of sharing
  // the same collision volume. Airborne pursuers have separate lanes.
  for(const other of enemies){
    if(other===e||other.hp<=0||other.kind==='drone'||Math.abs(other.p.y-e.p.y)>1.64)continue
    const dx=e.p.x-other.p.x,dz=e.p.z-other.p.z
    const gap=e.r+other.r+.41
    if(dx*dx+dz*dz>=gap*gap)continue
    const length=Math.hypot(dx,dz)
    const shove=Math.min(4.1,(gap-length)*7)
    if(length<.001)v.x+=e.side*shove
    else {v.x+=shove*dx/length;v.z+=shove*dz/length}
  }
  return v.clampLength(0,e.speed)
}

export function guardBump(move,ground,time,e,before,target,inRange,v,dt){
  if(e.kind==='boss'||e.wind>0||e.knock.lengthSq()>.9||v.lengthSq()<.05)return
  const moved=e.p.clone().sub(before).dot(v)
  if(moved>.53*v.lengthSq()*dt){e.stuck=0;return}
  e.stuck=(e.stuck||0)+dt
  if(e.stuck<.1||e.tryAgain>time)return
  e.stuck=0
  if(e.breakUntil>time){
    e.breakSide*=-1
    e.tryAgain=time+.2
    return
  }
  e.tryAgain=time+.65
  if(inRange){
    // A gunner at the end of a firing lane should peel away from it.
    if(e.lane){e.lane*=-1;e.nextMove=time+1}
    return
  }
  e.route={goal:target.clone(),path:detour(move,ground,e,target)}
}
