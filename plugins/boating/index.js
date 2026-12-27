import {t as msg} from './messages.js'
import {V,clamp,delta,dir,dist,ease} from '../../src/engine/math.js'
import {motionAudio} from '../../src/gameplay/driving/road-sound.js'
import {boatingVoice} from './motion-sound.js'
import {boatModels} from './models/speedboat.js'
import {advance,display,hull} from './motion.js'
import {drawWake,retireWake,wakeSource} from './wake.js'
import {deliveryPoint,landingPoint} from './waterfront.js'
import {chase} from './view.js'

const title=msg('title')
const buttons={KeyE:msg('exit'),Space:msg('brake'),ShiftLeft:msg('boost')}

export function create(ctx){
  const models=boatModels(ctx.config)
  const boats=[]
  let active,called,calledAt,waypoint,eye,lastLook,trip=0

  function add(id,{x,z,yaw}){
    const p=V(x,ctx.water.level(x,z),z)
    const body=ctx.vehicles.add({id,kind:'boat',position:p,yaw,spec:hull})
    const model=ctx.stage.add(models.make())
    const boat={id,p,yaw,body,model,speed:0,turn:0,boost:false,brake:false,wash:wakeSource(ctx)}
    display(ctx,boat,0)
    boats.push(boat)
    return boat
  }

  const berths=ctx.vehicles.placements.filter(v=>v.kind==='boat')
    .map(row=>add('boat-'+row.id,row))

  function clearWaypoint(){
    const point=ctx.navigation.waypoint
    if(waypoint&&point?.id===waypoint.id&&dist(point,waypoint)<.01)ctx.navigation.clear()
    waypoint=null
  }

  function dispatch(){
    if(!ctx.config.dispatch||!ctx.available)return []
    return [{group:'vehicle-delivery',touch:true,code:'Digit0',order:50,label:title,detail:msg('dispatch'),image:ctx.assets.image,run:call}]
  }

  function call(){
    if(!ctx.available)return
    const player=ctx.player
    if(ctx.terrain.inside(player.x,player.z))return ctx.notify(msg('dispatchIndoors'))
    const point=deliveryPoint(ctx,called)
    if(!point)return ctx.notify(msg('dispatchFacing'))
    clearWaypoint()
    if(called){
      retireWake(called.wash)
      called.wash=wakeSource(ctx)
      called.p.set(point.x,point.y,point.z)
      called.yaw=point.yaw
      called.speed=called.turn=0
      called.brake=called.boost=false
      called.body.update({yaw:called.yaw,speed:0})
      display(ctx,called,0)
    }else called=add('boat-dispatch',point)
    called.model.visible=true
    calledAt=ctx.time
    if(dist(player,called.p)>4.35){
      waypoint={x:called.p.x,y:called.p.y,z:called.p.z,id:called.id,name:title}
      ctx.navigation.mark(waypoint)
    }
    ctx.sound('select')
    ctx.notify(msg(ctx.touch?'arrivalTouch':'arrivalKeys'))
  }

  function mountable(boat){
    const player=ctx.player
    const arrival=boat===called&&ctx.time-calledAt<22
    return dist(player,boat.p)<(arrival?4.65:4.35)&&Math.abs(player.y-boat.p.y)<3.2
  }

  function near(){
    if(ctx.focus.owns&&active)return {text:msg('exit'),fn:()=>ctx.focus.end()}
    if(!ctx.available)return
    if(called&&ctx.time-calledAt<22&&mountable(called)){
      return {text:msg('drive'),priority:12,fn:()=>ctx.focus.start(called)}
    }
    let choice,smallest=Infinity
    const player=ctx.player
    for(const candidate of boats){
      const distance=dist(candidate.p,player)
      if(distance<smallest&&mountable(candidate)){choice=candidate;smallest=distance}
    }
    if(choice)return {text:msg('drive'),fn:()=>ctx.focus.start(choice)}
  }

  function enter(boat){
    if(!boats.includes(boat)||!mountable(boat))return false
    active=boat
    active.model.visible=true
    trip=0
    eye=chase(ctx)
    lastLook=ctx.time
    clearWaypoint()
    ctx.avatar.settle()
    ctx.avatar.pose({position:boat.p,yaw:boat.yaw,face:boat.yaw,pitch:-.23,visible:true})
    const seat=boat.model.userData.seat
    ctx.avatar.seat(seat,seat.userData.rider)
    ctx.camera.cut()
    ctx.sound('board')
    return true
  }

  function exit(reason){
    if(!active)return
    const boat=active,normal=reason==='leave',transfer=reason==='transfer'
    const foot=normal&&landingPoint(ctx,boat)
    if(normal&&!foot){
      ctx.notify(msg(ctx.water.canFloat(boat.p.x,boat.p.z)?'exitBlocked':'approachShore'))
      return false
    }
    ctx.avatar.unseat()
    ctx.avatar.settle()
    if(normal){
      const velocity=dir(boat.yaw).multiplyScalar(ctx.water.canFloat(foot.x,foot.z)?clamp(boat.speed*.35,-4,7):0)
      velocity.y=2
      ctx.avatar.pose({position:foot,velocity,airborne:true,face:ctx.player.yaw,pitch:-.19,invulnerableFor:.48})
    }
    drawWake(ctx,boat,false)
    boat.speed=normal?boat.speed*.29:0
    boat.brake=boat.boost=false
    boat.body.update({speed:boat.speed})
    active=eye=null
    ctx.camera.cut()
    if(normal||transfer){
      ctx.sound('disembark')
      if(trip>0)ctx.events.emit('travel.ride',{mode:'boat',metres:trip})
    }
    trip=0
  }

  function idle(dt){
    const player=ctx.player
    for(const boat of boats){
      boat.model.visible=boat===active||dist(player,boat.p)<300
      if(boat!==active&&(boat.model.visible||boat.speed||boat.wash.track.length))advance(ctx,boat,dt)
    }
  }

  function update(dt,input){
    if(!active)return
    const has=key=>input.keys.has(key)||input.taps.has(key)
    const {metres,shake}=advance(ctx,active,dt,{
      steering:clamp(+has('KeyD')-has('KeyA')+(input.mx??0),-1,1),
      throttle:clamp(+has('KeyW')-has('KeyS')+(input.mz??0),-1,1),
      boost:has('ShiftLeft')||has('ShiftRight'),brake:has('Space')
    })
    if(input.dx||input.dy||['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(has))lastLook=ctx.time
    const {yaw,pitch}=ctx.player
    const follow=ctx.settings.follow&&ctx.time-lastLook>1.1&&Math.abs(active.speed)>1
    ctx.avatar.pose({position:active.p,face:active.yaw,...shake&&{shake},
      ...follow&&{yaw:yaw+delta(yaw,active.yaw)*(1-Math.exp(-5.5*dt)),pitch:ease(pitch,-.24,2,dt)}})
    idle(dt)
    if(metres>0){
      trip+=metres
      ctx.events.emit('travel.distance',{mode:'boat',metres})
    }
  }

  function suspend(){
    if(!active)return
    active.speed=active.turn=0
    drawWake(ctx,active,false)
    active.brake=active.boost=false
    active.body.update({speed:0})
  }

  function background(dt){
    idle(dt)
    if(active){drawWake(ctx,active,false);display(ctx,active,dt)}
  }

  function roadSound(){
    if(!active||!ctx.focus.owns)return
    const {speed,turn,boost,brake}=active
    return {kind:'boat',speed,turn,boost,brake}
  }

  return {
    near,enter,exit,update,idle,suspend,background,actions:dispatch,preferences:['follow'],
    eye:(camera,dt)=>active&&eye(camera,dt,active.p),
    audio:motionAudio(ctx,roadSound,boatingVoice),
    keys:msg('keys'),
    get buttons(){return active?buttons:{}},
    status:()=>active?msg('speed',{speed:Math.round(Math.abs(active.speed)*3.6)}):'',
    get platform(){
      if(active)return {role:'deck',eyeHeight:1.74,speed:active.speed,yaw:active.yaw,position:{x:active.p.x,y:active.p.y,z:active.p.z}}
    },
    get destinations(){
      return berths.flatMap(boat=>{
        const p=boat.p
        const foot=landingPoint(ctx,boat)
        if(!foot)return []
        return [{id:boat.id,name:title,raw:true,x:foot.x,y:foot.y,z:foot.z,
          yaw:Math.atan2(p.x-foot.x,foot.z-p.x),pitch:-.21,label:msg('berth')}]
      })
    },
    get state(){
      const arrival=called?{x:called.p.x,y:called.p.y,z:called.p.z,yaw:called.yaw}:null
      return {active:!!active,arrival,speed:active?.speed??0}
    },
    reset(){
      clearWaypoint()
      for(const boat of boats){
        retireWake(boat.wash)
        boat.wash=wakeSource(ctx)
      }
    },
    dispose(){
      for(const boat of boats){
        retireWake(boat.wash)
        boat.body.remove()
        ctx.stage.remove(boat.model)
      }
      models.dispose()
    }
  }
}
