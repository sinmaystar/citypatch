import {t as msg} from './messages.js'
// The angular clock controls the rotating rig, boarding doors and
// occupied cabin. The rest of the city keeps its ordinary clock.
import * as T from 'three'
const {PI,sin,cos,min,max,abs,hypot,round,floor,ceil}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const ease=x=>{const t=clamp(x);return t*t*(3-2*t)}
const interpolate=(a,b,t)=>a+t*(b-a)
const arc=(a,b,t)=>a+t*Math.atan2(sin(b-a),cos(b-a))
const speed=[1,12,60,120]
const names=[msg('boardingStation'),msg('eastAscent'),msg('eastView'),msg('eastHigh'),msg('summit'),msg('westHigh'),msg('westView'),msg('westDescent'),msg('boardingStation')]
const TAU=2*PI
const vec=()=>new T.Vector3()

export function create(ctx){
 const {title,banner,boarding,photo,view,panorama,landmarks,stampHeight,station}=ctx.config
 const {rig:F,stationLocal,stationWorld,cabinPosition,animate,ready:artReady}=ctx.layers.wheel
 const segment=TAU/8,PITCH=TAU/F.count,OMEGA=TAU/F.period
 const heading=PI/2-F.angle,toward=PI-F.angle,city=view[0][0]
 const gate=stationWorld(vec(),F.lobby,.113,F.lobbyZ)
 const destinations=[{...gate,...station,id:'boarding',yaw:heading,pitch:.047,raw:true}]
 const state={offset:0,phase:0,door:0,cabin:0,rider:false}
 const position=vec(),local=vec(),centre=vec()
 let ride=null,ready=0,yaw=0,pitch=0,flash=0,printText=''
 let record=ctx.save.read()
 function enter(){
   if(ride)return false
   const player=ctx.player
   const from=stationLocal(vec(),player)
   const base=state.offset+OMEGA*ctx.time
   // Pick the approaching cabin. Keep the rim continuous when moving
   // between slow operation, the boarding sequence and an accelerated lap.
   const slots=ceil(base/PITCH)
   state.cabin=(((-slots)%F.count)+F.count)%F.count
   state.phase=base-slots*PITCH;state.door=0;state.rider=true
   const upper=from.y>F.platform-.78
   const hall=upper?0:from.x<F.stair?max(.74,(F.stair-from.x)/6.68):0
   const ramp=upper?0:5.27*clamp((F.landing-max(F.stair,from.x))/(F.landing-F.stair))
   const hold=upper?max(.55,abs(from.x)/5.76):2.91
   ride={from,hall,ramp,hold,transfer:hall+ramp+hold,clock:0,phase:state.phase,quick:false,
       yaw:player.yaw,pitch:player.pitch,x:-.752,z:.045,dx:0,dz:0,sway:0,
       index:0,rate:1,stage:'approach',skip:null,hide:false,chart:false,fade:0}
   flash=0
   animate(state)
   ctx.avatar.settle()
   ctx.avatar.pose({visible:false,invulnerableFor:2.97})
   ctx.sound('select')
 }
 function near(){
   if(ride)return {text:msg('returnEntrance'),fn:leave}
   if(!ctx.available||ctx.time<ready)return
   const player=ctx.player
   if(abs(player.x-F.x)>86||abs(player.z-F.z)>85)return
   const q=stationLocal(local,player)
   const gate=hypot(q.x-F.lobby,q.z-F.lobbyZ)<5.76&&abs(q.y-.12)<1.09
   const platform=q.z> -9.85&&q.z< -3.56&&abs(q.x)<18.28&&abs(q.y-F.platform)<.83
   const stair=q.x>F.stair-1.18&&q.x<F.landing&&abs(q.z-F.lane)<1.97&&
     abs(q.y-interpolate(.111,F.platform,clamp((q.x-F.stair)/(F.landing-F.stair))))<.46
   if(!gate&&!platform&&!stair)return
   return {text:platform?msg('board'):boarding,fn:()=>ctx.focus.start()}
 }
 function exit(reason){
   if(!ride)return false
   state.offset=state.phase-state.cabin*PITCH-OMEGA*ctx.time
   state.door=0;state.rider=false
   const normal=reason==='arrived'
   ride=null;ready=ctx.time+.62
   animate(state)
   stationWorld(position,F.lobby,.113,F.lobbyZ)
   ctx.avatar.settle()
   ctx.avatar.pose({position,visible:true,yaw:heading+PI,face:heading+PI,pitch:-.067,invulnerableFor:1.67})
   if(normal)ctx.events.emit('travel.arrived',{mode:'wheel',station:title})
   return true
 }
 function leave(){
   if(!ride||ride.stage==='exit')return
   ride.stage='exit';ride.leaving=0
   ctx.sound('liftClose')
 }
 function approach(r,dt,input){
   if(input.taps.has('KeyQ')||input.taps.has('ArrowRight'))r.quick=true
   r.clock+=dt*(r.quick?4.34:1)
   const {from,hall,ramp,hold,clock,transfer}=r
   const up=hall+ramp
   const arriving=ease((clock-up)/hold)
   const entered=ease((clock-transfer)/2.042)
   const quay=from.y>F.platform-.78
   const d=quay?from.x:F.landing
   const q=quay?from.z:F.lane
   // Ease the selected cabin into its boarding position before opening
   // the sliding end doors. The support hoops continue to turn around it.
   state.phase=interpolate(r.phase,0,ease(clock/transfer))
   state.door=ease((clock-transfer+.93)/.84)*(1-ease((clock-transfer-1.645)/.69))
   if(clock<hall){
     const t=clock/hall
     stationWorld(position,interpolate(from.x,F.stair,t),.113,interpolate(from.z,F.lane,ease(t)))
   }else if(clock<up){
     const t=(clock-hall)/ramp
     stationWorld(position,interpolate(max(from.x,F.stair),F.landing,t),
       interpolate(max(.113,from.y),F.platform,t),interpolate(hall?F.lane:from.z,F.lane,ease(t)))
   }else{
     const x=interpolate(d,0,arriving)
     const z=interpolate(q,F.lane,arriving)
     stationWorld(position,x+r.x*ease((entered-.447)*4.43),F.platform,interpolate(z,r.z,entered))
   }
   const first=ease(clock/.934)
   yaw=arc(r.yaw,heading,first)
   yaw=arc(yaw,toward,ease((arriving-.363)/.637))
   yaw=arc(yaw,city,ease((entered-.699)/.301))
   const slope=ease((clock-hall+.45)/.77)*(1-ease((clock-up+.85)/1.01))
   pitch=interpolate(r.pitch,.034+.278*slope,first)-.106*entered
   if(!r.chime&&clock>transfer-.82){ctx.sound('liftBell');r.chime=true}
   if(clock>=transfer+2.381){
     state.phase=0;state.door=0
     r.stage='flight';r.fade=0
     r.guided=true;r.lookYaw=yaw;r.lookPitch=pitch
     ctx.sound('liftClose')
   }
 }
 function changeSegment(r,d){
   const pos=(r.skip?.to??state.phase)/segment
   const n=d>0?floor(pos+.016)+1:ceil(pos-.016)-1
   const to=clamp(n,0,8)*segment
   const distance=abs(to-state.phase)
   if(distance<.001)return
   r.skip={from:state.phase,to,time:0,duration:.7+.919*Math.sqrt(distance/segment)}
   ctx.sound('select')
 }
 function framePanorama(r){
   const to=panorama*segment
   const distance=abs(to-state.phase)/segment
   r.skip={from:state.phase,to,time:0,duration:ctx.reducedMotion?.16:.84+1.42*Math.sqrt(distance),
     view:view[panorama],yaw,pitch}
   r.index=0;r.rate=1;r.guided=false;r.chart=false
   ctx.sound('select')
 }
 function walk(r,dt,input){
   const k=input.keys
   const x=+k.has('KeyD')-k.has('KeyA')+(input.mx||0)
   const z=+k.has('KeyW')-k.has('KeyS')+(input.mz||0)
   const d=1.45/max(1,hypot(x,z)),a=yaw+F.angle
   const blend=1-Math.exp(-12*dt)
   r.dx=interpolate(r.dx,d*(x*cos(a)+z*sin(a)),blend)
   r.dz=interpolate(r.dz,d*(x*sin(a)-z*cos(a)),blend)
   // The upholstered central bench is a capsule in plan. Keep enough
   // space on either side and at the ends to walk around it in first person.
   const px=r.x,pz=r.z
   r.x=clamp(r.x+dt*r.dx,-1.144,1.144)
   r.z=clamp(r.z+dt*r.dz,-2.949,2.949)
   const end=clamp(r.z,-1.646,1.646)
   const length=hypot(r.x,r.z-end)
   if(length<.638){
     const m=.638/max(.0001,length)
     r.x*=m;r.z=end+(r.z-end)*m
   }
   r.sway+=hypot(r.x-px,r.z-pz)*5.28
 }
 function flight(r,dt,input){
   const tapped=input.taps
   if(tapped.has('KeyQ')){r.index=(r.index+1)%speed.length;ctx.sound('select')}
   if(tapped.has('ArrowLeft'))changeSegment(r,-1)
   if(tapped.has('ArrowRight'))changeSegment(r,1)
   if(panorama&&tapped.has('KeyR'))framePanorama(r)
   if(tapped.has('KeyC'))r.hide=!r.hide
   if(tapped.has('KeyF'))r.chart=!r.chart
   r.rate=interpolate(r.rate,speed[r.index],1-Math.exp(-7.2*dt))
   if(r.skip){
      const q=r.skip;q.time+=dt
      const progress=ease(q.time/q.duration)
      state.phase=interpolate(q.from,q.to,progress)
      if(q.view){
        if(input.dx||input.dy)q.view=null
        else{
          yaw=arc(q.yaw,q.view[0],progress)
          pitch=interpolate(q.pitch,q.view[1],progress)
        }
      }
      if(q.time>=q.duration)r.skip=null
   }else state.phase=min(TAU,state.phase+OMEGA*dt*r.rate)
   if(r.guided){
     const k=input.keys
     if((tapped.has('ArrowRight')||tapped.has('ArrowLeft')||k.has('ArrowRight')||k.has('ArrowLeft'))&&!input.dx)yaw=r.lookYaw
     if(abs(yaw-r.lookYaw)>.0001||abs(pitch-r.lookPitch)>.0001||
       k.has('KeyW')||k.has('KeyA')||k.has('KeyS')||k.has('KeyD')||
       abs(input.mx||0)+abs(input.mz||0)>.04)r.guided=false
     else{
       const phase=state.phase/segment
       const i=min(7,floor(phase)),t=ease(phase-i)
       const a=view[i],b=view[i+1]
       r.lookYaw=yaw=interpolate(a[0],b[0],t)
       r.lookPitch=pitch=interpolate(a[1],b[1],t)
     }
   }
   walk(r,dt,input)
   cabinPosition(centre,state.phase)
   stationWorld(position,centre.x+r.x,centre.y+F.floor,r.z)
   if(state.phase>=TAU-.000001)leave()
 }
 function update(dt,input){
   const r=ride
   if(!r)return
   const player=ctx.player
   position.set(player.x,player.y,player.z)
   yaw=player.yaw;pitch=player.pitch
   flash=max(0,flash-dt)
   if(r.stage==='approach')approach(r,dt,input)
   else if(r.stage==='flight')flight(r,dt,input)
   else{
     r.leaving+=dt
     r.fade=ease(r.leaving/.45)
     if(r.leaving>=.627){
        ctx.sound('liftBell')
        ctx.focus.end('arrived')
        return
     }
   }
   pitch=clamp(pitch,-1.173,1.134)
   ctx.avatar.pose({position,yaw,pitch,face:yaw,visible:false,invulnerableFor:2.93})
   animate(state)
   if(r.stage==='flight'&&!r.stamped&&position.y>stampHeight){
     r.stamped=true
     ctx.events.emit('travel.height',{mode:'wheel',altitude:position.y})
   }
   if(input.taps.has('KeyJ')||input.taps.has('Mouse0'))shoot()
 }
 function eye(camera){
   const r=ride
   if(!r)return false
   const motion=.014*sin(r.sway)*min(1,hypot(r.dx,r.dz))
   const player=ctx.player
   camera.position.set(player.x,player.y+1.596+motion,player.z)
   camera.rotation.set(clamp(player.pitch,-1.173,1.134),-player.yaw,0,'YXZ')
   camera.fov=69.1;camera.near=.043
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 function obstructed(start,target){
   stationLocal(local,target)
   const dx=local.x-start.x,dy=local.y-start.y,dz=local.z-start.z
   const l=dx*dx+dy*dy
   if(l<.001)return false
   for(const k of [-2,-1,1,2]){
     cabinPosition(centre,state.phase+k*PITCH)
     const x=centre.x-start.x,y=centre.y-start.y
     const t=(dx*x+dy*y)/l
     if(t>0&&t<1&&abs(start.z+t*dz)<3.54&&hypot(x-t*dx,y-t*dy)<2.08)return true
   }
   return false
 }
 const altitude=()=>round(ctx.player.y-F.y-F.floor)
 function draw(c,w,h){
   const r=ride
   if(!r||r.hide&&r.stage!=='exit')return
   c.save()
   if(r.stage==='exit'){
     c.fillStyle='rgba(17,30,37,'+r.fade+')'
     c.fillRect(0,0,w,h)
     c.restore();return
   }
   const large=w>760,small=w<465
   const flight=r.stage==='flight'
   const f=flight?state.phase/TAU:clamp(r.clock/(r.transfer+2.381))
   const section=names[round(f*8)]
   const phase=flight?section:r.clock<r.hall?msg('ticketHall'):r.clock<r.hall+r.ramp?msg('toCabins'):msg('boardingCabin',{cabin:String(state.cabin+1).padStart(2,'0')})
   const x=small?13:24,y=small?16:23
   const gradient=c.createLinearGradient(0,0,0,132)
   gradient.addColorStop(0,'rgba(6,20,31,.74)');gradient.addColorStop(1,'rgba(6,20,31,0)')
   c.fillStyle=gradient;c.fillRect(0,0,w,132)
   function text(label,x,y,n,colour='#f3f7ed',weight=500,align='left'){
     c.font=weight+' '+n+'px "Avenir Next","PingFang SC",sans-serif'
     c.fillStyle=colour;c.textAlign=align;c.textBaseline='middle';c.fillText(label,x,y,align==='center'?w-34:align==='right'?w*.3:w*.56)
   }
   c.lineCap='round';c.lineWidth=2
   const ring=(n,color)=>{c.beginPath();c.strokeStyle=color;c.arc(x+21,y+21,19.6,-PI/2,n*TAU-PI/2);c.stroke()}
   ring(1,'#ffffff59');ring(max(.002,f),'#f5c876')
   text(String(state.cabin+1).padStart(2,'0'),x+21,y+22,15,'#fff3d4',600,'center')
   text(banner,x+56,y+8,10.8,'#f6d6a1',600)
   text(phase,x+56,y+31,17,'#ffffff',600)
   if(flight){
     text(msg('altitude',{distance:altitude()}),w-x,y+10,22,'#f8faf3',500,'right')
     text((r.skip?msg('changingSection'):speed[r.index]+'×')+'   '+msg.number(f,{style:'percent'}),w-x,y+34,13,'#f5d7a5',600,'right')
     const camera=r.chart?ctx.camera.view:null
     if(camera){
       const aim=vec(),ref=vec(),observer=stationLocal(vec(),camera.position),shown=[]
       for(const {name,x:X,y:Y,z:Z} of landmarks){
         ref.set(X,Y,Z)
         const distance=hypot(ctx.player.x-X,ctx.player.y-Y,ctx.player.z-Z)
         aim.copy(ref).project(camera)
         if(aim.z<=0||aim.z>1||abs(aim.x)>.78||abs(aim.y)>.65||obstructed(observer,ref))continue
         const x=w*(1+aim.x)/2,y=h*(1-aim.y)/2
         const label=msg('distanceToLandmark',{name,distance:round(distance)})
         c.font='500 12px "PingFang SC", sans-serif'
         const width=c.measureText(label).width+20
         if(x<width*.5+7||x>w-width*.5-7||y<102||y>h-65||
           shown.some(p=>abs(p.x-x)<(width+p.width)*.5+4&&abs(p.y-y)<34))continue
         shown.push({x,y,width})
         c.fillStyle='#0e222ede';c.fillRect(x-width*.5,y-33,width,25)
         text(label,x,y-20,12,'#ffefcc',500,'center')
         c.fillStyle='#ffd683';c.beginPath();c.arc(x,y,3,0,TAU);c.fill()
       }
     }
   }
   const base=ctx.touch?(flight?msg('touchRide'):msg('touchBoard')):flight?(large?msg('desktopRide'):
    msg('desktopRideCompact')):msg('desktopBoard')
   const controls=flight&&!ctx.touch&&panorama?msg('panoramaKey',{controls:base}):base
   c.font='500 13px "Avenir Next","PingFang SC",sans-serif'
   const len=min(w-18,c.measureText(controls).width+34)
   c.fillStyle='#0a202bd9';c.beginPath();c.roundRect((w-len)*.5,h-55,len,32,7);c.fill()
   text(controls,w*.5,h-38,small?11:13,'#faf8f1',500,'center')
   c.restore()
 }
 function shootable(){
   return !!(ride?.stage==='flight'&&!ride.skip&&ride.fade<.03)
 }
 function shoot(){
   if(!shootable()||flash>=.61)return
   ctx.media.capture('window',src=>{
     if(!src)return
     ctx.events.emit('camera.shutter',{profile:photo.profile})
     record={window:{src}}
     ctx.save.write(record)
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
 function location(){
   if(!ride)return ''
   return msg('location',{name:title,phase:ride.stage==='flight'?names[round(state.phase/segment)]:msg('boardingStation')})
 }
 return {
   ready:artReady,
   record:()=>({photographed:!!record.window}),
   enter,exit,near,update,eye,draw:hud,collection,location,destinations,
   status:()=>ride?.stage!=='flight'?'':ride.skip?msg('changingSection'):msg('altitude',{distance:altitude()}),
   get buttons(){
     if(!ride)return {}
     if(ride.stage==='exit')return {}
     const basic={KeyQ:msg('speed'),KeyE:msg('return')}
     if(ride.stage==='approach')return basic
     return {...basic,...(panorama?{KeyR:msg('panorama')}:{}),KeyF:msg('landmark'),KeyC:msg('interface'),...(shootable()?{Mouse0:msg('photo')}:{})}
   },
   get platform(){return ride?{role:'observation',profile:photo.profile}:null},
   get state(){
     return ride?{stage:ride.stage,phase:state.phase,cabin:state.cabin,rate:ride.rate,
       skip:!!ride.skip,hide:ride.hide,chart:ride.chart,shootable:shootable()}:null
   }
 }
}
