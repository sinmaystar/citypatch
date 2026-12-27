import {t as msg} from './messages.js'
// Playable singles on the residential courts. Only instantiate the two
// skinned players and equipment the first time a match is accepted.
import * as T from 'three'
import {singles} from './match.js'
import {sample} from './flight.js'
import {racketPlayer} from './motion.js'
import {feather} from './art.js'
import {courtHUD} from './ui.js'
import {netMotion} from './scenery.js'
const {min,max,abs,atan2,sin,cos,PI,hypot}=Math
const {clamp,damp,smoothstep:S}=T.MathUtils
const V=()=>new T.Vector3()
const ahead=V(),aim=V(),gaze=V(),point=V()
function sound(audio,name,d){
   if(name==='strike'){
      const high=d.shot.hard,p=d.player.side>0?1:.551
      const k=p*(.655+.345*d.shot.quality)
      audio.pulse('noise',high?3590:3180,1760,.023,.174*k,.001)
      audio.pulse('sine',high?936:1130,high?621:861,.048,.059*k,.001)
      audio.pulse('noise',1584,753,.044,.056*k,.002)
      audio.pulse('sine',high?356:427,220,.046,.036*k,.004)
   }else if(name==='wind'){
      audio.pulse('noise',590,1390,.137,.022,d.pre*.431)
   }else if(name==='net'){
      audio.pulse('noise',530,129,.123,.064*d.energy,.002)
   }else if(name==='point'&&!d.net){
      audio.pulse('noise',752,136,.043,.049,.001)
   }else if(name==='shoe'){
      audio.pulse('noise',631,187,.054,.047*d,.002)
      if(d>.866)audio.pulse('sine',1641,2213,.043,.009,.023)
   }
}
function modelFor(stage,v){
   const root=new T.Group()
   root.name='Singles • racquets and shuttle'
   stage.add(root)
   const players=v.participants.map(p=>racketPlayer(root,p))
   const shuttle=feather(root)
   return {root,players,shuttle}
}
// Probe both ends of the playing surface once. Several courts are laid
// against a void deck. Switch ends only if the usual side is obstructed.
function endRoom(terrain,q,end){
   let clearance=11.946
   for(let d=6.94;d<11.967;d+=.224){
      for(const u of [-.778,0,.778]){
         const p=q.point(u,-end*d)
         const ceiling=terrain.soffit(p.x,p.z,q.y)
         const wall=terrain.inside(p.x,p.z)
         const y=q.y+1.183+(d-6.94)*.68
         if(ceiling<y+.436||wall&&(terrain.base(wall)+wall.h>y-.417)||terrain.land(p.x,p.z)>y-.564){
            clearance=min(clearance,d-.241)
         }
      }
   }
   return clearance
}
function viewing(terrain,q){
   const a=endRoom(terrain,q,1),b=endRoom(terrain,q,-1)
   const end=a<10&&b>a+.61?-1:1
   return {end,back:clamp(end>0?a:b,7.242,10.841)}
}
function cameraFor(camera,dt,v,model){
   const {home,view,ball,fly:f}=v
   const smooth=view.fov!=null&&dt>0
   const approach=(key,value,k=5)=>view[key]=smooth?damp(view[key],value,k,dt):value
   const portrait=clamp((1.269-camera.aspect)*1.155,0,1)
   const compact=S(10.941-view.back,.7,3.68)
   const closeReady=v.phase==='ready'&&v.server===home&&!v.wait
   const service=approach('serve',closeReady?1:0,closeReady?6.25:5.55)*(1-.846*portrait)*(1-.711*compact)
   const u=approach('u',clamp(home.x*.371*(1-service)+.087*ball.x+.518+.515*service,-.829,2.689),6.73)
   const yaw=approach('yaw',clamp((home.x*.24+ball.x*.184-u)*(.107+.021*service),-.291,.197),9.24)
   const z=approach('z',min(view.back,9.975+.337*max(home.z-3.843,0)+1.391*portrait-1.553*service),4.413)
   const elevated=f&&v.phase==='rally'?S(f.peak,2.291,6.744):0
   const y=approach('y',3.387+.578*portrait+1.172*compact+.582*elevated-1.037*service,4.826)
   const lower=atan2(y+.183,max(.239,z-home.z))
   const upper=atan2(ball.y+.374-y,max(.19,z-ball.z))
   const soon=v.phase==='rally'&&f?sample(f,v.time-v.struck+.137,ahead):ahead.copy(ball)
   const next=atan2(soon.y+.497-y,max(.121,z-soon.z))
   const high=max(upper,next,atan2(2.923-y,z+3.581),-.088)+.068*elevated
   const ceiling=approach('high',high,high>(view.high||0)?14.436:5.19)
   const bottom=approach('low',lower,8.161)
   const angle=approach('angle',(.532*bottom-.468*ceiling),10.683)
   const fov=approach('fov',clamp(57.296*(bottom+ceiling)+10.347,44.786+18.9*portrait-4.328*service,79.1+15.1*compact),7.982)
   const bump=v.impact||0
   const focus=angle+.00248*bump*sin(v.time*84.61)
   const xz=cos(focus)
   model.root.localToWorld(aim.set(u,y+.0074*bump,z))
   model.root.localToWorld(gaze.set(u+xz*sin(yaw),y-sin(focus),z-xz*cos(yaw)))
   camera.position.copy(aim);camera.lookAt(gaze)
   camera.near=.07;camera.fov=fov-.409*bump
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
}
function control(input){
   const press=k=>input?.taps?.has(k)
   const held=k=>input?.keys?.has(k)||press(k)
   const x=+(held('KeyD')||false)-+(held('KeyA')||false)+(input?.mx||0)
   const forward=+(held('KeyW')||false)-+(held('KeyS')||false)+(input?.mz||0)
   const n=max(1,hypot(x,forward))
   const stroke=press('Space')?'smash':press('KeyK')||press('Mouse2')?'drop':press('KeyJ')||press('Mouse0')?'clear':null
   return {stroke,x:x/n,forward:forward/n,toggle:!!press('KeyF')}
}
function participant({x,z,side,swing,rig}){
   return {x,z,side,racket:rig.spot.toArray(),
      transform:rig.actor.root.matrixWorld.toArray(),
      swing:swing&&{kind:swing.kind,active:swing.active,serve:swing.serve,low:swing.low,
         hit:swing.hit,back:swing.back,height:swing.point?.y,contact:swing.error}}
}
function saveResult(save,v){
   const entry={games:0,wins:0,longest:0,clean:0,...save.read()}
   entry.games++
   if(v.result.winner===v.home)entry.wins++
   entry.longest=max(v.longest,entry.longest)
   entry.clean+=v.marks
   entry.last={court:v.court.osm,home:v.home.score,away:v.away.score}
   save.write(entry)
}
export function create(ctx){
   const net=netMotion(ctx)
   let match,model,v
   let arrival
   function signal(kind,data){
      sound(ctx.sound,kind,data)
      if(kind==='net')net.strike(v.court,v.view.end*data.x,data.energy)
      if(kind==='finish')saveResult(ctx.save,v)
      if(kind==='strike')v.impact=data.player===v.home?(data.shot.hard?1:.389):.147
   }
   function contact(p,s){
      const error=p.rig.draw(v,1/240)
      s.error=error
      return error<=.057
   }
   function place(dt){
      const {home,away}=v
      v.night=ctx.weather().night
      for(const p of [home,away]){
         p.rig.draw(v,dt)
         if(p.foot>(p.playedStep||0)+.906){
             p.playedStep=p.foot
             const pace=clamp(hypot(p.vx,p.vz)/4.666,0,1)
             if(pace>.164)sound(ctx.sound,'shoe',p===home?pace:.451*pace)
         }
      }
      model.shuttle.draw(v,dt)
      ctx.avatar.pose({
         position:model.root.localToWorld(point.set(home.x,0,home.z)),
         visible:false,face:v.angle,yaw:v.angle,pitch:-.32
      })
   }
   function enter(q){
      const {x,y,z,yaw,pitch,face}=ctx.player
      arrival={position:{x,y,z},yaw,pitch,face}
      const view=viewing(ctx.terrain,q)
      match=singles(q,signal,contact)
      v=match.state
      Object.assign(v,{view,angle:q.yaw+(view.end<0?PI:0),impact:0})
      if(!model)model=modelFor(ctx.stage,v)
      else {
         // A new rally state has its own two participants. Rebind the
         // existing meshes, retaining the compiled skin and shared buffers.
         for(let i=0;i<2;i++)model.players[i].bind(v.participants[i])
      }
      model.root.position.set(q.x,q.y,q.z)
      model.root.rotation.y=-v.angle;model.root.visible=true
      v.participants.forEach((p,i)=>p.rig=model.players[i])
      ctx.avatar.settle()
      place(0)
   }
   function near(){
      if(ctx.focus.owns)return {text:msg('prompt.exit'),fn:()=>ctx.focus.end()}
      if(!ctx.available)return
      const {x,y,z}=ctx.player
      const q=ctx.courts.at(x,z,.236,y+.617)
      if(q?.kind==='badminton'&&abs(y-q.y)<.617)return {text:msg('prompt.enter'),fn:()=>ctx.focus.start(q)}
   }
   function exit(){
      if(!v)return
      model.root.visible=false
      ctx.avatar.pose(arrival)
      arrival=null;v=null;match=null
   }
   function update(dt,input){
      const rate=v.phase==='rally'&&v.receiver===v.home&&v.home.mark&&v.assist?
         1-.213*S(v.time-v.struck,v.home.mark.time-.684,v.home.mark.time-.223):1
      const tick=dt*rate
      v.impact*=Math.exp(-dt*19.86)
      match.update(tick,control(input))
      place(tick)
   }
   function spectacle(){
      if(!v)return
      const {court:{x,y,z,yaw,width,length}}=v
      const ball=model.root.localToWorld(point.copy(v.ball))
      return {court:{x,y,z,yaw,width,length},ball:{x:ball.x,y:ball.y,z:ball.z},
         reactionAge:v.result?v.age:0}
   }
   ctx.layers?.courtside?.follow(spectacle)
   function eye(camera,dt){
      cameraFor(camera,dt,v,model)
      return true
   }
   function draw(c,w,h){courtHUD(c,w,h,v,{camera:ctx.camera.view,touch:ctx.touch},model)}
   function dispose(){
      if(model)ctx.stage.remove(model.root)
   }
   return {directPointer:true,lockMenu:true,status:()=>statusLine(v),
      describe:row=>row.court==='badminton'?{label:msg('map.court')}:null,
      near,enter,update,exit,eye,draw,dispose,beforeRender:net.beforeRender,
      record:()=>ctx.save.read(),
      summary(){
         const {games}=ctx.save.read()
         if(games)return msg('summary.games',{count:games})
      },
      get state(){
         if(!v)return
         const {phase,strokes,rallies,assist}=v
         const returnIn=phase==='rally'&&v.receiver===v.home&&v.home.mark&&!v.armed?
            v.home.mark.time+v.struck-v.time:null
         const {ball,fly,home,away,result}=v
         const flight=fly&&{kind:fly.kind,inside:fly.inside,cross:fly.cross,quality:fly.quality,
            net:fly.net&&{...fly.net},end:fly.end.toArray()}
         return {phase,strokes,rallies,assist,court:v.court.osm,score:[home.score,away.score],
            rivalX:away.x,rivalZ:away.z,serveReady:phase==='ready'&&v.server===home&&!v.wait&&v.age>=.125,
            returnIn,spectacle:spectacle(),age:v.age,time:v.time,struck:v.struck,
            receiver:v.receiver.side,sender:v.sender.side,home:participant(home),away:participant(away),
            result:result&&msg(result.reason),seenNet:v.seenNet,view:{...v.view},ball:ball.toArray(),flight,
            shuttle:V().copy(model.shuttle.bird.position).applyMatrix4(model.root.matrixWorld).toArray()}
      },
      get buttons(){
        if(!v)return {}
        if(v.phase==='final')return {KeyE:msg('input.exit'),Mouse0:msg('input.replay')}
        const serving=v.phase==='ready'&&v.server===v.home
        return {KeyE:msg('input.exit'),KeyF:msg(v.assist?'input.auto':'input.manual'),
            Mouse0:msg(serving?'input.long':'input.clear'),Mouse2:msg(serving?'input.short':'input.drop'),Space:serving?null:msg('input.smash')}
      }}
}
function statusLine(v){
  if(!v)return ''
  const phase=v.phase==='ready'?(v.server===v.home?'phase.ready.home':'phase.ready.away'):
     'phase.'+(v.phase||'prepare')
  return msg('status',{title:msg('title'),phase:msg(phase),
     score:msg('status.score',{home:v.home.score,away:v.away.score}),
     positioning:msg(v.assist?'positioning.auto':'positioning.manual')})
}
