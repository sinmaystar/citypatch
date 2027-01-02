import {parkedBoxes} from './volumes.js'
import {t as msg} from './messages.js'
import * as T from 'three'
import {V,clamp,dir,ease,dist,delta,bearing,rnd} from '../../src/engine/math.js'
import {makeFalcon} from './models/falcon.js'
import {makeInterceptor} from './models/interceptor.js'
import {crossCoaming,pilotPose} from './mounted-pose.js'
import {pilotGear} from './rig.js'
import {airbase} from './base.js'
import {pilotView} from './camera.js'
import {margin,roofLine,landingSpot,fieldStep,liftOff} from './landing.js'
import {avionics} from './avionics.js'
import {gearShadow} from './gear-shadow.js'
import {Squadron} from './squadron.js'
import {flightHUD} from './hud.js'
import {flightAudio} from './audio.js'
import {airDebris} from './skyburst.js'

const variants={runway:0,interceptor:1,vtol:2}
const approach=(a,b,s)=>a+clamp(b-a,-s,s)
const seconds=n=>msg.number(n,{minimumFractionDigits:1,maximumFractionDigits:1})
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)

function makeState(ctx,base,{x,y,z,model:airframe,name}){
 const variant=variants[airframe],home=V(x,y,z),homeYaw=base.yaw
 const model=ctx.stage.add(variant===1?makeInterceptor(0):makeFalcon(variant===2?1:0))
 const boxes=parkedBoxes(home,homeYaw).map(row=>ctx.physics.block(...row))
 const plane={model,p:home.clone(),name,home,variant,boxes,homeYaw}
 plane.updateGearShadow=gearShadow(ctx.stage,plane,base)
 return plane
}

function solid(v,on){
 v.collider?.remove()
 v.collider=null
 for(const b of v.boxes)b.setEnabled(on)
}

function park(v){
 v.field=false;v.pad=null;v.p.copy(v.home)
 Object.assign(v,{yaw:v.homeYaw,bank:0,tilt:0,speed:0,turn:0,gear:1,throttle:0,canopy:1,
   mode:'park',boost:false,compression:0,missiles:4,age:0,planeTimer:0,returning:null,nextRoof:0})
 solid(v,true)
}

function pose(v,t,dt){
 v.model.position.copy(v.p);v.model.position.y-=v.compression||0
 v.model.rotation.set(v.tilt,-v.yaw,-v.bank,'YXZ')
 v.model.userData.pose({t,dt,mode:v.mode,compression:v.compression,speed:v.speed,throttle:v.throttle,gear:v.gear,bank:v.bank,pitch:v.tilt*1.65,boost:v.boost,missiles:v.missiles,canopy:v.canopy})
 v.updateGearShadow(dt)
}
export function create(ctx){
 const wing=new Flight(ctx)
 return {
   get directPointer(){return ctx.focus.owns},
   near:()=>wing.near(),
   enter:payload=>wing.enter(payload),
   exit:reason=>wing.exit(reason),
   update:(dt,input)=>wing.update(dt,input),
   idle:dt=>wing.advance(dt),
   eye:(camera,dt)=>wing.eye(camera,dt),
   audio:playing=>wing.audio(playing,wing.active,wing.nose),
   draw:(c,w,h)=>flightHUD(ctx,wing,wing.active,c,w,h),
   view:()=>wing.view(),
   reset:()=>wing.reset(),
   afterPose:()=>wing.gear?.update(wing.active&&(!wing.transfer||wing.transfer.boarding.progress>.799)),
   dispose:()=>{wing.gear?.dispose();wing.sound.dispose()},
   get buttons(){return wing.buttons()},
   get keys(){return wing.keys()},
   status:()=>wing.status(),
   at:p=>wing.base.onDeck(p)?wing.base.name:undefined,
   location:()=>wing.base.onDeck(ctx.player)?wing.base.name:undefined,
   launch:()=>[{id:'sortie',label:msg('sortie'),run:()=>ctx.focus.start({slot:0,direct:true})}],
   actions:()=>ctx.available&&ctx.config.dispatch&&wing.pickup?
     [{group:'vehicle-delivery',touch:true,code:'KeyY',order:6,label:msg('dispatch'),detail:msg('dispatchSpot'),image:ctx.assets.dispatch,run:()=>wing.call()}]:[],
   destinations:ctx.sites.map(row=>({...row,id:'plugin-flight-'+row.id,y:row.y??wing.base.y,label:row.label??row.name})),
   atlas:{get markers(){
     return wing.planes.filter(v=>v!==wing.active).map(({p})=>({x:p.x,z:p.z,radius:2.6,color:'#ffe09b',outline:'#071e2a'}))
   }},
   describe:row=>row.plugin==='flight'?{kind:'airfield'}:null,
   record:()=>({...wing.progress}),
   summary:()=>wing.progress.kills||wing.progress.sorties?wing.summary():'',
   collection:parent=>wing.collection(parent),
   guide:parent=>wing.guide(parent),
   navigation:false,
   travel:false,
   get body(){const v=wing.active;return v&&{position:v.p,kind:'plane',speed:v.speed,yaw:v.yaw,width:9,length:13}},
   get state(){return wing.state()}
 }
}

