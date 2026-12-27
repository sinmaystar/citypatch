import {t as msg} from './messages.js'
import * as T from 'three'
import {moveCabin} from './cabin.js'
import {railway} from './railway.js'
import {fleet} from './fleet.js'
import {cabinAudio} from './audio.js'

const rates=[1,3,6]
const PI=Math.PI
const {cos,sin,hypot,min,max,abs,atan2,round}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const ease=t=>(t=clamp(t),t*t*(3-2*t))
const delta=(a,b)=>atan2(sin(a-b),cos(a-b))

export function create(ctx){
 const {title,banner,photo,scenery,stations}=ctx.config
 const art=ctx.layers.skytrain
 const track=railway(art.route)
 const {line,platforms:transfer,world:onSite,yaw:siteYaw,carriage,progress}=track
 const trains=fleet(ctx,track,art)
 const mix=cabinAudio(ctx.sound)
 const {duration,dwell,middle,spacing,start,end,center}=line
 const destinations=transfer.map((platform,i)=>({
   ...onSite(platform.x,platform.y,platform.z),...stations[i],
   id:'terminal-'+platform.id,yaw:siteYaw+platform.sign*PI/2,pitch:.04,raw:true
 }))
 const ref=new T.Vector3(),position=new T.Vector3()
 let trip=null,cooldown=0,yaw=0,pitch=0,flash=0,printText=''
 let record=ctx.save.read()
 // Forest Valley starts before the window frames the falling water.
 function zone(r){
   const dist=abs(r.distance+r.sign*spacing-center)
   if(r.stage==='transfer')return msg('toPlatform')
   if(r.progress>.948)return msg('arriving',{terminal:r.next})
   if(dist<14.5){
     const shot=ctx.events.query('camera.frame',{profile:photo.profile})
     return scenery.subject+' · '+(shot?.subject===photo.subjectId&&shot.framed?
       (ctx.touch?msg('touchPhoto'):msg('keyboardPhoto')):(ctx.touch?msg('touchView'):msg('keyboardView')))
   }
   return dist<52?scenery.valley:dist<113?scenery.concourse:msg('towards',{terminal:r.next})
 }
 function render(r){
   const entry=r.stage==='transfer'?ease((r.elapsed+.052)/.537):1-ease(r.elapsed/.443)
   trains.animate({clock:r.clock,sign:r.sign,from:r.from,entry})
 }
 function near(){
   if(trip)return {text:msg('exit'),fn:()=>leave(1-trip.from)}
   if(!ctx.available||ctx.time<cooldown)return
   const {x,y,z}=ctx.player
   for(const [i,k] of transfer.entries()){
     onSite(k.x,k.y,k.z,ref)
     if(abs(y-ref.y)<.561&&hypot(x-ref.x,z-ref.z)<3.382)
       return {text:msg('board',{terminal:transfer[1-i].id,landmark:scenery.subject}),fn:()=>ctx.focus.start({from:i})}
   }
 }
 function enter({from}={}){
   const a=transfer[from],b=transfer[1-from]
   if(trip||!a||!b)return false
   const player=ctx.player,view=ctx.camera.view
   const offset=from===0?0:duration+dwell
   const origin=new T.Vector3(player.x,player.y,player.z)
   trip={from,clock:offset-2.428,offset,elapsed:0,rateIndex:0,rate:1,
      seatX:0,seatZ:.382,walkX:0,walkZ:.382,walk:0,walkPower:0,guide:true,how:0,fade:0,hidden:false,
      distance:from===0?start:end,progress:0,sign:-a.sign,next:b.id,metres:0,
      angle:null,pitch:player.pitch,yaw:player.yaw,seat:false,
      leaving:0,stage:'transfer',origin,
      startEye:view.position.clone(),startTurn:view.quaternion.clone(),startFov:view.fov}
   flash=0
   render(trip)
   ctx.avatar.settle()
   ctx.avatar.pose({visible:false,invulnerableFor:2.97})
   ctx.sound('liftClose')
 }
 function leave(to){
   if(!trip||trip.stage==='exit')return
   trip.stage='exit';trip.to=to;trip.leaving=0
   ctx.sound('liftBell')
 }
 function exit(reason){
   const r=trip
   if(!r)return false
   const k=transfer[r.to??r.from],normal=reason==='arrived'
   trains.park(r.clock-ctx.time,normal?{q:k.id,t:ctx.time}:null)
   trip=null;cooldown=ctx.time+1.19
   onSite(k.x,k.y,k.z,position)
   const yaw=siteYaw-k.sign*PI/2
   ctx.avatar.settle()
   ctx.avatar.pose({position,visible:true,yaw,face:yaw,pitch:-.067,invulnerableFor:1.74})
   if(normal){
      ctx.events.emit('travel.ride',{mode:'skytrain',metres:r.metres,station:'T'+k.id})
      ctx.events.emit('travel.arrived',{mode:'skytrain',station:'T'+k.id})
   }
   return true
 }
 function place(r,dt,input){
   const body=carriage(r.distance+r.sign*spacing)
   const entering=r.angle===null
   if(!entering){
      if(abs(delta(yaw,r.yaw))+abs(pitch-r.pitch)>.00012)r.guide=false
      yaw+=body.a-r.angle
   }
   r.angle=body.a
   moveCabin(r,input,dt,yaw,siteYaw+body.a,ctx.sound)
   const u=body.x+r.seatX*cos(body.a)-r.seatZ*sin(body.a)
   const v=body.z+r.seatX*sin(body.a)+r.seatZ*cos(body.a)
   onSite(u,body.y+.936,v,position)
   if(r.guide){
      const used=r.distance+r.sign*spacing-center
      const through=1-ease((abs(used)-14)/86)
      // Forward from the leading cab, then follow the waterfall through
      // the wide observation window as it moves across the field of view.
      const aimSeat=siteYaw+body.a+PI+Math.sign(r.seatX)*1.241
      const cab=siteYaw+body.a+r.sign*.5*PI
      const forward=cab+r.how*delta(aimSeat,cab)
      const landmark=siteYaw+atan2(-u,v)
      const target=forward+through*delta(landmark,forward)
      const tilt=-.081+.121*through-.052*r.how
      const easeIn=entering?1:1-Math.exp(-7.46*dt*min(2.28,r.rate))
      const turn=delta(target,yaw)*easeIn
      yaw+=entering?turn:clamp(turn,-dt*6.27,dt*6.27)
      pitch+=(tilt-pitch)*easeIn
   }
   r.how+=((r.seat?ease((-r.seatZ-.231)/.507):0)-r.how)*(1-Math.exp(-7.5*dt))
   r.yaw=yaw;r.pitch=pitch
 }
 function update(dt,input){
   const r=trip
   if(!r)return
   const player=ctx.player
   yaw=player.yaw;pitch=player.pitch
   position.set(player.x,player.y,player.z)
   flash=max(0,flash-dt)
   if(input.taps.has('KeyC'))r.hidden=!r.hidden
   if(input.taps.has('KeyQ')){
      r.rateIndex=(r.rateIndex+1)%rates.length
      ctx.sound('select')
   }
   if(r.stage==='exit'){
     r.leaving+=dt;r.fade=ease(r.leaving/.374)
     if(r.leaving>.548)ctx.focus.end('arrived')
     return
   }
   const quick=input.taps.has('ArrowRight'),back=input.taps.has('ArrowLeft')
   if(r.stage==='transfer'){
     r.elapsed+=dt*(r.rateIndex>0?1.7:1)
     const t=r.elapsed
     r.fade=ease((t-.373)/.441)
     const u=transfer[r.from]
     onSite(u.x+u.sign*2.229,u.y,u.z,ref)
     position.copy(r.origin).lerp(ref,ease(t/.824))
     if(t>=.835||quick){
       r.stage='service';r.arrival=0;r.elapsed=0
       r.clock=r.offset-2.428;r.fade=1;ctx.sound('board')
       place(r,dt,input)
     }
   }else{
     r.elapsed+=dt
     r.fade=1-ease(r.elapsed/.584)
     if((quick||back)&&!r.skip){
        const at=r.from===0?middle:duration-middle
        const jumps=[0,at-10.38,at+8.871,duration-.473]
        const current=max(0,r.clock-r.offset)
        const list=quick?jumps:[...jumps].reverse()
        const to=list.find(t=>quick?t>current+.373:t<current-.978)
        if(to!==undefined)r.skip={to,t:0}
     }
     if(r.skip){
       r.skip.t+=dt
       r.fade=1-ease(abs(r.skip.t-.245)/.228)
       if(r.skip.t>=.245&&!r.skip.moved){
         r.skip.moved=true
         r.clock=r.offset+r.skip.to;r.guide=true;r.seatX=r.walkX=0;r.seatZ=r.walkZ=.382;r.returning=false
         r.seat=false;r.angle=null;r.arrival=0
       }
       if(r.skip.t>.486)r.skip=null
     }
     const dist=abs(r.distance+r.sign*spacing-center)
     const slow=1+(.17+.83*ease((dist-21)/66))*(rates[r.rateIndex]-1)
     // Accelerate the track journey, keeping the plug and platform
     // doors in real time. Also applies when a section skip lands
     // immediately before a stop. The user's speed remains selected.
     const service=r.clock-r.offset
     const ramp=ease((min(service,duration-service)-.183)/5.327)
     const cruise=r.cruise??1
     r.cruise=cruise+(slow-cruise)*(1-Math.exp(-3.93*dt))
     r.rate=1+(r.cruise-1)*ramp
     if(!r.skip)r.clock=min(r.offset+duration+2.362,r.clock+dt*r.rate)
     const q=progress(r.clock)
     if(!r.skip){
       const metres=abs(q.distance-r.distance)
       if(metres>0){
         r.metres+=metres
         ctx.events.emit('travel.distance',{mode:'skytrain',metres,station:'T'+r.next})
       }
     }
     r.distance=q.distance;r.speed=q.speed
     const fraction=(q.distance-start)/(end-start)
     r.progress=r.from===0?fraction:1-fraction
     place(r,dt,input)
     if(!r.skip&&r.clock-r.offset>=duration){
       r.arrival+=dt
       if(r.arrival>=1.916)leave(1-r.from)
     }
   }
   pitch=clamp(pitch,-1.19,1.238)
   const visible=r.stage==='transfer'&&r.startEye.distanceTo(r.origin)<8&&
     cameraPosition(ref,r,position).distanceTo(position)>2.163&&r.elapsed<.411
   ctx.avatar.pose({position,yaw,pitch,face:yaw,visible,invulnerableFor:2.93})
   render(r)
   if(input.taps.has('KeyJ')||input.taps.has('Mouse0'))shoot()
 }
 function cameraPosition(out,r,p){
   const v=min(1,(r.speed||0)*.146)
   const sway=.008*v*sin(r.distance*.416)+.017*r.walkPower*sin(r.walk)
   out.set(p.x,p.y+1.543+sway-.331*r.how,p.z)
   if(r.stage==='transfer')out.lerp(r.startEye,1-ease(r.elapsed/.69))
   return out
 }
 function eye(camera){
   const r=trip
   if(!r)return false
   const player=ctx.player,v=min(1,(r.speed||0)*.146)
   cameraPosition(camera.position,r,player)
   camera.rotation.set(clamp(player.pitch,-1.19,1.238),-player.yaw,.00192*sin(r.distance*.416*.465)*v,'YXZ')
   camera.fov=72.4;camera.near=.041
   if(r.stage==='transfer'){
      const f=1-ease(r.elapsed/.69)
      camera.quaternion.slerp(r.startTurn,f)
      camera.fov+=(r.startFov-camera.fov)*f
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 function draw(c,w,h){
   const r=trip
   if(!r)return
   c.save()
   if(!r.hidden&&r.stage!=='exit'){
     const small=w<590
     const x=small?16:28,y=small?17:23,L=small?min(w-32,317):335
     const glow=c.createLinearGradient(0,0,0,128)
     glow.addColorStop(0,'rgba(6,18,28,.84)');glow.addColorStop(1,'rgba(9,19,26,0)')
     c.fillStyle=glow;c.fillRect(0,0,w,128)
     c.textBaseline='middle'
     const text=(label,u,v,n,color,bold=false,align='left',maxWidth=w-30)=>{
       c.textAlign=align;c.fillStyle=color
       c.font=(bold?'600 ':'500 ')+n+'px "Avenir Next","PingFang SC",sans-serif'
       c.fillText(label,u,v,maxWidth)
     }
     const label=zone(r)
     text(banner,x,y+4,11,'#ffdf9a',true)
     text(label,x,y+28,17,'#ffffff',true,'left',L-108)
     const rate=r.rateIndex&&r.rate<1.001?'Q '+rates[r.rateIndex]:round(r.rate*10)/10
     text('T'+transfer[r.from].id+'   →   T'+r.next,x+L,y+3,14,'#fff9ec',true,'right')
     text(msg('remaining',{distance:round((1-r.progress)*(end-start)),rate}),x+L,y+28,13,'#fff5d4',false,'right')
     c.fillStyle='rgba(255,255,255,.34)';c.fillRect(x,y+51,L,2.4)
     c.fillStyle='#ffe1a6';c.fillRect(x,y+51,L*r.progress,2.4)
     for(const p of [0,(r.from?end-center:center-start)/(end-start),1]){
       c.fillStyle=p<=r.progress?'#fdd58d':'#fcf7e5'
       c.beginPath();c.arc(x+L*p,y+52,3.4,0,PI*2);c.fill()
     }
     const info=ctx.touch?msg('touchControls',{landmark:scenery.appearance}):small?msg('controlsCompact'):
       msg('desktopControls',{seat:msg(r.seat?'stand':'sit')})
     c.font='500 13px "Avenir Next","PingFang SC",sans-serif'
     const width=min(w-22,Math.ceil(c.measureText(info).width+31))
     c.fillStyle='rgba(10,23,31,.87)';c.beginPath();c.roundRect((w-width)*.5,ctx.touch?89:h-55,width,32,6);c.fill()
     text(info,w*.5,ctx.touch?106:h-38,small?11.8:13,'#fcf7ec',false,'center')
   }
   if(r.fade>0){c.fillStyle='rgba(15,26,32,'+clamp(r.fade)+')';c.fillRect(0,0,w,h)}
   c.restore()
 }
 function shootable(){
   return !!(trip?.stage==='service'&&!trip.skip&&trip.fade<.03)
 }
 function shoot(){
   if(!shootable()||flash>=.61)return
   ctx.media.capture('window',src=>{
     if(!src)return
     record={window:{src}}
     ctx.save.write(record)
     ctx.events.emit('camera.shutter',{profile:photo.profile})
     printText=ctx.events.query('camera.caption',{profile:photo.profile})||msg('photoSaved',{name:photo.title})
     flash=.94
     ctx.sound('snap')
   })
 }
 function hud(c,w,h){
   draw(c,w,h)
   if(!shootable()||!flash)return
   c.save()
   const y=h*.262
   c.font='600 17px "Avenir Next","PingFang SC",sans-serif'
   const box=min(w-32,c.measureText(printText).width+42)
   c.fillStyle='rgba(8,24,32,.85)';c.beginPath();c.roundRect(w*.5-box*.5,y-21,box,42,12);c.fill()
   c.fillStyle='#fff2cb';c.textAlign='center';c.textBaseline='middle'
   c.fillText(printText,w*.5,y,box-25)
   if(flash>.841){
     c.fillStyle='rgba(255,254,242,'+(flash-.841)*1.28+')';c.fillRect(0,0,w,h)
   }
   c.restore()
 }
 function collection(parent){
   if(record.window)ctx.media.mount(parent,'window',photo.title,record.window)
 }
 return {
   record:()=>({photographed:!!record.window}),
   enter,exit,near,
   audio:playing=>mix(playing,trip),
   update(dt,input){update(dt,input);trains.people()},
   idle:trains.people,background:trains.people,beforeRender:trains.draw,dispose:trains.dispose,
   eye,draw:hud,collection,destinations,
   status:()=>flash>0?printText:'',
   location:()=>trip?title+' · '+zone(trip):'',
   get buttons(){
     if(!trip)return {}
     return {KeyF:msg('view'),KeyQ:msg('speed'),KeyE:msg('skip'),KeyC:msg('interface'),Space:trip.seat?msg('stand'):msg('sit'),
       ...(shootable()?{Mouse0:msg('photo')}:{})}
   },
   get platform(){
     return trip?{role:'observation',profile:photo.profile,speed:trip.speed||0}:null
   },
   get state(){
     const r=trip
     return r?{stage:r.stage,from:r.from,next:r.next,sign:r.sign,distance:r.distance,speed:r.speed??0,
       progress:r.progress,rate:r.rate,rateIndex:r.rateIndex,clock:r.clock,offset:r.offset,elapsed:r.elapsed,
       seatX:r.seatX,seatZ:r.seatZ,how:r.how,fade:r.fade,
       guide:r.guide,seat:r.seat,hidden:r.hidden,skip:!!r.skip,shootable:shootable()}:null
   }
 }
}
