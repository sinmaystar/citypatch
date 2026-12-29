import {t as msg} from './messages.js'
import {CAR,DOORS,centre,connected,directionService,departures,railPoint,across,along,clamp,networkOf} from './network.js'
import {carriage,services} from './service.js'
import {railwaySound} from './audio.js'
import {rolling} from './rolling.js'
import {atlasOf,metroHUD} from './atlas-hud.js'
import {Journey} from './journey.js'
import {heading as serviceHeading,platformGuide,platformSigns} from './wayfinding.js'

const {abs,min,max,sin,cos,hypot,round,atan2,PI}=Math
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const stationDir=(q,dir)=>departures(q,dir).length?dir:-dir
const service=directionService
const lane=(q,dir,a=1.691)=>-dir*(q.edge+(q.side?a:-a))
const laneDirection=u=>u<0?1:-1
const trackHeading=(q,dir,angle)=>q.yaw+dir*(q.side?angle:-angle)
const carriageIndex=(d,dir,line)=>clamp(round(centre(line)-d*dir/CAR),0,line.count-1)
const next=connected
const canSwitch=(q,dir)=>departures(q,dir).length>1
const terminalOf=(q,gate)=>q.terminals?.find(p=>p.ref===gate)??q.terminals?.[0]

function chooseLoop(q,dir,journey,waypoint){
 const choices=departures(q,dir),planned=journey.trainAt(q)
 if(choices.includes(planned))return planned.loop
 if(choices.length===1)return choices[0].loop
 const first=q.route.firstLoop,dest=aimFor(q,waypoint)
 if(dest&&dest.index<first)return false
 if(dest&&dest.index>=first&&dest!==q)return true
 return !(q.index===first&&dir<0)
}
function nearestDoor(z){
 let a=DOORS[0]
 for(const j of DOORS)if(abs(z-j)<abs(z-a))a=j
 return a
}
function walking(v,yaw,input,dt,f,rate){
 const keys=input?.keys
 if(!keys)return
 const x=+keys.has('KeyD')-keys.has('KeyA')+(input.mx||0),z=+keys.has('KeyW')-keys.has('KeyS')+(input.mz||0)
 const speed=rate*(keys.has('ShiftLeft')||keys.has('ShiftRight')?1.58:1)
 const lean=yaw-f.yaw,c=cos(lean),s=sin(lean)
 const length=max(1,hypot(x,z)),a=1-Math.exp(-dt*17)
 v.dx+=((c*x+s*z)*speed/length-v.dx)*a
 v.dz+=((c*z-s*x)*speed/length-v.dz)*a
 v.u+=dt*v.dx;v.v+=dt*v.dz;v.steps+=dt*hypot(v.dx,v.dz)
}
function aimFor(q,dest){
 if(!dest)return null
 let found,best=Infinity
 for(const stop of q.route.stations){
   const d=(dest.x-stop.x)**2+(dest.z-stop.z)**2
   if(d<best){best=d;found=stop}
 }
 return found
}
function toward(q,journey,waypoint){
 const planned=journey.trainAt(q)
 if(planned)return planned.dir
 const found=aimFor(q,waypoint)
 if(!found||found===q)return stationDir(q,1)
 if(found.index>=q.route.firstLoop&&q.index>=q.route.firstLoop){
    const l=q.route.loopEnd-q.route.loopStart
    return (found.d-q.d+l)%l<l*.5?1:-1
 }
 return stationDir(q,found.index<q.index?-1:1)
}
export function create(ctx){
 const geometry=ctx.layers.rail
 const rail=networkOf(geometry,ctx.config)
 const runs=services(rail)
 const render=rolling(ctx.stage,rail,{guest:geometry.guest,cast:geometry.cast,stationLight:geometry.stationLight})
 const signs=platformSigns(ctx.stage)
 const audio=railwaySound(ctx.sound,rail)
 const journey=new Journey(ctx,rail)
 const record={...ctx.save.read()}
 const frame={}
 let view=null,lock=0,previous=null,savedMask=null,distance=0,lastChainage=0,notice={}
 const waypoint=()=>ctx.navigation.waypoint
 const heading=q=>toward(q,journey,waypoint())
 const loopFor=(q,dir)=>chooseLoop(q,dir,journey,waypoint())
 const towards=(q,dir,loop)=>serviceHeading(service(q,dir,loop),q)
 function announce(text){
   if(view)notice={text,until:ctx.time+2.7}
   else ctx.notify(text)
 }
 function move([x,y,z],pose){ctx.avatar.pose({position:{x,y,z},velocity:{x:0,y:0,z:0},...pose})}
 function enter({code,gate,keep=false}){
   const q=rail.codes.get(code)
   if(!q)return false
   ctx.avatar.settle()
   ctx.camera.cut()
   enterPlatform(q,keep?laneDirection(across(q,ctx.player)):heading(q),{keep,gate})
 }
 function enterPlatform(q,dir,{transfer=false,keep=false,gate}={}){
   dir=stationDir(q,dir)
   const bound=q.route.span-.913
   const player=ctx.player
   const position=keep?clamp(along(q,player),-bound,bound):q.route.count%2?CAR+DOORS[0]:CAR*.5+DOORS[2]
   const loop=loopFor(q,dir)
   const u=keep?across(q,player):lane(q,dir)
   view={phase:'platform',station:q,dir,loop,u,v:position,steps:0,dx:0,dz:0,underground:q.sub,speed:0,
      terminal:terminalOf(q,gate),returnGate:gate&&q.gates?.find(g=>g.indoor&&g.ref===gate)}
   lock=ctx.time+.154
   previous=null
   const angle=keep?{}:{yaw:trackHeading(q,dir,1.25),face:trackHeading(q,dir,1.11)}
   move(railPoint(q,u,position),{visible:false,shake:0,pitch:-.064,...angle})
   if(!keep)service(q,dir,loop).approach(q,4.93)
   if(transfer)ctx.stage.refresh()
   ctx.sound('select')
   announce(msg('approachTrain',{code:q.code,station:q.zh,line:q.route.name}))
 }
 function inside(v,train){
   const q=v.station,dir=train.dir
   if(!train.docked||!train.ahead)return
   const car=carriageIndex(v.v,dir,q.route),F=carriage(train,car,frame)
   train.service.depart(train)
   const viewing=nearestDoor(v.v*dir-(centre(q.route)-car)*CAR)
   Object.assign(v,{phase:'aboard',train,dir,car,u:.264,v:viewing,dx:0,dz:0,lastYaw:F.yaw,seat:false,speed:0,steps:0})
   move(railPoint(F,v.u,v.v),{yaw:F.yaw-dir*1.32,face:F.yaw,pitch:-.058})
   previous=train.trip;lock=ctx.time+.37
   distance=0;lastChainage=train.s
   ctx.sound('board')
   announce(msg(ctx.touch?'boardingNoticeTouch':'boardingNoticeKey',{station:train.ahead.zh}))
 }
 function relocate(q,u,v,yaw){
   const pos=railPoint(q,u,v),p=ctx.player
   move(pos,{yaw,face:yaw,pitch:-.104})
   if((p.x-pos[0])**2+(p.z-pos[2])**2>219**2)ctx.stage.refresh()
 }
 function alight(){
   const v=view,t=v.train
   const q=t.docked?t.station:t.ahead||t.station
   if(t.station!==q||!t.docked)t.service.arrive(t,q)
   const dir=t.dir,stop=stationDir(q,dir)
   const u=lane(q,stop)
   let d=dir*((centre(q.route)-v.car)*CAR+nearestDoor(v.v))
   if(abs(d)<6)d=12.6
   const loop=departures(q,stop).includes(t.service)?t.service.loop:loopFor(q,stop)
   Object.assign(v,{phase:'platform',station:q,train:null,loop,dir:stop,u,v:d,
     dx:0,dz:0,steps:0,seat:false,speed:0,underground:q.sub,terminal:terminalOf(q,v.terminal?.ref)})
   relocate(q,u,d,q.yaw+(d>0?PI:0)+.371*stop)
   lock=ctx.time+.28;previous=null
   storeDistance(q)
   ctx.sound('disembark')
   announce(msg('platformArrived',{station:q.zh}))
 }
 function storeDistance(q){
   if(distance<1)return
   const metres=Math.round(distance)
   record.metres=(record.metres||0)+metres
   record.rides=(record.rides||0)+1
   record.lastStation=q.code
   ctx.save.write(record)
   ctx.events.emit('travel.ride',{mode:'rail',metres,station:q.code})
   distance=0
 }
 function exit(reason){
   if(!view)return
   const {station,terminal,returnGate}=view
   view=null;previous=null;savedMask=null;lock=ctx.time+.71
   signs(null)
   storeDistance(station)
   if(reason!=='leave'){journey.drop();return}
   const out=terminal??(station.gates?.includes(returnGate)?returnGate:station.entrance),p=ctx.player
   const yaw=out.yaw+PI
   move([out.x,out.y,out.z],{yaw,face:yaw,pitch:-.121})
   ctx.camera.cut()
   ctx.sound('disembark')
   announce(msg('exited',{station:station.zh}))
   if((p.x-out.x)**2+(p.z-out.z)**2>219**2)ctx.stage.refresh()
   journey.update(null)
 }
 function guarded(fn){return ()=>{if(ctx.time>=lock)fn()}}
 function near(){
   if(ctx.time<lock)return
   if(!view){
     if(!ctx.available)return
     const gate=rail.entry(ctx.player,7.43)
     const q=gate&&rail.codes.get(gate.code)
     if(q)return {text:msg('enterStation',{code:q.code,station:q.zh}),fn:()=>ctx.focus.start(gate)}
     return
   }
   const v=view,q=v.station
   if(v.phase==='aboard'){
     const t=v.train
     return {text:t.docked?msg('alightAt',{station:t.station.zh}):msg('skipTo',{station:(t.ahead||t.station).zh}),
       fn:guarded(alight)}
   }
   if(v.phase==='waiting')return {text:msg('cancelWaiting',{station:q.zh}),fn:guarded(()=>{v.phase='platform';v.train=null})}
   if(v.stairs||(q.side?abs(v.u)>q.deck-2.025:abs(abs(v.u)-(q.outer?q.stairX:0))<1.471))return {text:v.terminal?msg('exitStationGate',{station:q.zh,gate:v.terminal.ref}):msg('exitStation',{station:q.zh}),fn:guarded(()=>ctx.focus.end())}
   if(q.other&&abs(v.v)<7.2)return {text:msg('transferLine',{line:q.other.route.name}),fn:guarded(()=>enterPlatform(q.other,heading(q.other),{transfer:true}))}
   const dir=stationDir(q,v.dir),s=service(q,dir,v.loop)
   const t=s.active.find(t=>t.station===q&&t.docked&&t.ahead)
   const nextStation=next(q,dir,v.loop)
   const fork=canSwitch(q,dir)
   const direction=towards(q,dir,v.loop)
   const action=t?ctx.touch?'boardTouchService':'boardKeyboardService':ctx.touch?'waitTouchService':'waitKeyboardService'
   const text=fork?msg(action,{direction,service:msg(v.loop?'shortRun':'loop')}):msg(t?'board':'wait',{direction})
   return {text,
     fn:guarded(()=>{
       if(t){inside(v,t);return}
       const train=s.approach(q,8.875)
       if(train.docked)inside(v,train)
       else{v.phase='waiting';v.train=train;announce(msg('trainApproaching',{station:nextStation.zh}))}
     })}
 }
 function onPlatform(v,dt,input){
   const q=v.station
   if(q.terminals&&input?.taps?.has('KeyR')){
     v.terminal=q.terminals[(q.terminals.indexOf(v.terminal)+1)%q.terminals.length]
     announce(msg('exitChosen',{ref:v.terminal.ref}))
   }
   if(input?.taps?.has('Space')){ctx.focus.end();return}
   if(v.phase==='waiting'&&v.train.docked&&v.train.station===q){inside(v,v.train);return}
   if(v.phase==='waiting'&&v.train.station===q&&!v.train.ahead){v.phase='platform';v.train=null}
   const a=v.u,b=v.v
   walking(v,ctx.player.yaw,input,dt,q,3.424)
   v.v=clamp(v.v,-q.route.span+.86,q.route.span-.86)
   if(q.side)v.u=Math.sign(a||1)*clamp(abs(v.u),q.edge+.56,q.deck-.411)
   else v.u=clamp(v.u,-q.edge+.56,q.edge-.56)
   if(q.outer)v.u=Math.sign(a||1)*max(q.outer.edge+.45,abs(v.u))
   const m=q.stair
   v.stairs=false
   let h=0
   if(m){
     const u=v.u-q.stairX,before=a-q.stairX
     if(v.v>m.start&&v.v<m.end&&abs(u)<m.width*.5+.33){
       if(abs(before)>m.width*.5+.32&&b<m.end)v.u=q.stairX+Math.sign(before)*(m.width*.5+.34)
       else{
         v.stairs=true
         v.u=q.stairX+clamp(u,-m.width*.5+.288,m.width*.5-.288)
         h=-(m.end-v.v)/(m.end-m.start)*m.height
       }
     }
     if(b>=m.start&&v.v<m.start&&abs(u)<m.width*.5){ctx.focus.end();return}
   }
   if(!v.stairs&&abs(v.u)>.55){
     const direction=stationDir(q,laneDirection(v.u))
     if(direction!==v.dir){
        v.dir=direction;v.loop=loopFor(q,v.dir)
        v.train=null;v.phase='platform'
     }
   }
   if(input?.taps?.has('KeyV')){
     const nd=stationDir(q,-v.dir)
     v.dir=nd;v.u=lane(q,nd);v.loop=loopFor(q,nd)
     v.train=null;v.phase='platform'
     ctx.avatar.pose({yaw:trackHeading(q,nd,1.36)})
     announce(msg('goTowards',{direction:towards(q,nd,v.loop)}))
   }
   if(input?.taps?.has('KeyF')&&canSwitch(q,v.dir)){
     v.loop=!v.loop;v.train=null;v.phase='platform'
     service(q,v.dir,v.loop).approach(q,5.44)
     announce(msg(v.loop?'allLoop':'branchRun',{direction:towards(q,v.dir,v.loop)}))
   }
   if(input?.taps?.has('KeyR')&&q.other){enterPlatform(q.other,heading(q.other),{transfer:true});return}
   move(railPoint(q,v.u,v.v,h))
 }
 function aboard(v,dt,input){
   const t=v.train
   let {yaw}=ctx.player
   if(t.trip!==previous){
     previous=t.trip;v.station=t.station
     announce(msg(t.ahead?(t.doorSide>0?'rightDoors':'leftDoors'):'lastStation',{station:t.station.zh}))
     ctx.sound('select')
   }
   if(!t.ahead&&t.arrival>8.681){alight();return}
   if(input?.taps?.has('Space')){
     v.seat=!v.seat
     if(v.seat){
       const side=cos(yaw-v.lastYaw+PI*.5)<0?1:-1
       // Pick an actually empty place along the nearest bench. A fitted
       // passenger should never appear in front of the seated camera.
       const guests=t.guests?.[v.car]||[]
       const block=clamp(round(v.v/5.678),-1,1)*5.678
       v.u=side*1.112
       let best=Infinity,chosen=block+.238
       for(let j=0;j<6;j++){
         const d=block+(j-2.5)*.477
         if(guests.some(w=>abs(across(frame,w)-v.u)<.31&&abs(along(frame,w)-d)<.41))continue
         if(abs(d-v.v)<best){best=abs(d-v.v);chosen=d}
       }
       v.v=chosen
       yaw=v.lastYaw-side*PI*.46;v.dx=v.dz=0
     }else v.u=0
   }
   if(!v.seat){
     walking(v,yaw,input,dt,frame,1.638)
     const aisle=abs(v.v)>10?.411:.62
     v.u=clamp(v.u,-aisle,aisle)
     const passengers=t.guests?.[v.car]||[]
     for(const w of passengers){
       if(w.role!=='commuter')continue
       const x=across(frame,w),z=along(frame,w)
       if(abs(v.v-z)>.72)continue
       const lean=x>0?-1:1
       const margin=.444*clamp((.72-abs(v.v-z))/.396,0,1)
       if((v.u-x)*lean<margin&&abs(v.u-x)<.503)v.u=x+lean*margin
     }
     // Keep either the clear central passage or the passage outside a post.
     // The obstruction tapers over the last half metre of approach.
     for(const post of [-5.678,0,5.678])if(abs(v.v-post)<.417){
       for(const x of [-.349,.349]){
         const sep=.143*clamp((.417-abs(v.v-post))/.261,0,1)
         if(abs(v.u-x)<sep)v.u=x+(v.u>=x?sep:-sep)
       }
     }
     if(v.v>CAR*.5&&v.car>0){v.v-=CAR;v.car--}
     if(v.v<-CAR*.5&&v.car<t.service.route.count-1){v.v+=CAR;v.car++}
     v.v=clamp(v.v,v.car===t.service.route.count-1?-10.32:-CAR*.5,v.car===0?10.32:CAR*.5)
   }
   const F=carriage(t,v.car,frame)
   yaw+=turn(v.lastYaw,F.yaw)
   v.lastYaw=F.yaw
   v.speed=t.speed
   // A short adaptation zone precedes either portal. Keep street layers
   // in the camera until all passenger windows are inside the tube.
   const route=t.service.route
   let depth=-1e6
   for(const [lo,hi] of route.tunnels)depth=max(depth,min(F.d-lo,hi-F.d))
   v.underground=depth>25
   v.shade=clamp((depth+8)/25,0,1)
   v.shade=v.shade*v.shade*(3-2*v.shade)
   const h=sin(F.pitch)*v.v+sin(F.roll)*v.u
   move(railPoint(F,v.u,v.v,h),{yaw,face:F.yaw})
 }
 function schedule(dt){
   const p=ctx.player
   for(const s of runs){
     if(s.route.sub&&s.route!==view?.station.route){
       s.time+=dt;s.active.length=0
     }else s.update(dt,p,view?.train)
   }
 }
 function idle(dt){
   schedule(dt)
   if(ctx.available&&ctx.time>lock){
     const code=rail.platform(ctx.player)
     if(code)ctx.focus.start({code,keep:true})
   }
   journey.update(view)
   render(view,ctx.player,ctx.time)
 }
 function update(dt,input){
   schedule(dt)
   if(view.phase==='aboard'){
     const t=view.train
     let metres=(t.s-lastChainage)*t.dir
     if(t.service.loop){
       const length=t.service.route.loopEnd-t.service.route.loopStart
       if(metres< -length*.5)metres+=length
     }
     lastChainage=t.s
     if(metres>0){
       distance+=metres
       ctx.events.emit('travel.distance',{mode:'rail',metres,station:t.station.code})
     }
     aboard(view,dt,input)
   }else onPlatform(view,dt,input)
   journey.update(view)
   render(view,ctx.player,ctx.time)
   signs(view)
 }
 function eye(camera){
   if(!view)return false
   const v=view,rider=v.phase==='aboard',p=ctx.player
   if(v.underground){
      if(savedMask===null){
         savedMask=camera.layers.mask
         ctx.stage.lightLayer(5)
      }
      camera.layers.set(5);camera.layers.enable(v.station.route.layer)
   }else if(savedMask!==null){
      camera.layers.mask=savedMask;savedMask=null
   }
   const moving=clamp(hypot(v.dx,v.dz)*.58,0,1)
   const t=ctx.time,rate=v.speed*.044
   const bounce=(sin(v.steps*4.85)*moving*.023)+(rider?rate*(.0021*sin(15.82*t)+.0022*sin(11.42*t)):0)
   const high=v.seat?1.243:1.613
   camera.position.set(p.x,p.y+high+bounce,p.z)
   let pitch=0,roll=0
   if(rider){
     const d=p.yaw-frame.yaw
     pitch=frame.pitch*cos(d)+frame.roll*sin(d)-.0039*v.train.accel
     roll=frame.roll*cos(d)-frame.pitch*sin(d)+rate*.0011*sin(t*4.176)
   }
   camera.rotation.set(clamp(p.pitch,-1.134,1.063)+pitch,-p.yaw,roll,'YXZ')
   camera.near=.031;camera.fov=rider?74.51:71.33
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 return {
   idle,update,near,eye,enter,exit,
   audio(playing){
     audio(playing,ctx.player,view)
     if(view)return {ambience:0}
   },
   draw(c,w,h){metroHUD(ctx,view,journey,notice,near()?.text,c,w,h)},
   atlas:atlasOf(ctx,rail,journey,()=>view),
   get buttons(){
     if(!view)return
     const {station:q,phase,seat,dir,terminal}=view,riding=phase==='aboard'
     return {KeyE:ctx.time>=lock?msg('interact'):null,KeyV:!riding&&!terminal?msg('reverse'):null,
       KeyF:!riding&&canSwitch(q,dir)?msg('service'):null,
       KeyR:!riding&&(terminal||q.other)?terminal?msg('changeExit'):msg('transfer'):null,
       Space:riding?seat?msg('stand'):msg('sit'):terminal?msg('toExit',{ref:terminal.ref}):msg('exit')}
   },
   reset(){journey.drop()},
   dispose(){signs.dispose();render.dispose();journey.drop()},
   status(){
     if(!view)return ''
     const {station,dir,loop,seat,train,phase}=view
     const guide=phase!=='aboard'&&platformGuide(service(station,dir,loop),station)
     return [notice.until>ctx.time&&notice.text,train?.speed>=2.5&&msg('moving'),seat&&msg('seated'),
       guide?.next,guide?.arrival].filter(Boolean).join(' · ')
   },
   summary(){return record.rides?msg('railTrips',{count:record.rides}):''},
   record(){return {...record}},
   get state(){
     if(!view)return null
     const {phase,station,dir,loop,seat,speed,terminal,train}=view
     return {phase,station:station.code,dir,loop,seat,speed,terminal:terminal?.ref,
       yaw:view.lastYaw,trainId:train?.id,car:view.car,
       nextStation:(train?.ahead??next(station,dir,loop))?.code,
       docked:train?.docked,doors:train?.doors,departIn:train?train.trip.start-train.time:undefined,
       distance,journey:journey.plan?.count,advice:journey.hint(view)}
   }
 }
}
