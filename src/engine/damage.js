import {Box3,Ray} from 'three'
import {V,clamp} from './math.js'

const ranges={bullet:[18,115,.48],rifle:[105,620,.65],cannon:[42,150,.72]}

export function scaledDamage(kind,amount,distance){
  const band=ranges[kind]
  if(!band)return amount
  const [start,end,floor]=band
  return amount*(1-(1-floor)*clamp((distance-start)/(end-start),0,1))
}

export function blastScale(trace,origin,point,radius){
  const ray=V().subVectors(point,origin),distance=ray.length()
  if(distance>=radius)return 0
  if(distance>.01&&trace(origin,ray.normalize(),distance)<distance-.01)return 0
  return 1-(distance/radius)**1.39
}

function local(v,c,s,out){
  return out.set(c*v.x+s*v.z,v.y,c*v.z-s*v.x)
}

function bounds(box,b,pad){
  const w=b.width*.5+pad,h=b.height*.5+pad,l=b.length*.5+pad
  box.min.set(b.x-w,b.y-h,b.z-l)
  box.max.set(b.x+w,b.y+h,b.z+l)
  return box
}

function face(box,p,c,s){
  const axis=V()
  let best=Infinity
  for(const key of ['x','y','z']){
    const low=p[key]-box.min[key],high=box.max[key]-p[key]
    if(Math.min(low,high)<best){
      best=Math.min(low,high)
      axis.set(0,0,0)[key]=low<high?-1:1
    }
  }
  return local(axis,c,-s,axis)
}

// Owners enumerate only their resident actors. Cache the enclosing radius
// by immutable part layout, independent of actor pose and mesh LOD.
const radii=new WeakMap()
function reach(parts){
  if(!radii.has(parts)){
    let radius=0
    for(const b of parts)radius=Math.max(radius,Math.hypot(Math.abs(b.x)+b.width*.5,
      Math.abs(b.y)+b.height*.5,Math.abs(b.z)+b.length*.5))
    radii.set(parts,radius)
  }
  return radii.get(parts)
}

