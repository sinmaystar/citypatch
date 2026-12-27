import {t as msg} from './messages.js'
import {controlStack,inputGate} from './focus.js'

const finite=Number.isFinite
const flag=value=>typeof value==='boolean'
const positive=value=>finite(value)&&value>0
const framingFields={distance:positive,subjectHeight:positive,center:flag,street:flag,fov:value=>positive(value)&&value<180}
const movementFields={
  speed:finite,heading:finite,vertical:finite,airborne:flag,fallSpeed:positive,response:positive,
  mode:value=>typeof value==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(value),
  noiseRadius:value=>finite(value)&&value>=0
}
const supportKeys=['ridingX','ridingZ','centreX','centreZ']
const contactFields={
  speed:finite,yaw:finite,shake:finite,hit:finite,
  support:p=>p&&supportKeys.every(key=>finite(p[key])),
  position:p=>p&&finite(p.x)&&finite(p.y)&&finite(p.z)
}

function applyPatch(id,hook,fields,result,patch,first=false){
  if(patch==null)return
  const error=key=>new TypeError(id+'.'+hook+' returned an invalid '+key)
  if(typeof patch!=='object'||Array.isArray(patch))throw error('patch')
  for(const key of Object.keys(patch)){
    const value=patch[key]
    if(!Object.hasOwn(fields,key))throw error(key)
    if(value===undefined)continue
    if(!fields[key](value))throw error(key)
    if(first&&Object.hasOwn(result,key))continue
    if(key==='position')result.position={x:value.x,y:value.y,z:value.z}
    else if(key==='support')result.support=Object.fromEntries(supportKeys.map(k=>[k,value[k]]))
    else result[key]=value
  }
}

function byPriority(a,b){
  return (b.priority??0)-(a.priority??0)
}

function startAll(plan,open,stack){
  const mounted=new Map()
  function dispose(){
    const errors=[]
    try{stack.close()}catch(error){errors.push(error)}
    for(const entry of [...mounted.values()].reverse()){
      try{entry.api?.dispose?.()}catch(error){errors.push(error)}
      try{entry.close?.()}catch(error){errors.push(error)}
    }
    mounted.clear()
    if(errors.length)throw new AggregateError(errors,'Plugin teardown failed')
  }
  try{
    for(const plugin of plan){
      const {id}=plugin
      if(typeof id!=='string'||!/^[a-z][a-z0-9-]{0,47}$/.test(id)||mounted.has(id))throw Error('Invalid or duplicate plugin '+id)
      const entry={...plugin}
      mounted.set(id,entry)
      const focus=stack.forEntry(entry)
      const provided=open(plugin,focus,()=>stack.available(entry))
      entry.close=provided.close
      entry.api=provided.api
      entry.focus=focus
      entry.locomotion=provided.locomotion
      if(!entry.api||typeof entry.api!=='object')throw TypeError(id+' must return a plugin object')
    }
  }catch(error){
    try{dispose()}catch(cleanup){throw new AggregateError([error,cleanup],'Failed to mount plugins')}
    throw error
  }
  return {mounted,dispose}
}

function withinSite({x,y,z,radius=2.5},p){
  return (y==null||Math.abs(y-p.y)<=1.5)&&Math.hypot(x-p.x,z-p.z)<=radius
}

function siteNear(entry,player,selected){
  if(!entry.api.enter||!entry.sites?.length||!player)return
  const p=player()
  const close=s=>withinSite(s,p)
  const target=selected&&entry.sites.find(s=>s.id===selected&&close(s))
  const site=target||entry.sites.find(close)
  if(site)return {text:site.label||entry.title,fn:()=>entry.focus.start(site)}
}

function destinations(entry){
  const {api,id,sites=[],title}=entry
  const rows=api.destinations??sites.map(site=>({
    ...site,site:site.id,id:'plugin-'+id+':'+site.id,label:site.label??title
  }))
  return rows.map(row=>({...row,plugin:id}))
}

