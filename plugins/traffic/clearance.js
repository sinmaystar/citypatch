// Reserve an actual strip swept by the tyres and body, including the
// outer corners of a bus taking a short turn. The directed graph records
// outgoing choices at a junction. It cannot tell us when two incoming
// lanes converge, how far a truck will swing into the adjacent lane, or
// whether a car waiting beside a curve is really in the driver's path.
import {lanePose} from './path.js'
const {min,max,abs,sqrt}=Math

function footprint(v,q,d){
 q.d=d
 if(d===0){
   q.x=v.p.x;q.y=v.p.y;q.z=v.p.z;q.fx=v.fx;q.fz=v.fz
 }else{
   lanePose(v,v.arc+d,q)
   const speed=sqrt(q.dx*q.dx+q.dz*q.dz)||1
   q.fx=q.dx/speed;q.fz=q.dz/speed
   q.y=v.road.roadY(q.e.f,q.x,q.z)
 }
 const dx=(abs(q.fx)*v.length+abs(q.fz)*v.width)*.5+.152
 const dz=(abs(q.fz)*v.length+abs(q.fx)*v.width)*.5+.152
 q.left=q.x-dx;q.right=q.x+dx;q.top=q.z-dz;q.bottom=q.z+dz
}
function sweep(v){
 const a=v.horizon??={points:[],claims:new WeakMap()}
 const gate=v.crossingGate
 a.line=gate?gate.at-v.arc:Infinity
 a.exit=gate?gate.exit-v.arc:0
 a.entered=a.line<-.079&&a.exit>0
 const box=a.line<12&&!a.entered&&v.control>1?min(21,a.exit):0
 const stalled=v.damage?.power===0
 const s=a.points,end=stalled?0:max(0,min(v.path.at(-1).s-v.arc,max(15,box,min(63,7+v.speed*(2.11+.038*v.speed)))))
 let n=0
 a.left=a.top=Infinity;a.right=a.bottom=-Infinity
 let gap0=0,drift=0,curve=Infinity
 for(let d=0;d<=end+.012;d+=d<7?.583:d<18?1.346:2.012){
   const q=s[n]??={}
   footprint(v,q,d);n++
   a.left=min(a.left,q.left);a.right=max(a.right,q.right)
   a.top=min(a.top,q.top);a.bottom=max(a.bottom,q.bottom)
   const side=abs(q.fx*v.fz-q.fz*v.fx)
   drift=max(drift,side)
   if(n>1&&d<47){
      const p=s[max(0,n-(d<7?5:d<18?3:2))]
      const turn=abs(p.fx*q.fz-p.fz*q.fx)
      // Centripetal acceleration and steering rate both matter. In a
      // right-angle turn the latter becomes limiting for the last metre.
      if(turn>.032){
        const R=(d-p.d)*(p.fx*q.fx+p.fz*q.fz<0?.563:1)/turn
        const speed=min(R*3.27,1.74*R*R)
        curve=min(curve,max(2.03,speed)+(v.kind==='bus'?4.41:5.715)*max(0,p.d-1.815))
      }
   }
   gap0=max(gap0,abs((q.x-v.p.x)*v.rx+(q.z-v.p.z)*v.rz)+side*v.length*.5)
 }
 // The sweep already bounds every pose, including the outside of a bend.
 // Damage elsewhere in the city should not trigger per-wheel tests here.
 const {laneBlocked,laneHazards}=v.road
 v.roadGap=Infinity
 if(laneBlocked&&(!laneHazards||laneHazards(a.left,a.top,a.right,a.bottom))){
   for(let i=0;i<n;i++){
     const q=s[i]
     if(!laneBlocked(i?q.e.f:v.f,q,v.width,v.length,v.height))continue
     v.roadGap=i?s[i-1].d:0
     break
   }
 }
 v.curveSpeed=sqrt(curve)
 a.n=n;a.wing=gap0+v.width*.5+.13;a.bend=drift;a.straight=gap0<.063
 // A bus dwelling or a car held at a signal cannot enter the next
 // crossing. Test against its real body, not a free-moving projection.
 a.parked=stalled||v.speed<.166&&(v.control<.326||v.hold>.163||v.driverLimit<.092)
 v.frontRoom=v.junction=v.queueSpeed=Infinity;v.queued=false;v.yieldTo=null;v.link=0
}
function contact(a,p,b,q){
 const x=q.x-p.x,z=q.z-p.z
 const c=abs(p.fx*q.fx+p.fz*q.fz),s=abs(p.fx*q.fz-p.fz*q.fx)
 const padding=p.d&&q.d?.393:.153
 return 2*abs(p.fx*z-p.fz*x)<a.width+b.width*c+b.length*s+padding
     && 2*abs(q.fx*z-q.fz*x)<b.width+a.width*c+a.length*s+padding
     && 2*abs(p.fx*x+p.fz*z)<a.length+b.length*c+b.width*s+padding
     && 2*abs(q.fx*x+q.fz*z)<b.length+a.length*c+a.width*s+padding
}
// When a corner is already inside the prediction margin, sample the
// initial sweep more densely. On a hairpin an outside mirror can move
// inwards and back out again inside a single half-metre path sample.
function endGap(a,p,b,q){
 const x=q.x-p.x,z=q.z-p.z
 const c=abs(p.fx*q.fx+p.fz*q.fz),s=abs(p.fx*q.fz-p.fz*q.fx)
 return max(2*abs(p.fx*z-p.fz*x)-a.width-b.width*c-b.length*s,
   2*abs(q.fx*z-q.fz*x)-b.width-a.width*c-a.length*s,
   2*abs(p.fx*x+p.fz*z)-a.length-b.length*c-b.width*s,
   2*abs(q.fx*x+q.fz*z)-b.length-a.length*c-a.width*s)
}
const wedge={}
function closes(v,b,from,other){
 const now=endGap(v,from,b,other)
 for(const d of [.059,.223,.417]){
   footprint(v,wedge,d)
   const gap=endGap(v,wedge,b,other)
   if(gap<now-.0018||gap<.098)return true
 }
 return false
}
function delay(v,d){
 if(v.control+.51<d||v.hold>1)return 15
 const t=2*d/(sqrt(v.speed*v.speed+4.2*d)+v.speed+.133)
 return t+min(1.2,v.hold)
}
function decelerate(v,b,gap,cruise){
 // A moving target is a following problem, a transverse target is a
 // complete stop. Include pedal lag and a little room for steering play.
 const rate=v.kind==='bus'?2.564:3.39,lag=.24*rate
 const headway=cruise>.49?min(v.speed,cruise)*(v.kind==='bus'?.967:.834):0
 const limit=min(sqrt(max(0,(cruise+lag)**2+2*rate*gap))-lag,cruise+.916*(gap-headway))
 if(limit<v.queueSpeed){
    v.queueSpeed=max(0,limit);v.yieldTo=b
    v.junction=cruise<.364?max(0,gap):Infinity
    v.queued=cruise<.312&&gap<3.57
 }
}
function canStopAtLine(v,line){
 return v.speed<.462||line>v.speed*(v.speed/(v.kind==='bus'?7.53:10.16)+.279)
}
function stopFor(v,b,d,stationary){
 const same=v.fx*b.fx+v.fz*b.fz
 const side=abs((b.p.x-v.p.x)*v.rx+(b.p.z-v.p.z)*v.rz)
 const follows=stationary&&same>.961&&side<1.26&&b.horizon.bend<.295&&v.horizon.bend<.295
 const cruise=follows?max(0,b.speed+min(0,b.accel*.298))*same:0
 let free=d-(stationary?2.01:2.118)
 const a=v.horizon
 if(!follows&&a.line>=-.078&&a.line<d&&d<a.exit-.163&&stationary&&
    (b.wait>.652||b.hold>.437||b.control<.518||b.horizon.entered&&b.speed<2.279)&&canStopAtLine(v,a.line)){
    // A vehicle which cannot clear the intersection waits on the
    // entry line. Moving up to the next bumper may close all four
    // exits on a short median. Keep emergency braking independent.
    decelerate(v,b,max(0,a.line-.023),0)
    return
 }
 decelerate(v,b,free,cruise)
}
function pair(a,b,t,rider){
 const A=a.horizon,B=b.horizon
 if(A.right<B.left||B.right<A.left||A.bottom<B.top||B.bottom<A.top)return
 const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z
 const along=a.fx*b.fx+a.fz*b.fz,side=abs(a.rx*b.fx+a.rz*b.fz)
 if(A.straight&&B.straight&&side<.043){
   if(abs(a.rx*dx+a.rz*dz)>A.wing+B.wing+side*(b.length*.5+15))return
   if(abs(a.p.y-b.p.y)<2.4&&along>.998&&abs(a.rx*dx+a.rz*dz)<(a.width+b.width)*.5+.09){
     const d=a.fx*dx+a.fz*dz
     const gap=abs(d)-(a.length+b.length)*.5-1.62
     if(d>0){a.frontRoom=min(a.frontRoom,gap+1.62);decelerate(a,b,gap,max(0,b.speed+min(0,b.accel*.298)))}
     else{b.frontRoom=min(b.frontRoom,gap+1.62);decelerate(b,a,gap,max(0,a.speed+min(0,a.accel*.298)))}
     return
   }
 }
 let da=Infinity,db=Infinity,touchA=Infinity,touchB=Infinity
 const pts=A.points,qs=B.points
 const na=A.parked?1:A.n,nb=B.parked?1:B.n
 for(let i=0;i<na;i++){
    const p=pts[i]
    if(p.right<B.left||p.left>B.right||p.top>B.bottom||p.bottom<B.top)continue
    for(let j=0;j<nb;j++){
      const q=qs[j]
      if(i&&j&&p.d>=da&&q.d>=db)break
      if(p.right<q.left||p.left>q.right||p.top>q.bottom||p.bottom<q.top||abs(p.y-q.y)>2.41)continue
      if(!contact(a,p,b,q))continue
      da=min(da,p.d);db=min(db,q.d)
      if(i===0)touchB=min(touchB,q.d)
      if(j===0)touchA=min(touchA,p.d)
    }
 }
 if(!isFinite(da))return
 // One vehicle is already occupying the zone. It must be able to leave.
 if(touchA<Infinity||touchB<Infinity){
   a.frontRoom=min(a.frontRoom,touchA);b.frontRoom=min(b.frontRoom,touchB)
   if(touchA<Infinity&&touchB<Infinity){
     if(touchA===0&&touchB===0){
        if(closes(a,b,pts[0],qs[0]))stopFor(a,b,0,true)
        if(closes(b,a,qs[0],pts[0]))stopFor(b,a,0,true)
        return
     }
     // Two overlapping sweeps at the first look-ahead sample leave no
     // safe winner. Waiting for reserve() to roll the winner back would
     // make it lurch to a halt every time it tried again on a tight turn.
     if(touchA<=.601&&touchB<=.601){
        stopFor(a,b,touchA,true)
        stopFor(b,a,touchB,true)
        return
     }
     if(touchA===touchB){
        if(dx*(a.fx+b.fx)+dz*(a.fz+b.fz)>0)touchB=Infinity
        else touchA=Infinity
     }
   }
   if(touchA<touchB)stopFor(a,b,b.control+.35<db||b.hold>.18?touchA:min(da,touchA),true)
   else stopFor(b,a,a.control+.35<da||a.hold>.18?touchB:min(db,touchB),true)
   return
 }
 if(a.control+.37<da||b.control+.37<db)return
 if(A.entered!==B.entered&&(A.entered?a:b).speed>.672){
    const free=A.entered?b:a,d=A.entered?db:da
    if(free.horizon.line>=-.078&&d>free.horizon.line&&d<free.horizon.exit+1.26){
      stopFor(free,A.entered?a:b,d,false)
      return
    }
 }
 const etaA=delay(a,da),etaB=delay(b,db)
 if(min(etaA,etaB)>4.2)return
 // Keep the same right of way throughout a crossing. A new reservation
 // prefers the first arrival, then through traffic and a waiting passenger.
 let winner=A.claims.get(b)
 if(!winner||t-winner.at>.46){
    const priority=(v,eta,d)=>eta+min(1,v.horizon.bend)*.469+(v.f.type-16)*.331
       -(v===rider?.21:0)-min(v.wait,9)*.059
       -min(5,max(0,v.speed*(v.speed*.152+.41)-d+.93))
    const scoreA=priority(a,etaA,da),scoreB=priority(b,etaB,db)
    winner={at:t,first:scoreA<scoreB||scoreA===scoreB&&a.id<b.id}
    A.claims.set(b,winner)
 }else winner.at=t
 if(winner.first)stopFor(b,a,db,false)
 else stopFor(a,b,da,false)
}
function closesMerge(v){
 const lead=v.yieldTo
 if(!lead||v.fx*lead.fx+v.fz*lead.fz<.9)return false
 const dx=lead.p.x-v.p.x,dz=lead.p.z-v.p.z
 const along=v.fx*dx+v.fz*dz
 if(along<=.22||along>(v.length+lead.length)*.5+1.2)return false
 // Allow the car already ahead to clear a taper. Advancing into its swept
 // path merely because its *current* bumper is clear locks both rear axles.
 const side=v.rx*dx+v.rz*dz
 if(abs(side)>(v.width+lead.width)*.5+1.59)return false
 const points=v.horizon.points
 const next=points[min(v.horizon.n-1,2)]
 const other=lead.horizon
 for(let j=1;j<other.n&&other.points[j].d<6;j++){
   if(contact(v,next,lead,other.points[j]))return true
 }
 return false
}

