import {clearColumn,waterEntry} from './arrival.js'
import {t as msg} from './messages.js'
import * as T from 'three'
import {V,dir,clamp,dist} from '../../src/engine/math.js'
import {createDiveReef} from './models/angling-reef.js'
import {buoy,recorder} from './models/mooring.js'
import {diveHUD} from './hud.js'
import {diveCue} from './sound.js'
import {album} from './album.js'

const {min,max,abs,sin,cos,hypot,round,PI}=Math
const decimal=n=>msg.number(n,{minimumFractionDigits:1,maximumFractionDigits:1})
const smooth=p=>(p=clamp(p,0,1),p*p*(3-2*p))
const diveTime=.49
const holdTime=1.17
const waterName=msg('openWater')

export function create(ctx){
 const {water,terrain,avatar,sites}=ctx
 const regions=ctx.layers?.['water-regions']
 const labelAt=(x,z)=>regions?.at(x,z)?.name??ctx.config.waterName??waterName
 const piles=ctx.layers?.['dive-reef']?.piles??[]
 const pier=ctx.layers?.['dive-reef']?.pier
 const level=(x,z)=>water.level(x,z)
 const floor=(x,z)=>-water.depth(x,z)
 const bounds=terrain.bounds
 const maxAir=ctx.config.airSeconds??96
 const saved=ctx.save.read()
 const recovered=new Set(saved.recovered??[])
 const photos=saved.photos??{}
 let session,view,device,shownTarget,probe,cavern,sample,loading
 const marker=sites.length?ctx.stage.add(buoy()):null
 if(marker)marker.visible=false

 function record(){return {recovered:[...recovered]}}
 function sound(name,range){diveCue(ctx.sound,name,range)}

 function safe(x,z){
   return x>bounds.west&&x<bounds.east&&z>bounds.north&&z<bounds.south
 }
 function open(x,z){
   return safe(x,z)&&clearColumn(floor(x,z),terrain.ground(x,z,level(x,z)+6),level(x,z))&&!water.vessels(x,z,2.66).length
 }
 function plungePoint(p,deck){
   if(p.y>level(p.x,p.z)+6)return
   const minDistance=deck?3.67:0
   for(const [a,b] of [[0,2],[3,5],[6,10],[11,12]])for(let r=minDistance;r<8.62;r+=.59){
     for(let i=a;i<=b;i++){
       const yaw=p.yaw+(i%2?-1:1)*Math.ceil(i/2)*PI/6
       const dx=sin(yaw),dz=-cos(yaw),x=p.x+dx*r,z=p.z+dz*r
       if(open(x,z)&&p.y<=level(x,z)+6&&(p.swimming||open(x-dx*1.19,z-dz*1.19)))return V(x,level(x,z),z)
     }
   }
 }
 function offer(){
   if(!ctx.available)return
   const p=ctx.player,deck=ctx.focus.platform?.role==='deck'
   if(!deck&&p.seated)return
   if(probe&&ctx.time<probe.until&&deck===probe.deck&&abs(p.yaw-probe.yaw)<.2&&dist(p,probe)<.42&&abs(p.y-probe.y)<.1)
     return probe.point
   const point=plungePoint(p,deck)
   probe={x:p.x,y:p.y,z:p.z,yaw:p.yaw,deck,until:ctx.time+.16,point}
   return point
 }
 function start(){
   const deck=ctx.focus.platform
   if(deck&&abs(deck.speed)>4.6){
     ctx.notify(msg(ctx.touch?'slowTouch':'slowKeys'))
     return
   }
   const point=plungePoint(ctx.player,!!deck)
   if(!point){
     ctx.notify(msg('tooShallow'))
     return
   }
   return ctx.focus.start(point,{detach:!!deck})
 }
 function near(){
   if(session)return
   if(offer())return {text:msg('dive'),fallback:true,fn:start}
 }
 function actions(){
   if(!ctx.available)return []
   if(offer()||ctx.player.swimming&&ctx.player.y<=level(ctx.player.x,ctx.player.z)+.15)
     return [{code:'KeyZ',label:msg('dive'),touch:true,run:start}]
   return []
 }
 function idle(){
   if(!marker)return
   const p=ctx.player,t=ctx.time
   const dest=sites.find(q=>!recovered.has(q.id)&&dist(p,q)<186&&p.y<260)
   marker.visible=!!dest
   if(!dest)return
   const {x,z}=dest,u=sin(.53*t+z)*.33,v=cos(.58*t+x)*.21
   marker.position.set(x+u,level(x+u,z+v)+water.wave(x+u,z+v,t),z+v)
   marker.rotation.set(.16*sin(1.224*t+z),t*.148,.083*cos(2.12*t+x))
 }
 function enter(end){
   if(!end||!open(end.x,end.z))return false
   const p=ctx.player,cam=ctx.camera.view
   const position=V(end.x,end.y,end.z)
   position.y-=min(.93,-floor(end.x,end.z)*.6)
   const velocity=V(0,-1.01,0)
   session={
     position,velocity,safe:V(end.x,end.y,end.z),stage:end.y,start:cam.position.clone(),rotation:cam.quaternion.clone(),
     lens:cam.fov,elapsed:0,air:maxAir,maxDepth:0,nextBreath:1.3,kick:0,
     ping:-100,capture:-10,toastTime:-100,range:Infinity,lock:0
   }
   if(marker)marker.visible=false
   avatar.settle()
   avatar.pose({position,velocity,swimming:true,visible:false,pitch:clamp(p.pitch,-.53,.01)})
   ctx.notify('')
   sound('stroke')
 }
 function surfacePoint({position,safe:previous,stage}){
   if(open(position.x,position.z))return position
   if(open(previous.x,previous.z))return previous
   for(let r=1.4;r<20;r+=1.4)for(let i=0;i<12;i++){
     const a=i*PI/6,x=position.x+r*sin(a),z=position.z+r*cos(a)
     if(level(x,z)===stage&&open(x,z))return V(x,stage,z)
   }
   return previous
 }
 function exit(reason){
   if(!session)return
   const {forced,maxDepth,elapsed}=session
   const p=ctx.player,point=surfacePoint(session)
   avatar.pose({position:V(point.x,level(point.x,point.z),point.z),velocity:V(),
     swimming:true,airborne:false,face:p.yaw,pitch:clamp(p.pitch,-.27,.12),invulnerableFor:2})
   ctx.camera.cut()
   ctx.stage.refresh()
   session=null
   if(reason==='surface'||reason==='leave'){
     sound('resurface')
     ctx.notify(msg(forced?'forcedSurface':'surfaced',{depth:decimal(maxDepth),time:Math.floor(elapsed)}))
   }
 }
 function notice(text,seconds=2.6){
   session.toast=text;session.toastTime=ctx.time+seconds
 }
 function ping(){
   session.ping=ctx.time;session.echo=null;sound('ping')
   if(session.range>155)notice(msg('sonarNoSignal'),2)
 }
 function closest(s){
   let range=200,target,mark
   for(const site of sites){
     if(recovered.has(site.id))continue
     const d=dist(s.position,site)
     if(d>=range)continue
     const y=level(site.x,site.z)+floor(site.x,site.z)+.51
     const r=hypot(d,y-s.position.y)
     if(r>=range)continue
     range=r;target=site;mark=V(site.x,y,site.z)
   }
   Object.assign(s,{range,target,mark,near:range<1.94})
 }
 function update(dt,input){
   const s=session,{position:p,velocity:v}=s
   const player=ctx.player,t=ctx.time
   const tap=k=>input.taps.has(k),down=k=>input.keys.has(k)||tap(k)
   const jump=down('Space'),boost=down('ShiftLeft')||down('ShiftRight')
   s.elapsed+=dt
   avatar.pose({invulnerableFor:1})
   if(s.elapsed<diveTime)return
   if(!s.burst){
     s.burst=true;sound('plunge');closest(s)
     notice(ctx.touch?msg('surveyTouch'):msg('surveyKeys'),3.6)
   }
   const {yaw,pitch}=player
   const side=+down('KeyD')-down('KeyA')+(input.mx??0)
   const forward=+down('KeyW')-down('KeyS')+(input.mz??0)
   // Vertical controls override the pitch of the fin stroke.
   const vertical=+jump-down('KeyZ')
   const wish=dir(yaw,pitch).multiplyScalar(forward).addScaledVector(dir(yaw+PI/2),side)
   if(vertical)wish.y=vertical*(1+max(0,wish.y*vertical)*.42)
   const effort=min(1,wish.length()),fast=boost&&effort>.02&&!s.forced
   const depth=s.stage-p.y
   s.air=max(0,s.air-dt*(1+.009*depth+(fast?.76:.18*effort)))
   s.maxDepth=max(s.maxDepth,depth)
   if(s.air<=max(1,depth/3.1)){
     if(!s.forced){notice(msg('safetyBag'));sound('plunge')}
     s.forced=true
   }
   if(s.forced)wish.set(0,1,0)
   s.kick+=dt*(fast?7.47:4.16)*effort
   const pulse=1+.104*sin(s.kick*2)*effort
   wish.clampLength(0,1).multiplyScalar(s.forced?4.15:(fast?4.74:2.41)*pulse)
   v.lerp(wish,1-Math.exp(-dt*(s.forced?8.5:5.7)))
   const nx=p.x+v.x*dt,nz=p.z+v.z*dt
   const clear=(x,z)=>safe(x,z)&&level(x,z)===s.stage&&floor(x,z)<min(-.734,-depth-.298)
   if(clear(nx,nz)){p.x=nx;p.z=nz}
   else if(clear(nx,p.z)){p.x=nx;v.z=0}
   else if(clear(p.x,nz)){p.z=nz;v.x=0}
   else{v.x=v.z=0}
   function avoid(x,z,radius){
     const r=hypot(p.x-x,p.z-z)
     if(r>radius||r<.00001)return
     const dx=(p.x-x)/r,dz=(p.z-z)/r
     p.x+=(radius-r)*dx;p.z+=(radius-r)*dz
     const dot=min(0,dx*v.x+dz*v.z)
     v.x-=dot*dx;v.z-=dot*dz
   }
   for(const [x,z] of piles)avoid(x,z,.778)
   if(s.target&&p.y<s.mark.y+.773)avoid(s.target.x,s.target.z,.78)
   p.y=max(s.stage+floor(p.x,p.z)+.441,p.y+v.y*dt)
   const canSurface=open(p.x,p.z)
   if(canSurface)s.safe.copy(p)
   if(p.y>s.stage-.105&&(jump||s.forced)){
     if(s.forced||canSurface){ctx.focus.end('surface');return}
     notice(msg('blockedAbove'),1)
   }
   p.y=min(s.stage-.119,p.y)
   avatar.pose({position:p,velocity:v})
   closest(s)
   if(tap('KeyQ')||tap('Mouse2')||tap('KeyK')||s.elapsed>.915&&s.target&&s.ping< -50)ping()
   if(s.target&&s.range<155&&t-s.ping>.173+s.range*.009&&s.echo!==s.ping){
     s.echo=s.ping;sound('echo',s.range)
   }
   s.lock=s.near&&down('KeyE')?min(1,s.lock+dt/holdTime):max(0,s.lock-dt*2.34)
   if(s.lock>=1&&s.target){
     const q=s.target
     const n=recovered.size+1,award=n===sites.length?1150:250
     s.lock=0
     if(!ctx.save.award(award,{recovered:[...recovered,q.id],photos})){
       notice(msg('missedSave'))
       return
     }
     recovered.add(q.id)
     ctx.sound('coin')
     notice(msg('recordReward',{place:q.name,count:n,total:sites.length,reward:award}),4.1)
     closest(s)
   }
   if((tap('KeyJ')||tap('Mouse0')||tap('KeyC'))&&t-s.capture>.53)s.photo=true
   if(s.elapsed>s.nextBreath){
     s.nextBreath=s.elapsed+(fast?2.15:3.51)+.24*sin(t*3.44)
     sound(s.air<18?'urgent':'breathe')
   }
 }
 function audio(playing){
   const submerged=!!session&&playing&&ctx.sound.active
   if(submerged&&ctx.sound.ready&&!cavern){
     if(sample!==undefined)cavern=sample?ctx.sound.loop('file',0,270,sample):ctx.sound.loop('noise',0,270)
     else if(!loading){
       loading=true
       ctx.sound.decode(ctx.assets.cavern).then(audio=>{sample=audio},()=>{sample=null})
     }
   }
   cavern?.gain.setTargetAtTime(submerged?(sample?.duration ? .46 : .27):0,ctx.sound.time,.45)
   if(session)return {ambience:0}
 }
 function findSubject(yaw){
   const cam=view.camera
   let best,score=Infinity
   for(const model of view.specimens){
     if(!model.visible||!model.parent.visible)continue
     const p=model.localToWorld(V(-.41,0,0)),range=p.distanceTo(cam.position)
     p.project(cam)
     if(p.z>=1||p.z<0||range>8.3)continue
     const off=hypot(p.x*cam.aspect,p.y)
     if(off>.273+min(.26,model.scale.x/range*.531))continue
     const value=off+.028*range
     if(value<score){
       best={name:model.name,id:model.userData.fishId,range,cm:round(100*model.scale.x),
         rating:clamp(round(106-off*87-max(0,range-1.64)*7.2-abs(model.rotation.y+yaw)%PI*2.7),7,100)}
       score=value
     }
   }
   return best
 }
 function shoot(){
   const {subject,stage,position}=session
   session.capture=ctx.time;session.photo=false;sound('snap')
   if(!subject){notice(msg('photoNoFish'),1.8);return}
   const old=photos[subject.id],upgrade=!old||old.rating<subject.rating
   const award=old?35:170
   if(upgrade){
     const {id,range,cm,rating}=subject
     const {x,z}=position
     const depth=+(stage-position.y).toFixed(1)
     const owner=session
     ctx.media.capture('dive-'+id,src=>{
       const photo={id,range,cm,rating,x,z,depth,src}
       const paid=!!src&&ctx.save.award(award,{...record(),photos:{...photos,[id]:photo}})
       if(paid)photos[id]=photo
       if(session===owner)notice(paid?msg(old?'photoRecord':'photoFirst',{name:subject.name,score:rating,reward:award}):msg('missedSave'),2.15)
     })
   }else notice(msg('photoBest',{name:subject.name,score:subject.rating,best:old.rating}),2.15)
 }
 function eye(camera){
   const {elapsed,start,stage,position,rotation,lens}=session
   const {pitch,yaw}=ctx.player
   const u=clamp(elapsed/diveTime,0,1),k=ctx.reducedMotion?1:smooth(u*1.18)
   camera.near=.063
   camera.position.copy(start).lerp(position,k)
   camera.position.y=stage+max(.119,(start.y-stage)*(1-u**4)+sin(PI*u)*.387)
   camera.quaternion.copy(rotation).slerp(new T.Quaternion().setFromEuler(new T.Euler(pitch-.42,-yaw,0,'YXZ')),k)
   camera.fov=lens+(74-lens)*k
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 function composite(frame){
   const s=session
   if(s.elapsed<diveTime)return false
   if(!view){
     view=createDiveReef({water,regions,sites,piles,pier,name:ctx.config.waterName??waterName})
     device=recorder(view)
   }
   const {yaw,pitch}=ctx.player,t=ctx.time
   const roll=ctx.reducedMotion?0:.008*sin(1.58*t)+.0032*sin(s.kick)
   const look=pitch-.42*(1-smooth((s.elapsed-diveTime)/.59))+.0064*cos(1.54*t)
   view.update({...s.position,yaw,pitch:look},s.stage-s.position.y+.012*sin(t*2.31),
     {time:t,day:ctx.weather().day,width:frame.width,height:frame.height})
   const cam=view.camera
   cam.rotateZ(roll);cam.updateMatrixWorld()
   view.uniforms.cameraBasis.value.setFromMatrix4(cam.matrixWorld)
   device.visible=!!s.target&&s.range<24
   if(device.visible){
     const {x,z}=s.target,y=s.mark.y-.51-s.stage
     device.position.copy(view.local(x,y,z))
     if(s.target!==shownTarget){device.userData.relocate(x,y,z);shownTarget=s.target}
   }
   s.subject=findSubject(yaw)
   frame.render(view.scene,cam)
   if(s.photo)shoot()
   return true
 }
 const destinations=sites.map(q=>({
   id:'plugin-diving-'+q.id,site:q.id,name:msg('destination',{place:q.name}),en:q.en??'',
   ...waterEntry(q,level),label:msg('title'),raw:true
 }))
 return {
   temporal:false,weatherEffects:false,muffled:true,near,actions,idle,enter,exit,update,eye,composite,audio,destinations,record,
   escape:()=>ctx.focus.end('surface'),
   get directPointer(){return ctx.focus.owns},
   get buttons(){
     return {KeyZ:msg('descend'),Space:msg('ascend'),ShiftLeft:msg('boost'),KeyQ:msg('sonar'),Mouse0:msg('photo'),KeyE:session?.near?msg('recover'):''}
   },
   draw:(c,w,h)=>diveHUD(c,w,h,{
     ...session,view,maxAir,touch:ctx.touch,time:ctx.time,player:ctx.player,count:recovered.size,total:sites.length
   }),
   status(){
     if(!session)return
     const {stage,position,air,target,range,ping,echo,toast,toastTime}=session
     const age=ctx.time-ping
     const depth=msg('depth',{depth:decimal(stage-position.y)})
     const signal=age<7.28&&target&&range<155
       ?echo===ping?msg('sonarEcho',{place:target.name,distance:decimal(range)}):msg('ping')
       :''
     return [view?.site??waterName,depth,msg('air',{time:Math.ceil(air)}),signal,toastTime>ctx.time&&toast].filter(Boolean).join(' · ')
   },
   describe(row){
     if(row.plugin==='diving'&&recovered.has(row.site))return {label:msg('recovered')}
   },
   collection:parent=>album(parent,ctx.media,sites,recovered,photos,ctx.touch,labelAt),
   dispose(){
     view?.dispose()
     if(marker){marker.geometry.dispose();marker.material.dispose();ctx.stage.remove(marker)}
   },
   get state(){
     const s=session
     if(!s)return {active:false}
     return {active:true,elapsed:s.elapsed,depth:s.stage-s.position.y,maxDepth:s.maxDepth,air:s.air,forced:!!s.forced,
       site:view?.site,range:s.range,lock:s.lock,toast:s.toast,target:s.target?.id,
       mark:s.mark&&{x:s.mark.x,y:s.mark.y,z:s.mark.z},subject:s.subject&&{...s.subject},photos:Object.keys(photos)}
   }
 }
}
