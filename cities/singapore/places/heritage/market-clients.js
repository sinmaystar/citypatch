// A turn at the register, sharing drinks and restocking the gift shelf.
// The same fixed-step clock controls hand targets and the props they touch.
import * as T from 'three'
import {gait} from '../../../../src/models/actors/rig-gait.js'
import {M,onMarket,rounds,fromMarket,rowStops} from './market-plan.js'
const {sin,cos,PI,abs,atan2,hypot,min,max,exp}=Math
const {smoothstep,lerp}=T.MathUtils
const target=new T.Vector3(),head=new T.Vector3()
const shoulderSide=i=>i?1:-1
const stroke=(t,a,b,c,d)=>smoothstep(t,a,b)*(1-smoothstep(t,c,d))
const fitted=w=>w.style===8||w.style===3||w.style===16||w.style===11||w.style===1
function place(w,u,v,a){
 const [x,,z]=M(u,0,v)
 w.x=x;w.z=z;w.yaw=a+M.angle
 w.localX=u;w.localZ=v;w.turn=a
 const q=onMarket(u,v)
 w.u=q[0];w.v=q[1]
}
function reach(w,bones,arm,i,x,y,z){
  target.set(x/w.width,y/w.height,2*z/(w.height+w.width))
  arm(i,bones[0],fitted(w),target)
}
// A right arm picks up a ceramic beaker, pauses for a short sip, then
// returns it to exactly the same point on its coaster.
function linger(w,t,bones,arm,hand){
 if(!w.cup)return
 const i=w.side>0?1:0,s=shoulderSide(i)
 head.set(0,-.077,-.143).applyMatrix4(bones[1])
 const l=w.sip,k=w.raise
 const x=lerp(.114*s,head.x*w.width+.027*s,l)
 const y=lerp(.819,head.y*w.height-.01,l)+.083*k
 const z=lerp(-.446,head.z*(w.height+w.width)*.5-.053,l)
 reach(w,bones,arm,i,x+.047*s,y+.009,z+.009)
 const a=w.turn
 w.cup.position.set(w.localX+x*cos(a)-z*sin(a),w.y-M.y+y-.062,w.localZ+x*sin(a)+z*cos(a))
 w.cup.rotation.set(.483*l,-a,s*.039*k,'YXZ')
}
function serve(w,t,bones,arm,hand){
 const a=t+w.rhythm,focus=w.attention
 const lead=.5+.5*sin(.924*a),tap=w.tap,sorting=w.sort
 const tag=w.job
 let x=.161,y=1.119,z=-.279,left=-.126,low=1.017,depth=-.318
 if(tag==='checkout'){
    // Touch the top of the payment unit, then present the receipt.
    x=lerp(.186,-.108,tap)
    y=1.141+.216*tap+.029*cos(5*a)-.029*sorting
    z=-.247-.184*tap-.093*sorting
    left=-.224+.083*lead;low=1.087+.076*lead;depth=-.361
 }else if(w.hawker){
    // Right hand passes a folded docket over the counter. The left
    // hand rises to the side of the register, then resets at the lip.
    const index=w.lane
    x=.231-.092*lead
    y=1.115+.132*sorting+.026*cos(4*a)
    z=-.284-.187*sorting
    left=-.224+.074*tap;low=1.082+.216*tap;depth=-.292-.154*tap
    if(index===1){left-=.034;low+=.032}
 }else if(tag==='gift'){
    const paper=sorting,reachOut=lead
    x=.188-.062*paper+.028*cos(a*3.814)
    y=1.092+.168*paper+.051*lead
    z=-.281-.159*reachOut
    left=-.239+.073*lead;low=1.097+.119*reachOut;depth=-.416+.042*cos(a*2.941)
 }else if(tag==='shelf'){
    x=.166+.102*sorting;y=1.106+.336*sorting;z=-.266-.218*sorting
    left=-.18+.067*lead;low=1.03+.119*sorting;depth=-.227-.084*sorting
 }else if(tag==='bar'){
    x=.12+.156*lead;y=1.131+.193*sorting;z=-.212-.253*sorting
    left=-.201+.042*lead;low=1.046+.241*lead;depth=-.358
 }
 reach(w,bones,arm,0,left,low,depth)
 reach(w,bones,arm,1,x,y+.034*focus,z)
 bones[12].makeRotationY(.189+.066*sin(2*a)).setPosition(hand)
}
function inspect(w,t,bones,arm){
 // Keep the carrier bag in the lower hand as the free arm reaches for
 // a tea canister or a contactless terminal.
 const issue=w.job==='guest',open=issue?w.tap:w.sort
 const h=issue?1.073:1.157+.187*open
 reach(w,bones,arm,1,.131+.043*cos(t*2.11),lerp(1.019,h,open),-.236-.243*open)
}
function lingerAtTable(t,w){
 const j=(t+w.rhythm*1.979)%13.38
 w.raise=stroke(j,6.3,6.738,9.37,9.989)
 w.sip=stroke(j,6.61,7.826,8.698,9.641)
 const a=sin(w.cue+t*1.034)*w.reply
 w.chat=smoothstep(a,.091,.581)*(1-w.raise)
 w.listen=smoothstep(-a,.011,.711)
}
function staffSources(sg,g,citizen,rng){
 const group=[],q=sg.pagodaHouse
 function member(style,role,job,u,v,a=0){
    const w=citizen(style,rng)
    Object.assign(w,{role,job,speed:0,attention:0,house:q,merchant:true,identity:(rng()*878434)|0,
       variation:rng(),y:M.y+(u<0?-.032:.005),check:0,glance:0,
       tap:0,sort:0,smile:rng()*.258,occupancy:1,bank:0,pitch:0})
    place(w,u,v,a)
    if(role==='vendor'){
       w.height=.979+rng()*.024
       for(const [id,c] of [[3,style===7?0xe9dfcd:0xe9d9b8],[4,0x343938],[6,0x465147],[7,style===7?0x45584e:0x5c4638]])
          new T.Color(c).toArray(w.palette,id*4)
       w.merchantPose=serve;q.staff[job]=w
    }
    group.push(w)
    return w
 }
 member(8,'vendor','gift',2.693,7.119)
 member(7,'vendor','checkout',12.508,10.417)
 member(8,'vendor','bar',16.983,10.468,-.213)
 member(7,'vendor','shelf',1.816,11.318,PI)
 for(const [style,tag,x,z,a] of [
   [11,'guest',12.407,8.677,PI],
   [12,'waiting',18.836,8.225,-2.993],
   [11,'display',9.118,5.834,PI],
   [12,'browse',6.432,8.389,PI/2],
   [11,'order',3.998,5.435,PI-.092]
 ]){
   const w=member(style,'buyer',tag,x,z,a)
   w.merchantPose=inspect
 }
 for(let i=0;i<rounds.length;i++){
   if(i===1)continue
   const [u,v]=rounds[i],both=[0,2,3,5].includes(i)
   for(const s of [-1,1]){
      if(!both&&s<0)continue
      const type=[0,3,16,2,0,16,3,0,16,0][(i*2+(s>0?1:0))%10]
      const w=member(type,'voyager','cafe',u+.663*s,v,-s*PI/2)
      w.cue=i*2.991;w.reply=s;w.cafe=true;w.listen=0;w.side=s
      w.seatHeight=.464;w.lookSide=-s;w.variation=.279+.214*rng()
      w.merchantPose=linger;w.dining=i
      w.key=i+'_'+s
   }
 }
 // Guests browse at counter ends rather than standing in the centre of
 // circulation. Approach the door from the gallery and turn at the aisle.
 for(const [j,v] of rowStops.entries()){
   const [x,z]=fromMarket(33.841,v)
   const host=member(j===1?8:7,'vendor','wok'+j,x,z,PI/2-.0141)
   host.hawker=true;host.y=2.195;host.lane=j
   const hue=[0x874633,0x275d51,0x654637][j]
   new T.Color(hue).toArray(host.palette,7*4)
   if(j!==2){
      const [a,b]=fromMarket(35.471,v+.669)
      const shopper=member(j===1?11:12,'buyer','guest',a,b,-PI/2-.0141)
      shopper.y=2.139;shopper.merchantPose=inspect
   }
 }
 const walker=member(1,'walk','regular',3.719,4.149,PI/2)
 walker.rate=1.068
 walker.locked=true
 const path=[[3.719,4.149],[3.511,3.099],[3.742,1.171],[1.177,.862]]
 let cursor=1,direction=1,delay=2.812
 function browse(w,dt,d){
   const [u,v]=path[cursor]
   const dx=u-w.localX,dz=v-w.localZ
   const dist=hypot(dx,dz)
   const wait=d<1.107||delay>0
   const yaw=wait?-1.62:atan2(dx,-dz)
   const delta=atan2(sin(yaw-w.turn),cos(yaw-w.turn))
   const turn=w.turn+max(-dt*3.186,min(dt*3.186,delta))
   const speed=wait||abs(delta)>.966?0:w.rate*min(1,.267+dist*3.09)
   w.speed+=(speed-w.speed)*(1-exp(-11*dt))
   w.cadence=gait(w.gait??={},w.speed,0,(w.width+w.height)*.5,true).hz
   w.phase=(w.phase+dt*w.cadence)%1
   delay=max(0,delay-dt)
   const k=dist?min(1,dt*w.speed/dist):0
   place(w,w.localX+dx*k,w.localZ+dz*k,turn)
   if(!delay&&dist<.032){
      if(cursor===0||cursor===path.length-1){direction=-direction;delay=4.176+rng()*5.897}
      cursor+=direction
   }
 }
 q.agents=group
 return function update(dt,visible){
    const t=g.t
    const [u,v]=M.at(g.p.x,g.p.z)
    if(abs(u)>93||abs(v)>96)return
    const opening=sg.weather?.hour??15
    const isOpen=smoothstep(opening,8.422,9)*(1-smoothstep(opening,22.38,23.059))
    const pay=(t+.661)%8.7
    for(const w of group){
       const d=hypot(w.x-g.p.x,w.z-g.p.z)
       const worker=w.role==='vendor'
       const awake=d<6.2
       w.occupancy=awake?1:worker?.429+.571*isOpen:.14+.86*isOpen
       if(d>=66)continue
       w.ember=(w.hawker?.963:w.localX<0?.55:.947)*(.294+(sg.weather?.night??0)*.557)
       const yaw=atan2(g.p.x-w.x,w.z-g.p.z)-w.yaw,delta=atan2(sin(yaw),cos(yaw))
       const glance=d<2.833&&abs(g.p.y-w.y)<1.24&&abs(delta)<1.364
       w.attention+=(+glance-w.attention)*(1-exp(-4*dt))
       w.glance+=(max(-.866,min(.866,-delta))-w.glance)*(1-exp(-5*dt))
       w.sort=stroke((t*.783+w.rhythm)%6.182,.491,1.723,2.487,3.693)
       w.tap=worker?stroke(pay,.317,1.269,1.949,3.269):stroke(pay,2.119,2.906,3.328,4.059)
       if(w===walker)browse(w,dt,d)
       if(w.cafe)lingerAtTable(t,w)
       else w.chat=w.replyBy>t?.917:.486*stroke((t+w.rhythm)%7.814,.752,1.012,2.213,2.812)
       visible.push(w)
    }
 }
}
export function shopWorkers(sg,g,citizen,seed){
 let apply
 return (dt,visible)=>{
   if(!sg.pagodaHouse)return
   if(!apply)apply=staffSources(sg,g,citizen,seed)
   apply(dt,visible)
 }
}

