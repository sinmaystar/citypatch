import {Vector3,MathUtils} from 'three'
import {landmarks} from './landmarks.js'
import {portraits} from './portraits.js'
import {finder} from './finder.js'
import {gallery} from './gallery.js'
import {styles} from './styles.js'

const {cos,exp,max,sin}=Math
const {clamp,smoothstep}=MathUtils

function timestamp(weather){
 const {local,rain,wet,night,altitude}=weather
 return {clock:local,conditions:rain>.43?'rain':wet>.37?'wet':night>.64?'night':altitude<.24?'dusk':'day'}
}

function withoutMedia(rows){
 return Object.fromEntries(Object.entries(rows).map(([id,{score,time}])=>[id,{score,time}]))
}

export function create(ctx){
 const {t}=ctx
 const art=ctx.layers?.['photo-art']??{}
 const saved=ctx.save.read()
 const progress={landmarks:saved.landmarks??{},portraits:saved.portraits??{}}
 const prints=saved.prints??{}
 const viewfinder={zoom:false,shutter:0}
 const landmarksBook=landmarks(ctx,art)
 const portraitBook=portraits(ctx,art,id=>progress.portraits[id]?.score,viewfinder)
 const {subjects}=landmarksBook
 const pairs=portraitBook.spots.map(s=>({
   id:s.id,name:s.title,detail:t('pairDetail',{site:s.site,first:s.name,second:s.friend}),start:portraitBook.destination(s)
 }))
 const profiles=new Set(ctx.config.profiles??[])
 const captions=new Map()
 const sites=[
   ...subjects.map(s=>({...s.start,id:'photo-'+s.id,photo:s.id,tag:t('landmarkTag'),name:t('landmarkDestination',{name:s.name})})),
   ...pairs.map((s,i)=>({...s.start,id:'photo-'+s.id,photo:s.id,tag:t('portraitTag'),name:t('portraitDestination',{site:portraitBook.spots[i].site})}))
 ]
 const byId=new Map([...subjects,...pairs].map(({id,start})=>[id,start]))
 const forward=new Vector3(),back=new Vector3()
 let pending=false,caption='',footHeight,seatView

 function onFoot(){
   const {down,seated,grounded}=ctx.player
   return !ctx.focus.platform&&!down&&!seated&&grounded
 }
 function mount(){
   const p=ctx.focus.platform
   if(!p||!Number.isFinite(p.eyeHeight)||p.eyeHeight<=0)return
   if(ctx.player.seated&&!ctx.player.down)return p
 }
 function enter(){
   const seat=mount()
   if(seat){
     const {yaw,pitch}=ctx.player
     seatView={yaw,pitch,height:seat.eyeHeight}
   }else if(!onFoot())return false
   ctx.avatar.pose({visible:false})
   ctx.camera.cut()
   footHeight=undefined
 }
 function exit(){
   if(seatView&&ctx.focus.owns){
     const {yaw,pitch}=seatView
     ctx.avatar.pose({yaw,pitch})
   }
   seatView=undefined
   pending=viewfinder.zoom=false
   viewfinder.shutter=0
   caption=''
 }
 function record({summary=false}={}){
   if(summary)return {landmarks:withoutMedia(progress.landmarks),portraits:withoutMedia(progress.portraits)}
   return structuredClone(progress)
 }
 function acknowledge(message,success=true){
   caption=message
   viewfinder.shutter=success?.94:.759
   ctx.sound('snap')
 }
 function award(shot,src){
   const {section,id,score,pay}=shot
   if(pay){
     const value={src,score,time:timestamp(ctx.weather())}
     const next={...progress,prints,[section]:{...progress[section],[id]:value}}
     if(!ctx.save.award(pay,next))return false
     progress[section][id]=value
     return true
   }
   if(section)progress[section][id]={src,score,time:timestamp(ctx.weather())}
   else prints[id]={src}
   return ctx.save.write({...progress,prints})
 }
 function landscape(camera,profile){
   const frame=landmarksBook.inspect(camera,profile)
   const score=landmarksBook.expose(camera,frame)
   if(!score)return
   const {id,name}=frame.place,previous=progress.landmarks[id]
   let pay=0
   if(!previous)pay=subjects.every(s=>s.id===id||progress.landmarks[s.id])?690:90
   const message=t(pay>100?'setComplete':pay?'shotReward':previous.score>=score?'bestRetained':'newRecord',{name,score,pay})
   return {section:'landmarks',id,score,pay,message,key:previous?.score>=score?null:'landmark-'+id}
 }
 function take(){
   if(pending||viewfinder.shutter>=.64)return
   pending=true
   let shot
   ctx.media.capture(()=>{
     pending=false
     const camera=ctx.camera.view
     const pair=portraitBook.expose(camera)
     if(pair){
       acknowledge(pair.caption,pair.ok)
       if(!pair.ok||progress.portraits[pair.id]?.score>=pair.score)return null
       shot={section:'portraits',...pair}
       return 'portrait-'+pair.id
     }
     const wild=ctx.events.query('wildlife.photo')
     if(wild){
       shot={...wild,section:null}
       acknowledge(wild.caption)
       return 'wildlife-'+wild.id
     }
     shot=landscape(camera)
     if(shot){
       acknowledge(shot.message)
       return shot.key
     }
     shot={id:'free'}
     acknowledge(t('scenerySaved'))
     return 'free'
   },src=>{
     if(!award(shot,src))caption=shot.pay?t('missedSave'):t('temporaryPhoto',{caption})
   },true)
 }
 function passengerExposure(profile){
   if(!profiles.has(profile)||ctx.focus.platform?.profile!==profile)return
   captions.delete(profile)
   const shot=landscape(ctx.camera.view,profile)
   if(!shot)return
   captions.set(profile,shot.message)
   if(shot.key)ctx.media.capture(shot.key,src=>{
     if(!award(shot,src))captions.set(profile,shot.pay?t('missedSave'):t('temporaryPhoto',{caption:shot.message}))
   },true)
 }
 ctx.events.on('camera.frame',({profile}={})=>{
   if(!profiles.has(profile)||ctx.focus.platform?.profile!==profile)return
   const frame=landmarksBook.inspect(ctx.camera.view,profile)
   if(frame?.place)return {subject:frame.place.id,framed:frame.framed}
 })
 ctx.events.on('camera.shutter',({profile}={})=>passengerExposure(profile))
 ctx.events.on('camera.caption',({profile}={})=>{
   if(ctx.focus.platform?.profile===profile)return captions.get(profile)
 })
 ctx.events.on('camera.active',()=>ctx.focus.owns)
 ctx.events.on('camera.viewfinder',()=>({active:ctx.focus.owns,...viewfinder}))
 ctx.events.on('crowd.corridor',()=>{
   const request=portraitBook.request
   if(!request)return
   const {x,y,z}=ctx.focus.owns?ctx.camera.view.position:request.from
   return {...request,from:{x,y,z},startRadius:1.581,endRadius:2.304}
 })
 ctx.events.on('photography.destination',({id}={})=>{
   const point=byId.get(id)
   if(point)return {...point}
 })

 function actions(){
   if(ctx.focus.owns)return [{code:'KeyC',label:t('closeCamera'),run:()=>ctx.focus.end()}]
   if(ctx.available&&(onFoot()||mount()))return [{code:'KeyC',label:t('camera'),touch:true,run(){
     const seat=mount()
     if(seat&&Math.abs(seat.speed)>.5)ctx.notify(t('brakeFirst'))
     else ctx.focus.start()
   }}]
   return []
 }
 function near(){
   if(!ctx.focus.owns&&onFoot())return portraitBook.talk()
 }
 function update(dt,input){
   const {keys,taps}=input
   if(taps.has('KeyE')){
     ctx.focus.end()
     return
   }
   if(!seatView)ctx.avatar.walk(dt,input)
   if(seatView?!mount():!onFoot()){
     ctx.focus.end()
     portraitBook.reset()
     return
   }
   if(!seatView)portraitBook.update()
   viewfinder.shutter=max(0,viewfinder.shutter-dt)
   viewfinder.zoom=keys.has('Mouse2')||keys.has('KeyK')||taps.has('Mouse2')||taps.has('KeyK')
   if(taps.has('Mouse0')||taps.has('KeyJ'))take()
 }
 function eye(camera,dt){
   const p=ctx.player
   const smoothing=dt?1-exp(-15*dt):1
   footHeight=footHeight===undefined?p.y:footHeight+(p.y-footHeight)*smoothing
   const pitch=clamp(p.pitch,-1.39,1.3),level=cos(pitch)
   forward.set(sin(p.yaw)*level,sin(pitch),-cos(p.yaw)*level)
   back.copy(forward).negate()
   camera.position.set(p.x,footHeight+(seatView?.height??1.65-.46*p.low),p.z)
   const arm=ctx.physics.clearance(camera.position,back,.12)
   camera.position.addScaledVector(back,clamp(arm,0,.12))
   camera.lookAt(back.copy(camera.position).add(forward))
   const fov=viewfinder.zoom?23:63.5+17.5*(1-smoothstep(camera.aspect,.53,1.37))
   camera.fov+=(fov-camera.fov)*smoothing
   const clearance=seatView?camera.position.y-ctx.terrain.land(p.x,p.z):0
   camera.near=clamp((clearance-180)*.017,.35,12)
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld(true)
   ctx.camera.hideAvatar()
   return true
 }
 function info(camera){
   return !portraitBook.request&&landmarksBook.inspect(camera)?.label||t('freeFraming',{city:ctx.city.name})
 }
 function status(){
   return viewfinder.shutter>0?caption:t('framing',{subject:info(ctx.camera.view)})
 }
 function draw(c,w,h){
   const camera=ctx.camera.view
   finder(c,w,h,{touch:ctx.touch,caption,info:info(camera),shutter:viewfinder.shutter})
   portraitBook.frame(c,w,h,camera)
 }
 function ambientDraw(c,w,h){
   if(onFoot()&&ctx.available)portraitBook.frame(c,w,h,ctx.camera.view)
 }
 function reset(){
   exit()
   portraitBook.reset()
   captions.clear()
 }
 return {
   enter,exit,near,actions,update,eye,draw,ambientDraw,status,record,styles,
   idle:portraitBook.update,reset,dispose:reset,
   layout:'viewfinder',directPointer:true,destinations:sites,
   get steer(){return !seatView},
   keys:t('keys'),
   get buttons(){
     return ctx.focus.owns?{KeyC:t('close'),KeyI:t('photoBook'),Mouse0:t('shutter'),Mouse2:t('zoom')}:{}
   },
   get state(){
     const active=ctx.focus.owns
     const target=active?landmarksBook.inspect(ctx.camera.view):undefined
     return {active,...viewfinder,caption,subject:target?.place?.id??null,framed:!!target?.framed,
       label:target?.label,captionOnly:!!target?.captionOnly}
   },
   describe(row){
     if(byId.has(row.photo)){
       const score=progress.landmarks[row.photo]?.score??progress.portraits[row.photo]?.score
       if(score)return {detail:t('recorded',{score})}
     }
   },
   collection(parent,scope){gallery(ctx,parent,scope,subjects,pairs,progress,prints)}
 }
}
