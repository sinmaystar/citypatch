const observations={
  street:w=>({line:w.identity,street:w.path.f.name,busy:!!(w.signal?.entered||w.scare)}),
  market:w=>({
    line:w.hawker?0:w.produce?w.tip:w.identity,
    speechHeight:w.produce?1.694*w.height:undefined
  }),
  terminal:w=>({reach:w.open?2.33:undefined})
}

function read(source,w){
  const {x,y,z,yaw}=w
  const traits={
    terminalActor:!!w.terminalActor,frontDesk:!!w.frontDesk,
    hawker:!!w.hawker,merchant:!!w.merchant,produce:!!w.produce,host:!!w.host,
    active:!!w.activity
  }
  for(const name of ['style','role','kind','venue','lane']){
    const value=w[name]
    if(typeof value==='number'||typeof value==='string')traits[name]=value
  }
  if(source==='terminal')traits.terminal=Number.isFinite(w.terminal)&&w.terminal?w.terminal:w.u<0?3:2
  return Object.freeze({x,y,z,yaw,traits:Object.freeze(traits),
    occupancy:w.occupancy??1,line:w.tip,...observations[source]?.(w)})
}

function speak(source,w,seconds,time){
  if(source==='street'){
    w.chat=seconds
    w.rest=seconds+.1
  }else if(source==='market'){
    if(w.produce)w.replyStarted=time
    if(w.produce||w.hawker)w.replyBy=time+seconds
    else{
      w.chat=seconds
      if(w.role!=='host')w.rest=seconds+.2
    }
  }else if(Object.hasOwn(w,'speak'))w.speak=seconds
  else return false
  return true
}

export function layer(scene){
  const collections=new Map(Object.entries(scene.crowdScenery).map(([name,actors])=>[
    name,{actors,handles:new WeakMap()}
  ]))
  return Object.freeze({
    collections:Object.freeze([...collections.keys()]),
    nearby(source,{x,z},range){
      const collection=collections.get(source)
      if(!collection)return []
      const {actors,handles}=collection
      const found=[]
      for(const actor of actors){
        if(actor.dead||actor.responding||(x-actor.x)**2+(z-actor.z)**2>=range*range)continue
        let handle=handles.get(actor)
        if(!handle){
          handle=Object.freeze({
            read:()=>read(source,actor),
            respond({kind,seconds,time}={}){
              if(actor.dead||actor.responding||kind!=='speak'||!Number.isFinite(seconds)||seconds<=0||!Number.isFinite(time)||!actors.includes(actor))return false
              return speak(source,actor,seconds,time)
            }
          })
          handles.set(actor,handle)
        }
        found.push(handle)
      }
      return found
    }
  })
}
