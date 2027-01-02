import {arrival} from './arrival.js'
import {courtFrame,fixtures} from '../engine/courts.js'
import {pluginSave} from '../engine/progress.js'
import {deformCourtScenery} from '../models/courts/scenery.js'
import {avatar,cameraTools,playerSnapshot} from './avatar.js'
import {soundTools} from './audio-effects.js'
import {gallery,sceneTools,renderTools} from './scene-tools.js'
import {worldDepth} from './world-depth.js'
import {physicsTools,roadTools,terrainTools,vehicleTools,waterTools} from './world-queries.js'

function freeze(data){
  if(data&&typeof data==='object'){
    for(const child of Object.values(data))freeze(child)
    Object.freeze(data)
  }
  return data
}
export const snapshot=value=>freeze(structuredClone(value))

// The survey may attach spatial indices, neighbours and renderer objects to
// a court. Give each plugin only the measured frame and its static fittings.
function courtTools(courts,cleanup){
  const frames=new WeakMap()
  return Object.freeze({
    at(x,z,pad,ceiling){
      const source=courts.at(x,z,pad,ceiling)
      if(!source)return
      if(!frames.has(source)){
        const {osm,kind,x,z,y,yaw,width,length,padWidth,padLength,half,arc,singlesWidth,doubles,name,raised}=source
        const court=courtFrame(osm,kind,x,z,yaw,{width,length,padWidth,padLength,half,arc,singlesWidth,doubles})
        Object.assign(court,{y,floor:y,center:{x,y,z},name,raised})
        fixtures(court,()=>{})
        frames.set(source,freeze(court))
      }
      return frames.get(source)
    },
    deform:(part,effect)=>cleanup(deformCourtScenery(courts,part,effect))
  })
}

function places(g){
  const list=g.places.list.map(({id,name,lamps,entry})=>({id,name,entry:snapshot(entry),
    lamps:lamps.map(({id,x,y,z})=>({id,x,y,z}))}))
  return freeze({
    list,
    inside(){
      const place=g.places.inside(g.p)
      if(place)return list.find(p=>p.id===place.id)
    },
    light(place,lamp,on){
      const point=g.places.list.find(p=>p.id===place)?.lamps.find(l=>l.id===lamp)
      if(point)point.set(!!on)
    }
  })
}

function weather(map){
  const v=map.weather
  return {night:v?.night??0,day:v?.day??1,rain:v?.rain??0,wet:v?.wet??0,
    altitude:v?.altitude,cover:v?.cover??0,wind:v?.wind??0,hour:v?.hour??12,local:v?.local??'12:00'}
}

function clock(source,focus,id){
  if(!source?.read||!source?.write)throw Error('Unavailable writable clock for '+id)
  return Object.freeze({
    read:()=>snapshot(source.read()),
    set(patch){
      if(!focus.owns&&!focus.menuOpen&&!focus.settingUp)throw Error('Time control requires foreground or menu ownership')
      if(!patch||typeof patch!=='object'||!Object.keys(patch).length)return false
      const {rates,modes,months}=source.read()
      const valid={
        hour:v=>Number.isFinite(v)&&v>=0&&v<24,
        month:v=>Number.isInteger(v)&&v>=1&&v<=12&&Array.isArray(months)&&months.includes(v),
        rate:v=>Number.isFinite(v)&&rates.includes(v),
        mode:v=>typeof v==='string'&&modes.includes(v)
      }
      for(const [name,value] of Object.entries(patch)){
        if(!Object.hasOwn(valid,name)||!valid[name](value))return false
      }
      return source.write({...patch})===true
    }
  })
}