class Flight{
 constructor(ctx){
  this.ctx=ctx
  this.instruments=avionics(ctx)
  this.base=airbase(ctx)
  this.planes=ctx.config.home.map(home=>makeState(ctx,this.base,home))
  this.pickup=this.planes.find(v=>v.variant===2)
  this.debris=airDebris(ctx,this.planes)
  this.progress={kills:0,sorties:0,bestSeconds:null,paidKills:0,...ctx.save.read()}
  this.riderTarget=new T.Object3D()
  this.sound=flightAudio(ctx,()=>({cabin:this.nose,warm:this.battle.gunTemp}))
  this.audio=this.sound.update
  this.battle=new Squadron(ctx,this.progress,{
    hint:(...args)=>this.hint(...args),sound:this.sound,
    shake:value=>{this.shake=value},
    debris:this.debris
  })
  ctx.events.on('effects.skyburst',({position})=>{
    if(!this.active||this.battle.armed)this.debris.burst(V().copy(position))
  })
  ctx.events.on('aircraft.telemetry',()=>this.active&&({
    position:{...this.active.p},yaw:this.active.yaw,mode:this.active.mode,armed:this.battle.armed
  }))
  this.reset()
 }

 reset(){
  this.nose=false
  this.instruments(null)
  this.gear?.update(false)
  this.active=this.transfer=this.switching=null
  this.shake=this.until=this.low=this.boundary=0
  this.battle.reset()
  for(const v of this.planes){park(v);pose(v,this.ctx.time,0)}
 }

 near(){
  const ctx=this.ctx,v=this.active
  if(v)return {
   text:v.mode==='landing'?msg('verticalLanding'):v.mode==='park'?msg('leavePlane'):v.mode==='home'?msg('takeControl'):msg('autopilot'),
   fn:()=>{
    if(v.mode==='park')return ctx.focus.end()
    if(v.mode==='home'){
     if(v.p.y<v.home.y+7.5){this.hint(msg(this.base.carrier?'handoffBlocked':'baseHandoffBlocked'),.95);return}
     v.mode='fly';v.returning=null;this.pitch=0;ctx.avatar.pose({pitch:0});this.hint(msg('manualControl'))
    }else if(v.mode==='fly')this.return(v)
    else this.hint(v.mode==='landing'?msg('exitAfterLanding'):msg('returnAfterTakeoff'))
   }
  }
  if(!ctx.available)return null
  const slot=this.planes.findIndex(v=>v.mode==='park'&&v.p.distanceTo(ctx.player)<6.5)
  if(slot<0)return null
  return {text:msg('board',{plane:this.planes[slot].name}),priority:24,fn:()=>ctx.focus.start({slot})}
 }

 enter({slot,direct=false}={}){
  const v=this.planes[slot]
  if(!v||v.mode!=='park')return false
  this.battle.reset()
  this.board(v,direct)
 }

 board(v,direct){
  const ctx=this.ctx,seat=v.model.userData.seat
  this.switching=this.transfer=null
  const previous=this.active
  if(previous)ctx.avatar.unseat()
  if(!direct){
   const p=V().copy(ctx.player),camera=ctx.camera.view
   const local=seat.worldToLocal(p),eye=camera.position.clone().sub(v.p)
   const boarding={local,face:delta(ctx.player.face,v.yaw),progress:0}
   this.transfer={boarding,angle:Math.atan2(eye.z,eye.x),eye,lens:camera.quaternion.clone(),age:0,launch:false}
   this.sound('jump')
  }
  const waypoint=ctx.navigation.waypoint?.id
  if(waypoint==='flight-pickup'||ctx.sites.some(site=>waypoint==='plugin-flight-'+site.id))ctx.navigation.clear()
  this.active=v
  this.gear??=pilotGear(ctx.avatar)
  this.mount=pilotPose(seat.userData.controls,v.p,this.transfer?.boarding,this.gear.outfit)
  ctx.avatar.settle()
  ctx.avatar.seat(seat,this.mount)
  ctx.avatar.pose({position:v.p,yaw:v.yaw,face:v.yaw,pitch:0,visible:true})
  this.yaw=v.yaw;this.pitch=0;this.lastLook=ctx.time
  this.nose=false;this.message='';this.until=0
  ctx.stage.refresh()
  this.sound('door')
 }

