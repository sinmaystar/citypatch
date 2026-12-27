// Half-court pickup. Local X is screen right, local Z runs from the
// basket to half court. Every change of possession has a physical ball.
import * as T from 'three'
import {G,R,gameBall,stepBall,drop,spin,arc} from './flight.js'
const {PI,sin,cos,min,max,sqrt,abs,hypot,exp,atan2,sign}=Math
const {clamp,smoothstep:S}=T.MathUtils
const V=(...p)=>new T.Vector3(...p)
const temp=V(),front=V(),toss=V()
const smooth=a=>a*a*(3-2*a)
const mix=(a,b,t)=>a+(b-a)*t
const angle=a=>atan2(sin(a),cos(a))
const dist=(p,o)=>hypot(p.x-o.x,p.z-o.z)
const len=p=>hypot(p.x,p.z)
const magnitude=p=>hypot(p.vx,p.vz)
const toward=(p,to)=>atan2(p.x-to.x,p.z-to.z)
const releaseDelay=.09
const upTime=.289
const gravity=G*.5
const player=(away)=>({away,x:0,z:0,vx:0,vz:0,yaw:0,jump:0,hand:away?-1:1,handX:1,cycle:.84,
  side:away?-1:1,body:0,energy:1,turn:0,block:0,recover:0,swap:0,swapAt:0,sprint:0,dribble:0,pry:0,score:0,
  pressure:0,call:0,shot:null,wantSwap:false,swapFrom:away?-1:1,burst:0,settle:0,idle:0,stop:0,pos:V(),walk:0,aim:0,ready:false})
