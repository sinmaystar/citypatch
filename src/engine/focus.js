const forced=new Set(['dispose','fault','reset'])

export function controlStack({allowed=()=>true,acquire=()=>()=>{}}={}){
  const stack=[]
  const top=()=>stack.at(-1)
  let changing=false,closed=false,epoch=0

  function platformFor(entry){
    const parent=top()
    if(!parent||parent.entry===entry||!entry.overlays?.length)return
    const platform=parent.entry.api.platform
    if(platform&&entry.overlays.includes(platform.role))return platform
  }
  function available(entry){
    return !closed&&!changing&&allowed()&&!stack.some(s=>s.entry===entry)&&(!top()||!!platformFor(entry))
  }
  function release(session,reason){
    stack.pop()
    ++epoch
    try{session.abort.abort(reason)}
    finally{session.release?.(reason)}
  }
  function start(entry,payload,{detach=false}={}){
    if(!available(entry))return false
    const platform=platformFor(entry)
    if(detach&&platform){
      if(stack.length!==1||!end(top().entry,'transfer'))return false
      if(!available(entry))return false
    }
    const parent=top()
    const session={entry,platform,abort:new AbortController()}
    changing=true
    stack.push(session)
    ++epoch
    try{
      session.release=acquire()
      if(entry.api.enter?.(payload)===false){
        release(session,'cancel')
        return false
      }
      parent?.entry.api.suspend?.()
      return true
    }catch(error){
      if(top()===session){
        try{entry.api.exit?.('fault')}
        finally{release(session,'fault')}
      }
      throw error
    }finally{changing=false}
  }
  function end(entry,reason='leave',commit=false){
    const session=top()
    if(changing||!session||session.entry!==entry)return false
    changing=true
    let refused=false
    try{
      refused=entry.api.exit?.(reason)===false&&!commit&&!forced.has(reason)
      return !refused
    }finally{
      try{
        if(!refused){
          release(session,reason)
          if(!commit&&!forced.has(reason))top()?.entry.api.resume?.()
        }
      }finally{changing=false}
    }
  }
  const menuLocked=()=>stack.some(s=>s.entry.api.lockMenu)
  const canTravel=()=>!changing&&!closed&&!menuLocked()&&stack.every(s=>s.entry.api.travel!==false)
  function leave(reason='leave'){
    // Travel policy is checked for the whole stack before committed cleanup.
    const commit=reason==='travel'
    if(changing||commit&&!canTravel())return false
    const errors=[]
    while(top()){
      try{
        if(!end(top().entry,reason,commit))return false
      }catch(error){errors.push(error)}
    }
    if(errors.length)throw new AggregateError(errors,'Could not leave activity')
    return true
  }
  return {
    get menuLocked(){return menuLocked()},
    get canTravel(){return canTravel()},
    get epoch(){return epoch},
    get owner(){return top()?.entry},
    active:entry=>stack.some(s=>s.entry===entry),
    available,leave,
    close(){
      closed=true
      leave('dispose')
    },
    forEntry(entry){
      const session=()=>stack.find(s=>s.entry===entry)
      return Object.freeze({
        get owns(){return top()?.entry===entry},
        get settingUp(){return !closed&&!entry.api},
        get menuOpen(){return !closed&&!!entry.menu},
        menuOwns(node){return !closed&&!!node?.isConnected&&!!entry.menu?.node?.contains(node)},
        get active(){return !!session()},
        get signal(){return session()?.abort.signal},
        get frameSignal(){
          if(top()?.entry===entry||platformFor(entry))return top().abort.signal
        },
        get platform(){
          const source=session()?.platform??platformFor(entry)
          if(source)return Object.freeze(structuredClone(source))
        },
        start:(payload,options)=>start(entry,payload,options),
        end:reason=>end(entry,reason)
      })
    }
  }
}

// A key held across a change of owner must go up before it can act again.
export function inputGate(){
  const blocked=new Set()
  let stick=false
  return {
    block(input){
      for(const key of input.keys)blocked.add(key)
      stick=!!(input.mx||input.mz)
    },
    sample(raw){
      if(!raw.mx&&!raw.mz)stick=false
      if(!blocked.size&&!stick)return raw
      const keys=new Set(raw.keys),taps=new Set(raw.taps)
      for(const key of blocked){
        if(!keys.has(key)||taps.has(key))blocked.delete(key)
        else keys.delete(key)
      }
      return {...raw,keys,taps,mx:stick?0:raw.mx,mz:stick?0:raw.mz}
    }
  }
}