 cycle(){
  const ctx=this.ctx,old=this.active
  const ix=this.planes.indexOf(old)
  for(let i=1;i<this.planes.length;i++){
   const v=this.planes[(ix+i)%this.planes.length]
   if(v.mode!=='park')continue
   const camera=ctx.camera.view,eye=camera.position.clone(),lens=camera.quaternion.clone()
   const orbit=!this.nose
   this.instruments(null);this.board(v,true)
   this.nose=!orbit
   if(orbit)this.switching={eye,lens,start:ctx.time}
   this.hint(msg(['runwayType','interceptorType','vtolType'][v.variant],{plane:v.name}),1.25)
   return
  }
  this.hint(msg('othersReturning'))
 }

 exit(reason){
  const ctx=this.ctx,v=this.active
  if(!v)return
  const airborne=reason==='eject'&&v.mode==='fly'
  const normal=reason==='leave'||airborne
  if(normal&&!airborne&&v.mode!=='park')return false
  const foot=normal&&v.collider?.dismount()
  if(normal&&v.collider&&!foot){
   this.hint(msg('exitBlocked'))
   return false
  }
  this.instruments(null)
  this.transfer=this.switching=null
  v.canopy=1;v.openUntil=ctx.time+.43
  this.mount.boarding=null
  this.active=null
  this.gear?.update(false)
  ctx.avatar.unseat()
  if(normal){
   const position=v.p.clone(),velocity=V()
   let yaw=v.yaw
   if(airborne){
    position.y+=4
    velocity.copy(dir(v.yaw)).multiplyScalar(7);velocity.y=7
    this.return(v);this.sound('wing')
    ctx.notify(ctx.touch?msg('ejectedTouch'):msg('ejectedKeys'))
   }else{
    if(foot){
     position.copy(foot)
     yaw=bearing(foot,v.p)
    }else{
     position.addScaledVector(this.base.aft,-1.6).addScaledVector(dir(v.homeYaw+Math.PI/2),5.35)
     yaw=v.homeYaw-1.4932036732051034
    }
    this.sound('exit')
    ctx.notify(v.field?msg(ctx.touch?'parkedFieldTouch':'parkedField'):ctx.touch?msg('returnCityTouch'):msg('returnCityKeys'))
   }
   ctx.events.emit('player.restored')
   ctx.avatar.pose({position,velocity,yaw,face:yaw,pitch:airborne?-.44:-.12,airborne,invulnerableFor:1.25})
  }else if(v.mode!=='park')this.return(v)
  this.nose=false
  this.battle.reset()
 }

 hint(text,seconds=1.65){this.message=text;this.until=this.ctx.time+seconds}

 call(){
  const ctx=this.ctx,v=this.pickup
  if(!ctx.available||!v)return
  if(v.mode!=='park'&&v.mode!=='home')return ctx.notify(msg('inMission'))
  const player=ctx.player,p=V().copy(player)
  const candidate=p.clone().addScaledVector(dir(player.yaw),13)
  const pad=landingSpot(ctx,this.base,candidate,player.yaw,165,true)
  if(!pad)return ctx.notify(msg('needOpenGround'))
  if(pad.distanceTo(p)<7.3)return ctx.notify(msg('faceOpenGround'))
  Object.assign(v,{mode:'landing',field:true,canopy:0,gear:1,bank:0,tilt:0,compression:0,speed:0,
    yaw:player.yaw,planeTimer:0,returning:null})
  solid(v,false)
  v.p.copy(pad);v.p.y+=39
  v.pad={start:v.p.clone(),end:pad,time:3.18}
  ctx.navigation.mark({...pad,id:'flight-pickup',name:msg('pickup',{plane:v.name})},{route:false})
  this.sound('select')
  ctx.notify(msg('pickupLanding',{plane:v.name}))
 }

 landInField(v){
  const ctx=this.ctx
  const end=landingSpot(ctx,this.base,v.p.clone().addScaledVector(dir(v.yaw),Math.min(72,v.speed*.67)),v.yaw)
  if(!end)return this.hint(msg('alternateLanding'))
  this.battle.reset();this.nose=false;this.instruments(null)
  v.mode='landing';v.planeTimer=0;v.field=true;v.boost=false
  v.pad={start:v.p.clone(),end,time:2.82+Math.min(12,Math.abs(v.p.y-end.y)/42)+dist(v.p,end)/32}
  this.hint(msg('foundLandingSpot'),v.pad.time)
 }