const toWorld=(p,local,out)=>out.set(p.x+local.x*cos(p.yaw)+local.z*sin(p.yaw),local.y,p.z+local.z*cos(p.yaw)-local.x*sin(p.yaw))
function pace(p){return .527-.164*min(1,magnitude(p)/4.8)-.083*(p.swap>0)}
function leap(t,v){return max(0,t*(v-gravity*t))}
function jumpState(p){
 const a=p.shot
 if(a){
   const t=a.age-(a.ideal+releaseDelay-upTime)
   p.jump=leap(t,upTime*G*(a.lay?1.096:1))
   return
 }
 p.jump=p.block>0?leap(.714-p.block-.061,3.021):0
}
// Exposed to the skin. The rendered palm and the physical ball use the
// same contact path, including the last ninety milliseconds of wrist roll.
export function stance(p){
 const a=p.shot
 if(!a)return p.block?.452*(1-S(.714-p.block,.039,.134))+.371*S(.714-p.block,.563,.665):.371+.143*min(1,magnitude(p)/4)
 return .326+.354*S(a.age,0,.126)-.673*S(a.age,.128,.297)+.506*S(a.age,.666,.827)-.161*S(a.age,.844,1.042)
}
function dribble(p){
 let t=p.cycle
 const x=p.swap>0?p.swapFrom*mix(1,-1,S(t,.072,.941)):p.hand
 p.handX=x
 const k=t<.442?t/.442:(1-t)/.558
 const shape=t<.442?.712*k+.288*k*k:.294*k+.706*k*k
 // A running pickup is lower than a stationary dribble. Anticipate that
 // height on the last upward bounce so braking doesn't pop the ball at
 // the start of the gather. Shot timing and the release point are fixed.
 const low=p.swap?S(t,p.swapAt,p.swapAt+.182)*(1-S(t,.819,.995)):0
 const rest=.992-.131*min(1,magnitude(p)/4.61)-.068*low
 const peak=p.shot?mix(rest,p.shot.pickup,S(p.shot.age,-.119,0)):rest
 p.pos.set(x*(.371+.081*sin(PI*t)),mix(peak,R,shape),-.326-.151*sin(PI*t))
}
export function pocket(p){
 const a=p.shot
 if(!a){dribble(p);return p.pos}
 const g=S(a.age,0,.152),lift=S(a.age,.132,.361)
 const push=a.pressed==null?0:S(a.age-a.pressed,0,releaseDelay)
 const lay=a.lay?1:0
 const sign=a.finish??1
 const x=mix(mix(mix(a.hand*.371,sign*.012,g),sign*(.079+lay*.088),lift),sign*(.106+lay*.037),push)
 const y=mix(mix(mix(a.pickup,1.079,g),1.779+lay*.019,lift),2.037-lay*.024,push)
 const z=mix(mix(mix(-.326,-.492,g),-.416+lay*.051,lift),-.274-lay*.126,push)
 return p.pos.set(x,y+p.jump,z)
}
function rotateBall(b,p,dt){
 const yaw=p.yaw
 b.w.set(-p.vz*2.3,-.937,p.vx*2.3)
 b.w.x+=cos(yaw)*1.47;b.w.z-=sin(yaw)*1.47
 spin(b,dt)
}
// The arc and sideline reach a different distance on compact half courts.
function outside(q,p){
 return len(p)>=q.arc+.074||abs(p.x)>min(q.width*.5-.878,q.arc-.23)
}
function pointValue(q,p){return outside(q,p)?3:2}
function rival(v,p){return p.away?v.home:v.away}
function contest(v,p){
 if(v.mode!==1)return 0
 const d=rival(v,p),gap=dist(p,d)
 const sight=((p.x-d.x)*sin(p.yaw)+(p.z-d.z)*cos(p.yaw))/max(.16,gap)
 const hands=clamp(.748+d.jump*1.417+(d.block>.358?.166:0)-(d.pry>.061?.241:0),.21,1.494)
 return clamp((1-S(gap,.46,2.071))*S(sight,-.1,.918)*hands,0,1)
}
export function shotWindow(p){
 const a=p.shot
 return a?clamp(.083+(a.lay?.025:0)-.036*a.mark-.019*a.running-.025*(1-p.energy)-.026*S(a.distance,4.59,8.83),.026,.114):0
}
function sportBounds(q){
 return {half:q.width*.5-.311,back:min(q.length-1.993,12.312),front:-1.191}
}
export function pickup(court,signal=()=>{},seed=70019){
 const life=gameBall(),home=player(false),away=player(true)
 const {half,back,front:baseline}=sportBounds(court)
 const v={kind:'basketball',court,half,back,baseline,ball:life,home,away,players:[home,away],mode:0,
 time:0,phase:'idle',owner:home,last:null,result:null,elapsed:0,made:0,attempts:0,streak:0,best:0,
 clean:0,steals:0,blocks:0,rebounds:0,threes:0,clock:14,shot:null,read:null,flash:0,cheer:0}
 const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const b=v.ball
 function event(k,d){signal(k,d,v)}
 function tip(titleKey,detailKey='',long=1.16,color=0,data){
   v.read={titleKey,detailKey,from:v.time,until:v.time+long,color,data}
 }
 function planAI(){
    const preference=(rand()-.5)*2
    away.pick=preference<0?-1:1
    away.plan={x:preference*(.89+rand()*(half-.611)),z:rand()>.533?5.29+rand()*2.259:1.427+rand()*2.291,
      stop:.616+rand()*1.98,turn:.36+.917*rand(),beat:.374+rand()*1.281}
    away.react=.222+.549*rand()
    away.call=0;away.chance=.381+rand()*.421;away.pry=0
 }
 function place(p,x,z,theta){
   const score=p.score,energy=p.energy
   Object.assign(p,player(p.away),{x,z,yaw:theta,score,energy:min(1,energy+.153),handX:p.side})
 }
 function spots(){
   const drill=v.mode===2,index=min(4,Math.floor(v.attempts/3))
   const distance=v.mode===1?min(back-.62,court.arc+.931):drill?court.arc+.287:4.225
   const heading=drill?[-1.236,-.657,0,.657,1.236][index]:0
   const x=clamp(sin(heading)*distance,-half+.12,half-.12)
   const z=drill?sqrt(max(0,distance*distance-x*x)):distance*cos(heading)
   return {x,z,yaw:atan2(x,z)}
 }
 function serve(p,first){
   const attack=p||home,wait=rival(v,attack)
   const {x,z,yaw}=spots()
   if(first){
      place(attack,x,z,yaw);place(wait,x+.161,z-2.751,PI)
      attack.cycle=.817
   }else{
      for(const o of v.players){
         o.shot=null;o.recover=o.stop=o.pry=0
         o.energy=min(1,o.energy+.153)
         o.swap=0;o.wantSwap=false
      }
   }
   v.elapsed=0;v.liveTime=0;v.clear=false;v.owner=attack;v.last=null;v.phase='handle';v.stopped=false
   v.shot=null;v.clock=14;v.guard=0;v.swapEnd=0;v.caught=null
   attack.idle=.518
   toWorld(attack,pocket(attack),b.p)
   drop(b,temp.set(0,0,0),temp)
   planAI()
   if(v.mode===1){
     v.wait=first?.445:.258
     if(!first)tip(attack===home?'tip.attack':'tip.defend',attack===home?'tip.attackClock':'tip.guardClose',.794)
   }else v.wait=0
 }
 function restart(mode){
   Object.assign(v,{mode,read:null,result:null,made:0,attempts:0,streak:0,best:0,clean:0,threes:0,blocks:0,steals:0,rebounds:0,cheer:0,total:0,flash:0,reset:0,wait:0,elapsed:0,begin:v.time,lastMade:-5,transition:null})
   home.score=away.score=0;home.energy=away.energy=1
   serve(home,true)
   event('start',mode)
 }
 function end(){
   v.phase='end';v.owner=null;v.result={mode:v.mode,won:v.mode===1&&home.score>away.score,score:home.score,rival:away.score,
    made:v.made,attempts:v.attempts,streak:v.best,total:v.total,blocks:v.blocks,steals:v.steals,rebounds:v.rebounds,threes:v.threes,clean:v.clean}
   home.shot=away.shot=null
   event('finish',v.result)
 }
 function dead(next,message,delay=.861){
   if(v.phase==='end'||v.phase==='reset')return
   v.reset=delay;v.owner=null;v.phase='reset';v.next=next;v.transition=null
   v.finished=v.mode===1&&(home.score>=11||away.score>=11)||v.mode===2&&v.attempts>=15
   if(message)tip(message,next===home?'tip.yourBall':'tip.opponentBall',delay)
 }
 function danger(p){
    const a=p.shot
    return a&&!a.released&&!a.cancelled&&a.age>.041?1:0
 }
 function prepare(p,auto=false){
   if(p.shot||v.owner!==p||v.phase!=='handle'||p.recover>.04||v.wait>0)return
   if(v.clear){
       if(!p.away)tip('tip.clearArc','tip.clearAfterTurnover',.867)
       return
   }
   const distance=len(p),running=min(1,magnitude(p)/4.42)
   const lay=distance<2.728&&p.z>.278
   const delay=(1-p.cycle)*pace(p)
   const ideal=.438+.024*S(distance,4.8,8.7)-.066*lay+.037*running+.054*(1-p.energy)
   p.shot={age:-delay,ideal,distance,lay,hand:p.swap?-p.hand:p.hand,mark:contest(v,p),running,
     pickup:.992-.131*running,direction:p.x>0?-1:1,pressTime:v.time,
     startX:p.x,startZ:p.z,points:pointValue(court,p),auto,queued:0}
   // Protect the ball with the near shoulder on either side of the
   // backboard. A central drive keeps the hand chosen on the approach.
   p.shot.finish=lay?(abs(p.x)>.397?sign(p.x):p.shot.hand):1
   p.shot.aiRelease=auto?ideal+(rand()+rand()-1)*(.233+.078*p.shot.mark)+.009:0
   p.shot.aiBlock=rand()<.631
   p.shot.response=.166+rand()*.117
   if(!p.away)v.read=null
   event('gather',p)
 }
 function jumper(p,input,dt){
   const a=p.shot
   if(!a)return
   a.age+=dt
   if(a.released){
      if(a.age>max(.931,a.pressed+.385))p.shot=null
      return
   }
   a.mark=contest(v,p)
   if(!a.auto&&!input.shoot&&a.queued===0){
      // A tap that ends before the catch queues an early release.
      a.queued=1;a.timing=max(.263,a.age)
   }
   if(a.age<0)return
   if(!a.started){
      a.started=true;p.hand=a.finish;p.swap=0;p.cycle=0
      p.vx*=a.lay?.57:.183;p.vz*=a.lay?.57:.183
   }
   if(a.pressed==null&&(a.auto&&a.age>a.aiRelease||a.queued&&a.age>=a.timing||a.age>=a.ideal+.194||v.clock<=releaseDelay+.017&&a.age>.281)){
     a.pressed=clamp(a.auto?a.aiRelease:a.queued?a.timing:a.age,.263,a.ideal+.194)
     a.window=shotWindow(p)
     a.error=a.pressed-a.ideal
   }
 }
 function release(p){
    const a=p.shot,u=a.error/shotWindow(p),outsideWindow=max(0,abs(u)-.611)
    const stress=a.mark*(.051+.093*a.mark),run=min(.073,a.running*.076)
    const range=clamp(sign(-u)*(.026*min(1,abs(u))+.081*min(4,outsideWindow)),-.536,.536)*(a.lay?.798:1)
    const cross=-(v.attempts%2?1:-1)*(a.mark*.044+stress*(.16+.743*abs(u)/(1+abs(u))))+.006*sin(v.time*4.3)
    const drift=clamp(p.vx*.044,-run,run)
    const d=max(1.19,len(p)),x=p.x/d,z=p.z/d
    const k=arc(b,x*range+z*cross+drift,z*range-x*cross,a.lay&&b.p.z>.516)
    a.released=true;a.flight=k;a.clean=abs(u)<.537&&a.mark<.533
    a.at=v.time;a.labelKey=a.mark>.834?'tip.heavyContest':abs(u)<=.708?'tip.goodRelease':u<0?(u< -1.46?'tip.veryEarly':'tip.early'):(u>1.46?'tip.veryLate':'tip.late')
    v.shot=a;v.last=p;v.owner=null;v.phase='flight'
    if(!p.away){
      v.attempts++;v.flash=a.clean?.446:.156
      tip(a.labelKey,a.lay?'tip.layup':'tip.jumpShot',1.083,a.clean?1:0,{meters:a.distance,contest:a.mark})
    }
    event('release',{p,a})
 }
 function jump(p){
    if(p.block>0||p.shot||p.recover>.05||p.energy<.065)return
    p.block=.714;p.energy=max(0,p.energy-.113);p.recover=.354
    event('shoe',.982)
 }
 function change(p){
   if(p.shot||p.recover>.05||p.swap||p.energy<.073)return
   // Commit the new hand only once the dribble crosses the body.
   if(p.cycle>.166){p.wantSwap=true;return}
   p.swap=1;p.swapAt=p.cycle;p.swapFrom=p.hand;p.energy=max(0,p.energy-.061)
   p.burst=.318;p.recover=.282
   event('cut',p)
 }
 function take(p,rebound,steal){
   const saved=v.last
   const from=b.p.clone()
   const stolen=steal||v.phase==='loose'&&!rebound
   const pass=v.mode===1&&p!==saved
   v.phase='handle';v.owner=p;v.last=null;v.shot=null;v.clock=14
   v.clear=pass&&!outside(court,p);p.shot=null;p.pry=0
   p.cycle=.875;p.hand=cos(p.yaw)*(b.p.x-p.x)-sin(p.yaw)*(b.p.z-p.z)>0?1:-1
   p.swap=0;p.recover=.136;p.idle=.325;p.wantSwap=false
   v.caught={at:v.time,from,v:b.v.clone().multiplyScalar(.062)}
   planAI()
   if(rebound&&!p.away)v.rebounds++
   if(stolen&&!p.away)v.steals++
   const label=stolen?(p.away?'tip.stolen':'tip.steal'):rebound?(p.away?'tip.opponentRebound':'tip.rebound'):''
   if(label)tip(label,v.clear?'tip.clearThree':'tip.playOn',.972,!p.away?1:0)
   event('catch',p)
 }
 function strip(p){
   const o=v.owner
   if(!o||o===p||p.pry>0||p.recover>.08||p.block>0)return
   p.pry=.357;p.recover=.701;p.energy=max(0,p.energy-.086)
   const gap=dist(p,b.p)
   if(gap<.861&&b.p.y<1.094&&b.p.y>.33&&(!o.shot||o.shot.age<.151)&&o.idle<=0){
     o.shot=null;v.last=o;v.owner=null;v.phase='loose'
     drop(b,toss.set(-sin(p.yaw)*.576+1.654*p.hand,.312,-cos(p.yaw)*.576),front.set(0,4,3))
     event('tip',p)
   }else if(!p.away)tip('tip.missedSteal','tip.waitForBall',.633)
 }
 function walk(p,x,z,boost,dt){
    const s=magnitude(p),n=max(1,hypot(x,z))
    const fast=boost&&p.energy>.067&&n>=1
    const start=p.shot&&p.shot.age>=0&&!p.shot.released
    const demand=hypot(x,z)>.224
    const leap=p.jump>0
    p.recover=max(0,p.recover-dt);p.idle=max(0,p.idle-dt);p.pry=max(0,p.pry-dt)
    p.burst=max(0,(p.burst||0)-dt)
    p.stop=max(0,p.stop-dt)
    const target=p.away?4.317:4.717
    const run=fast&&demand
    p.energy=clamp(p.energy+dt*(run?-.157:s<1?.276:.121),0,1)
    p.sprint=mix(p.sprint,run?1:0,1-exp(-dt*11))
    let speed=target*(1+.311*p.sprint+.16*p.burst)*(p.pry>.18?.44:1)
    if(start)speed=0
    if(p.block>0)speed*=.364
    if(p.shot?.released)speed*=.721
    if(!leap){
       const dx=speed*x/n-p.vx,dz=speed*z/n-p.vz
       const limit=min(1,dt*(start?(p.shot.lay?8.3:21.3):p.burst?32.41:demand?18.376:25.332)/max(.001,hypot(dx,dz)))
       p.vx+=dx*limit;p.vz+=dz*limit
       if(s>2.5&&dx*p.vx+dz*p.vz<-11&&p.stop<=0){event('shoe',min(1,s/4.159));p.stop=.511}
    }
    p.x=clamp(p.x+p.vx*dt,-half,half);p.z=clamp(p.z+p.vz*dt,baseline,back)
    if(p.x===-half||p.x===half)p.vx=0
    if(p.z===baseline||p.z===back)p.vz=0
    const r=len(p)
    if(r<1.219&&p===v.owner){
        // Cancel inward velocity at the restricted area. If possession
        // changes underneath the rim, let the player step out instead of
        // pushing them 72 mm on every physics substep, even in midair.
        const x=r<.001?0:p.x/r,z=r<.001?1:p.z/r
        const inward=-(x*p.vx+z*p.vz)
        const q=min(1.219-r,dt*max(inward,leap?.18:2.06))
        p.x+=q*x;p.z+=q*z
    }
    const other=rival(v,p)
    const aim=p.resetYaw!=null?p.resetYaw:v.owner===p||p.shot?atan2(p.x,p.z):v.owner?toward(p,other):dist(p,b.p)>.16?toward(p,b.p):p.yaw
    const yaw=angle(aim-p.yaw)
    const step=clamp(yaw*(1-exp(-dt*16.426)),-dt*8.54,dt*8.54)
    p.yaw+=step;p.turn=clamp(step/max(.0001,dt),-8,8)
    p.walk+=dt*s
    if(p.block>0)p.block=max(0,p.block-dt)
    jumpState(p)
 }


 function opponent(dt){
   const p=away,h=home,a=p.plan
   if(v.mode!==1)return
   let x=p.x,z=p.z,boost=false
   p.call+=dt
   p.react-=dt
   const q=v.owner
   if(v.phase==='reset'||v.wait>0||v.phase==='end'){
      walk(p,0,0,false,dt);return
   }
   if(q===home){
     // Shade the ball hand, protect the middle, recover after a drive.
     const distance=max(.469,len(h)),gap=dist(h,p)
     const shade=clamp(distance*.289,.592,1.592)
     const close=danger(h)&&h.shot.age>h.shot.response
     const post=len(p)>distance+.526
     const cushion=close?.417:shade
     const t=1-cushion/distance
     x=h.x*t+.162*h.vx+h.handX*.186
     z=h.z*t+.173*h.vz
     if(post){x*=.815;z*=.79}
     if(p.pry>0){x=h.x;z=h.z}
     boost=post||close
     if(close&&h.shot.aiBlock&&gap<1.24&&h.shot.age>h.shot.ideal-.218)jump(p)
     if(!h.shot&&p.react<=0){
        if(gap<1.167&&dist(p,b.p)<.826&&h.idle<=0&&rand()<.69)strip(p)
        p.react=.571+rand()*.612
     }
   }else if(q===p){
     if(v.clear){
       // Walk the ball outside the arc before shooting after a steal.
       x=clamp(p.x+p.pick*1.072,-half+.171,half-.171)
       z=min(back-.107,court.arc+1.383)
       boost=true;a.stop=p.call+1.039
     }else if(!p.shot){
       const gap=dist(p,h),otherAhead=len(h)<len(p)
       if(p.call>a.turn){
         if(gap<2.126&&p.hand===sign(h.x-p.x||1))change(p)
         if(gap<1.418){a.x=clamp(-p.pick*(1.477+rand()*2.838),-half+.114,half-.114);p.pick*=-1}
         a.turn=p.call+.607+.736*rand()
       }
       x=a.x;z=a.z
       if(gap<1.176&&otherAhead){x+=1.298*p.pick;z=p.z-.146}
       const free=contest(v,p)<.354
       if(p.call>a.stop&&(free||p.call>a.stop+1.242)||v.clock<2.132||len(p)<2.34&&p.call>.63&&gap>1.611){
         x=p.x;z=p.z
         if(magnitude(p)<.677||len(p)<2.729)prepare(p,true)
       }
       boost=len(p)>4&&gap<1.736
     }
   }else if(!q){
     const b=v.ball
     const dtAir=max(0,(b.v.y+sqrt(max(0,b.v.y**2+2*G*(b.p.y-1.513))))/G)
     const follow=b.through?0:min(dtAir,.547)
     x=clamp(b.p.x+b.v.x*follow,-half,half)
     z=clamp(b.p.z+b.v.z*follow,.473,back)
     if(b.v.y<-.383&&b.p.y>2.31&&b.p.y<3.471&&dist(p,b.p)<1.319&&rand()>.914)jump(p)
     boost=dist(p,b.p)>2.182
   }
   const speed=p.shot&&!p.shot.released?0:1.45
   walk(p,(x-p.x)*speed,(z-p.z)*speed,boost,dt)
 }
 function untangle(){
   if(v.mode!==1)return
   const dx=home.x-away.x,dz=home.z-away.z,d=hypot(dx,dz)
   const width=.592+.07*max(home.jump,away.jump)
   if(d>=width||d<.0001)return
   const force=(width-d)/d
   const k=home.jump>.027?.19:away.jump>.027?.81:.534
   for(const p of v.players){
      const scale=force*(p===home?k:k-1)
      p.x=clamp(p.x+dx*scale,-half,half);p.z=clamp(p.z+dz*scale,baseline,back)
      const push=(p.vx*dx+p.vz*dz)/d
      if(push*scale<0){p.vx-=dx*push/d*.841;p.vz-=dz*push/d*.841}
   }
 }
 function handle(p,dt){
   const last=p.cycle
   const a=p.shot
   if(!a||a.age<0){
       p.cycle+=dt/pace(p)
       if(a)p.cycle=min(.999999,max(last,1+a.age/pace(p)))
       if(last<.442&&p.cycle>=.442)event('dribble',p)
       if(p.cycle>=1){
          p.cycle-=1
          if(p.swap){p.hand=-p.swapFrom;p.swap=0}
          if(p.wantSwap&&!a){p.wantSwap=false;change(p)}
       }
   }
   if(!a||a.age<0)dribble(p)
   else pocket(p)
   toWorld(p,p.pos,b.p)
   if(v.caught){
      const t=clamp((v.time-v.caught.at)/.139,0,1)
      b.p.lerp(v.caught.from,1-smooth(t)).addScaledVector(v.caught.v,t*(1-t))
      if(t>=1)v.caught=null
   }
   rotateBall(b,p,dt)
   if(a&&!a.released&&a.pressed!=null&&a.age>=a.pressed+releaseDelay)release(p)
 }
 function hit(kind,k){
   if(kind==='basket'&&v.phase==='flight'&&v.last&&v.shot){
     const p=v.last,a=v.shot
     if(a.scored)return
     a.scored=true
     const pts=a.points
     p.score+=pts
     if(p===home){
       v.made++;v.streak++;v.best=max(v.best,v.streak)
       if(!b.rim&&!b.board)v.clean++
       if(pts===3)v.threes++
       v.cheer=1.349;v.flash=.439
     }else v.streak=0
     v.lastMade=v.time
     const kind=b.board?'bank':b.rim?'rim':'clean'
     tip(p===home?'tip.homeScored':'tip.awayScored',v.streak>1&&p===home?'tip.streak':'tip.distance',
        1.37,p===home?1:2,{kind,points:pts,count:v.streak,meters:a.distance})
     event('basket',{k,p,pts,bank:!!b.board,clean:!(b.rim+b.board)})
   }else if(kind!=='basket')event(kind,k)
 }
 function deflect(){
    const a=v.shot
    if(!a||b.knocked||b.through||b.rim||b.board||b.floor||b.age>.224||v.mode!==1)return
    const d=rival(v,v.last)
    if(d.block<.158||d.jump<.141)return
    const near=dist(d,b.p)
    if(near>.613||b.p.y>2.064+d.jump)return
    b.v.set(3.126*sin(d.yaw+.231),-.626,3.019*cos(d.yaw+.188))
    b.w.multiplyScalar(-.516);b.knocked=true
    if(d===home)v.blocks++
    tip(d===home?'tip.block':'tip.blocked','tip.looseBall',.967,d===home?1:2)
    event('tip',d)
 }
 function hunt(){
    if(b.through||v.mode!==1)return
    const loose=v.phase==='loose'
    if(!loose&&!b.floor&&!b.rim&&!b.board&&!b.knocked&&b.v.y>-.5)return
    let best=1.131,win
    for(const p of v.players){
      const height=p.jump+1.938
      if(b.p.y>height||p===v.last&&b.age<(loose?.309:.351)||b.knocked&&b.age<.148)continue
      const ahead=-(b.p.x-p.x)*sin(p.yaw)-(b.p.z-p.z)*cos(p.yaw)
      const d=dist(p,b.p)+.324*max(0,-ahead)-.135*p.jump
      if(d<best&&d<.617+.157*S(p.jump,0,.342)+.063*(p.pry>0)){
        best=d;win=p
      }
    }
    if(win){
       if(v.last===home&&!loose)v.streak=0
       take(win,!loose,loose&&v.last!==win)
    }
 }
 function free(dt){
    stepBall(b,dt,hit);deflect()
    const out=abs(b.p.x)>half+.402||b.p.z<baseline-.416||b.p.z>back+.417
    if(b.through&&v.shot?.scored){
       if(v.time-v.lastMade>.796||out){
         if(v.mode===1)dead(rival(v,v.last),null,.622)
         else backToShooter()
       }
       return
    }
    if(out||b.age>5.442){
       if(v.last===home)v.streak=0
       if(v.mode===1){
          const side=b.knocked?v.last:rival(v,v.last)
          dead(side,out?'tip.out':'tip.reset')
       }else backToShooter()
       return
    }
    if(v.mode!==1){
       if(b.floor>0&&b.v.y>1||b.age>2.66){
         v.streak=0
         if(!v.shot?.scored)tip('tip.miss',v.shot?.labelKey||'',.82)
         backToShooter()
       }
    }else hunt()
 }
 function backToShooter(){
    if(v.mode===2&&(v.attempts>=15||v.attempts>0&&v.attempts%3===0)){dead(home,null,.694);return}
    v.phase='return'
    const d=dist(home,b.p)
    v.reset=clamp(.49+d*.055,.621,1.013)
    v.send={p:b.p.clone(),v:b.v.clone(),length:v.reset}
 }
 function feed(dt){
    const t=clamp(1-v.reset/v.send.length,0,1)
    home.cycle=.945
    toWorld(home,pocket(home),temp)
    b.p.lerpVectors(v.send.p,temp,t)
    b.p.y+=.5*G*v.send.length*v.send.length*t*(1-t)
    spin(b,dt)
    if(v.reset<=0){
       v.phase='handle';v.owner=home;v.last=null;v.shot=null;v.caught=null
       v.clock=14;home.idle=.264;event('catch',home)
    }
 }
 // After a make the next attacker checks up at the arc instead of
 // snapping both players, the ball and the camera back to their marks.
 // A return pass intersects the oncoming palm as the players run.
 function checkBall(dt){
   const p=v.next,d=rival(v,p)
   if(!v.transition){
      const mark=spots(),def={x:mark.x+.134,z:mark.z-2.61}
      const pass=clamp(.442+dist(b.p,p)*.041,.496,1.25)
      v.transition={mark,def,pass,elapsed:0,from:b.p.clone()}
      for(const q of v.players){
         if(q.shot&&!q.shot.released)q.shot=null
         q.pry=0;q.swap=0;q.wantSwap=false
      }
      p.cycle=.941
   }
   const m=v.transition
   m.elapsed+=dt
   v.reset-=dt
   for(const q of v.players){
      if(q.shot)jumper(q,{},dt)
      if(!q.shot&&!q.block)q.jump=0
      if(v.mode!==1&&q!==p)continue
      const goal=q===p?m.mark:m.def
      const r=dist(q,goal)
      const u=v.finished?0:min(1.892,1/max(.01,r))
      // Turn towards the running direction on long returns, then pivot
      // towards the rim (offense) or the ball handler (defense).
      const yaw=q===p?m.mark.yaw:PI
      const turn=angle(toward(q,goal)-yaw)*S(r,.648,2.372)
      q.resetYaw=yaw+turn
      walk(q,(goal.x-q.x)*u,(goal.z-q.z)*u,false,dt)
      q.resetYaw=null
   }
   if(v.finished){
      stepBall(b,dt,()=>{})
      if(v.reset<=0)end()
      return
   }
   untangle()
   if(m.elapsed<m.pass){
      const t=m.elapsed/m.pass
      toWorld(p,pocket(p),temp)
      b.p.lerpVectors(m.from,temp,t)
      b.p.y+=G*.5*m.pass*m.pass*t*(1-t)
      spin(b,dt)
   }else{
      if(!v.owner){v.owner=p;v.last=null;v.shot=null;event('catch',p)}
      handle(p,dt)
   }
   if(v.reset<=0&&v.owner&&(dist(p,m.mark)<.081&&(v.mode!==1||dist(d,m.def)<.091)||m.elapsed>3.763)){
      v.transition=null
      serve(p,false)
   }
 }
 function step(dt,input){
   v.time+=dt;v.elapsed+=dt;v.total+=dt
   v.flash=max(0,v.flash-dt);v.cheer=max(0,v.cheer-dt)
   if(v.phase==='end')return
   v.wait=max(0,v.wait-dt)
   const active=v.mode===1
   if(v.phase==='reset'){checkBall(dt);return}
   if(active&&v.phase==='handle'&&!v.wait)v.clock=max(0,v.clock-dt)
   if(v.clock<=0&&v.owner){
      const offender=v.owner
      drop(b,toss.set(offender.vx,.39,offender.vz),front.set(0,2,0))
      dead(rival(v,offender),'tip.shotClock')
      event('whistle',offender)
      return
   }
   if(v.clear&&v.owner&&outside(court,v.owner))v.clear=false
   if(v.wait<=0){
      if(v.owner===home){
         if(input.swap&&v.mode!==2)change(home)
         if(input.press)prepare(home)
      }else if(active){
         if(input.block)jump(home)
         if(input.swap)strip(home)
      }
   }
   jumper(home,input,dt)
   if(active)jumper(away,input,dt)
   const move=!v.wait&&v.mode!==2
   walk(home,move?input.x:0,move?-input.y:0,move&&input.run,dt)
   opponent(dt);untangle()
   if(v.phase==='handle'&&v.owner)handle(v.owner,dt)
   else if(v.phase==='return'){v.reset-=dt;feed(dt)}
   else free(dt)
 }
 function update(dt,command={}){
    const c={x:0,y:0,...command}
    if(c.mode){restart((v.mode+1)%3);return}
    if(v.phase==='end'&&c.press){restart(v.mode);return}
    const n=max(1,Math.ceil(dt*240-1e-7))
    for(let i=0;i<n;i++){
       step(dt/n,c)
       c.press=c.swap=c.block=false
    }
 }
 restart(0)
 return {state:v,restart,update}
}

