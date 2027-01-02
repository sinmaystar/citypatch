import {figure} from '../life/batch.js'

export function layer({data}){
  const {walkers,traders}=data.life
  const groups=new Map([['residents',walkers],['vendors',traders]])
  const handles=new WeakMap()

  function sample(a){
    const {x,y,z,yaw,role,shift,counter,street,route,seed}=a
    const traits=counter?{role,counter}:{role,shift,area:route.kind}
    const height=a.height??figure(a.style,seed).height
    return Object.freeze({
      x,y,z,yaw,street,busy:role==='courier'||!!a.responding,line:counter?0:seed,
      occupancy:a.responding?0:1,speechHeight:1.785*height,traits:Object.freeze(traits)
    })
  }

  return Object.freeze({
    collections:Object.freeze([...groups.keys()]),
    nearby(source,p,radius){
      const actors=groups.get(source)
      if(!actors)return []
      const hits=[]
      for(const actor of actors){
        if(actor.responding)continue
        const dx=actor.x-p.x,dz=actor.z-p.z,dist=dx*dx+dz*dz
        if(dist>=radius*radius)continue
        if(!actor.counter&&dist>.04){
          const len=Math.sqrt(dist)
          const origin={x:p.x,y:actor.y+1.37,z:p.z}
          if(data.trace(origin,{x:dx/len,y:0,z:dz/len},len)<len-.15)continue
        }
        if(!handles.has(actor)){
          handles.set(actor,Object.freeze({
            read:()=>sample(actor),
            respond({kind,time,seconds}={}){
              if(kind!=='speak'||!Number.isFinite(time)||!Number.isFinite(seconds)||seconds<=0||
                actor.responding||!actors.includes(actor))return false
              actor.chatUntil=time+seconds
              return true
            }
          }))
        }
        hits.push(handles.get(actor))
      }
      return hits
    }
  })
}