function navigation(g){
  const trip=arrival(g,null,message=>{if(message)g.notify(message)})
  return Object.freeze({
    get plan(){return g.guidance?.plan},
    get destinations(){return snapshot([...g.pack.map.stops??[],...g.plugins?.destinations??[]])},
    visit(point,button,arrived){
      if(!Number.isFinite(point?.x)||!Number.isFinite(point?.z))return false
      const destination=structuredClone(point)
      if(button)return trip.visit(button,destination,arrived)
      trip.cancel()
      return g.arrive(destination)
    },
    cancelPlan(){
      for(const layer of g.plugins.atlas)layer.clear?.()
      g.markRoute(g.waypoint,{route:false})
    },
    get waypoint(){return snapshot(g.waypoint)},
    mark(point,options){g.markRoute(structuredClone(point),options)},
    clear(){g.markRoute(null)}
  })
}

function amount(n){
  if(!Number.isSafeInteger(n)||n<0||n>100000)throw Error('Invalid coin amount')
  return n
}

export function contextFor(g,plugin,resources,focus,available,cleanup,locomotion){
  const {id,config,sites,requires,assets={}}=plugin
  const {pack,map,space}=g
  const {city,stops,placements,connect,capture}=resources
  const context={
    t:plugin.t,city,stops,focus,config:snapshot(config),sites:snapshot(sites),
    get player(){return playerSnapshot(g)},
    get available(){return available()},
    get touch(){return !!g.touch},
    get reducedMotion(){return !!g.reducedMotion},
    get time(){return g.t},
    get settings(){
      const {sensitivity,follow,quality,shake}=g.save
      return {sensitivity,follow,quality,shake,bonus:g.plugins?.bonus??{}}
    },
    get balance(){g.progress.refresh();return g.save.coins},
    spend(n){
      if(!g.progress.refresh()||amount(n)>g.save.coins)return false
      g.save.coins-=n
      g.persist()
      if(!g.volatile)return true
      g.save.coins+=n
      return false
    },
    notify:text=>g.notify(String(text).slice(0,160))
  }
  if(plugin.layers?.length){
    const geometry={}
    const lifecycle=Object.freeze({onDispose:cleanup})
    for(const name of plugin.layers)geometry[name]=plugin.geometry[name](map,lifecycle)
    context.layers=Object.freeze(geometry)
  }
  const capabilities={
    avatar:()=>avatar(g,focus,cleanup,locomotion),
    camera:()=>cameraTools(g),
    stage:()=>sceneTools(g,id,cleanup),
    render:()=>renderTools(g,cleanup,requires.includes('world-viewport')?focus.menuOwns:undefined),
    'world-depth':()=>worldDepth(g,()=>resources.claimDepth(focus),cleanup),
    sound:()=>soundTools(g.audio,cleanup,plugin.cues),
    events:()=>connect(cleanup),
    assets:()=>snapshot(assets),
    courts:()=>courtTools(map.courts,cleanup),
    places:()=>places(g),
    navigation:()=>navigation(g),
    vehicles:()=>vehicleTools(g,placements,cleanup,focus),
    physics:()=>physicsTools(g,focus,cleanup),
    roads:()=>roadTools(map,snapshot(pack.map.lots??[])),
    survey:()=>Object.freeze({
      toGeo:(x,z)=>(map.data??map).toGeo(x,z),
      project:(lon,lat)=>(map.data??map).project(lon,lat)
    }),
    terrain:()=>terrainTools({map:space.map??map,space},pack.map.bounds),
    water:()=>waterTools({map:space.map??map,space,vehicles:g.vehicles,canFloat:(x,z)=>g.plugins?.canFloat(x,z)??false}),
    piers:()=>Object.freeze((map.piers??[]).map(pier=>Object.freeze({...pier}))),
    weather:()=>()=>weather(map),
    clock:()=>clock(map.clock,focus,id),
    media:()=>gallery(city.id,id,callback=>capture(focus,callback)),
    save:()=>pluginSave(city.id,id,{
      progress:g.progress,status:ok=>resources.storageStatus(id,ok),earned:n=>g.events?.earned?.(n)
    })
  }
  for(const key of requires){
    if(['composite','world-composite','world-viewport'].includes(key))continue
    if(!Object.hasOwn(capabilities,key))throw Error('Unavailable capability '+key+' for '+id)
    context[key]=capabilities[key]()
  }
  return Object.freeze(context)
}
