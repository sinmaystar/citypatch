import {t as msg} from './messages.js'
import {motionAudio} from '../../src/gameplay/driving/road-sound.js'
import {cyclingVoice} from './motion-sound.js'
import {V,clamp,delta,dist,ease} from '../../src/engine/math.js'
import {makeCycle} from '../../src/models/vehicles/garage-cycles.js'
import {advance,bodyOf,cycles,display} from './motion.js'
import {deliveryPoint,parkingEntry} from './parking.js'
import {chase} from './view.js'
import {cycleRider} from './rig.js'
import {fieldWear} from '../../src/models/mounts/field-clothes.js'

const kinds=Object.keys(cycles)
const empty=()=>({metres:0,trips:0,longest:0})
const touchButtons={KeyE:msg('dismount'),Space:msg('brake'),ShiftLeft:msg('boost')}

export function create(ctx){
  const record=ctx.save.read()
  const history=Object.fromEntries(kinds.map(kind=>[kind,{...empty(),...record[kind]}]))
  const summons=new Map()
  const mountDistance=ctx.config.mountDistance??2.64
  const mountHeight=ctx.config.mountHeight??1.24
  let active=null,recent=null,trip=0,dirty=0,lastSaved=ctx.time,lastLook=0,eye=null,brake=false
  let rider=null,outfit,remount=null

  function build({id,kind,x,y,z,yaw}){
    const model=makeCycle(kind==='moto')
    model.name=kind
    const ride={id,kind,model,p:V(x,y,z),yaw,speed:0,turn:0,boost:false}
    display(ride,ctx,0,false,false,yaw)
    ride.collider=ctx.vehicles.add(bodyOf(ride))
    ctx.stage.add(model)
    return ride
  }

  const parked=ctx.vehicles.placements.filter(row=>Object.hasOwn(cycles,row.kind)).map(({id,kind,x,y,z,yaw})=>{
    const floor=y??ctx.terrain.height(x,z)
    return build({id,kind,x,y:ctx.terrain.ground(x,z,floor+.28),z,yaw})
  })

  function recentRide(v){
    return recent?.ride===v&&ctx.time<recent.until
  }

  function mountable(v,player){
    const distance=recentRide(v)?Math.max(4.65,mountDistance):mountDistance
    return dist(player,v.p)<distance&&Math.abs(player.y-v.p.y)<mountHeight
  }

  function near(){
    if(ctx.focus.owns&&active)return {text:msg(rider.crossing?'cancelMount':'dismount'),fn:()=>ctx.focus.end()}
    const player=ctx.player
    if(!ctx.available||player.swimming||!player.grounded)return
    const called=recent?.ride
    if(called&&recentRide(called)&&mountable(called,player)){
      return {text:msg('mountCalled',{name:cycles[called.kind].name}),priority:100,fn:()=>ctx.focus.start(called)}
    }
    // Keep the saddle under the interaction key after a safe dismount.
    // Yield to neighbouring activities as soon as the player steps away.
    if(remount){
      const {ride,foot,until}=remount
      if(ctx.time<until&&dist(player,foot)<1.2&&mountable(ride,player)){
        return {text:msg('mount',{name:cycles[ride.kind].name}),priority:1,fn:()=>ctx.focus.start(ride)}
      }
      remount=null
    }
    let choice=null,distance=Infinity
    for(const ride of [...parked,...summons.values()]){
      if(!mountable(ride,player))continue
      const d=dist(player,ride.p)
      if(d<distance){choice=ride;distance=d}
    }
    if(choice)return {text:msg('mount',{name:cycles[choice.kind].name}),fn:()=>ctx.focus.start(choice)}
  }

  function enter(ride){
    if(!ride||active||!mountable(ride,ctx.player))return false
    active=ride
    remount=null
    trip=0
    brake=false
    lastLook=ctx.time
    eye=chase(ctx)
    if(recentRide(ride)){
      const point=ctx.navigation.waypoint
      if(point?.name===cycles[ride.kind].name&&dist(point,ride.p)<.01)ctx.navigation.clear()
      recent=null
    }
    ctx.avatar.settle()
    const {seat}=ride.model.userData
    const motor=ride.kind==='moto'
    if(motor)outfit??=ctx.avatar.outfit(fieldWear)
    const pose=ride.rider??={...cycleRider(seat,motor),outfit:motor?outfit.token:undefined}
    rider=ctx.avatar.seat(seat,pose)
    ctx.avatar.pose({position:ride.p,yaw:ride.yaw,face:ride.yaw,pitch:-.23,visible:true})
    ctx.camera.cut()
    ctx.sound('seat')
    return true
  }

  function flush(){
    if(!dirty)return
    ctx.save.write(history)
    dirty=0
    lastSaved=ctx.time
  }

  function exit(reason){
    if(!active)return
    const ride=active
    const normal=reason==='leave'
    const cancelling=normal&&rider.crossing
    const foot=normal&&!cancelling?ride.collider.dismount():null
    if(normal&&!foot&&!cancelling){
      ctx.notify(msg('exitBlocked'))
      return false
    }
    if(cancelling)rider.cancel()
    else if(foot){
      ctx.avatar.pose({position:foot,face:ctx.player.yaw,pitch:-.19,invulnerableFor:.48})
      remount={ride,foot,until:ctx.time+4}
      ctx.sound('unseat')
    }
    ride.speed=ride.turn=0
    ride.boost=false
    ride.collider.update(bodyOf(ride))
    display(ride,ctx,0,false,false,ride.yaw)
    if(normal&&trip>0){
      const tally=history[ride.kind]
      tally.trips++
      tally.longest=Math.max(tally.longest,trip)
      dirty+=trip
      ctx.events.emit('travel.ride',{mode:cycles[ride.kind].mode,metres:trip})
    }
    flush()
    active=eye=rider=null
    trip=0
    brake=false
    return true
  }

  function update(dt,input){
    const ride=active
    if(rider.crossing){idle(dt);return}
    const has=key=>input.keys.has(key)||input.taps.has(key)
    const steering=clamp(+has('KeyD')-has('KeyA')+(input.mx??0),-1,1)
    const throttle=clamp(+has('KeyW')-has('KeyS')+(input.mz??0),-1,1)
    brake=has('Space')
    const {metres,shake}=advance(ride,ctx,dt,{steering,throttle,brake,boost:has('ShiftLeft')||has('ShiftRight')})
    const {yaw,pitch}=ctx.player
    if(input.dx||input.dy||['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(has))lastLook=ctx.time
    const follow=ctx.settings.follow&&ctx.time-lastLook>1.1&&Math.abs(ride.speed)>1
    ctx.avatar.pose({
      position:ride.p,face:ride.yaw,...shake&&{shake},
      ...follow&&{yaw:yaw+delta(yaw,ride.yaw)*(1-Math.exp(-6.2*dt)),pitch:ease(pitch,-.211,2,dt)}
    })
    idle(dt)
    if(metres>0){
      const {mode}=cycles[ride.kind]
      trip+=metres
      history[ride.kind].metres+=metres
      dirty+=metres
      ctx.events.emit('travel.distance',{mode,metres})
      if(dirty>=50||ctx.time-lastSaved>=2)flush()
    }
  }

  function idle(dt){
    const player=ctx.player
    for(const ride of [...parked,...summons.values()]){
      ride.model.visible=ride===active||dist(ride.p,player)<300
      if(ride!==active&&ride.model.visible)advance(ride,ctx,dt)
    }
  }

  function call(kind){
    if(!ctx.available||ctx.player.swimming||!ctx.player.grounded)return
    let ride=summons.get(kind)
    const spot=deliveryPoint(ctx,ride)
    if(!spot){ctx.notify(msg('noParking'));return}
    const {x,y,z,yaw}=spot
    if(ride){
      ride.p.set(x,y,z)
      ride.yaw=yaw
      ride.speed=ride.turn=0
      ride.boost=false
      ride.model.rotation.set(0,-yaw,0,'YXZ')
      ride.collider.update(bodyOf(ride))
      display(ride,ctx,0,false,false,yaw)
    }else{
      ride=build({id:kind+'-dispatch',kind,...spot})
      summons.set(kind,ride)
    }
    ride.model.visible=true
    remount=null
    recent={ride,until:ctx.time+22}
    const {name}=cycles[kind]
    if(dist(ctx.player,ride.p)>4.35)ctx.navigation.mark({x,y,z,name})
    ctx.sound('select')
    ctx.notify(msg(ctx.touch?'arrivalTouch':'arrivalKey',{name}))
  }

  function dispatch(){
    if(!ctx.config.dispatch||!ctx.available)return []
    return kinds.map(kind=>{
      const {name,detail,code,order}=cycles[kind]
      return {group:'vehicle-delivery',touch:true,label:name,detail,code,order,image:ctx.assets[kind],run:()=>call(kind)}
    })
  }

  function reset(){
    flush()
    remount=null
    recent=null
  }

  function dispose(){
    outfit?.remove()
    flush()
    for(const ride of [...parked,...summons.values()]){
      ride.collider.remove()
      ctx.stage.remove(ride.model)
      const materials=new Set()
      ride.model.traverse(node=>{
        if(node.material)materials.add(node.material)
      })
      for(const material of materials)material.dispose()
    }
  }

  function roadSound(){
    if(!active)return
    const {kind,speed,turn,boost}=active
    return {kind,speed,turn,boost,brake}
  }

  return {
    near,enter,exit,update,idle,actions:dispatch,preferences:['follow'],reset,dispose,flush,roadSound,audio:motionAudio(ctx,roadSound,cyclingVoice),
    eye(camera,dt){
      if(active)return eye(camera,dt,bodyOf(active))
      return false
    },
    get roadTravel(){
      return active?active.kind==='moto':ctx.config.dispatch||parked.some(ride=>ride.kind==='moto')
    },
    get destinations(){return parked.map(ride=>parkingEntry(ctx,ride)).filter(Boolean)},
    status:()=>active?(rider.crossing?msg('mounting'):msg('speed',{speed:Math.round(Math.abs(active.speed)*3.6)})):'',
    get keys(){
      if(rider?.crossing)return msg('cancelMountKey')
      return msg(active?.kind==='bike'?'pedalControls':'controls')
    },
    get buttons(){return active?(rider.crossing?{KeyE:msg('cancelMountTouch')}:touchButtons):{}},
    get platform(){
      if(active&&!rider.crossing)return {role:'ride',eyeHeight:1.46,speed:active.speed}
    },
    suspend(){
      active.speed=active.turn=0
      active.boost=brake=false
      active.collider.update(bodyOf(active))
    },
    background:idle,
    get body(){
      if(active)return {...bodyOf(active),beam:active.kind==='bike'?[.685,.018,.92,1.56]:[1,.14,.879,2.637]}
    },
    get state(){return {kind:active?.kind??null,speed:active?.speed??0,trip}},
    record:()=>structuredClone(history),
    summary:()=>kinds.filter(kind=>history[kind].metres>0)
      .map(kind=>msg('distance',{name:cycles[kind].name,metres:Math.round(history[kind].metres)})).join(' · ')
  }
}
