import {t as msg} from './messages.js'
import {chassis} from './chassis.js'
import {fleetDamage,wear} from '../../src/gameplay/driving/damage.js'
import {bumperImpact} from './bumper.js'
import {motionAudio} from '../../src/gameplay/driving/road-sound.js'
import {drivingVoice} from './motion-sound.js'
import {V,dir} from '../../src/engine/math.js'
import {inflate} from '../../src/engine/archive.js'
import {utility,showroom} from './fleet.js'
import {leftHandDrive} from './rig/left.js'
import {readCars} from '../../src/models/vehicles/fleet/cars.js'
import {doorCrossing} from './rig/door.js'
import {driverOutfit} from './rig/driver.js'
import {streetFinish} from './standard.js'
import {makeMotor} from './motor.js'
import {rearViews} from './mirrors.js'
import {windscreen} from './windshield.js'
import {driveMotor} from './drive.js'
import {deliverySpot,dismount} from './roadside.js'
import {chaseCamera,viewNames} from './camera.js'
import {parking,parkingPins} from './parking.js'
import {progress} from './progress.js'
import {drivingHUD,parkedLabels} from './hud.js'
import {carLibrary} from './garage.js'
import {garageStudio} from './garage-studio.js'
import {runabout,makeRunabout} from './runabout.js'

export async function prepare({vehicles,config,assets}){
  const fleet=showroom(vehicles,config)
  if(!assets.fleet||!fleet.length)throw Error('Driving needs a fleet and parking')
  const geometry=readCars(await inflate(assets.fleet),fleet)
  return config.driverSide==='left'?leftHandDrive(fleet,geometry):{fleet,geometry}
}