 // Align with the main runway over water. The two VTOL parking spots
 // use independent vertical approaches to stay clear of the carrier island.
 return(v){
  const base=this.base
  v.mode='home';v.boost=false;v.planeTimer=0
  v.field=false
  const d=dist(v.p,v.home)
  if(d>780){
    const y=Math.max(v.p.y,445)
    const b=v.p.clone().addScaledVector(dir(v.yaw),Math.min(80,d*.05));b.y=y
    const c=base.point(516,y-base.y,0),end=base.point(365,84.5,0)
    const path=new T.CubicBezierCurve3(v.p.clone(),b,c,end)
    v.returning={long:true,path,time:Math.max(7,path.getLength()/203)}
    if(this.active===v){this.battle.reset();this.hint(msg('returningHandoff'),2.5)}
    return
  }
  const a=v.p.clone(),b=a.clone().addScaledVector(dir(v.yaw),Math.min(46,d*.42+10))
  const c=v.home.clone().addScaledVector(base.aft,42)
  const cross=base.crosswise(v.p)-base.crosswise(v.home)
  if(d<60||Math.abs(cross)<29)c.addScaledVector(dir(base.yaw+Math.PI/2),38)
  const path=new T.CubicBezierCurve3(a,b,c,v.home.clone())
  v.returning={path,time:clamp(path.getLength()/38,3.1,13),base:a.y}
  if(!v.variant){
    const side=cross>0?1:-1,radius=44
    const stand=base.lengthwise(v.home),axis=base.crosswise(v.home)
    const deck=base.y,gate=base.point(stand+62+radius,-deck,axis+side*radius)
    a.y=b.y=0
    const near=base.point(stand+62+radius,-deck,axis+side*(radius+49))
    const route=new T.CurvePath()
    route.add(new T.CubicBezierCurve3(a,b,near,gate))
    route.add(new T.CubicBezierCurve3(gate,base.point(stand+62+radius,-deck,axis+side*radius*(1-.5523)),base.point(stand+62+radius*.5523,-deck,axis),base.point(stand+62,-deck,axis)))
    const length=route.getLength()
    const speed=clamp(length/7.6,35,66)
    const duration=(length+Math.min(65,length*.35)*(speed/27-1)*.5)/speed
    v.returning={route,time:duration,base:v.p.y,passed:false}
  }
  if(this.active===v){this.battle.reset();this.hint(msg('returning'),2.4);this.sound('select')}
 }
 land(v,dt){
  const ctx=this.ctx,l=v.returning,t=v.planeTimer+=dt
  const {time,route,base}=l
  const speed=27,flare=46/speed,run=32/speed,age=t-time
  const ratio=Math.min(1,t/time)
  const endSpeed=speed*time/route.getLength()
  const u=ratio+(1-endSpeed)*ratio*ratio*(1-ratio)
  const point=route.getPoint(u)
  const slide=clamp(age-flare,0,run)
  const approach=clamp(age/flare,0,1)
  point.addScaledVector(this.base.aft,-approach*46-speed*slide*(1-.5*slide/run))
  const target=age<0?bearing(v.p,point):v.homeYaw
  const error=delta(v.yaw,target)
  v.yaw+=clamp(error,-dt*2.1,dt*2.1)
  v.bank=ease(v.bank,clamp(error*1.8,-.8,.8)*(1-smooth(age,-.4,.12)),6.4,dt)
  const cruise=base+(Math.max(39,base)-base)*smooth(t,0,1.45)
  const glide=v.home.y+11.5
  point.y=cruise+(glide-cruise)*smooth(ratio,.46,1)-11.5*(1-(1-approach)**1.27)
  const rolling=age>=flare
  const pitch=age<=0?clamp((point.y-v.p.y)*.007/dt,-.17,.22):-.065+.137*smooth(approach,.27,.91)
  v.tilt=ease(v.tilt,rolling?0:pitch,rolling?14:6,dt)
  v.gear=Math.min(1,v.gear+(age>-.88?dt*.83:0))
  v.speed=rolling?speed*(1-slide/run):ease(v.speed,dist(point,v.p)/dt,10,dt)
  v.p.copy(point)
  if(age<0)this.clearance(v,dt,false)
  if(rolling&&!l.passed){
    l.passed=true
    if(this.active===v){this.sound('touchdown');this.shake=.081;this.hint(msg('touchdown'),.95)}
    for(const s of [-1,1]){
     for(let i=0;i<7;i++)ctx.stage.plume(v.p.clone().add(V(1.16,.13,s*1.11)),V(rnd(1.7,4.16),rnd(.41,1.24),s*rnd(.36,1.75)),0xc4cada,rnd(.42,.74),rnd(.56,1.13),0,.41)
    }
  }
  v.compression=.086*Math.sin(slide*15)*Math.exp(-slide*5)
  if(age>=flare+run)this.parked(v)
 }
 parked(v){
  park(v)
  if(this.active===v){
   v.canopy=0
   if(v.variant)this.sound('land')
   this.hint(msg('returned'))
  }
 }
 approach(v,dt){
  if(v.returning.long){
   const {path,time}=v.returning,u=Math.min(1,(v.planeTimer+=dt)/time)
   const next=path.getPointAt(u),vel=next.clone().sub(v.p)
   const dest=Math.atan2(vel.x,-vel.z)
   v.yaw+=clamp(delta(v.yaw,dest),-2.8*dt,2.8*dt)
   v.tilt=ease(v.tilt,clamp(Math.atan2(vel.y,Math.hypot(vel.x,vel.z)),-.32,.35),5,dt)
   v.bank=ease(v.bank,0,4,dt);v.speed=ease(v.speed,vel.length()/dt,7,dt)
   v.p.copy(next);this.clearance(v,dt,false)
   if(u>=1)this.return(v)
   return
  }
  if(v.returning.route)return this.land(v,dt)
  const {path,time,base}=v.returning,age=v.planeTimer+=dt,t=Math.min(1,age/time)
  const u=t<.8?t*10/9:1-(1-t)**2/.36
  const point=path.getPointAt(u),step=point.clone().sub(v.p);step.y=0
  const dirYaw=step.lengthSq()>.000001?Math.atan2(step.x,-step.z):v.homeYaw
  const yawDiff=delta(v.yaw,dirYaw)
  v.yaw+=clamp(yawDiff,-dt*2.7,dt*2.7)
  v.bank=ease(v.bank,clamp(yawDiff*1.8,-.68,.68)*(1-smooth(t,.83,.99)),5,dt)
  const climb=base+(Math.max(39,base)-base)*smooth(age,0,1.3)
  const altitude=climb+(v.home.y+11.5-climb)*smooth(t,.6,1)-11.5*smooth(age-time,0,1.62)
  v.tilt=ease(v.tilt,clamp((altitude-v.p.y)/Math.max(dt,.001)*.008+.035,-.22,.3),6,dt)
  v.speed=ease(v.speed,step.length()/Math.max(.001,dt),7,dt)
  v.p.copy(point);v.p.y=altitude
  if(age<time)this.clearance(v,dt,false)
  v.gear=approach(v.gear,t>.83?1:0,dt*1.3)
  if(age>=time+1.62)this.parked(v)
 }
 clearance(v,dt,pilot){
  const ctx=this.ctx,p=v.p
  // Rise gradually in advance of roof lines and trees. Guard the tips
  // as well as the fuselage against a sudden bank over the cliffs.
  let floor=ctx.water.level(p.x,p.z)+6.8
  if(!ctx.config.flatApproach?.some(zone=>this.base.inside(zone,p.x,p.z))){
    if(!v.nextRoof||v.nextRoof<ctx.time||Math.abs(delta(v.roofYaw,v.yaw))>.045){
     v.floor=roofLine(ctx.terrain,p,v.yaw,v.speed);v.nextRoof=ctx.time+.064;v.roofYaw=v.yaw
    }
    floor=Math.max(floor,v.floor)
  }
  const ahead=dir(v.yaw),side=dir(v.yaw+Math.PI/2)
  for(let d=0;d<=26;d+=2.6)for(let j=-1;j<=1;j++){
   const x=p.x+ahead.x*d+side.x*j*4,z=p.z+ahead.z*d+side.z*j*4
   const y=ctx.terrain.ground(x,z,ctx.config.ceiling??200)
   floor=Math.max(floor,y+5.5+(y>0&&ctx.config.shoreClearance?.some(zone=>this.base.inside(zone,x,z))?3.8:0)-Math.max(0,d-5)*.34)
  }
  for(const h of ctx.config.approachHazards??[]){
   const r=dist(p,h)
   floor=Math.max(floor,h.y-Math.max(0,r-h.r)*.64)
  }
  const up=clamp((floor+2-p.y)*.25,0,1)
  if(p.y<floor+2&&pilot&&v.tilt<0){
   this.low=ctx.time+.66
   v.tilt=ease(v.tilt,.23*up,9,dt);this.pitch=Math.max(this.pitch,-.045)
  }
  p.y=Math.max(floor-2,p.y+Math.max(0,floor-p.y)*(1-Math.exp(-11*dt)))
 }
 depart(v,dt){
  if(v.field)return liftOff(v,dt,this.ctx.terrain.bounds)
  const age=v.planeTimer+=dt,apron=v.variant!==0
  const lift=smooth(age,apron?.13:.76,apron?1.87:2.29)
  v.gear=1-smooth(lift,.14,.88)
  v.tilt=.29*Math.sin(lift*Math.PI)
  v.p.y=v.home.y+lift*(apron?29:19)
  v.speed=(apron?31:36)*smooth(age,apron?.85:0,apron?2:1.58)
  v.p.addScaledVector(this.base.aft,-v.speed*dt)
  if(age>=(apron?2:2.29)){v.mode='fly';v.age=0;this.pitch=0;this.yaw=v.yaw}
 }
 steer(v,dt,x,z,boost,jump,seek){
  const ctx=this.ctx,p=v.p
  v.age+=dt
  const swift=v.variant===1
  const brake=z<-.15
  v.boost=boost&&!brake
  const long=!this.battle.armed
  const cruise=long?(swift?66:54):swift?31:27
  const target=v.boost?(long?(swift?265:215):swift?69:62):cruise+Math.max(z,0)*(long?64:18)+Math.min(z,0)*(long?cruise-16:14)
  v.speed=approach(v.speed,target,(long?v.boost?77:brake?81:49:v.boost?34:brake?30:19)*dt)
  const rate=(long?clamp(80/Math.max(1,v.speed),.51,1.37):swift?2.02:1.73)*(brake?1.29:v.boost?.75:1)
  this.yaw+=x*dt*rate
  this.pitch=clamp(this.pitch,-.64,.69)
  // Holding the missile key can help follow a fighter. A turn command
  // always has priority, including when the target passes behind us.
  const selected=seek&&!x&&this.battle.tracked(v)
  const follow=selected&&this.battle.canFollow(v,selected)?selected:null
  if(follow){
   const angle=bearing(p,follow.p)
   // Slow guidance follows ordinary targets. Against a banking leader
   // it helps trim aim but cannot make the turn for the player.
   const slew=follow.ace?(follow.second?.59:.84):rate
   this.yaw+=clamp(delta(this.yaw,angle),-dt*slew,dt*slew)
   this.pitch=ease(this.pitch,clamp(Math.atan2(follow.p.y-p.y,Math.max(4,dist(p,follow.p))),-.44,.5),3.8,dt)
  }else if(ctx.time-this.lastLook>.82)this.pitch=ease(this.pitch,0,2,dt)
  let desired=jump?.51:brake?-.32:this.pitch
  const bounds=ctx.terrain.bounds
  const radius=Math.min(118,v.speed/1.51)
  const buffer=Math.min(radius+18,(bounds.east-bounds.west)*.2,(bounds.south-bounds.north)*.2)
  if(margin(bounds,p)<buffer*(v.turnBack?1.4:1)){
    v.turnBack=true
    const center=ctx.config.airfieldCenter??{x:(bounds.east+bounds.west)/2,z:(bounds.north+bounds.south)/2}
    this.yaw=v.yaw+clamp(delta(v.yaw,bearing(p,center)),-1.05,1.05)
    this.boundary=ctx.time+.46
  }else v.turnBack=false
  const turnRate=v.turnBack?Math.max(1.51,v.speed/Math.max(1,buffer-12)):rate
  const diff=clamp(delta(v.yaw,this.yaw),-.72,.72)
  const turn=clamp(diff*7.5,-turnRate,turnRate)
  v.yaw+=turn*dt;this.yaw=v.yaw+clamp(delta(v.yaw,this.yaw),-.71,.71)
  v.bank=ease(v.bank,clamp(turn/rate,-1,1)*.97,5.4,dt)
  const ceiling=ctx.config.ceiling??1600
  if(p.y>ceiling-100)desired=Math.min(desired,(ceiling-p.y)*.072)
  v.tilt=ease(v.tilt,desired,5.1,dt)
  p.addScaledVector(dir(v.yaw,v.tilt),v.speed*dt)
  p.x=clamp(p.x,bounds.west,bounds.east);p.z=clamp(p.z,bounds.north,bounds.south)
  p.y=Math.min(ceiling+10,p.y)
  this.clearance(v,dt,true)
  v.gear=approach(v.gear,0,dt)
 }
 update(dt,input){
  const ctx=this.ctx,tap=k=>input.taps.has(k),held=k=>input.keys.has(k)||tap(k)
  let v=this.active
  if(!v)return
  const player=ctx.player
  if(Math.abs(delta(this.yaw,player.yaw))>1e-6||Math.abs(this.pitch-player.pitch)>1e-6)this.lastLook=ctx.time
  this.yaw=player.yaw;this.pitch=player.pitch
  if(v.mode==='park'&&!v.field&&!this.transfer&&tap('KeyR')){this.cycle();v=this.active}
  if(tap('KeyC')&&!this.transfer)this.view()
  if(ctx.config.patrol&&tap('KeyX')&&!['home','landing'].includes(v.mode))this.battle.toggle(v)
  const x=+held('KeyD')-held('KeyA')+(input.mx||0),z=+held('KeyW')-held('KeyS')+(input.mz||0)
  const boost=held('ShiftLeft')||held('ShiftRight'),jump=held('Space')
  let power=z>.2||jump||tap('KeyW')||boost
  if(this.transfer){
   const a=this.transfer
   a.launch||=power
   a.boarding.progress=clamp((a.age+=dt)/.94,0,1)
   power=false
   if(a.boarding.progress>=1){
    this.transfer=null;this.mount.boarding=null;power=a.launch
   }
  }
  if(v.mode==='park'&&power){
   this.until=0;v.mode='launch';v.planeTimer=0;v.turnBack=false;solid(v,false);this.sound('lift')
   if(this.battle.armed)this.battle.start(v)
  }
  if(v.mode==='launch')this.depart(v,dt)
  else if(v.mode==='fly'){
   if(tap('KeyF')){ctx.focus.end('eject');return}
   if(tap('KeyL'))this.landInField(v)
   else this.steer(v,dt,x,z,boost,jump,held('KeyK')||held('Mouse2'))
  }
  this.advance(dt)
  if(!this.active)return
  if(v.mode!=='fly'){this.yaw=v.yaw;this.pitch=0}
  this.mount.speed=v.speed
  ctx.avatar.pose({position:v.p,face:v.yaw,yaw:this.yaw,pitch:this.pitch,visible:true})
  this.battle.step(dt,v,held,tap)
 }

