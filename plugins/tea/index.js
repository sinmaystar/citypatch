// Tea is poured at the existing furniture. Exiting always puts the guest
// back on the same walkable patch. The same governor handles a tap, a
// sustained press, repeated top-ups and an interrupted pour.
import {teaSetting,blends,ml} from './teaware.js'
import {teaHUD,teaInstruction,teaScore} from './tea-ui.js'
const {abs,min,max,cos,sin,round,hypot,atan2,exp}=Math
const move=(v,t,r)=>v+min(r,max(-r,t-v))
const smooth=t=>min(1,max(0,t))**2*(3-2*min(1,max(0,t)))
function bell(sound,tone=1){
 sound.pulse('sine',1611*tone,1592*tone,.215,.017,.005)
 sound.pulse('sine',2642*tone,2639*tone,.109,.008,.02)
 sound.pulse('noise',2291,1147,.032,.029,.033)
}
function reset(v){
 Object.assign(v,{phase:'ready',index:v.index??0,reach:0,raise:0,tilt:0,hot:0,pending:0,
   sip:0,drinking:false,lift:0,time:0,age:0,drank:0,impact:0,inFlight:0,falling:0,volume:0,waste:0,done:0,score:null,won:0,
   tip:0,sound:0,tasted:false,zoom:0,reset:true,savePending:false})
}
function saveScore(ctx,v,best){
 const coins=best[v.index]<92&&v.score>=92?45:0
 const next=best.slice()
 next[v.index]=max(best[v.index],v.score)
 const saved=coins?ctx.save.award(coins,{best:next}):ctx.save.write({best:next})
 v.savePending=!saved
 if(!saved)return
 best[v.index]=next[v.index]
 v.won=coins
 if(coins)ctx.sound('coin')
 else bell(ctx.sound,1.043)
}
// Integrate at a fixed step. Spin and fluid momentum must not depend on
// the render rate. Positive wrist angle tips the spout towards the cup.
function pour(ctx,v,pressed,dt,best){
 v.time+=dt;v.age+=dt
 if(v.volume>.01)v.hot+=dt
 if(v.phase==='pour'){
   if(!pressed||v.volume>=1)v.pending+=dt
   else v.pending=0
   const arm=v.pending<.47||v.time<.31||v.tilt>.023||v.inFlight>0
   const hold=pressed&&v.volume<1
   const active=hold||arm
   v.reach=move(v.reach,active||v.raise>.02?1:0,dt*3.41)
   v.raise=move(v.raise,active&&v.reach>.877?1:0,dt*3.937)
   if(v.raise>.783)v.tilt=move(v.tilt,hold?.946:0,dt*(hold?2.977:4.483))
   v.done+=dt
   if(!active&&v.reach<=.001){
      v.phase='settled';v.age=0
      if(v.waste>.0001||v.volume>=1)ctx.sound('splash',.36)
      else bell(ctx.sound,.864)
   }
 }else if(v.phase==='drink'){
   v.reach=smooth(v.age*3.812)*(1-smooth((v.age-2.04)*4.11))
   v.lift=smooth((v.age-.247)*1.63)*(1-smooth((v.age-1.542)*1.94))
   v.sip=smooth((v.age-.837)*2.61)*(1-smooth((v.age-1.318)*3.741))
   v.drank=max(v.drank,v.sip)
   if(!v.tasted&&v.age>=1.021){
      v.tasted=true
      ctx.sound.pulse('noise',651,178,.301,.054,.02)
   }
   if(v.age>2.361){
     v.phase='finish';v.age=0
     const delta=abs(v.volume-blends[v.index].target)
     v.score=round(min(100,max(0,102.1-228*delta-v.waste*127)))
     if(v.volume>.041)ctx.avatar.heal(round(13*v.volume))
     saveScore(ctx,v,best)
   }
 }
 v.service.pose(v,dt)
}
export function create(ctx){
 const {t}=ctx
 let guest=null
 const best=ctx.save.read().best??[0,0,0]
 const seats=ctx.config.seats.map(q=>({...q,place:null}))
 const venue=ctx.config.venue??t('title')
 function prepare(seat){
   if(seat.place)return
   const obj=seat.place=teaSetting()
   const {x,y,z}=seat.table
   obj.root.position.set(x,y,z);obj.root.rotation.y=seat.yaw
   ctx.stage.add(obj.root)
 }
 function enter(seat){
   prepare(seat)
   const {x,y,z,yaw,pitch}=ctx.player
   const v=guest={seat,service:seat.place,base:{x,y,z},original:[yaw,pitch],a:-seat.yaw,index:0,accum:0}
   reset(v)
   ctx.avatar.settle()
   ctx.avatar.pose({position:seat.position,visible:false,yaw:v.a-.012,face:v.a-.012,pitch:-.481,shake:0})
   bell(ctx.sound,.736)
 }
 function exit(){
   const v=guest
   guest=null;v.service.rest()
   ctx.avatar.pose({position:v.base,yaw:v.original[0],face:v.original[0],pitch:v.original[1]})
 }
 function near(){
   if(guest)return {text:t('leave'),fn:()=>ctx.focus.end()}
   if(!ctx.available)return
   const p=ctx.player
   let nearest,limit=1.853
   for(const q of seats){
     const {x,y,z}=q.position
     if(abs(p.y-y)>.672)continue
     const d=hypot(p.x-x,p.z-z)
     if(d<limit){nearest=q;limit=d}
   }
   if(nearest)return {text:t('sit'),fn:()=>ctx.focus.start(nearest)}
 }
 function eye(camera){
    const v=guest
    if(!v)return false
    const p=ctx.player
    const d=.106+.049*v.zoom-.032*v.lift
    camera.position.set(p.x+d*sin(v.a),p.y+1.19+.027*v.zoom+.0022*sin(2.04*ctx.time),p.z-d*cos(v.a))
    camera.rotation.set(p.pitch,-p.yaw,0,'YXZ')
    const narrow=1-smooth((camera.aspect-.45)/.74)
    camera.fov=59.9-1.61*v.zoom+6.2*v.lift+19.4*narrow
    camera.near=.021;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    return true
 }
 function idle(){
    const p=ctx.player
    for(const s of seats){
       const visible=(s.table.x-p.x)**2+(s.table.z-p.z)**2+(p.y-s.position.y)**2<22.907**2
       if(visible)prepare(s)
       if(s.place)s.place.root.visible=visible
    }
 }
 function update(dt,input){
    const v=guest
    const tap=k=>input.taps.has(k),held=k=>input.keys.has(k)
    const press=tap('Mouse0')||tap('KeyJ'),pouring=held('Mouse0')||held('KeyJ')
    const switchLeft=tap('KeyA')||tap('KeyQ'),switchRight=tap('KeyD')||tap('KeyF')
    if(v.age>.16&&v.phase==='ready'&&(switchLeft||switchRight)){
        v.index=(v.index+(switchLeft?2:1))%3;v.age=0;bell(ctx.sound,1.16)
    }
    if(tap('KeyR')&&v.phase!=='drink'){
       v.service.rest();reset(v);bell(ctx.sound,.811)
    }else if(press&&v.phase==='finish'&&(v.savePending||v.age>.15)){
       if(v.savePending)saveScore(ctx,v,best)
       else {reset(v);v.service.rest()}
    }else if(press&&(v.phase==='ready'||v.phase==='settled')&&v.volume<1){
       v.phase='pour';v.pending=v.age=0
    }else if((tap('Space')||tap('Mouse2')||tap('KeyK'))&&v.phase==='settled'&&v.volume>.005){
       v.age=0;v.drinking=true;v.tasted=false;v.phase='drink'
    }
    v.impact=0
    const h=1/180
    v.accum+=dt
    while(v.accum>=h-1e-10){pour(ctx,v,pouring,h,best);v.accum-=h}
    if(v.impact>.00001&&v.time-(v.sound||0)>.072){
       v.sound=v.time
       const tone=726+v.volume*903
       ctx.sound.pulse('noise',2011-461*v.volume,551,.093,.036,.0)
       ctx.sound.pulse('sine',tone*1.181,tone,.075,.0044,.0)
    }
    v.service.finish(v,dt)
    const drinking=v.phase==='drink',action=v.phase==='pour'
    const zoom=action?.83:drinking?.42:v.phase==='settled'?.743:0
    v.zoom+=(zoom-v.zoom)*(1-exp(-dt*5.7))
    if(action||drinking||v.phase==='settled'&&v.age<.182){
       const target=drinking?-.689+v.lift*.418+v.sip*.225:-.513-.049*v.zoom
       const bearing=v.a+(action?.151:0)
       const speed=1-exp(-dt*7.4)
       const {yaw,pitch}=ctx.player
       ctx.avatar.pose({
          yaw:yaw+atan2(sin(bearing-yaw),cos(bearing-yaw))*speed,
          pitch:pitch+(target-pitch)*speed
       })
    }
 }
 return {directPointer:true,lockMenu:true,steer:false,
   get buttons(){if(!guest)return {};return {KeyE:t('leave'),KeyF:guest.phase==='ready'?t('switchTea'):null,
     Mouse0:t(guest.savePending?'saveRetry':guest.phase==='finish'?'refill':'pour'),Space:guest.phase==='settled'&&guest.volume>.005?t('sip'):null,KeyR:t('retry')}},
   status(){
     if(!guest)return
     const blend=blends[guest.index]
     return [t('tea.'+blend.id),teaInstruction(guest,ctx.touch,t),guest.phase==='finish'?teaScore(guest,ml,t):'',
       best[guest.index]?t('best',{score:best[guest.index]}):''].filter(Boolean).join(' · ')
   },
   record:()=>({best:best.slice()}),
   near,enter,exit,eye,idle,update,
   draw(c,w,h){if(guest)teaHUD(c,w,h,guest,blends[guest.index],ml,ctx.touch,best,t,venue)},
   get state(){
     if(!guest)return {seated:false}
     const {phase,index,volume,falling,waste,won,score}=guest
     return {seated:true,seat:seats.indexOf(guest.seat),phase,index,volume,falling,waste,won,score}
   }
 }
}
