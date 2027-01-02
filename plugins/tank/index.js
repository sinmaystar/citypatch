import {t as msg} from './messages.js'
import {V,clamp,dir,dist} from '../../src/engine/math.js'
import {motionAudio} from '../../src/gameplay/driving/road-sound.js'
import {tankVoice} from './motion-sound.js'
import {bodyOf,deliverySpot,dismount,drive,place,registerHull} from './chassis.js'
import {shell,sight} from './gunner.js'
import {drawTank} from './hud.js'
import {makeTank} from './model.js'
import {chase} from './view.js'
import {railCrossing} from '../../src/models/mounts/rail.js'
import {fieldWear} from '../../src/models/mounts/field-clothes.js'

const {abs,atan2,round}=Math
const buttons={KeyE:msg('exit'),Space:msg('brake'),ShiftLeft:msg('boost'),KeyJ:msg('fire'),KeyK:msg('zoom')}
const emptySpark={x:0,y:0,z:0,w:0}
const speedOf=v=>round(abs(v.speed)*3.6)
const transition=railCrossing({duration:.908,height:1.198,clearance:.22,depth:.079})

export function create(ctx){
  const tanks=[]
  let active,summoned,arrival=0,marked,eye,zoom=false,fire=false,aimKeys=0
  let reload=0,range=0,shots=0,combat={},rider,outfit

  function build({x,y,z,yaw=0,id}){
    const grade=ctx.terrain.height(x,z)
    const deckLimit=Math.max(grade+.72,ctx.water.level(x,z)+3.2)
    const p=V(x,y??Math.max(grade,ctx.terrain.ground(x,z,deckLimit)),z)
    const model=makeTank()
    model.name='tank'
    ctx.stage.add(model)
    const ride={id:'tank-'+id,p,model,yaw,home:p.clone(),homeYaw:yaw,speed:0,turn:0,boost:false}
    ride.collider=registerHull(ctx,ride)
    place(ride)
    tanks.push(ride)
    return ride
  }

  const parked=ctx.vehicles.placements.filter(v=>v.kind==='tank').map(build)
  const delivered=v=>v===summoned&&ctx.time-arrival<22
  const reachable=(v,p)=>v.p.distanceToSquared(p)<(delivered(v)?5.9**2:4.35**2)&&abs(p.y-v.p.y)<(delivered(v)?3.2:1.45)

  function near(){
    if(ctx.focus.owns&&active)return {text:msg(rider.crossing?'cancelMount':'exit'),fn:()=>ctx.focus.end()}
    if(!ctx.available)return
    const player=ctx.player
    const choice=summoned&&delivered(summoned)&&reachable(summoned,player)?summoned:
      tanks.reduce((closest,v)=>reachable(v,player)&&(!closest||dist(v.p,player)<dist(closest.p,player))?v:closest,null)
    if(choice)return {text:msg('drive'),priority:delivered(choice)?12:undefined,fn:()=>ctx.focus.start(choice)}
  }

  function clearMark(){
    const point=ctx.navigation.waypoint
    if(marked&&point?.id===marked.id&&dist(point,marked)<.01)ctx.navigation.clear()
    marked=null
  }

  function enter(ride){
    if(active||!tanks.includes(ride)||!reachable(ride,ctx.player))return false
    active=ride
    ride.model.visible=true
    if(ride===summoned)arrival=-Infinity
    clearMark()
    eye=chase(ctx,ride)
    aimKeys=0
    ride.speed=ride.turn=0
    ride.collider.update({speed:0})
    ctx.avatar.settle()
    const {seat}=ride.model.userData
    outfit??=ctx.avatar.outfit(fieldWear)
    rider=ctx.avatar.seat(seat,{...seat.userData.rider,position:ride.p,transition,outfit:outfit.token})
    ctx.avatar.pose({position:ride.p,yaw:ride.yaw,face:ride.yaw,pitch:-.126,visible:true,headVisible:true})
    ctx.camera.cut()
    ctx.sound('door')
    return true
  }

  function exit(reason){
    const ride=active
    if(!ride)return
    const normal=reason==='leave'
    const cancelling=normal&&rider.crossing
    const foot=normal&&!cancelling&&dismount(ctx,ride)
    if(normal&&!foot&&!cancelling){
      ctx.notify(msg('exitBlocked'))
      return false
    }
    active=eye=null
    zoom=fire=false
    aimKeys=0
    if(cancelling)rider.cancel()
    else ctx.avatar.unseat()
    rider=null
    ctx.avatar.settle()
    if(foot){
      const velocity=dir(ride.yaw).multiplyScalar(clamp(ride.speed*.35,-4,7)).setY(2)
      ctx.avatar.pose({position:foot,velocity,pitch:-.19,face:ctx.player.yaw,airborne:true,
        visible:true,headVisible:true,invulnerableFor:.48})
      ride.speed*=.29
      ctx.sound('exit')
    }else ride.speed=0
    ride.collider.update({speed:ride.speed})
    ctx.camera.cut()
    return true
  }

  function call(){
    if(!ctx.available||ctx.player.swimming||!ctx.player.grounded)return
    const spot=deliverySpot(ctx,summoned)
    if(!spot){ctx.notify(msg('dispatchBlocked'));return}
    const {x,y,z,yaw}=spot
    clearMark()
    if(summoned){
      summoned.p.set(x,y,z)
      summoned.yaw=yaw
      summoned.speed=summoned.turn=0
      summoned.boost=false
      place(summoned)
    }else summoned=build({...spot,id:'dispatch'})
    summoned.model.visible=true
    arrival=ctx.time
    if(summoned.p.distanceTo(ctx.player)>4.35){
      marked={x,y,z,id:summoned.id,name:msg('vehicle')}
      ctx.navigation.mark(marked)
    }
    ctx.sound('select')
    ctx.notify(msg(ctx.touch?'arrivalTouch':'arrivalKeys'))
  }

  function idle(dt){
    for(const ride of tanks){
      const range=ride.p.distanceToSquared(ctx.player)
      ride.model.visible=ride===active||range<300**2
      if(ride!==active&&(range<92**2||abs(ride.speed)>=.04))drive(ctx,ride,dt)
    }
  }

  function update(dt,input){
    if(!active)return
    if(rider.crossing){idle(dt);return}
    const has=key=>input.keys.has(key)||input.taps.has(key)
    zoom=has('KeyK')||has('Mouse2')||!!(aimKeys&2)
    fire=has('KeyJ')||has('Mouse0')||!!(aimKeys&1)
    const player=ctx.player
    const speed=dt*(zoom?.64:1.98),drag=(ctx.touch?.0056:.00265)*(zoom?.245:1)
    const dx=(+has('ArrowRight')-has('ArrowLeft'))*speed+(input.dx??0)*drag
    const dy=(+has('ArrowUp')-has('ArrowDown'))*speed-(input.dy??0)*drag
    const sensitivity=ctx.settings.sensitivity
    if(dx||dy)ctx.avatar.pose({yaw:player.yaw+dx*sensitivity,pitch:clamp(player.pitch+dy*sensitivity,-1.26,1.12)})
    drive(ctx,active,dt,{
      x:+has('KeyD')-has('KeyA')+(input.mx??0),z:+has('KeyW')-has('KeyS')+(input.mz??0),
      brake:has('Space'),boost:has('ShiftLeft')||has('ShiftRight')
    })
    idle(dt)
  }

  function afterCamera(){
    if(!active||rider.crossing||!ctx.focus.owns||ctx.player.down)return
    range=sight(ctx,active,ctx.camera.view)
    const state=ctx.events.query('combat.shell',{})
    if(fire&&state.ready){
      const result=shell(ctx,active)
      if(result?.launched){
        active.model.userData.recoil()
        eye.report()
        shots++
      }
      reload=result?.reload??state.reload
    }else reload=state.reload
    fire=false
    combat=ctx.events.query('combat.status',{})??{}
  }

  function draw(c,w,h){
    const {hp,yaw}=ctx.player
    drawTank({...combat,hp,yaw,range,reload,time:ctx.time,shake:ctx.settings.shake&&!ctx.reducedMotion,
      speed:active.speed},eye.lens,c,w,h)
  }

  function lens(){
    const o=eye?.lens.active??eye?.lens.exit
    const glass=o&&ctx.time-o.last<.127?{x:o.enter,y:o.focus,z:0,w:1}:emptySpark
    return {glass,rush:0,spark:combat.spark??emptySpark}
  }

  const dispatchCard={group:'vehicle-delivery',touch:true,code:'Digit9',label:msg('vehicle'),order:40,detail:msg('dispatch'),image:ctx.assets.dispatch,run:call}
  const roadSound=()=>active&&({kind:'tank',speed:active.speed,turn:active.turn,wet:ctx.weather().wet,
    cover:ctx.terrain.shelter(active.p.x,active.p.z,active.p.y)})

  return {
    enter,exit,near,update,idle,afterCamera,lens,
    look:false,
    get directPointer(){return !!active&&!rider.crossing&&!ctx.touch},
    pointer(sample){
      if(ctx.touch||rider?.crossing)return false
      aimKeys=sample.phase==='cancel'||sample.phase==='up'?0:sample.buttons
      // The common pointer handler still supplies aim deltas and click taps.
      return false
    },
    eye:(camera,dt)=>eye?.eye(camera,dt,zoom),
    audio:motionAudio(ctx,roadSound,tankVoice),
    get draw(){return eye&&!rider.crossing?draw:undefined},
    get keys(){return msg(rider?.crossing?'cancelMountKey':'keys')},
    get buttons(){return active?(rider.crossing?{KeyE:msg('cancelMountTouch')}:buttons):{}},
    get platform(){
      if(active&&!rider.crossing)return {role:'ride',eyeHeight:2.84,speed:active.speed}
    },
    suspend(){
      active.speed=active.turn=aimKeys=0
      fire=zoom=active.boost=false
      active.collider.update({speed:0})
    },
    background:idle,
    actions:()=>ctx.config.dispatch&&ctx.available?[dispatchCard]:[],
    get body(){return active&&bodyOf(active)},
    get destinations(){
      return parked.flatMap(v=>{
        const p=dismount(ctx,v)
        return p?[{x:p.x,y:p.y,z:p.z,yaw:atan2(v.p.x-p.x,p.z-v.p.z),pitch:-.21,
          id:v.id,name:msg('vehicle'),label:msg('parking')}]:[]
      })
    },
    status(){
      if(!active)return ''
      if(rider.crossing)return msg('mounting')
      const state=reload?msg('reloading',{time:msg.number(reload,{minimumFractionDigits:1,maximumFractionDigits:1})}):msg('ready')
      const status=msg('status',{speed:speedOf(active),reload:state})
      return zoom?msg('gunnerStatus',{status}):status
    },
    get state(){
      const rig=active?.model.userData
      return {active:active?.id??null,speed:active?.speed??null,zoom,shots,reload,range,
        turret:rig?.turret.rotation.y??null,elevation:rig?.pivot.rotation.x??null,stroke:rig?.barrel.position.z??null}
    },
    reset(reason){
      clearMark()
      if(reason!=='reset')return
      shots=reload=range=0
      aimKeys=0
      combat={}
      arrival=-Infinity
      for(const ride of tanks){
        ride.p.copy(ride.home)
        ride.yaw=ride.homeYaw
        ride.speed=ride.turn=0
        ride.boost=false
        const rig=ride.model.userData
        rig.turret.rotation.y=rig.pivot.rotation.x=0
        rig.pose({dt:1})
        place(ride)
      }
    },
    dispose(){
      outfit?.remove()
      for(const {model,collider} of tanks){
        collider.remove()
        ctx.stage.remove(model)
        const materials=new Set()
        model.traverse(mesh=>{
          mesh.geometry?.dispose()
          if(mesh.material)materials.add(mesh.material)
        })
        for(const material of materials)material.dispose()
      }
    }
  }
}
