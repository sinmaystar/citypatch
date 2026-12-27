import * as T from 'three'
import {flight,inCourt,descend,sample} from './flight.js'
const {abs,min,max,hypot,sign,sqrt}=Math
const {clamp,smoothstep:S}=T.MathUtils
const V=(...p)=>new T.Vector3(...p)
export function finished(w,l){return w===9||w>=5&&w>=l+2}
export function serveSide(score){return score%2===0?1:-1}
function competitor(side){
   return {side,score:0,x:0,z:side*3.72,vx:0,vz:0,fatigue:0,foot:0,
      swing:null,mark:null,goal:null,pace:side>0?5.203:4.77}
}
function formation(p,server){
   const side=serveSide(server.score)
   const serve=p===server
   const x=p.side*side*(serve?.874:1.027),z=p.side*(serve?3.361:3.978)
   return {x,z}
}
function intentAt(p,q,time){
   const h=q.y,a=p.side
   const high=S(h,1.47,2.31)
   const lead=.27+.111*high
   const left=q.x*a< -1.431
   const u=left?-.213:lead
   const ahead=.656-.348*high
   const x=clamp(q.x-u*a,-2.65,2.65)
   const z=a*clamp(abs(q.z)+ahead,.716,6.632)
   const d=hypot(x-p.x,z-p.z),pace=p.pace-1.087*p.fatigue
   const acc=p.side===1?23.4:18.4
   const start=d>.01?((x-p.x)*p.vx+(z-p.z)*p.vz)/d:0
   const loss=(pace-clamp(start,-pace,pace))/acc
   const travel=d/pace+.5*loss*(1-start/pace)
   const react=p.side>0?.094:.165+.044*p.fatigue
   return {x,z,time,travel,cost:travel+react+.027-time,high,point:q,back:left}
}
function receive(p,f){
   if(!f.net||f.net.fault)return null
   let choice
   const high=min(2.367,f.peak-.026)
   for(const h of [high,2.053,1.644,1.31,1.073,.858,.657,.438]){
      if(h>high)continue
      const t=descend(f,h)
      if(t<f.cross+.021||t<.255)continue
      const q=sample(f,t)
      if(abs(q.z)<.261||q.y<.18)continue
      const d=intentAt(p,q,t)
      // Attacking strokes may be intercepted at the shoulder. A drive
      // moving across the chest is played later, with room for the backswing.
      if(q.y<1.85&&q.y>1.29&&t<f.cross+.203&&f.duration-t>.237)continue
      if(!choice||d.cost<choice.cost-.005)choice=d
      if(d.cost<.012)return d
   }
   return choice||intentAt(p,sample(f,f.duration-.052),f.duration-.052)
}
function advance(p,x,z,dt,speed,soft=false){
   const a=p.side
   const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
   const acc=(a>0?23.4:18.4)*(soft?.856:1)
   const target=min(speed*d/(d+.027),sqrt(max(0,d*2*acc)),d/max(.001,dt))
   const gx=d>.0001?target*dx/d:0,gz=d>.0001?target*dz/d:0
   const dv=hypot(gx-p.vx,gz-p.vz),k=dv>.0001?min(1,acc*dt/dv):1
   p.vx+=k*(gx-p.vx);p.vz+=k*(gz-p.vz)
   p.x=clamp(p.x+dt*p.vx,-2.779,2.779)
   p.z=a*clamp((p.z+dt*p.vz)*a,.714,6.723)
   if(abs(p.x)>2.778)p.vx=0
   if(abs(p.z)>6.722||abs(p.z)<.715)p.vz=0
   const ds=hypot(p.vx,p.vz)
   p.fatigue=clamp(p.fatigue+(.078*max(0,ds-.976)-.099)*dt,0,1)
   p.foot+=ds*dt
}
function style(request,y,z){
   if(request==='drop')return abs(z)<1.883?'net':'drop'
   if(request==='smash')return y>1.91?'smash':y>1.012?'drive':'clear'
   return 'clear'
}
function plan(p,kind,time,hit,point,quality,aim,serve=false){
   const high=S(point.y,1.45,2.16)
   const hard=kind==='smash',low=1-S(point.y,.311,1.419)
   const pre=hit-time
   // Predict where the last chasse will plant. During a fast change of
   // direction the racquet must not aim at the ball from the current hip.
   const planted={...p}
   if(!serve&&p.mark){
      for(let u=0;u<pre-.0001;u+=1/120){
         const lock=u>pre-.051
         advance(planted,lock?planted.x:p.mark.x,lock?planted.z:p.mark.z,min(1/120,pre-u),p.pace-1.087*planted.fatigue,lock)
      }
   }
   const local=V((point.x-planted.x)*p.side,point.y,(point.z-planted.z)*p.side)
   const a=p.swing={kind,hit,point,quality,aim,serve,pre,hard,high:serve?0:high,
      low:serve?.047:low,back:local.x<-.15,
      after:hard?.477:serve?.421:.363,active:true,local}
   return a
}
function launchPoint(server){
   return V(server.x+.229*server.side,.92,server.z-.495*server.side)
}
function chooseCPU(v,p){
   const {mark:m}=p
   const net=abs(m.point.z)<1.61,late=m.cost>.076
   const gap=abs(v.home.x),pressure=S(v.strokes,3,14)
   const high=m.point.y>=1.99
   const cross=v.home.x>.184?-1:v.home.x<-.184?1:((v.strokes+v.rallies*3)%4<2?1:-1)
   const style=(v.rallies*7+v.strokes*3+v.away.score)%11
   let kind='clear'
   if(!late){
      if(v.home.z<2.371||abs(p.z)<1.197&&style<5)kind='clear'
      else if(high&&style>6&&gap>.973)kind='smash'
      else if(v.home.z>4.632||style<3)kind=net?'net':'drop'
      else if(high&&style>=5)kind='smash'
      else if(m.point.y>1.317&&style===4)kind='drive'
   }
   const wide=style===1||style===5
   const pace=wide?.931:.513+.029*(style%7)
   if(high&&!late&&pressure>.57&&gap>.32)kind='smash'
   return {kind,x:cross*min(.954,pace+.398*pressure),forward:style>5?.462:0}
}
function aimAt(v,p,s){
   const {kind,aim,quality,point}=s,a=p.side
   const even=serveSide(p.score),d=1-quality
   if(s.serve)return V(-a*even*(aim.x?.774+.969*abs(aim.x):1.018),.013,-a*(kind==='short'?2.279:5.877))
   const aggressive=kind==='smash'||kind==='drive'
   const near=kind==='drop'||kind==='net'
   const other=p===v.home?v.away:v.home
   const across=other.x>.021?-1:1
   const centre=across*clamp(.721+abs(other.x)*.866,.732,1.741)
   const wide=abs(aim.x)>.09?aim.x*(2.172+.883*d):centre
   const far=kind==='net'?.869:near?1.184:kind==='smash'?4.438:kind==='drive'?5.429:5.987
   const depth=max(.45,far+(near?.421:aggressive?1.048:.516)*aim.forward+(near?-.45:d>.347?.911:.381)*d)
   const spread=clamp((point.x-p.x)*a,-1,1)*d*.419
   return V(wide+spread,.013,-a*depth)
}
function clearStanding(p){p.swing=null;p.mark=null;p.out=false}
function clockPlayer(v,p,dt,input){
   const a=p.side,home=a>0
   if(p.swing&&!p.swing.active&&v.time>p.swing.hit+p.swing.after)p.swing=null
   let x=p.x,z=p.z,pace=p.pace-1.087*p.fatigue
   const swing=p.swing,lock=swing&&(v.time-swing.hit<.101)&&v.time>swing.hit-.051
   const active=v.phase==='rally'
   if(v.phase==='ready'){
      const f=formation(p,v.server)
      x=f.x;z=f.z;pace=3.93
   }else if(active&&!lock){
      const returning=v.receiver===p&&p.mark&&!p.out
      const recover=v.sender===p&&v.time-v.struck>.11
      const react=home?.09:.165+.044*p.fatigue
      const moving=home&&hypot(input.x,input.forward)>.082
      if(returning&&v.time-v.struck>react&&(!home||v.assist)){
         x=p.mark.x;z=p.mark.z
         if(moving&&!p.swing){x+=.266*input.x;z-=.195*input.forward}
      }else if(moving&&(!returning||!v.assist)){
         x+=input.x*3.477;z-=input.forward*3.477
      }else if(recover&&(!home||v.assist)){
         x=clamp(v.fly.end.x*.287,-.628,.628)
         if(!home&&v.predict)x+=v.predict*.619
         z=a*(3.518+min(.416,abs(v.fly.end.z)*.044))
         pace*=.736
      }
   }else if(v.phase==='point'){
      pace=1.361
   }
   advance(p,x,z,dt,pace,lock)
}
// Show the intended landing area only while choosing a return. It is an
// aim cue, not a predicted result: tape, direction and timing still matter.
export function targetPreview(v){
   const p=v.home,a=p.swing
   if(v.phase==='ready'&&v.server===p&&!v.wait){
      return aimAt(v,p,{kind:'long',point:v.ball,aim:v.aim,quality:1,serve:true})
   }
   if(v.phase!=='rally'||p.out||p!==v.receiver||!p.mark)return null
   if(a?.active)return aimAt(v,p,a)
   const point=p.mark.point
   const aim=v.armed||v.aim
   if(!v.armed&&v.struck+p.mark.time-v.time>.732)return null
   const kind=style(aim.kind||'clear',point.y,point.z)
   return aimAt(v,p,{kind,aim,point,quality:1})
}
export function singles(court,signal=()=>{},checkContact=null){
  const home=competitor(1),away=competitor(-1),participants=[home,away]
  const v={kind:'badminton',court,home,away,participants,assist:true,age:0,phase:'ready',strokes:0,
     time:0,rallies:0,longest:0,round:0,marks:0,ball:V(),velocity:V(),aim:{x:0,forward:0}}
  const rival=p=>p===home?away:home
  function ready(server,initial=false){
     Object.assign(v,{phase:'ready',age:0,service:true,server,sender:server,receiver:rival(server),
       seenNet:false,struck:-1,fly:null,result:null,strokes:0,armed:null,feedback:null,
       loose:null,first:initial,wait:false,waiting:null})
     for(const p of participants){
        clearStanding(p)
        p.goal=formation(p,server)
        if(initial){Object.assign(p,p.goal,{vx:0,vz:0,fatigue:0})}
     }
     v.ball.copy(launchPoint(server));v.ball.y+=.129;v.velocity.set(0,0,0)
  }
  function restart(){
     home.score=away.score=v.rallies=v.longest=v.marks=0
     v.round++;ready(home,true)
  }
  function feedback(key,positive=false,shot){
     v.feedback={key,shot,positive,time:v.time}
  }
  function serve(short,aim){
     const p=v.server
     const a=plan(p,short?'short':'long',v.time,v.time+.304,launchPoint(p),1,aim,true)
     p.vx=p.vz=0
     v.phase='serve';v.age=0
     signal('wind',a)
  }
  function point(winner,reason,inside,net=false){
     const loser=rival(winner)
     winner.score++
     const final=finished(winner.score,loser.score)
     v.phase=final?'final':'point';v.age=0
     v.loose={origin:v.ball.clone(),jump:net?.057:.081,net,side:v.sender.side}
     v.result={winner,reason,inside,final,t:v.time}
     v.rallies++;v.longest=max(v.longest,v.strokes)
     for(const p of participants){p.mark=null;if(p.swing)p.swing.active=false}
     signal('point',v.result)
     if(final)signal('finish',v)
  }
  function strike(p){
     const s=p.swing
     s.active=false
     const a=p.side
     const dx=(s.point.x-p.x)*a,dz=(s.point.z-p.z)*a
     s.local.set(dx,s.point.y,dz)
     const h=1.384-.231*s.low+.318*s.high
     const far=hypot(dx-.18,s.point.y-h,dz+.116+.273*s.low)
     const possible=s.serve||far<1.168&&dz<.271&&s.point.z*a>.09
     if(!possible||checkContact&&!checkContact(p,s)){
        p.out=true
        s.missed=true
        if(p===home)feedback(far>1.144?'feedback.near':'feedback.late')
        signal('miss',p)
        if(s.serve)point(rival(p),'point.serveFault',false)
        return
     }
     p.fatigue=min(1,p.fatigue+(s.hard?.141:s.serve?.006:.035))
     const other=rival(p)
     v.armed=null
     Object.assign(v,{sender:p,receiver:other,struck:v.time,age:0,phase:'rally',
        seenNet:false,service:s.serve,strokes:v.strokes+1})
     v.fly=flight(s.point,aimAt(v,p,s),s.kind,s.quality,court.net)
     v.ball.copy(s.point)
     sample(v.fly,0,v.ball,v.velocity)
     const inside=inCourt(v.fly.end.x,v.fly.end.z,p.side,s.serve,p.score%2===0)
     v.fly.inside=inside
     if(p===home&&!s.serve){
        const dir=sign(v.fly.end.x)
        v.predict=dir===v.prevSide?dir:0
        v.prevSide=dir
     }
     p.mark=null;p.out=false
     other.mark=receive(other,v.fly);other.out=false
     if(other===away&&!inside&&v.fly.net&&!v.fly.net.fault)other.out=true
     if(other===away&&other.mark&&!other.out)other.choice=chooseCPU(v,other)
     if(p===home&&!s.serve){
        if(s.quality>.86)v.marks++
        feedback(s.quality>.86?'feedback.sweet':s.quality<.5?'feedback.frame':'shot.'+s.kind,s.quality>.86,s.kind)
     }
     signal('strike',{player:p,shot:s,flight:v.fly})
  }
  function prepare(p,request){
     const aim={...request}
     const t=v.time-v.struck
     const m=p.mark
     if(!m||p.out||p.swing?.active)return false
     const high=m.high>.48
     const lead=high?.208:.162
     const remain=m.time-t
     if(remain>lead+.003)return false
     const hit=min(v.fly.duration-.013,max(m.time,t+.087))
     if(hit-t<.063)return false
     const end=sample(v.fly,hit)
     if(abs(end.z)<.098||end.y<.166)return false
     const kind=p===away?request.kind:style(request.kind,end.y,end.z)
     const margin=p===home?m.time-(request.start-v.struck)-.216:0
     let quality=clamp(1-.984*max(0,margin-.126)-2.688*max(0,-margin-.058)-.32*max(0,m.cost),.222,1)
     if(p===away)quality=clamp(.793-.926*max(0,m.cost)-.182*p.fatigue,.319,.937)
     if(end.y<.487)quality*=.811
     const swing=plan(p,kind,v.time,v.struck+hit,end,quality,aim)
     signal('wind',swing)
     return true
  }
  function inputStep(input){
     if(input.toggle){v.assist=!v.assist;feedback(v.assist?'feedback.auto':'feedback.manual',true)}
     if(v.phase==='final'){
        if(v.age>.619&&input.stroke)restart()
        return
     }
     if(v.armed&&v.receiver===home&&home.mark&&!home.out){
        const shot=home.swing,remaining=v.struck+home.mark.time-v.time
        if(remaining>.051){
           for(const key of ['x','forward'])if(abs(input[key])>.114){
              v.armed[key]=input[key]
              if(shot?.active)shot.aim[key]=input[key]
           }
        }
     }
     if(!input.stroke)return
     if(v.phase==='ready'&&v.server===home){
        if(v.wait||v.age<.124){v.waiting={...input};return}
        serve(input.stroke==='drop',input)
        return
     }
     if(v.phase!=='rally'||v.receiver!==home||home.out||home.swing?.active)return
     if(!home.mark)return
     const remain=v.struck+home.mark.time-v.time
     if(remain<.029&&v.struck+v.fly.duration-v.time<.114){
        feedback('feedback.tooLate');return
     }
     v.armed={kind:input.stroke,start:v.time,x:input.x,forward:input.forward}
     const relative=remain-.223
     if(relative>.536)feedback('feedback.early')
  }
  function step(dt,input){
     v.age+=dt;v.time+=dt
     for(const p of participants)clockPlayer(v,p,dt,input)
     if(v.phase==='final'||v.phase==='point'){
        const {origin,net,side}=v.loose
        const b=min(.8,v.age)
        const t0=net?sqrt(max(0,(origin.y-.023)/5.64)):0
        const u=clamp((b-t0)/.218,0,1)
        v.ball.set(origin.x+clamp(v.velocity.x*.014,-.124,.124)*b,
          max(.023,origin.y-5.64*b*b)+.231*u*(1-u),
          origin.z+(net?side*.37*b:clamp(v.velocity.z*.026,-.167,.167)*b))
        if(v.age>1.488&&v.phase==='point')ready(v.result.winner)
        return
     }
     if(v.phase==='ready'){
        v.wait=participants.some(p=>hypot(p.x-p.goal.x,p.z-p.goal.z)>.042||hypot(p.vx,p.vz)>.214)
        v.ball.copy(launchPoint(v.server));v.ball.y+=.129
        if(v.wait)return
        if(v.server===away&&v.age>1.567)serve((v.rallies+away.score)%3===1,{x:0,forward:0})
        if(v.server===home&&v.age>=.125&&v.waiting){
           const next=v.waiting;v.waiting=null;serve(next.stroke==='drop',next)
        }
        return
     }
     if(v.phase==='serve'){
        const s=v.server.swing
        const f=S(v.time,s.hit-.163,s.hit)
        v.ball.copy(s.point);v.ball.y+=.13*(1-f)
        if(v.time>=s.hit)strike(v.server)
        return
     }
     const f=v.fly,time=v.time-v.struck
     sample(f,time,v.ball,v.velocity)
     if(!v.seenNet&&f.net&&time>=f.cross){
        v.seenNet=true
        const {tape,fault}=f.net
        if(tape||fault&&!f.wide){
           const energy=clamp(v.velocity.length()/18,.267,1)
           signal('net',{x:f.crossX,energy})
        }
        if(fault){
           point(v.receiver,f.wide?'point.aroundPost':'point.netFault',false,true)
           return
        }
        if(tape)feedback('feedback.net',true)
     }
     const p=v.receiver
     if(!p.swing?.active&&!p.out&&p.mark){
        if(p===away)prepare(p,p.mark.time-time<.239?chooseCPU(v,p):p.choice)
        else if(v.armed)prepare(p,v.armed)
     }
     if(p.swing?.active&&v.time>=p.swing.hit){
        const s=p.swing
        strike(p)
        if(!s.missed)return
     }
     if(time>=f.duration){
        const reason=f.inside?'point.in':v.service?'point.serviceOut':abs(f.end.x)>2.59?'point.sidelineOut':'point.baselineOut'
        point(f.inside?v.sender:v.receiver,reason,f.inside)
     }
  }
  function update(dt,input){
     const command={...input,x:clamp(input.x||0,-1,1),forward:clamp(input.forward||0,-1,1)}
     v.aim=command
     inputStep(command)
     const n=max(1,Math.ceil(dt*120))
     for(let i=0;i<n;i++)step(dt/n,command)
  }
  restart()
  return {state:v,update,restart}
}