 advance(dt){
  const ctx=this.ctx
  this.shake=Math.max(0,this.shake-dt*.72)
  this.battle.hitmark=Math.max(0,(this.battle.hitmark||0)-dt)
  for(const a of this.planes){
   if(a.mode==='home')this.approach(a,dt)
   if(a.mode==='landing'&&fieldStep(ctx,a,dt,this.active===a,this.sound)&&this.active===a){
    this.hint(msg(ctx.touch?'parkFieldTouch':'fieldLanded'),4)
   }
   const active=this.active===a||a.mode!=='park'
   const sealed=active&&!(ctx.time<a.openUntil)&&!(this.active===a&&this.transfer?.boarding.progress<.79)
   a.canopy=approach(a.canopy,sealed?0:1,dt*1.79)
   a.throttle=ease(a.throttle,!active?0:a.mode==='park'?.14:a.mode==='launch'||a.boost?1:Math.min(.88,.35+a.speed*.011),4.8,dt)
   if(active||dist(a.p,ctx.player)<118)pose(a,ctx.time,dt)
  }
  this.base.update(this.planes)
  this.debris.update(dt)
 }

 view(){
  if(!this.active||this.transfer)return
  this.nose=!this.nose
  this.sound('canopy')
 }

 buttons(){
  const v=this.active,b=this.battle,config=this.ctx.config
  if(!v)return {}
  const result={Space:v.mode==='park'?msg('takeoff'):msg('climb'),ShiftLeft:msg('boost')}
  if(!this.transfer){
   result.KeyC=msg('cockpit')
   if(v.mode==='park')result.KeyE=msg('exit')
   if(v.mode==='fly')result.KeyE=msg('return')
   if(v.mode==='home')result.KeyE=msg('control')
  }
  if(v.mode==='park'&&!v.field&&!this.transfer&&this.planes.length>1)result.KeyR=msg('switch')
  if(config.patrol&&!['home','landing'].includes(v.mode))result.KeyX=b.armed?msg('ceasefire'):msg('patrol')
  if(v.mode==='fly'){
   result.KeyF=msg('eject');result.KeyL=msg('land')
   if(!b.armed)return result
   result.KeyQ=b.flare>0?msg('cooldownShort',{time:Math.ceil(b.flare)}):b.warning?msg('incomingFlare'):msg('flare')
   result.Mouse0=b.stall>0?msg('cooling'):msg('cannon');result.Mouse2=b.lock===1&&!b.target?.screen?msg('lock'):msg('missiles')
   if(config.ordnance)result.KeyG=msg('drop')
  }
  return result
 }

