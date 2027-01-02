import * as T from 'three'
import {inflate} from '../../src/engine/archive.js'
import {readCars} from '../../src/models/vehicles/fleet/cars.js'
import {cars,fleetCapacity,stalled} from './vehicles.js'
import {traffic} from './flow.js'
import {fleet} from './models/fleet.js'
import {busRoute,distance2} from './lanes.js'
import {shelters} from './stops.js'

export const cues={
  bell({pulse,click}){click(.018,1,0);pulse('sine',1030,1018,.34,.052,.013)},
  doors({rush,click}){rush(.032,2560,.04,.61);click(.028,.7,.39)},
  pass({rush}){rush(.016,762,.19,.64)}
}

export async function prepare({assets}){
  return readCars(await inflate(assets.fleet),cars)
}

const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
const {abs,round,sin,cos}=Math

export function create(ctx,models){
  const {t}=ctx,map=ctx.layers['urban-roads']
  const lines=ctx.config.lines.map(q=>busRoute(map,q,ctx.sites))
  const platforms=lines.flatMap(line=>line.stops.slice(0,-1).map(stop=>({line,stop})))
  const destinations=platforms.map(({stop:{site}})=>({...site,site:site.id,
    id:'plugin-road-transit:'+site.id,shortLabel:site.label,minScale:.09}))
  const capacity=fleetCapacity(ctx.touch)
  const scene=models&&fleet(ctx,map,lines,models,capacity)
  const stations=models&&shelters(ctx,lines)
  const flow=traffic(ctx,map,lines,capacity,scene?.skin)
  let record=ctx.save.read()
  if(!Number.isSafeInteger(record.rides)||record.rides<0)record={rides:0}
  let waiting,ride,reset=true,soundAt=-1
  const at=(stop,p=ctx.player)=>distance2(stop.site,p)<stop.site.radius**2&&abs(stop.site.y-p.y)<1.45

  function enter(v){
    if(stalled(v)||!v.served||!v.next||!at(v.served))return false
    waiting=null
    ride={v,from:v.served,requested:false,window:false,turn:v.yaw}
    v.depart=.88
    ctx.avatar.settle()
    ctx.avatar.pose({position:v.p,yaw:v.yaw,pitch:-.023,face:v.yaw,visible:false})
    ctx.camera.cut()
    ctx.sound('board')
    ctx.notify(t('boarded',{number:v.line.number,stop:v.next.site.label}))
  }
  function landing(site,emergency=false){
    const {x,z,heading}=site
    for(const d of [0,-.84,.84,-1.7,1.7,-2.5]){
      const p={x:x+sin(heading)*d,z:z-cos(heading)*d}
      p.y=ctx.terrain.ground(p.x,p.z,site.y+.24)
      if(!Number.isFinite(p.y)||abs(p.y-site.y)>=.35||ctx.physics.move(p,0,0,.36,1.79,.18))continue
      if(emergency&&(ctx.terrain.flooded?.(p.x,p.z,p.y)||flow.vehicles.some(a=>
        abs(p.y-a.p.y)<2&&abs((p.x-a.p.x)*a.fx+(p.z-a.p.z)*a.fz)<a.length*.5+.7&&
        abs((p.x-a.p.x)*a.rx+(p.z-a.p.z)*a.rz)<a.width*.5+.7)))continue
      return p
    }
  }
  function evacuate(v,from){
    // Prefer the kerb, then the other side. Fall back to the
    // boarding platform when rubble or adjacent traffic blocks both.
    for(const d of [v.width*.5+1.2,3.8,-v.width*.5-1.2,-3.8]){
      const p=landing({x:v.p.x+v.rx*d,y:v.p.y,z:v.p.z+v.rz*d,heading:v.yaw},true)
      if(p)return p
    }
    return landing(from.site,true)
  }
  function exit(reason){
    if(!ride)return
    const {v,from}=ride
    if(reason!=='leave'){ride=null;return}
    const disabled=stalled(v)
    if(!disabled&&!v.served)return false
    const site=v.served?.site,p=disabled?evacuate(v,from):landing(site)
    if(!p){
      if(!ride.blocked)ctx.notify(t('blocked'))
      if(!disabled)v.depart=5.6
      ride.blocked=true
      return false
    }
    ctx.avatar.settle()
    if(disabled){
      ctx.avatar.pose({position:p,yaw:v.yaw,face:v.yaw,pitch:-.1,visible:true,invulnerableFor:3})
      ctx.camera.cut();ctx.sound('disembark')
      ctx.notify(t('evacuated',{number:v.line.number}))
      ride=null
      return
    }
    const yaw=site.yaw
    ctx.avatar.pose({position:p,yaw,face:yaw,pitch:site.pitch,visible:true})
    ctx.avatar.checkpoint({...p,yaw,name:site.name,raw:true})
    ctx.camera.cut();ctx.sound('disembark')
    let saved=true
    if(v.served!==from){
      const metres=round(v.served.s-from.s)
      const next={rides:record.rides+1,route:v.line.id,from:from.site.id,to:site.id,metres}
      saved=ctx.save.write(next)
      if(saved)record=next
      ctx.events.emit('travel.ride',{mode:'bus',metres,station:site.id})
    }
    ctx.notify(t(saved?'arrival':'unsaved',{stop:site.label}))
    ride=null
  }

  function express(){
    const {v}=ride
    if(stalled(v))return ctx.focus.end()
    if(!v.next)return
    if(!landing(v.next.site)){ctx.notify(t('blocked'));return}
    flow.dock(v,v.next)
    v.doors=1
    flow.reset(v)
    ctx.stage.refresh()
    ctx.camera.cut()
    ride.requested=false
    ctx.focus.end()
  }

  function near(){
    if(ride){
      const {v}=ride
      if(stalled(v))return {text:t('exit'),fn:()=>ctx.focus.end()}
      if(v.served)return {text:t('getOff',{stop:v.served.site.label}),fn:()=>ctx.focus.end()}
      return {text:t('express',{stop:v.next.site.label}),fn:express}
    }
    if(!ctx.available)return
    const platform=platforms.find(({stop})=>at(stop))
    if(!platform)return
    const {line,stop}=platform,number=line.number
    const bus=flow.vehicles.find(v=>!stalled(v)&&v.served===stop&&v.depart>.54)
    if(bus)return {text:t('board',{number,stop:line.stops.at(-1).site.label}),fn:()=>ctx.focus.start(bus)}
    if(waiting?.stop===stop)return {text:t('cancel',{number}),fn:()=>{waiting=null}}
    return {text:t('wait',{number}),fn(){
      const v=flow.dispatch(line,stop)
      if(v){
        waiting={v,stop}
        ctx.notify(t('approaching',{number}))
      }else ctx.notify(t('busy'))
    }}
  }

  function tick(dt){
    flow.step(dt,ride?.v)
    reset=false
    if(waiting){
      const {v,stop}=waiting
      if(stalled(v)){
        waiting=null
        ctx.notify(t('cancelled',{number:v.line.number}))
      }else if(!ctx.available||!at(stop)||v.next!==stop&&v.served!==stop)waiting=null
      else if(v.served===stop){
        v.depart=12
        waiting=null
        ctx.notify(t('atStop',{number:v.line.number}))
      }
    }
    if(soundAt<ctx.time){
      const p=ctx.player
      for(const v of flow.vehicles){
        if(v.doorSound&&v.depart>5.35&&distance2(v.p,p)<25**2){
          v.doorSound=false
          ctx.sound('doors',v.p);soundAt=ctx.time+1.1;break
        }
        if(!ride&&v.speed>5&&distance2(v.p,p)<9**2){
          ctx.sound('pass',v.p,0,{x:v.fx*v.speed,z:v.fz*v.speed})
          soundAt=ctx.time+1.4;break
        }
      }
    }
  }

  function update(dt,input){
    if(ride.blocked&&!stalled(ride.v))ride.v.depart=5.6
    tick(dt)
    if(!ride)return
    const {v}=ride
    if(stalled(v)){ctx.focus.end();return}
    let yaw=ctx.player.yaw+angle(v.yaw-ride.turn)
    let pitch=ctx.player.pitch
    ride.turn=v.yaw
    if(input.taps.has('Space')){
      ride.window=!ride.window
      yaw=v.yaw-(ride.window?1.36:0)
      pitch=-.023
      ctx.camera.cut()
      ctx.notify(t(ride.window?'window':'forward'))
    }
    if(input.taps.has('KeyF')&&v.next&&!ride.blocked){
      ride.requested=!ride.requested
      ctx.sound('bell')
    }
    ctx.avatar.pose({position:v.p,visible:false,face:v.yaw,yaw,pitch})
    if(!ride.blocked&&v.served&&v.served!==ride.from&&v.doors>.72){
      if(ride.requested||!v.next)ctx.focus.end()
      else if(ride.last!==v.served){
        ride.last=v.served
        ctx.notify(t('arrival',{stop:v.served.site.label}))
      }
    }
  }
  const rotation=new T.Euler()
  function eye(camera){
    if(!ride)return false
    const {v,window}=ride,{yaw,pitch}=ctx.player
    if(window)camera.position.set(-.768,1.681,-1.185)
    else camera.position.set(.233,1.817,-3.706)
    camera.position.applyEuler(rotation.set(v.pitch,-v.yaw,v.roll,'YXZ')).add(v.p)
    const turn=yaw-v.yaw
    camera.rotation.set(pitch+v.pitch*cos(turn)+v.roll*sin(turn),-yaw,v.roll*cos(turn)-v.pitch*sin(turn),'YXZ')
    camera.fov=76;camera.near=.046
    return true
  }
  function status(){
    if(!ride)return ''
    const {v}=ride,number=v.line.number
    if(stalled(v))return t('blocked')
    if(v.served&&v.served!==ride.from)return t('dwell',{number,stop:v.served.site.label})
    return t(ride.requested?'requested':'next',{number,stop:v.next.site.label,speed:round(v.speed*3.6)})
  }
  return {
    destinations,near,enter,exit,update,eye,status,idle:tick,steer:false,reroute:false,
    bodies:flow.bodies,contact:flow.contact,
    beforeRender(){
      if(reset)tick(0)
      const p=ctx.player
      stations?.draw(p,ctx.weather().night)
      scene?.draw(flow.vehicles,p,ride)
    },
    summary:()=>record.rides?t('trips',{count:record.rides}):'',
    record:()=>({...record}),
    get keys(){return ride?t('controls'):''},
    get buttons(){
      if(!ride)return {}
      if(stalled(ride.v))return {KeyE:t('exit')}
      const buttons={Space:t(ride.window?'forward':'window'),KeyE:t(ride.v.served?'exit':'skip')}
      if(ride.v.next&&!ride.blocked)buttons.KeyF=t(ride.requested?'undo':'bell')
      return buttons
    },
    get state(){return {riding:ride?.v.line.id,waiting:waiting?.stop.site.id,requested:ride?.requested}},
    reset(){waiting=ride=null;flow.reset();reset=true},
    dispose(){flow.dispose();scene?.dispose();stations?.dispose()}
  }
}