export function create(ctx,{fleet,geometry}){
  const art=ctx.layers?.['driving-scene']
  const paint=streetFinish(ctx.config.platePrefix??'CP',ctx.weather,art?.registrations)
  const kit={...paint,lighting:art?.lighting?.()??paint.lighting,geometry,cityName:ctx.city.name.toUpperCase()}
  const record=progress(ctx.save,fleet)
  const bays=parking(ctx,art,kit,fleet,record)
  let pins
  const cover=point=>art?.covered(point)??0
  const surface={cover,parking:(x,z)=>art?.parking(x,z)??false}
  const mirrors=rearViews(),glass=windscreen(),eye=chaseCamera(ctx,cover)
  const shadows=art?.shadows?.(ctx.stage)
  const cars=[],borrowed=[]
  const damage=fleetDamage(ctx,visit=>{cars.forEach(visit);bays.each(visit)},
    spec=>spec===runabout?null:geometry.roadCar(spec,1))
  const style=spec=>record.paint(spec)
  const selected=()=>fleet.find(v=>v.id===record.record.favourite)
  let active,called,calledAt,recent,showroom,waypoint

  function model(spec,colour){
    return ctx.stage.add(spec===runabout?makeRunabout():makeMotor(spec,colour,kit))
  }
  function appearance(v){
    const state=v.model.userData
    if(state.state?.paint)state.state.paint.value.w=v.damage?wear(v):.932
    else state.damage(v.damage)
  }
  function crash(v,speed,point,attempt){
    let contact,target
    if(attempt){
      const test=other=>{
        if(other===v)return
        const impact=bumperImpact(attempt,other)
        if(impact&&(!contact||impact.speed>contact.speed)){contact=impact;target=other}
      }
      cars.forEach(test)
      for(const parked of bays.cars)if(parked.body)test(parked)
    }
    if(contact){
      damage.crash(target,contact.speed,contact.point)
      speed=contact.speed;point=contact.point
    }
    damage.crash(v,speed,point)
  }
  function contact(body){
    if(body.type!=='vehicle'||body.waterborne)return
    const {position,speed}=body.impact??body
    const attempt={...body,p:position,speed}
    let closest
    const test=v=>{
      const hit=bumperImpact(attempt,v)
      if(hit?.speed>0&&(!closest||hit.speed>closest.speed)){
        closest=hit;closest.car=v
      }
    }
    cars.forEach(test)
    for(const parked of bays.cars)if(parked.body)test(parked)
    if(!closest)return
    damage.crash(closest.car,closest.speed,closest.point)
    return {hit:closest.speed}
  }
  function hitbox(id,spec,p,yaw){
    return ctx.vehicles.add({id,kind:'car',position:p,yaw,spec:chassis(spec)})
  }
  function add(spec,where,id){
    const p=V(where.x,where.y??ctx.terrain.height(where.x,where.z),where.z)
    const v={id,spec,p,yaw:where.yaw,view:0,speed:0,turn:0,mileage:0,impacts:0,settled:0,
      model:model(spec,style(spec))}
    v.body=hitbox(id,spec,p,v.yaw)
    cars.push(v)
    driveMotor(ctx,v,0,null,surface)
    return v
  }
  function removeModel(v){
    ctx.stage.remove(v.model)
    v.model.userData.dispose()
  }
  function replace(v,spec,p,colour){
    v.p.copy(p);v.yaw=p.yaw??v.yaw
    delete v.damage
    if(v.spec!==spec){
      removeModel(v)
      v.body.remove()
      v.body=hitbox(v.id,spec,v.p,v.yaw)
      v.mount=null
      v.spec=spec;v.model=model(spec,colour)
    }else v.model.userData.pigment(colour)
    v.speed=v.turn=v.settled=v.view=v.mileage=v.impacts=0
    v.motor=v.radar=null;v.boost=v.brake=v.horn=v.rear=false
    v.body.update({position:v.p,yaw:v.yaw,speed:0})
    v.model.userData.pose()
    appearance(v)
    driveMotor(ctx,v,0,null,surface)
  }

  for(const {id,kind,fleet:key,...p} of ctx.vehicles.placements){
    if(kind==='car'){
      const car=add(key===utility.id?runabout:fleet.find(v=>v.id===key),p,'ride-'+id)
      car.mapEntry=true
    }
  }

  function clearWaypoint(){
    const mark=ctx.navigation.waypoint
    if(waypoint&&mark?.x===waypoint.x&&mark?.z===waypoint.z)ctx.navigation.clear()
    waypoint=null
  }
  function call(){
    if(!ctx.available)return ctx.notify(msg('busy'))
    const player=ctx.player
    if(ctx.terrain.inside(player.x,player.z))return ctx.notify(msg('stepOutside'))
    const spec=selected(),spot=deliverySpot(ctx,spec,called,bays,cover)
    if(!spot)return ctx.notify(msg('noParking'))
    if(called)replace(called,spec,spot,style(spec))
    else called=add(spec,spot,'delivery')
    calledAt=ctx.time
    bays.refresh(true)
    if(called.p.distanceTo(player)>4.35){
      waypoint={x:called.p.x,y:called.p.y,z:called.p.z,name:spec.title}
      ctx.navigation.mark(waypoint,{route:false})
    }else clearWaypoint()
    ctx.sound('select')
    ctx.notify(msg(ctx.touch?'arrivalTouch':'arrivalKey',{car:spec.title}))
  }

  function enter({car,parked}){
    const player=ctx.player
    if(parked){
      if(!bays.borrow(parked))return false
      const {spec,yaw,p,paint,seed}=parked
      car=borrowed.length<3?null:borrowed.find(v=>!v.speed&&v.p.distanceToSquared(p)>92**2)
      const spot={x:p.x,y:p.y,z:p.z,yaw}
      if(car){
        bays.returnBay(car.bay)
        replace(car,spec,spot,paint.getHex())
      }else{
        car=add(spec,spot,'borrowed-'+borrowed.length)
        car.model.userData.pigment(paint.getHex())
        borrowed.push(car)
      }
      car.bay=parked.slot.key
      if(parked.damage){
        car.damage=parked.damage
        delete parked.damage
      }
      appearance(car)
      car.model.userData.state.fleet.value.x=kit.registration(spec,seed)
      bays.refresh(true)
    }else if(!car||car.damage?.power===0||!cars.includes(car)||car.p.distanceTo(player)>(car===called?5.38:4.37))return false
    active=car
    active.model.visible=true
    active.startDistance=active.mileage
    active.impacts=active.trafficHits=0
    active.bumped=active.lastHit=-Infinity
    active.view=0;active.rear=false;active.lastLook=ctx.time
    recent=null
    if(active===called)calledAt=-Infinity
    clearWaypoint()
    bays.begin(active)
    ctx.avatar.settle()
    const rig=car.model.userData,seat=rig.seat
    car.queuedView=0
    if(rig.driverDoor){
      car.speed=0
      car.body.update({position:car.p,yaw:car.yaw,speed:0})
    }
    const door=rig.driverDoor&&((angle,side,frame)=>{
      rig.driverDoor(angle,side)
      rig.crossing=frame
    })
    const mount=car.mount??={...driverOutfit(seat.userData.rider),position:car.p,
      transition:door?doorCrossing(car.spec,door):undefined}
    Object.assign(mount,{speed:0,interior:false,visible:true})
    car.rider=ctx.avatar.seat(seat,mount)
    ctx.avatar.pose({position:car.p,face:car.yaw,yaw:car.yaw,pitch:-.23,visible:true,headVisible:true})
    ctx.camera.cut()
    ctx.sound('door')
    ctx.notify(ctx.touch?msg('enteredTouch',{car:car.spec.title}):
      msg('enteredKey',{car:car.spec.title}))
  }

  function exit(reason){
    const car=active
    if(!car)return
    const normal=reason==='leave'
    const foot=normal&&dismount(ctx,car,cover)
    if(normal&&!foot){
      ctx.notify(msg('exitBlocked'))
      return false
    }
    active=null
    car.horn=car.rear=false
    car.model.userData.interior(false)
    mirrors.release()
    ctx.avatar.unseat()
    car.rider=null
    ctx.avatar.settle()
    ctx.avatar.pose({position:foot||car.p,visible:true,headVisible:true,pitch:-.19,invulnerableFor:.48})
    car.speed=normal&&car.damage?.power!==0?car.speed*.29:0
    car.body.update({speed:car.speed})
    if(normal){
      recent={car,foot,until:ctx.time+5.81}
      const distance=record.complete(car)
      if(distance)ctx.events.emit('travel.ride',{mode:'drive',metres:distance})
      ctx.notify(distance?msg('exitedDistance',{car:car.spec.title,distance}):msg('exited',{car:car.spec.title}))
      ctx.sound('exit')
    }else delete car.startDistance
    ctx.camera.cut()
  }

  function near(){
    if(ctx.focus.owns&&active)return {text:msg('dismount'),fn:()=>ctx.focus.end()}
    if(!ctx.available)return
    const p=ctx.player
    if(called&&called.damage?.power!==0&&ctx.time-calledAt<22&&called.p.distanceTo(p)<5.36&&Math.abs(p.y-called.p.y)<3.2){
      return {text:msg('drive',{car:called.spec.title}),priority:12,fn:()=>ctx.focus.start({car:called})}
    }
    if(recent&&recent.car.damage?.power!==0&&ctx.time<recent.until&&recent.foot.distanceTo(p)<.94&&recent.car.p.distanceTo(p)<3.96){
      return {text:msg('drive',{car:recent.car.spec.title}),fn:()=>ctx.focus.start({car:recent.car})}
    }
    let closest=4.35,car
    for(const v of cars){
      if(v.damage?.power===0)continue
      const distance=v.p.distanceTo(p)
      if(distance<closest&&Math.abs(p.y-v.p.y)<1.45){car=v;closest=distance}
    }
    const parked=bays.nearest(closest)
    if(parked)return {text:msg('drive',{car:parked.spec.title}),fn:()=>ctx.focus.start({parked})}
    if(car)return {text:msg('drive',{car:car.spec.title}),fn:()=>ctx.focus.start({car})}
    if(called&&called.damage?.power!==0&&waypoint&&ctx.time-calledAt<10&&Math.abs(p.y-called.p.y)<2.1){
      const dx=called.p.x-p.x,dz=called.p.z-p.z,d=Math.hypot(dx,dz)
      if(d<17.32&&dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)>.894*d){
        const text=msg('approach',{car:called.spec.title,distance:msg.number(d,{minimumFractionDigits:1,maximumFractionDigits:1})})
        return {text,fn:()=>ctx.notify(text)}
      }
    }
  }

  function setView(car,view){
    car.view=view
    car.lastLook=ctx.time
    ctx.avatar.pose({yaw:car.yaw,pitch:[-.217,-.143,-.09][car.view]})
    ctx.camera.cut()
    ctx.notify(viewNames(car.spec)[car.view])
  }
  function view(){
    const car=active
    if(!car)return
    const boarding=car.rider.crossing
    const next=((boarding?car.queuedView:car.view)+1)%viewNames(car.spec).length
    if(boarding)car.queuedView=next
    else setView(car,next)
  }
  function afterPose(dt){
    if(dt<=0||!active?.queuedView||active.rider.crossing)return
    setView(active,active.queuedView)
    active.queuedView=0
  }
  function tick(dt){
    const player=ctx.player
    paint.update?.()
    bays.refresh()
    damage.step(dt)
    for(const car of cars){
      appearance(car)
      if(car.damage?.power===0){
        car.speed=0
        car.body.update({speed:0})
        if(car.mount)car.mount.speed=0
      }
      car.model.visible=active===car||car.p.distanceToSquared(player)<300**2
      if(car!==active&&car.model.visible)driveMotor(ctx,car,dt,null,surface,crash)
      if(!shadows||!car.model.visible)continue
      const distance=car.p.distanceToSquared(player)
      if(distance>133**2)continue
      const p=car.p,sx=Math.sin(car.yaw),cz=Math.cos(car.yaw)
      const f=car.contactPlane??={civicY:(x,z)=>ctx.terrain.ground(x,z,p.y+.48)}
      shadows.put({model:car.spec,p,rx:cz,rz:sx,brake:car.brake,
        roll:car.model.rotation.z,pitch:car.model.rotation.x,f},distance)
    }
    if(shadows){
      for(const car of bays.cars.slice(0,Math.max(0,112-cars.length)))shadows.put(car,car.p.distanceToSquared(player),true)
      shadows.finish()
    }
    bays.refresh()
  }
  function roadPlan(){
    const guidance=ctx.navigation.plan
    return guidance?.mode==='road'?guidance:undefined
  }
  function guide(){
    const next=roadPlan()?.next
    if(!next)return ''
    const direction=next.stop?'nextStop':next.turn>.4?'nextRight':next.turn<-.4?'nextLeft':'nextStraight'
    return msg('nextTurn',{direction:msg(direction),name:next.name,metres:Math.round(next.distance)})
  }
  function dashboard(p){
    const plan=roadPlan()
    return {roads:ctx.roads.paths,route:plan?.points,next:plan?.next,
      location:ctx.roads.nearest(p.x,p.z,24)?.name,weather:ctx.weather().local}
  }
  function update(dt,input){
    const v=active
    if(!v)return
    const has=key=>input.keys.has(key)||input.taps.has(key)
    if(input.taps.has('KeyF'))view()
    if(v.rider.crossing){tick(dt);return}
    if(input.dx||input.dy)v.lastLook=ctx.time
    v.horn=has('KeyJ')||has('Mouse0')
    v.rear=(has('KeyK')||has('Mouse2'))
    const metres=driveMotor(ctx,v,dt,{
      x:+has('KeyD')-has('KeyA')+(input.mx??0),z:+has('KeyW')-has('KeyS')+(input.mz??0),
      boost:has('ShiftLeft')||has('ShiftRight'),brake:has('Space'),handbrake:has('KeyQ')||has('KeyB'),dashboard
    },surface,crash)
    if(metres>0)ctx.events.emit('travel.distance',{mode:'drive',metres})
    bays.evaluate(v,dt)
    Object.assign(v.mount,{speed:v.speed,interior:!!v.view&&!v.rear,visible:v.model.visible})
    tick(dt)
  }

  const studio=()=>showroom??=garageStudio(ctx.render,kit,style)
  const menus=[{id:'motors',order:40,label:msg('garage'),shortcut:{code:'Digit8',shift:true},mount(el,menu){
    const car=fleet.includes(active?.spec)?active.spec:selected()
    const where=active?{x:active.p.x,y:active.p.y,z:active.p.z,yaw:active.yaw}:
      deliverySpot(ctx,car,called,bays,cover)??ctx.player
    return carLibrary(el,menu,fleet,{
      selected:car,paint:style,canCall:ctx.available,inspect:el=>studio().inspect(el,where,active?.model),
      confirm(spec,colour,summon){
        record.select(spec,colour)
        if(summon)call()
        else ctx.notify(msg(ctx.touch?'favoriteTouch':'favoriteKey',{car:spec.title}))
      }
    })
  }}]
  const dispatchCard={group:'vehicle-delivery',touch:true,code:'Digit8',label:msg('favoriteCar'),order:30,run:call,menu:'motors',menuLabel:msg('chooseCar'),
    get detail(){return selected().title},get image(){return studio().photo(selected())}
  }

  function roadSound(){
      const v=active
      if(!v)return
      const motor=v.motor,weather=ctx.weather()
      return {kind:'car',id:v.id,model:v.spec.id,category:v.spec.category,ev:v.spec.ev,speed:v.speed,turn:v.turn,
        brake:v.brake,view:v.view,horn:v.horn,wet:weather.wet,rain:v.model.userData.rainLevel,cover:cover(v.p),
        rpm:motor?.rpm,load:motor?.load,squeal:motor?.squeal,shift:motor?.shift,radar:v.radar}
    }

  return {
    near,enter,exit,update,afterPose,contact,menus:()=>menus,actions:()=>ctx.available?[dispatchCard]:[],preferences:['follow'],
    roadTravel:true,layout:'road-car',
    get view(){return active?view:undefined},
    get directPointer(){return !!active},
    idle:tick,background:tick,
    get platform(){
      if(active&&!active.rider.crossing)return {role:'ride',eyeHeight:active.spec.height+.22,speed:active.speed}
    },
    suspend(){
      active.speed=active.turn=active.mount.speed=0
      active.horn=active.rear=active.boost=false
      active.body.update({speed:0})
    },
    eye:(camera,dt)=>active&&eye(camera,dt,active),
    composite(frame){
      if(!active)return
      const camera=ctx.camera.view
      mirrors(frame,active,camera,ctx.time)
    },
    afterComposite:frame=>glass(frame,active,ctx.camera.view,ctx.time),
    draw:(c,w,h)=>active&&drivingHUD(c,w,h,active,bays,ctx.touch,guide()),
    ambientDraw:(c,w,h,claim)=>parkedLabels(c,w,h,ctx,cars,claim),
    get keys(){
      if(active?.rider?.crossing)return msg('boarding')
      if(active?.rear)return msg('rearRelease')
      return msg('controls')
    },
    get buttons(){
      if(!active)return {}
      return {KeyE:msg('dismount'),KeyJ:msg('horn'),
        KeyK:msg('rearView'),KeyQ:msg('handbrake'),
        ShiftLeft:msg('boost'),Space:msg('brake'),KeyW:msg('throttle')}
    },
    get destinations(){
      return cars.filter(v=>v.mapEntry).flatMap(v=>{
        const p=dismount(ctx,v,cover)??v.body.dismount()
        return p?[{x:p.x,y:p.y,z:p.z,id:v.id,name:v.spec.title,
          yaw:Math.atan2(v.p.x-p.x,p.z-v.p.z),pitch:-.21,label:msg('parkingEntry')}]:[]
      }).concat(pins??=parkingPins(art?.gates?.()))
    },
    get body(){
      if(!active)return
      const {p:position,spec,speed,yaw,model}=active
      const beam=spec.headX!=null?[-spec.headZ,spec.headX,spec.headY,spec.category==='sports'?3.58:3.17]:[2.201,.724,.892,3.16]
      const reverse=active.motor?.reverse||model.userData.reverseHold>0?(spec.reverse??[spec.tailX,spec.tailY,spec.tailZ]):null
      return {position,yaw,speed,width:spec.width,length:spec.length,kind:'car',beam,reverse,
        yawRate:active.motor?.yawRate,slip:active.motor?.slip,rearZ:spec.rearZ}
    },
    get firstPerson(){return !!active?.view||!!active?.rear},
    roadSound,audio:motionAudio(ctx,roadSound,drivingVoice),
    summary:()=>record.record.trips.metres?msg('tripDistance',{metres:record.record.trips.metres}):'',
    record:()=>structuredClone(record.record),
    status(){
      if(!active)return ''
      const speed=Math.round(Math.abs(active.speed)*3.6)
      const view=active.rear?msg('rearView'):viewNames(active.spec)[active.view]
      return [msg('roadStatus',{speed,view:active.rider.crossing?msg('boarding'):view}),guide()].filter(Boolean).join(' · ')
    },
    get state(){
      return {active:active?.spec.id??null,view:active?.view??null,speed:active?.speed??null,
        yaw:active?.yaw??null,yawRate:active?.motor?.yawRate??0,
        mileage:active?active.mileage-active.startDistance:0,
        impacts:active?.impacts??0,trafficHits:active?.trafficHits??0,damage:active?.damage?.phase??null,
        selected:selected().id,metres:record.record.trips.metres,count:fleet.length}
    },
    reset(){recent=null;clearWaypoint()},
    dispose(){
      damage.dispose()
      bays.dispose()
      for(const v of cars){v.body.remove();removeModel(v)}
      mirrors.dispose();glass.dispose();shadows?.dispose();showroom?.dispose()
      kit.signs.dispose()
    }
  }
}

export {cues} from './cues.js'