 keys(){
  const v=this.active
  if(!v)return ''
  const config=this.ctx.config
  if(v.mode==='home')return msg(this.base.carrier?'autoLandingKeys':'baseLandingKeys')
  if(v.mode==='landing')return msg('verticalLanding')
  const optional=[
    v.mode==='park'&&this.planes.length>1&&!v.field&&msg('keySwap'),
    config.patrol&&msg(this.battle.armed?'patrolDisarm':'keyPatrol'),
    this.battle.armed&&v.mode==='fly'&&msg('weapons'),
    this.battle.armed&&v.mode==='fly'&&config.ordnance&&msg('keyDrop')
  ]
  return [msg(v.mode==='park'?'keysPark':'keysFlight'),...optional].filter(Boolean).join(' · ')
 }

 get dropLabel(){
  if(this.dropView)return msg(this.dropView.landed?'impactView':'followingBomb')
 }

 status(){
  const v=this.active
  if(!v)return ''
  const modes={park:msg('standby'),launch:msg('takeoff'),fly:msg('flying'),landing:msg('verticalLanding'),home:msg('autopilot')}
  const heading=Math.round((v.yaw*180/Math.PI%360+360)%360)%360
  const view=this.nose?msg('cockpitView'):this.dropLabel??msg('externalView')
  const detail=this.transfer?msg('boarding'):this.until>this.ctx.time?this.message:''
  const destination=v.mode==='fly'&&!this.battle.armed&&this.ctx.navigation.waypoint?.name
  return [v.name,modes[v.mode],this.battle.armed?msg('airPatrol'):msg('freeFlight'),
    Math.round(v.speed*3.6)+' km/h',Math.round(v.p.y)+' m',heading+'°',view,destination,detail].filter(Boolean).join(' · ')
 }

