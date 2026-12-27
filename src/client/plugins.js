import {translator} from '../engine/locale.js'
import {mountPlugins} from '../engine/plugins.js'
import {channels} from '../engine/plugin-events.js'
import {acquireAvatar,playerSnapshot} from './avatar.js'
import {contextFor,snapshot} from './plugin-context.js'
import {renderPass} from './scene-tools.js'
import {compiled} from './plugin-list.js'

async function definition(plugin,link,placements){
  const {id,requires,assets={},config}=plugin
  if(id!==link.id)throw Error('Unexpected plugin '+link.id+', expected '+id)
  const api=await link.load()
  if(typeof api.create!=='function')throw Error('plugins/'+id+'/index.js must export create(ctx)')
  const geometry={}
  for(const name of plugin.layers??[]){
    const {layer}=await link.layers[name]()
    if(typeof layer!=='function')throw Error('Expected a layer for '+id+'/'+name)
    geometry[name]=layer
  }
  const t=translator('plugin:'+id,api.__catalog)
  const data={t,config:snapshot(config)}
  if(requires.includes('assets'))data.assets=snapshot(assets)
  if(requires.includes('vehicles'))data.vehicles=placements
  if(api.cues!==undefined){
    if(!requires.includes('sound'))throw Error(id+' exports cues without requiring sound')
    if(!api.cues||typeof api.cues!=='object'||Array.isArray(api.cues)||
       Object.values(api.cues).some(cue=>typeof cue!=='function')){
      throw Error(id+' must export an object of sound recipes')
    }
  }
  return async()=>{
    const prepared=await api.prepare?.(Object.freeze(data))
    return {...plugin,t,title:t('title'),geometry,cues:api.cues,create:ctx=>api.create(ctx,prepared)}
  }
}

const hooks=[
  ['eye','camera'],['ambientEye','camera'],['lens','camera'],['framing','camera'],
  ['composite','composite'],['afterComposite','composite'],
  ['movement','avatar'],['buoyancy','water'],['contact','physics'],['bodies','vehicles']
]

function instantiate(g,plugin,resources,focus,available,worldScopes){
  const release=[],locomotion=new Map()
  function close(){
    const errors=[]
    for(const fn of release.splice(0).reverse()){
      try{fn()}catch(error){errors.push(error)}
    }
    if(errors.length)throw new AggregateError(errors,plugin.id+' resource cleanup failed')
  }
  try{
    const context=contextFor(g,plugin,resources,focus,available,fn=>release.push(fn),locomotion)
    const api=plugin.create(context)
    for(const [method,key] of hooks){
      if(api?.[method]==null)continue
      if(!plugin.requires.includes(key))throw Error(method+' requires '+key)
      if(typeof api[method]!=='function')throw TypeError(method+' must be a function')
    }
    if(api?.atlas!=null){
      if(!plugin.requires.includes('navigation'))throw Error('atlas requires navigation')
      if(typeof api.atlas!=='object'||Array.isArray(api.atlas))throw TypeError('atlas must be an object')
    }
    if(api?.buoyancy&&!api.movement)throw Error('buoyancy requires movement')
    if(api?.preferences&&(!Array.isArray(api.preferences)||api.preferences.some(key=>key!=='follow')||
      !plugin.requires.includes('camera')))throw Error('Expected a camera preference')
    if(api?.record){
      const publicEvents=resources.connect(fn=>release.push(fn))
      publicEvents.on(plugin.id+'.record',request=>api.record(request))
    }
    if(api?.styles){
      const style=document.createElement('style')
      style.dataset.plugin=plugin.id
      style.textContent=api.styles
      release.push(()=>style.remove())
      document.head.append(style)
    }
    if(plugin.requires.includes('world-composite'))worldScopes.set(api,()=>focus.owns)
    return {api,close,locomotion}
  }catch(error){
    close()
    throw Error('Cannot start '+plugin.id+': '+error.message,{cause:error})
  }
}

export async function preparePlugins(pack,links=compiled){
  if(links.length!==pack.plugins.length)throw Error('Stale plugin list for '+pack.city.id)
  const placements=snapshot(pack.map.vehicles.map((row,id)=>({id,...row})))
  const loaded=await Promise.all(pack.plugins.map((plugin,i)=>definition(plugin,links[i],placements)))
  // Start all preparations together. A late layer import would otherwise miss
  // a shared, in-flight archive and download the same meshes again.
  const plan=await Promise.all(loaded.map(prepare=>prepare()))
  return g=>{
    const frames=[],failed=new Set(),worldScopes=new WeakMap()
    let presenting
    const resources={
      placements,city:snapshot(pack.city),stops:snapshot(pack.map.stops??[]),connect:channels(),
      capture(focus,callback){
        const signal=focus.frameSignal
        if(!signal)throw Error('Cannot capture without foreground control or a declared platform')
        frames.push({signal,callback})
      },
      claimDepth(focus){
        const signal=focus.frameSignal
        if(!presenting||!signal||signal.aborted||presenting.signal!==signal)return false
        const readers=presenting.depthReaders??=new Set()
        if(readers.has(focus))return false
        readers.add(focus)
        return true
      },
      storageStatus(id,ok){
        if(ok)failed.delete(id)
        else failed.add(id)
        g.pluginStorageError=failed.size>0
      }
    }
    const runtime=mountPlugins(plan,(plugin,focus,available)=>instantiate(g,plugin,resources,focus,available,worldScopes),{
      player:()=>playerSnapshot(g),look:(dt,input)=>g.turn(dt,input),
      changeView:g.changeView?.bind(g),allowed:()=>!g.down,acquire:()=>acquireAvatar(g)
    })
    const listeners=[]
    const events=resources.connect(fn=>listeners.push(fn))
    runtime.observe=events.on
    const dispose=runtime.dispose
    runtime.dispose=()=>{
      for(const release of listeners.splice(0))release()
      frames.length=0
      dispose()
    }
    runtime.emit=events.emit
    runtime.query=events.query
    runtime.collect=events.collect
    Object.defineProperty(runtime,'capturing',{get:()=>frames.some(({signal})=>!signal.aborted)})
    runtime.composite=()=>{
      const {current}=runtime
      return current?.composite?renderPass(g,frame=>current.composite(frame),{worldAllowed:worldScopes.get(current)}):false
    }
    runtime.presented=()=>{
      const {current}=runtime
      if(current?.afterComposite)renderPass(g,frame=>current.afterComposite(frame),{worldAllowed:worldScopes.get(current)})
      // An observation deck can trigger its guest's print in the same painted frame.
      for(let i=0;i<2&&frames.length;i++){
        for(const frame of frames.splice(0)){
          if(frame.signal.aborted)continue
          presenting=frame
          try{frame.callback(g.renderer.domElement)}
          finally{presenting=undefined}
        }
      }
    }
    return runtime
  }
}