export function damageWorld(cover,scenery){
  const owners=new Set(),ids=new WeakMap(),struck=new WeakMap()
  const pending=[],maxPending=64
  let sequence=0,time=0,budget=8,draining=false,pedestrians

  function register(owner){
    owners.add(owner)
    pedestrians=null
    return ()=>{owners.delete(owner);pedestrians=null}
  }
  function alert({kind,position,radius}){
    for(const owner of owners)owner.alarm?.({kind,position:V().copy(position),radius})
  }

  // The caller already clipped range to scenery and mission targets.
  function trace(origin,direction,range,padding=0){
    const ray=new Ray(),box=new Box3(),p=V(),delta=V()
    let contact
    for(const owner of owners)owner.each?.((actor,foot,yaw,parts)=>{
      delta.subVectors(foot,origin)
      const r=reach(parts)+padding*1.733
      const t=delta.dot(direction)
      if(t< -r||t>range+r||delta.lengthSq()-t*t>r*r)return
      const c=Math.cos(yaw),s=Math.sin(yaw)
      local(delta.negate(),c,s,ray.origin)
      local(direction,c,s,ray.direction)
      for(const b of parts){
        bounds(box,b,padding)
        if(box.containsPoint(ray.origin))p.copy(ray.origin)
        else if(!ray.intersectBox(box,p))continue
        const distance=ray.origin.distanceTo(p)
        if(distance>=range)continue
        range=distance
        if(!ids.has(actor))ids.set(actor,++sequence)
        const position=V().copy(origin).addScaledVector(direction,distance)
        const normal=face(box,p,c,s),part=b.part
        let delivered=false
        contact={position,normal,part,distance,id:ids.get(actor),
          hit({kind,damage,force=0,distance:travel=distance}){
            if(delivered||!owners.has(owner)||!(damage>0))return false
            delivered=true
            return owner.receive(actor,{kind,damage:scaledDamage(kind,damage,travel),force,
              position,normal,part,distance:travel,direction:V().copy(direction),blast:false})??{killed:false}
          }}
      }
    })
    return contact
  }

  function strike({kind,position,direction,distance,damage,force=0}){
    if(!scenery||!(damage>0)||!Number.isFinite(distance)||distance<0)return false
    return scenery({kind,position:V().copy(position),direction:V().copy(direction).normalize(),distance,
      damage:scaledDamage(kind,damage,distance),force,blast:false})===true
  }

  function explode(blast){
    const {kind,radius,damage,force}=blast
    alert({kind,position:blast.position,radius:radius*3})
    const box=new Box3(),delta=V(),nearest=V(),point=V()
    const seen=new Set()
    for(const owner of owners){
      owner.onBlast?.(blast)
      owner.each?.((actor,foot,yaw,parts)=>{
        const origin=blast.sourceAt?.(foot)??blast.position
        if(seen.has(actor)||delta.subVectors(origin,foot).lengthSq()>(radius+reach(parts))**2)return
        seen.add(actor)
        const c=Math.cos(yaw),s=Math.sin(yaw)
        local(delta,c,s,delta)
        let best=radius*radius,part,normal,position,scale
        for(const b of parts){
          bounds(box,b,0).clampPoint(delta,nearest)
          const d=nearest.distanceToSquared(delta)
          if(d>=best)continue
          local(nearest,c,-s,point).add(foot)
          const exposure=blastScale(cover,origin,point,radius)
          if(!exposure)continue
          position=point.clone();scale=exposure
          best=d;part=b.part;normal=face(box,nearest,c,s)
        }
        if(!part)return
        const distance=Math.sqrt(best)
        const direction=V().subVectors(foot,origin)
        direction.y+=.85
        owner.receive(actor,{kind,damage:damage*scale,force:force*scale,position,normal,part,distance,
          direction:direction.normalize(),blast:true})
      })
    }
    // Every actor sees the same cover. Only the next blast can pass through a new opening.
    scenery?.({...blast,blast:true})
  }
  function drain(){
    if(draining)return
    draining=true
    try{
      while(budget>0&&pending.length){
        budget--
        explode(pending.shift())
      }
    }finally{draining=false}
  }
  function blast({kind,position,radius,damage,selfDamage,force=13,sourceAt,chain,originOwner}){
    if(!(radius>0&&damage>0)||pending.length>=maxPending)return
    pending.push({kind,position:V().copy(position),radius,damage,selfDamage,force,sourceAt,chain,originOwner})
    drain()
  }

  // Build the pedestrian list at most once per tick, only when a vehicle moves.
  function ram({position,yaw,width,length,height,speed,mass},dt){
    const velocity=Math.abs(speed)
    if(velocity<2.8||dt<=0)return false
    if(!pedestrians){
      pedestrians=[]
      for(const owner of owners)owner.each?.((actor,foot,a,parts,type)=>{
        if(type==='pedestrian')pedestrians.push({owner,actor,foot})
      })
    }
    const c=Math.cos(yaw),s=Math.sin(yaw),sign=Math.sign(speed)
    const half=length*.5+.2,travel=velocity*dt
    for(const {owner,actor,foot} of pedestrians){
      const dx=foot.x-position.x,dz=foot.z-position.z
      if(Math.abs(dx)>half+travel+width||Math.abs(dz)>half+travel+width||
        foot.y>position.y+height||foot.y+1.5<position.y||Math.abs(dx*c+dz*s)>width*.5+.17)continue
      const along=(dx*s-dz*c)*sign
      if(along>half||along< -half-travel||struck.get(actor)>time)continue
      const point=V().copy(foot)
      point.y+=Math.min(.91,height*.5)
      const origin=V().copy(position)
      origin.y+=height*.5
      const path=point.clone().sub(origin),n=path.length()
      if(n>.01&&cover(origin,path.normalize(),n)<n-.01)continue
      struck.set(actor,time+.75)
      const direction=V(sign*s,.14,-sign*c).normalize()
      owner.receive(actor,{kind:'collision',position:point,part:'body',normal:direction.clone().negate(),
        direction,damage:(velocity-2)*7,force:Math.min(26,velocity*1.16),distance:0,blast:false})
      alert({kind:'collision',position:point,radius:18})
    }
    if(!scenery)return false
    const direction=V(sign*s,0,-sign*c)
    const hit=scenery({kind:'ram',blast:false,position:V().copy(position),yaw,width,length,height,
      speed,mass,dt,direction})===true
    if(hit)alert({kind:'collision',position:V().copy(position),radius:20})
    return hit
  }
  return {register,trace,strike,blast,alert,ram,
    step(dt){time+=dt;pedestrians=null;budget=8;drain()},
    clear(){pending.length=0;pedestrians=null}}
}