 summary(){
  const {kills,sorties,bestSeconds}=this.progress
  return [msg('kills',{count:kills}),msg('sorties',{count:sorties}),bestSeconds&&msg('best',{time:seconds(bestSeconds)})].filter(Boolean).join('　　')
 }

 collection(parent){
  const row=document.createElement('p')
  row.textContent=this.summary()
  parent.append(row)
 }

 guide(parent){
  const entry=document.createElement('section')
  const title=document.createElement('h3'),body=document.createElement('p')
  title.textContent=msg('title')
  const {touch,config}=this.ctx
  body.textContent=[msg(touch?'guideTouch':'guideKeys'),config.patrol&&msg(touch?'patrolTouch':'patrolKeys')].filter(Boolean).join(' ')
  entry.append(title,body);parent.append(entry)
 }

 state(){
  const v=this.active,b=this.battle
  const tracked=v&&b.tracked(v)
  const targets=b.foes.filter(foe=>foe.hp>0).map(foe=>({position:{...foe.p},shield:!!foe.screen,leader:foe.ace}))
  return {active:v?.name??null,mode:v?.mode??null,nose:this.nose,transfer:this.transfer?.boarding.progress??null,
   position:v?{...v.p}:null,yaw:v?.yaw??0,speed:v?.speed??0,bank:v?.bank??0,missiles:v?.missiles??0,
   armed:b.armed,wave:b.wave,score:b.score,warning:!!b.warning,incoming:b.incoming,
   lock:b.lock,flare:b.flare,gunTemp:b.gunTemp,message:this.message,targets,clean:b.clean,shield:!!b.warning?.screen,
   tracked:tracked?{position:{...tracked.p},shield:!!tracked.screen}:null,
   planes:this.planes.map(({name,p,mode,field,yaw})=>({name,position:{...p},mode,field,yaw})),record:{...this.progress}}
 }

