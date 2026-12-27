import {poolKit} from './outfit.js'
import {stroke} from './stroke.js'
import {poolWake} from './wake.js'
const {max,min,abs,hypot,round,cos,sin}=Math
export const cues={
  'swim-stroke'({rush,vary}){
    rush(.17,2090,.084,.58)
    rush(.4,4420,.069,.62,.043,vary(7.5,12.5))
  }
}
const shown=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')

function basin({name,axis,reward,...geometry}){
 const {id,origin:[x,,z],rotationY,water,sections}=geometry
 const c=cos(rotationY),s=sin(rotationY)
 const start=sections[0][0],end=sections.at(-1)[0],width=sections[0][2]-sections[0][1]
 const length=axis==='width'?width:end-start
 function edge(u){
   let k=1
   while(k<sections.length-1&&u>sections[k][0])k++
   const a=sections[k-1],b=sections[k],t=(u-a[0])/(b[0]-a[0])
   return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 }
 function lane(p,swimming){
   if(!swimming||p.seated||abs(p.y-water)>.34)return
   const dx=p.x-x,dz=p.z-z,u=dx*c-dz*s,b=dx*s+dz*c
   if(u<start||u>end)return
   const [left,right]=edge(u)
   if(b<left||b>right)return
   const along=axis==='width'?(b-left)*width/(right-left):u-start
   return {along,length}
 }
 function target(sign){
   const u=axis==='width'?(start+end)*.5:sign>0?end:start
   const [left,right]=edge(u)
   const offset=axis==='width'?left+(sign>0?.99:.01)*(right-left):(left+right)*.5
   return {x:x+u*c+offset*s,z:z-u*s+offset*c}
 }
 return {...geometry,id,name,reward,lane,target}
}