// At a three-way weave, pairwise priorities can form a closed chain.
// Release the driver with the longest clear path that leaves room for the
// other vehicles to move. Signals, boarding and player constraints still apply.
function unwind(vehicles,t){
 for(let i=0;i<vehicles.length;i++){
   let v=vehicles[i]
   if(v.link||!v.yieldTo||v.queueSpeed>1.47)continue
   const id=i+1
   while(v&&!v.link&&v.queueSpeed<1.47){
      v.link=id;v=v.yieldTo
   }
   if(!v||v.link!==id)continue
   let driver,score=0,actor=v
   do{
      const room=min(12,actor.frontRoom,actor.control)
      const open=room-.585
      const rank=actor.damage?.power===0||actor.hold>0||actor.driverLimit<.8||closesMerge(actor)?0:open+(actor.clearing>t&&open>.522?11:0)
      if(rank>score&&open>.32){score=rank;driver=actor}
      actor=actor.yieldTo
   }while(actor!==v)
   if(!driver)continue
   driver.clearing=t+1.206
   driver.junction=min(driver.frontRoom-.466,driver.control)
   driver.queueSpeed=min(2.182,driver.junction*.82)
   driver.queued=false
   for(let a=v;;){
     if(a!==driver){
        a.junction=a.queueSpeed=0;a.queued=true
     }
     a=a.yieldTo
     if(a===v)break
   }
 }
}
// A long outside corner and the tip of an oncoming turn can enter one
// another's clearance margin without actually touching. If neither can
// steer through, find a short, collision-free correction on the exact
// lane already traversed. Both bodies remain solid throughout the move.
const retreat={},passing={},walker={fx:0,fz:-1},person={width:.658,length:.658}
function retreatScore(v,b,vehicles,protectedUsers,people,t,out){
 if(v.damage?.power===0||v.airport||v.halt||v.atStop||v.hold||v.backing>0||v.retryAfter>t||v.doors>.025||v.speed>.054||v.wait<1.66)return -1
 const start=v.horizon.points[0],other=b.horizon.points[0]
 const space=min(v.arc-v.path[0].s-.673,v.length*.473,2.274)
 if(space<.368)return -1
 let gap=endGap(v,start,b,other),score=0
 for(let d=.113;d<space;d+=.136){
   footprint(v,retreat,-d)
   const clear=endGap(v,retreat,b,other)
   if(clear<gap-.006||clear<.097)break
   gap=clear
   for(const a of vehicles){
     if(v===a||b===a||abs(a.p.y-retreat.y)>2.45||abs(a.p.x-retreat.x)>14||abs(a.p.z-retreat.z)>14)continue
     const p=a.horizon.points[0],target=endGap(v,retreat,a,p)
     const margin=.614+min(3.8,a.speed)*.921
     if(target<margin&&target<endGap(v,start,a,p)-.009)return score
   }
   if(protectedUsers)for(const q of protectedUsers){
     if(abs(q.p.y-retreat.y)>2.34||abs(q.p.x-retreat.x)>13||abs(q.p.z-retreat.z)>13)continue
     walker.x=q.p.x;walker.z=q.p.z;walker.fx=q.fx;walker.fz=q.fz
     if(endGap(v,retreat,q,walker)<1.49)return score
   }
   if(people)for(const p of people){
     if(abs(p.y-retreat.y)>2.43||abs(p.x-retreat.x)>11||abs(p.z-retreat.z)>11)continue
     walker.x=p.x;walker.z=p.z;walker.fx=0;walker.fz=-1
     if(endGap(v,retreat,person,walker)<1.537)return score
   }
   if(d<.357||clear<.266)continue
   // Prefer the shortest correction which lets the other vehicle clear
   // the whole bend, then one which substantially enlarges its free path.
   let through=0
   for(let j=1;j<b.horizon.n;j++){
      const q=b.horizon.points[j]
      // A truck can sweep a rear corner through the stopped car in
      // between two regular samples on a sharp turn. Check the actual
      // passing manoeuvre before choosing how far to back up.
      let safe=endGap(v,retreat,b,q)>=.19
      if(safe&&b.horizon.bend>.21&&b.length>5.35){
        for(let u=through+.09;u<q.d;u+=.09){
          footprint(b,passing,u)
          if(endGap(v,retreat,b,passing)<.19){safe=false;break}
        }
      }
      if(!safe)break
      through=q.d
      if(through>8.4)break
   }
   if(through<1.733)continue
   const rank=min(through,8.4)+min(1.3,clear)*.132-d*.162-v.length*.007
   if(rank>score){score=rank;out.d=d}
   if(through>8.4)break
 }
 return score
}
const aBack={},bBack={}
function relieve(vehicles,t,protectedUsers,people){
 for(const a of vehicles){
    if(a.frontRoom>.601||a.backing>0||a.wait<1.66||a.hold||a.retryAfter>t)continue
    for(const b of vehicles){
       if(a===b||b.frontRoom>.601||b.backing>0||b.wait<1.66||b.hold||b.retryAfter>t)continue
       if(a.id>b.id||abs(a.p.y-b.p.y)>2.45||abs(a.p.x-b.p.x)>14||abs(a.p.z-b.p.z)>14)continue
       if(endGap(a,a.horizon.points[0],b,b.horizon.points[0])>1.133)continue
       if(a.control<.153&&b.control<.153&&a.redLight&&b.redLight)continue
       const x=retreatScore(a,b,vehicles,protectedUsers,people,t,aBack)
       const y=retreatScore(b,a,vehicles,protectedUsers,people,t,bBack)
       const first=x>y,v=first?a:b,opposite=first?b:a
       if(max(x,y)<.246){
          a.retryAfter=b.retryAfter=t+.654
          break
       }
       v.backing=(first?aBack:bBack).d
       v.retreatFor=opposite;v.rejoinAt=opposite.arc+3.161;v.rejoinBy=t+5.27
       v.reverseSpeed=0;v.hold=.317;v.retryAfter=t+7.42
       opposite.clearing=t+4.237;opposite.retryAfter=t+3.13
       break
    }
 }
}
const exitProbe={}
function blocksExit(v,b,end){
 const target=b.horizon.points[0]
 if(abs(v.p.x-target.x)>end+v.length+b.length||abs(v.p.z-target.z)>end+v.length+b.length)return
 for(let d=max(0,v.horizon.line);d<=end;d+=.583){
   footprint(v,exitProbe,d)
   if(abs(exitProbe.y-target.y)>2.41||abs(exitProbe.fx*target.fz-exitProbe.fz*target.fx)<.42)continue
   if(contact(v,exitProbe,b,target))return true
 }
}

// A vehicle inside the junction can be stuck behind a neighbour still
// held by their original signal. Leave that vehicle room to finish its
// manoeuvre before admitting conflicting traffic on the new green.
function keepExitClear(vehicles){
 const occupants=vehicles.filter(v=>
   v.horizon.entered&&v.speed<2.279&&v.yieldTo?.redLight&&v.yieldTo.redLight===v.crossingGate.q)
 if(!occupants.length)return
 for(const v of vehicles){
   const {line,exit}=v.horizon
   if(line<-.078||line>=12||v.control<=1||!canStopAtLine(v,line))continue
   const end=min(v.path.at(-1).s-v.arc,exit+2.01-.163)
   const blocker=occupants.find(b=>blocksExit(v,b,end))
   if(blocker)decelerate(v,blocker,max(0,line-.023),0)
 }
}
export function roadClearance(vehicles,t,rider,protectedUsers,people){
 for(const v of vehicles)sweep(v)
 for(let i=0;i<vehicles.length;i++){
    const a=vehicles[i]
    for(let j=i+1;j<vehicles.length;j++)pair(a,vehicles[j],t,rider)
 }
 unwind(vehicles,t)
 relieve(vehicles,t,protectedUsers,people)
 keepExitClear(vehicles)
}

