import {t as msg,modeKeys,readText} from './messages.js'
// A walk-up half-court game. The player and spectators share the same
// basket and road-level lighting as the rest of the district.
import * as T from 'three'
import {pickup} from './match.js'
import {hoopPlayer} from './motion.js'
import {outdoorBall} from './art.js'
import {courtCamera,gameOverlay} from './court.js'
import {hoopMotion} from './scenery.js'

const {abs,max,min,sin,cos,PI,hypot,exp}=Math
const {clamp}=T.MathUtils
const point=new T.Vector3()

function cue(sound,k,d,v){
 const far=d===v.away?.561:1
 const court=(v.court.raised?.688:.91)
 const pulse=(type,start,end,t,gain,r)=>sound.pulse(type,start,end,t,gain*court,r)
 if(k==='dribble'||k==='bounce'){
    const power=k==='dribble'?far*(.674+.078*min(3,hypot(d.vx,d.vz))):min(1,d*.169)
    const tone=1+.057*sin(11.377*v.time)+.06*power
    pulse('sine',181*tone,83*tone,.131,.192*power,.003)
    pulse('noise',727,153,.079,.249*power,.001)
    pulse('noise',2164,624,.03,.041*power,.001)
    pulse('sine',242,176,.064,.046*power,.008)
 }else if(k==='rim'){
    const p=clamp(d/5,0,1)
    pulse('noise',2171,741,.062,.15*p,.002)
    pulse('sine',485,477,.312,.067*p,.003)
    pulse('sine',1116,1096,.187,.024*p,.007)
 }else if(k==='board'){
    const p=min(1,d*.263)
    pulse('noise',1074,349,.128,.187*p,.001)
    pulse('sine',268,152,.167,.146*p,.001)
 }else if(k==='basket'){
    const p=min(1,d.k/5.1)
    pulse('noise',3142,623,.278,.118*p,.057)
    pulse('noise',4825,1602,.151,.063*p,.034)
    pulse('noise',988,479,.17,.053*p,.093)
 }else if(k==='tip'||k==='catch'||k==='gather'||k==='release'){
    const gain=k==='release'?.24:k==='tip'?1:.527
    pulse('noise',1724,427,.065,.132*gain,.002)
    pulse('sine',352,203,.066,.054*gain,.002)
 }else if(k==='shoe'||k==='cut'){
    const power=k==='cut'?far:d
    pulse('noise',619,234,.092,.074*power,.002)
    if(power>.804)pulse('sine',1193,2061,.087,.014*power,.023)
 }else if(k==='whistle')pulse('noise',3240,3089,.271,.064,.014)
}
function participant({x,z,jump,recover,shot}){
 return {x,z,jump,recover,shot:shot&&{age:shot.age,ideal:shot.ideal}}
}
function saveResult({save},v,d){
 const log={wins:0,games:0,drills:0,best:0,records:{},courts:[],...save.read()}
 const id=v.court.osm,previous=log.best
 if(d.mode===1){
    log.games++;if(d.won)log.wins++
 }else{
    log.drills++;log.best=max(d.score,log.best)
    d.best=log.best
 }
 const local=log.records[id]??={win:false,score:0}
 log.last={id,mode:d.mode,made:d.made,score:d.score,rival:d.rival,clean:d.clean,streak:d.streak}
 if(!log.courts.includes(id))log.courts.push(id)
 // The first win here and improvements to the five-station record count.
 if(d.mode===1){
    d.bonus=d.won&&!local.win?85:0
    if(d.won)local.win=true
 }else{
    d.bonus=max(0,d.score-local.score)*2
    local.score=max(d.score,local.score)
 }
 if(d.bonus?save.award(d.bonus,log):save.write(log))return
 d.bonus=0
 if(d.mode!==1)d.best=previous
}
function keys(input){
 const press=k=>!!input?.taps?.has(k)
 const down=k=>!!input?.keys?.has(k)||press(k)
 return {x:+down('KeyD')-down('KeyA')+(input?.mx||0),y:+down('KeyW')-down('KeyS')+(input?.mz||0),
   press:press('KeyJ')||press('Mouse0'),shoot:down('KeyJ')||down('Mouse0'),
   swap:press('KeyK')||press('Mouse2'),block:press('Space'),run:down('ShiftLeft')||down('ShiftRight'),
   mode:press('KeyF'),view:press('KeyR')}
}
function build(stage){
 const root=new T.Group()
 root.name='Pickup • half court'
 stage.add(root)
 return {root,home:hoopPlayer(root,false),away:hoopPlayer(root,true),ball:outdoorBall(root)}
}
export function create(ctx){
 const net=hoopMotion(ctx)
 let v,model,m
 let arrival
 function signal(k,d,s){
    cue(ctx.sound,k,d,s)
    if(k==='start')return
    if(k==='basket'){
       const {x,z}=s.ball.v,A=s.angle
       net.strike(s.hoop.rim,min(1.53,d.k*.184),cos(A)*x-sin(A)*z,sin(A)*x+cos(A)*z)
       s.impact=.287
    }
    if(k==='release')s.impact=d.p.away?.163:.633
    if(k==='tip')s.impact=.9
    if(k==='rim')s.impact=max(s.impact,min(.462,d*.087))
    if(k==='finish')saveResult(ctx,s,d)
 }
 function show(dt){
    const {home,away}=v
    v.night=ctx.weather().night
    model.home.draw(home,v,dt);model.away.draw(away,v,dt);model.ball.draw(v.ball)
    ctx.avatar.pose({
       position:model.root.localToWorld(point.set(home.x,0,home.z)),
       visible:false,face:v.angle-home.yaw,yaw:v.angle,pitch:-.18
    })
 }
 function enter(q){
   const {x,y,z,yaw,pitch,face}=ctx.player
   arrival={position:{x,y,z},yaw,pitch,face}
   // On a full court either basket can be used. Pick the end you walked to.
   const sign=q.local(x,z).v<0&&q.hoops.length>1?-1:1
   const hoop=q.hoops.find(h=>h.side===sign)
   m=pickup(q,signal,(q.osm^Math.floor(ctx.time*731))>>>0)
   v=m.state
   model??=build(ctx.stage)
   Object.assign(v,{angle:q.yaw+(sign===1?0:PI),hoop,view:{},model,impact:0,high:false})
   model.root.position.set(hoop.rim.x,q.y,hoop.rim.z);model.root.rotation.y=-v.angle;model.root.visible=true
   ctx.avatar.settle()
   show(0)
 }
 function exit(){
   if(!v)return
   model.root.visible=false
   ctx.avatar.pose(arrival)
   arrival=null;v=null;m=null
 }
 function near(){
   if(ctx.focus.owns)return {text:msg('prompt.exit'),fn:()=>ctx.focus.end()}
   if(!ctx.available)return
   const {x,y,z}=ctx.player
   const q=ctx.courts.at(x,z,.236,y+.69)
   if(q?.kind==='basketball'&&abs(y-q.y)<.655)return {text:msg('prompt.enter'),fn:()=>ctx.focus.start(q)}
 }
 function update(dt,input){
   const controls=keys(input)
   if(controls.view)v.high=!v.high
   v.impact*=exp(-dt*14.736)
   m.update(dt,controls);show(dt)
 }
 function spectacle(){
   if(!v)return
   const {court:{x,y,z,yaw,width,length},cheer}=v
   const ball=model.root.localToWorld(point.copy(v.ball.p))
   return {court:{x,y,z,yaw,width,length},ball:{x:ball.x,y:ball.y,z:ball.z},
      reactionAge:cheer>0?1.349-cheer:0}
 }
 ctx.layers?.courtside?.follow(spectacle)
 function eye(camera,dt){
   courtCamera(camera,dt,v,ctx.terrain)
   return true
 }
 function draw(c,w,h){gameOverlay(c,w,h,v,{camera:ctx.camera.view,touch:ctx.touch})}
 function dispose(){
   if(model)ctx.stage.remove(model.root)
 }
 return {directPointer:true,lockMenu:true,status:()=>statusLine(v),
   describe:row=>row.court==='basketball'?{label:msg('map.court')}:null,
   near,enter,exit,update,eye,draw,dispose,beforeRender:net.beforeRender,
   record:()=>ctx.save.read(),
   summary(){
      const {games,drills}=ctx.save.read()
      const played=games&&msg('summary.games',{count:games})
      const trained=drills&&msg('summary.drills',{count:drills})
      if(played&&trained)return msg('summary.both',{games:played,drills:trained})
      return played||trained||undefined
   },
   get state(){
      if(!v)return
      const {phase,mode,attempts,made}=v
      const shot=v.owner===v.home?v.home.shot:null
      const {ball,result,home,away,owner}=v
      return {phase,mode,attempts,made,court:v.court.osm,score:[home.score,away.score],
        releaseIn:shot?shot.ideal-shot.age:null,spectacle:spectacle(),owner:owner?.side,
        home:participant(home),away:participant(away),wait:v.wait,clear:v.clear,arc:v.court.arc,
        ball:{position:ball.p.toArray(),velocity:ball.v.toArray(),through:ball.through},
        transform:model.root.matrixWorld.toArray(),read:v.read&&readText(v.read.titleKey,v.read.data),result:result&&{...result}}
   },
   get buttons(){
      if(!v)return {}
      const deck={KeyE:msg('input.exit'),KeyF:msg(['input.cycle.duel','input.cycle.drill','input.cycle.free'][v.mode])}
      if(v.phase==='end')return {...deck,Mouse0:msg('input.replay')}
      deck.KeyR=msg(v.high?'input.closeCam':'input.wideCam')
      if(v.mode!==2)deck.ShiftLeft=msg('input.sprint')
      if(v.phase==='reset')return deck
      if(v.owner===v.home){
        deck.Mouse0=msg(v.clear?'input.clear':'input.shoot')
        if(v.mode!==2)deck.Mouse2=msg('input.switch')
      }else if(v.mode===1){
        if(v.owner)deck.Mouse2=msg('input.steal')
        deck.Space=msg(v.owner?'input.block':'input.rebound')
      }
      return deck
   }
 }
}
function statusLine(v){
  if(!v)return ''
  const phase=v.phase==='handle'?(v.owner===v.home?'phase.handle.home':'phase.handle.away'):
     'phase.'+(v.phase==='idle'?'enter':v.phase)
  const line=v.mode===1?msg('score',{home:v.home.score,away:v.away.score}):
     msg('attempts',{attempts:v.attempts,made:v.made})
  return msg('status',{mode:msg(modeKeys[v.mode]),phase:msg(phase),line})
}