export function mountPlugins(plan,open,world={}){
  const stack=controlStack(world)
  const gate=inputGate()
  const views=new WeakMap()
  function frame(api,hook,camera,dt){
    if(!api?.[hook])return false
    let view=views.get(api)
    if(!view){
      view=camera.clone(false)
      views.set(api,view)
    }else view.copy(camera,false)
    if(!api[hook](view,dt))return false
    const {position,quaternion,fov,near,far,zoom}=view
    if(!(fov>0&&fov<180&&near>0&&far>near&&zoom>0)||
      ![...position,...quaternion,fov,near,far,zoom].every(finite))throw TypeError('Invalid '+hook+' transform')
    camera.position.copy(position)
    camera.quaternion.copy(quaternion)
    camera.layers.mask=view.layers.mask
    Object.assign(camera,{fov,near,far,zoom})
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    return true
  }
  const {mounted,dispose}=startAll(plan,open,stack)
  const ordered=[...mounted.values()].sort(byPriority)
  let arrival
  function preferred(){
    if(!arrival)return
    if(withinSite(arrival,world.player()))return arrival.plugin
    arrival=undefined
  }
  function each(fn){
    for(const entry of mounted.values())fn(entry.api,entry)
  }
  function first(method,...args){
    for(const {api} of ordered){
      const result=api[method]?.(...args)
      if(result!=null)return result
    }
  }
  function near(){
    const owner=stack.owner
    if(owner){
      if(owner.api.near)return owner.api.near()
      return {text:msg('action.exit'),fn:()=>owner.focus.end()}
    }
    const selected=preferred()
    let choice,rank=-Infinity,fallback=true
    for(const entry of ordered){
      if(!stack.available(entry))continue
      const offer=entry.api.near?entry.api.near():siteNear(entry,world.player,selected===entry.id&&arrival.site)
      if(!offer)continue
      if(selected===entry.id)return offer
      const priority=offer.priority??entry.priority??0
      const general=offer.fallback===true
      if(!choice||(general===fallback?priority>rank:fallback)){
        choice=offer
        rank=priority
        fallback=general
      }
    }
    return choice
  }
  function actions(){
    const result=[]
    const selected=stack.owner?undefined:preferred()
    for(const entry of ordered){
      if(entry!==stack.owner&&!stack.available(entry))continue
      const items=entry.api.actions?.()??[]
      if(entry.id===selected)result.unshift(...items)
      else result.push(...items)
    }
    return result
  }
  // Only explicitly grouped actions may be referenced by another menu.
  // Images stay lazy so rendering touch labels never needs a thumbnail.
  function choices(group){
    if(!group||typeof group!=='string')throw TypeError('Expected an action group')
    const choices=[]
    for(const entry of ordered){
      if(!stack.available(entry))continue
      for(const row of entry.api.actions?.()??[]){
        if(row.group!==group)continue
        const {code,order=0,label,menu,menuLabel}=row
        choices.push(Object.freeze({code,order,label,menu,menuLabel,
          get detail(){return row.detail},
          get image(){return row.image},
          run(){
            if(!stack.available(entry))return false
            const action=entry.api.actions().find(item=>item.code===code&&item.group===group)
            return action?.run()
          }
        }))
      }
    }
    return choices.sort((a,b)=>a.order-b.order)
  }
  function interact(input){
    if(input.taps.has('KeyE')){
      const offer=near()
      if(offer){offer.fn();return true}
    }
    if(!input.taps.size)return false
    const action=actions().find(a=>input.taps.has(a.code))
    if(action){action.run();return true}
    if(input.taps.has('KeyV')){
      if(stack.owner?.api.view){stack.owner.api.view();return true}
      if(!stack.owner&&world.changeView){world.changeView();return true}
    }
    return false
  }
  function tick(dt,raw,walk){
    const input=gate.sample(raw)
    const {owner,epoch}=stack
    try{
      if(owner?.api.look!==false)world.look?.(dt,input)
      const handled=interact(input)
      if(!handled&&stack.epoch===epoch){
        if(owner)owner.api.update?.(dt,input)
        else walk?.(dt,input)
      }
      each((api,entry)=>{
        if(entry!==owner&&!stack.active(entry))api.idle?.(dt)
        else if(entry!==stack.owner&&stack.active(entry))api.background?.(dt)
      })
    }catch(error){
      stack.leave('fault')
      throw error
    }finally{
      if(epoch!==stack.epoch)gate.block(raw)
    }
  }
  return {
    get ready(){return Promise.all(ordered.map(entry=>entry.api.ready))},
    get current(){return stack.owner?.api},
    get menuLocked(){return stack.menuLocked},
    get canTravel(){return stack.canTravel},
    get id(){return stack.owner?.id},
    get destinations(){return ordered.flatMap(destinations)},
    get bonus(){
      const result=Object.create(null)
      for(const {api} of ordered){
        if(!api.bonuses)continue
        for(const [key,value] of Object.entries(api.bonuses())){
          if(Number.isFinite(value))result[key]=(result[key]??0)+value
        }
      }
      return result
    },
    get movementButtons(){
      if(stack.owner)return {}
      return Object.assign({},...[...ordered].reverse().map(({api})=>api.movementButtons))
    },
    get launches(){return ordered.flatMap(({api})=>api.launch?.()??[])},
    get menus(){
      return ordered.flatMap(entry=>(entry.api.menus?.({choices})??[]).map(item=>({
        ...item,
        mount(node,scope){
          const ticket=entry.menu={node}
          const release=()=>{if(entry.menu===ticket)entry.menu=null}
          try{
            const handle=item.mount(node,scope)
            return {
              key:event=>handle?.key?.(event),
              dispose(){release();handle?.dispose?.()}
            }
          }catch(error){release();throw error}
        }
      })))
    },
    get preferences(){return new Set(ordered.flatMap(({api})=>api.preferences??[]))},
    get atlas(){return ordered.map(e=>e.api.atlas).filter(Boolean)},
    get directPointer(){
      if(stack.owner)return !!stack.owner.api.directPointer
      return actions().some(a=>a.code==='Mouse0'||a.code==='Mouse2')
    },
    audio(playing){
      let ambience=1
      each(api=>{ambience=Math.min(ambience,api.audio?.(playing)?.ambience??1)})
      return {ambience}
    },
    roadTravel(seated){
      return seated?stack.owner?.api.roadTravel===true:ordered.some(({api})=>api.roadTravel===true)
    },
    bodies(source,x,z,radius){
      const result=[]
      for(const {focus,api} of mounted.values()){
        if(source!==focus&&api.bodies)result.push(...structuredClone(api.bodies(x,z,radius)))
      }
      return result
    },
    contact(source,body,dt){
      const result=structuredClone(body)
      for(const {id,focus,api} of mounted.values()){
        if(source!==focus&&api.contact)applyPatch(id,'contact',contactFields,result,api.contact(structuredClone(result),dt))
      }
      return result
    },
    flush(){each(api=>api.flush?.())},
    beforeRender(){each(api=>api.beforeRender?.())},
    framing(){
      const applied={}
      for(const {api,id} of ordered){
        if(api.framing)applyPatch(id,'framing',framingFields,applied,api.framing(),true)
      }
      return applied
    },
    canFloat(x,z){
      if(!Number.isFinite(x)||!Number.isFinite(z))throw TypeError('Expected a finite water position')
      return ordered.some(({api,id})=>{
        if(!api.buoyancy)return false
        const ok=api.buoyancy(x,z)
        if(typeof ok!=='boolean')throw TypeError(id+'.buoyancy must return true or false')
        return ok
      })
    },
    movement(intent,dt){
      const player=world.player()
      const applied={}
      let locomotion
      for(const {api,id,locomotion:poses} of ordered){
        if(!api.movement)continue
        let patch=api.movement(player,Object.freeze({...intent,...applied}),dt)
        if(patch&&Object.hasOwn(patch,'locomotion')&&!Array.isArray(patch)){
          const {locomotion:token,...fields}=patch
          patch=fields
          if(token!==undefined){
            const pose=poses?.get(token)
            if(!pose)throw TypeError(id+'.movement returned an unregistered locomotion pose')
            locomotion??=pose
          }
        }
        applyPatch(id,'movement',movementFields,applied,patch,true)
      }
      if(locomotion)applied.locomotion=locomotion
      return applied
    },
    afterPose(dt){each(api=>api.afterPose?.(dt))},
    damaged(event){stack.owner?.api.damaged?.(event)},
    guide:(parent,scope)=>each(api=>api.guide?.(parent,scope)),
    lens:()=>stack.owner?.api.lens?.(),
    afterCamera(dt){each(api=>api.afterCamera?.(dt))},
    ambientDraw(c,w,h,claim){
      let shown=false
      for(const entry of ordered){
        if(entry===stack.owner||!entry.api.ambientDraw)continue
        c.save()
        try{if(entry.api.ambientDraw(c,w,h,claim))shown=true}
        finally{c.restore()}
      }
      return shown
    },
    ambientEye(camera,dt){
      if(!stack.owner)each(api=>frame(api,'ambientEye',camera,dt))
    },
    get records(){
      const records={}
      each((api,{id})=>{if(api.record)records[id]=api.record()})
      return records
    },
    get states(){
      const states={}
      each((api,{id})=>{if('state' in api)states[id]=api.state})
      return states
    },
    describe(row){
      let result=row
      each(api=>{
        const patch=api.describe?.(result)
        if(patch)result={...result,...patch}
      })
      return result
    },
    summary:()=>ordered.map(({api})=>api.summary?.()).filter(Boolean),
    get hasInteraction(){
      return ordered.some(({api,sites})=>api.near||api.enter&&sites?.length)
    },
    get hasCollection(){return ordered.some(e=>e.api.collection)},
    collection:(parent,scope)=>each(api=>api.collection?.(parent,scope)),
    ambientStatus:()=>first('ambientStatus'),
    ambientAnnouncement:()=>first('ambientAnnouncement'),
    at:({x,y,z})=>first('at',Object.freeze({x,y,z})),
    eye:(camera,dt)=>frame(stack.owner?.api,'eye',camera,dt),
    reset(reason='reset',target){
      stack.leave('reset')
      arrival=world.player&&mounted.has(target?.plugin)?{
        plugin:target.plugin,site:target.site,x:target.x,y:target.y,z:target.z,radius:target.radius
      }:undefined
      each(api=>api.reset?.(reason))
    },
    leave:stack.leave,near,actions,tick,
    dispose(){
      try{dispose()}finally{ordered.length=0}
    }
  }
}