export function create(ctx){
 const msg=ctx.t
 const art=ctx.layers?.['pool-basins']
 const geometry=art?.basins??[]
 const pools=(ctx.config.basins??[]).map(row=>{
   const plan={...geometry.find(q=>q.id===row.id),...row}
   if(!plan.origin)throw Error('Missing basin geometry for '+row.id)
   return basin(plan)
 })
 const visual=geometry.map(row=>{
   const q=basin(row)
   return {q,wake:poolWake(ctx,q,art)}
 })
 const rig=stroke()
 const freeStroke=ctx.avatar.locomotion(rig.frame,{offsetY:-.82})
 const poolStroke=ctx.avatar.locomotion(rig.frame,{outfit:poolKit,offsetY:-.82})
 const best=ctx.save.read().best??{}
 let active,previous,swimming=false,quiet=0,power=1,nextStroke=0
 function canSwim(p){
   return p.swimming&&!p.seated&&!p.down&&(ctx.focus.owns||ctx.available)
 }
 function resetStroke(){
   swimming=false;previous=null;power=1;nextStroke=0
   rig.reset()
 }
 function record(){return {best:{...best}}}

 function at(p,swimming=p.swimming){
   for(const q of pools){
     const lane=q.lane(p,swimming)
     if(lane)return {q,...lane}
   }
 }
 function near(){
   if(active)return {text:msg('cancelRace'),fn:()=>ctx.focus.end()}
   if(!ctx.available||ctx.time<quiet)return
   const current=at(ctx.player)
   if(!current)return
   const {q,along,length}=current
   if(min(along,length-along)>1.67)return
   const fastest=best[q.id]
   return {text:fastest?msg('raceBest',{distance:round(length),time:shown(fastest)}):msg('race',{distance:round(length)}),priority:7,
     fn:()=>ctx.focus.start(q.id)}
 }
 function enter(id){
   const current=at(ctx.player)
   if(!current||current.q.id!==id)return false
   const {q,along,length}=current
   if(min(along,length-along)>1.67)return false
   active={q,sign:along<length/2?1:-1,begin:null,remaining:length}
   power=1
   ctx.notify(msg('startCue'));ctx.sound('select')
 }
 function exit(reason){
   active=null
   if(reason==='leave')ctx.sound('select')
 }
 function update(dt,input){
   const s=active
   ctx.avatar.walk(dt,input)
   const current=at(ctx.player)
   if(!current||current.q!==s.q){
     ctx.notify(msg('leftPool'))
     ctx.focus.end('left-pool')
     return
   }
   const {along,length}=current
   const toWall=s.remaining=s.sign>0?length-along:along
   if(s.begin==null&&length-toWall>1.79){s.begin=ctx.time;ctx.sound('select')}
   if(s.begin==null||toWall>.674)return
   const t=ctx.time-s.begin
   quiet=ctx.time+2.74
   ctx.focus.end('finish')
   if(t<(length-2.5)/3)return
   const id=s.q.id,old=best[id],improved=!old||t<old
   if(improved){
     const next={best:{...best,[id]:t}}
     if(!(old?ctx.save.write(next):ctx.save.award(s.q.reward,next))){
       ctx.notify(msg('missedSave',{time:shown(t)}))
       return
     }
     best[id]=t
   }
   ctx.sound(improved?'coin':'select')
   ctx.notify(msg(!old?'firstBest':improved?'newBest':'finish',{time:shown(t),delta:old?msg.number(abs(old-t),{minimumFractionDigits:2,maximumFractionDigits:2}):null}))
 }
 function movement(player,intent,dt){
   const free=!player.seated&&!player.down&&(ctx.focus.owns||ctx.available)
   if(!free||!(intent.swimming??player.swimming)){
     if(swimming)resetStroke()
     return
   }
   swimming=true
   const timed=at(player,true)
   const inBasin=timed||visual.some(({q})=>q.lane(player,true))
   if(timed?.q!==previous){power=1;previous=timed?.q}
   const moving=hypot(player.velocity.x,player.velocity.z)>.65
   power=max(0,min(1,power+dt*(moving?(intent.sprint?-.048:.031):.113)))
   const sprint=intent.sprint?.861*min(1,.144+power*4):0
   const push=active?.begin==null?0:.526*max(0,1-(ctx.time-active.begin)/1.5)
   if(hypot(intent.forward??0,intent.side??0)>.4&&ctx.time>=nextStroke){
     nextStroke=ctx.time+.56
     ctx.sound('swim-stroke')
   }
   return {mode:'swim',speed:(inBasin?1.426:4.1)+sprint+push,
     response:inBasin?6.387:18,locomotion:inBasin?poolStroke:freeStroke}
 }
 function afterPose(){
   const p=ctx.player,wet=swimming&&canSwim(p)
   if(!wet&&swimming)resetStroke()
   for(const {q,wake} of visual)wake.frame(wet&&q.lane(p,true)?p:undefined)
 }
 function label(){
   if(!active)return canSwim(ctx.player)?ctx.touch?msg('sprintTouch'):msg('sprintKeys'):undefined
   const {q,sign,begin,remaining}=active
   if(begin==null)return msg('raceCue')
   const p=ctx.player,target=q.target(sign)
   const a=Math.atan2(target.x-p.x,p.z-target.z)-p.yaw
   const guide=cos(a)<-.33?msg('turn'):cos(a)>.866?'↑':sin(a)<0?'←':'→'
   return msg('progress',{direction:guide,distance:max(1,round(remaining)),time:shown(ctx.time-begin),power:round(power*100)})
 }
 return {
   near,enter,exit,update,movement,afterPose,record,
   buoyancy:()=>true,
   ambientStatus:label,status:label,
   at:p=>at(p,ctx.player.swimming)?.q.name,
   reset(){resetStroke();quiet=0},
   dispose(){for(const {wake} of visual)wake.dispose()},
   get keys(){return msg('keys')},
   get buttons(){return {KeyE:msg('cancel'),ShiftLeft:msg('sprint')}},
   get movementButtons(){return canSwim(ctx.player)?{ShiftLeft:msg('sprint')}:{}},
   get state(){
     const q=at(ctx.player)?.q
     return {basin:q?.id,active:!!active,started:active?.begin,remaining:active?.remaining,power}
   }
 }
}