 eye(c,dt){
  const ctx=this.ctx,v=this.active,instant=dt<=0
  if(!v)return false
  c.layers.enable(2)
  const parked=v.mode==='park',ratio=Math.max(.32,Math.min(1,c.aspect/1.12))
  v.model.visible=true
  const nose=this.nose
  const cruise=v.mode==='fly'&&!this.battle.armed?smooth(v.p.y,45,340):0
  this.overlook=instant||parked?0:ease(this.overlook||0,cruise,2.4,dt)
  const d=(parked?12.8:15.9+this.overlook*5)/Math.pow(ratio,.65)
  const pos=v.p.clone().add(V(0,1.56,0))
  // Lag the chase boom, never the aim vector or the cockpit instruments.
  const drift=v.mode==='fly'&&!nose&&ctx.settings.shake
  this.boom=instant||!drift?0:ease(this.boom||0,-v.bank*.138,6.4,dt)
  this.heave=instant||!drift?0:ease(this.heave||0,v.tilt*.121+(v.boost?.026:0),5.7,dt)
  const look=V()
  const inside=pilotView(this,v,c,dt,instant,pos,d,look)
  if(this.transfer){
   const {boarding,eye,angle}=this.transfer
   const {progress:r}=boarding
   const k=smooth(r,.042,1),radius=Math.hypot(eye.x,eye.z)*(1-k)+d*k
   const a=angle+delta(angle,v.yaw+Math.PI*.5)*k
   c.position.set(v.p.x+Math.cos(a)*radius,v.p.y+eye.y*(1-k)+(1.56+d*.27)*k+Math.sin(r*Math.PI)*1.71,v.p.z+Math.sin(a)*radius)
   const seat=v.model.userData.seat
   crossCoaming(this.riderTarget,{start:boarding.local,progress:r,facing:boarding.face,seatScale:seat.scale.x})
   const aim=seat.localToWorld(this.riderTarget.position.clone())
   aim.y+=1.1
   look.lerp(aim,1-k)
  }
  if(this.shake>0&&ctx.settings.shake)c.position.add(V(rnd(-1,1),rnd(-1,1),0).multiplyScalar(this.shake))
  c.lookAt(look)
  if(this.transfer)c.quaternion.slerp(this.transfer.lens,1-smooth(this.transfer.boarding.progress,0,.28))
  if(this.switching){
   const {start,eye,lens}=this.switching
   const k=smooth(ctx.time-start,0,.72)
   if(nose||k>=1)this.switching=null
   else{
    c.position.lerp(eye,1-k);c.position.y+=Math.sin(Math.PI*k)*3.6
    c.quaternion.slerp(lens,1-k)
    c.rotateX(-.235*Math.sin(Math.PI*k))
   }
  }
  c.rotateZ(-v.bank*(.21+.46*inside)*(1-(this.dropView?.blend??0)))
  const fov=nose?71:parked?53:57+Math.min(18,v.speed*.21)+(v.boost?5:0)
  c.fov=instant?fov:ease(c.fov,fov,9,dt)
  c.near=inside<.15&&!this.transfer?clamp((c.position.y-3)*.034,.56,4):.34;c.updateProjectionMatrix();c.updateMatrixWorld(true)
  this.instruments(inside>.533?v:null,c,this.battle,this.debris.flash,dt,smooth(inside,.533,.998))
  return true
 }
}
