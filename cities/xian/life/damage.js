import {MathUtils} from 'three'

const {abs,atan2,cos,hypot,max,min,PI,sin}=Math
const {smoothstep}=MathUtils
const standing=[
  ['head',0,1.62,-.023,.206,.282,.247],
  ['torso',0,1.137,-.012,.366,.764,.281],
  ['left-arm',-.237,1.132,0,.134,.508,.173],
  ['right-arm',.237,1.132,0,.134,.508,.173],
  ['left-leg',-.088,.395,-.036,.173,.78,.249],
  ['right-leg',.088,.395,-.036,.173,.78,.249]
]
const prone=[
  ['head',0,.196,.98,.28,.315,.34],
  ['torso',0,.185,.51,.59,.366,.741],
  ['legs',0,.141,-.25,.46,.28,.794]
]

function shape({height,width},down){
  return (down?prone:standing).map(([part,x,y,z,w,t,d])=>({
    part,x:x*width,y:y*height,z:z*width,width:w*width,height:t*height,length:d*width
  }))
}

// Keep the same actor as the crowd streams it between update rates.
// Delivery bikes use a separate seated rig and cannot flee on foot.
export function pedestrianDamage(...layers){
  const upright=new WeakMap(),fallen=new WeakMap()
  function each(visit){
    for(const group of layers)for(const a of group){
      if(a.dead||a.role==='courier')continue
      const down=a.responding?.fall>.59
      const boxes=down?fallen:upright
      if(!boxes.has(a))boxes.set(a,shape(a,down))
      const foot=a.display??a
      visit(a,foot,foot.yaw,boxes.get(a),down?undefined:'pedestrian')
    }
  }

  function start(a,dx,dz,seconds){
    const r=a.responding??={age:0,fall:0,flinch:0,phase:'flee',remaining:0}
    r.remaining=max(r.remaining,seconds)
    const {route}=a
    if(!route.deck?.next&&!route.deck?.belt){
      const along=dx*route.dx+dz*route.dz
      if(abs(along)>.01)a.dir=Math.sign(along)
      a.heading=route.yaw+(a.dir<0?PI:0)
    }
    a.stall=a.chatUntil=a.wait=0
    a.photo=a.ordering=false
    return r
  }

  function alarm({kind,position,radius}){
    for(const group of layers)for(const a of group){
      if(a.dead||a.role==='courier'||abs(a.y-position.y)>(kind==='collision'?2.2:5))continue
      const x=a.x-position.x,z=a.z-position.z,d=hypot(x,z)
      if(d<radius)start(a,x,z,2.6+1.8*(1-d/radius)+.041*(a.seed%23))
    }
  }

  function receive(a,{kind,part,damage,force,position,direction,blast}){
    if(a.dead)return false
    const legs=part.endsWith('leg')||part==='legs'
    const amount=damage*(blast||kind==='collision'?1:part==='head'?1.85:legs?.62:part.endsWith('arm')?.72:1)
    a.health=max(0,(a.health??100)-amount)
    a.dead=a.health===0
    if(!blast)alarm({kind,position,radius:kind==='melee'?7:kind==='collision'?16:19})
    const r=start(a,direction.x,direction.z,3.4)
    const knocked=a.dead||force>8.5||legs&&amount>33||blast&&amount>35
    if(r.phase==='flee'||r.phase==='stagger'||r.phase==='rise'||a.dead){
      r.phase=knocked||r.fall>0?'fall':'stagger'
      r.age=0
      r.from=r.fall
      // Recline along the impact without snapping to a new heading.
      const away=atan2(-direction.x,direction.z)-a.yaw
      r.turn=(1-r.fall)*atan2(sin(away),cos(away))
      r.strength=min(1,.32+amount*.018)
      a.speed=0
      a.umbrella=false
    }
    return {killed:a.dead,effect:a.dead?'fatal':'wounded'}
  }
  return {each,alarm,receive}
}

// Fleeing reuses the sidewalk, traffic and stair checks in the usual walking loop.
export function reacting(a,dt){
  const r=a.responding
  if(r.phase==='flee'){
    r.remaining-=dt
    if(r.remaining<=0)a.responding=null
    return false
  }
  if(r.phase==='down'&&a.dead)return true
  const before=r.age
  r.age+=dt
  const f=smoothstep(r.age,0,.58)
  r.flinch=r.age>=.42?0:r.strength*sin(PI*smoothstep(r.age,0,.42))
  if(r.phase==='fall'){
    a.yaw+=r.turn*(f-smoothstep(before,0,.58))
    r.fall=r.from+(1-r.from)*f
    if(f===1)r.phase='down'
  }else if(r.phase==='down'){
    if(r.age>1.65)r.phase='rise'
  }else if(r.phase==='rise'){
    r.fall=1-smoothstep(r.age,1.65,2.61)
    if(!r.fall)r.phase='flee'
  }else if(r.age>=.42)r.phase='flee'
  return true
}
