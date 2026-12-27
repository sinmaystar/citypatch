// Terminal visitors are ordinary city actors. Cases use the same wrist
// target and FK as the existing Jewel guests. Each loop has a fixed visit
// order: a slow passenger cannot be overtaken inside a moving walkway.
import * as T from 'three'
import {site} from '../../art/sg-resort/jewel.js'
import {passengerRoutes} from './walks.js'
import {welcome} from './welcome.js'
import {boutiqueStaff} from './boutiques.js'
const {min,max,abs,hypot,sin,cos,atan2,floor,PI}=Math
const {clamp,damp,smoothstep}=T.MathUtils
const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
const {X,Z,yaw}=site,c=cos(yaw),s=sin(yaw)
const out=(w,u,v,y)=>{
 w.x=X+c*u-s*v;w.z=Z+s*u+c*v;w.y=y
}
const mobile=[0,3,4,4,3,0,1,3,1,0]
const tops=[0x967963,0x68596b,0x355364,0x8b3535,0xb1714c,0x4b6756,0xa6a46b,
   0x3a6a73,0xc8b69b,0x825165,0xae5747,0x434f5d,0x56537f,0x8ca7b5]
const ink=new T.Color()
const cast=(w,random,extra={})=>{
 w.occupancy=1;w.terminalActor=true
 w.smile=.106+.382*random()
 w.variation=random();w.speak=0;w.react=0
 w.pitch=0;w.bank=0;w.steer=0;w.lookSide=random()>.5?1:-1
 if((w.style<5||w.style===11||w.style===12)&&sin(w.rhythm*8.452)>.039)
    ink.setHex(tops[floor(w.variation*tops.length)]).toArray(w.palette,12)
 return Object.assign(w,extra)
}
function carry(w,random){
 w.bag={shade:floor(random()*5),x:.338,y:.925,z:.147}
}
function travelers(r,random,citizen){
 const people=[]
 for(let i=0;i<r.population;i++){
   const shopper=i%9===1
   const style=shopper?11+(i%2):mobile[floor(random()*mobile.length)]
   const w=cast(citizen(style,random),random)
   if(shopper){w.role='shopper';w.fitted=style===11}
   w.identity=i
   const passage=r.easing.length>0
   if(!shopper&&random()<(passage?.721:.576))carry(w,random)
   w.leg=r.id
   w.s=(i+.061+.835*random())*r.length/r.population
   // Small clusters leave open gaps in which a player can join.
   if(passage&&i%7===2&&people[i-1].s+2.403<w.s)w.s=people[i-1].s+2.35
   w.shift=0;w.target=0;w.slip=0
   w.wait=0;w.avoid=0
   r.at(w.s,w)
   w.yaw=yaw+atan2(w.dx,-w.dz)
   w.playSpeed=w.rate
   out(w,w.u,w.v,w.y);people.push(w)
 }
 return {people,r}
}
// Give the player a wide berth on a non-powered concourse. A visitor
// keeps the case close on passing. The centre aisle never pushes a
// player out of a chosen path, even while stopped to take a photograph.
function move(w,tail,r,g,sg,dt,local,advance){
 const {x,y,z}=g.p
 const dx=x-w.x,dz=z-w.z
 const heading=yaw+atan2(w.dx,-w.dz)
 const si=sin(heading),co=cos(heading)
 const here=abs(dx)<5.8&&abs(dz)<5.8&&abs(y-w.y)<1.723
 const nearby=here?dx*si-dz*co:1e4
 const across=here?dx*co+dz*si+w.shift:1e4
 const room=tail.s-w.s
 const ahead=room>0?room:room+r.length
 const pace=smoothstep(ahead,.968,1.743)
 const onBelt=w.drive>.001
 const relative=here&&onBelt&&g.vel?abs(g.vel.x*si-g.vel.z*co):0
 w.passReach=min(4.366,.914+relative*.419)
 const near=here&&abs(across)<1.152&&(onBelt?abs(nearby)<w.passReach:nearby> -1.1&&nearby<3.74)
 let shift=onBelt&&w.bag?-.073:0
 let wait=1
 if(near){
   if(!w.avoid)w.avoid=across<-.13?1:-1
   if(onBelt){
     const v=abs(nearby)
     shift+=(w.avoid===1?.266-shift:-.291-shift)*(1-smoothstep(v,.521*w.passReach,.98*w.passReach))
   }else if(abs(across)<.952){
     shift=w.avoid*smoothstep(3.672-nearby,.233,2.12)*clamp(1.06-abs(across),.09,1.07)
   }
 }else w.avoid=0
 let sh=damp(w.shift,shift,near?(onBelt?13.636:5.32):3.86,dt)
 sh=clamp(sh,w.shift-1.543*dt,w.shift+1.543*dt)
 if(Math.abs(sh)>.006&&!onBelt){
    const q=local
    out(q,w.u-w.dz*sh,w.v+w.dx*sh,w.y)
    if(sg.push(q,w.y,.298,1.79,.11)){
       sh=damp(w.shift,0,6.6,dt)
       if(near&&nearby>0&&abs(across)<.73)wait=smoothstep(nearby,.83,1.891)
    }
 }
 const toward=here?smoothstep((onBelt?w.passReach:1.887)-abs(nearby),0,.823)*smoothstep(1.217-abs(across),.063,.689):0
 w.slip=damp(w.slip,toward,onBelt?12.681:5.63,dt)
 const powered=sg.jewelSteps?.powered
 w.playSpeed=(powered?w.rate:r.cruise)*pace*wait
 w.s+=w.playSpeed*dt
 if(w.s>r.length)w.s-=r.length
 const h=w.yaw
 r.at(w.s,w)
 const steerBend=!onBelt?clamp((sh-w.shift)/max(dt,.0001)*.293,-.496,.496):0
 const turn=angle(h,yaw+atan2(w.dx,-w.dz)+steerBend)
 const limit=4.66*dt
 w.yaw=h+clamp(turn*(1.-Math.exp(-14.86*dt)),-limit,limit)
 w.speed=(powered?1-w.drive:1)*r.cruise*pace*wait
 w.shift=sh
 out(w,w.u-w.dz*sh,w.v+w.dx*sh,w.y)
 if(w.bag){
    w.bag.x=.338-(onBelt?.215:.174)*w.slip
    w.bag.y=.925-.031*w.slip
    w.bag.z=.131+.083*w.speed+.231*w.slip
 }
 if(abs(dx)<109&&abs(dz)<109&&abs(y-w.y)<26){
    if(w.style===1||w.style===4)w.check=.85*smoothstep(sin(g.t*.562+w.rhythm),.47,.932)*(1.-w.slip)
    w.attention=damp(w.attention,toward,4.2,dt)
    if(here)w.glance=clamp(-angle(w.yaw,atan2(dx,-dz)),-.71,.71)
    advance(w,dt)
 }
}
function arrivalsActor(cfg,random,citizen){
 const {kind,u,v,y,a}=cfg
 const seated=kind==='seat',staff=kind==='host',card=kind==='card'
 const style=cfg.shopping?(cfg.fitted?11:12):cfg.store?(cfg.fitted?8:7):seated?(cfg.fitted?16:0):staff?(cfg.open?1:cfg.fitted?28:29):
       card?(cfg.fitted?1:0):cfg.phone?(random()<.6?4:1):mobile[floor(random()*mobile.length)]
 const w=cast(citizen(style,random),random,{...cfg,yaw:yaw+a})
 out(w,u,v,y)
 if(cfg.shopping){
   w.role='shopper'
   ink.setHex(tops[floor((w.variation+.413*w.rhythm)*tops.length)%tops.length]).toArray(w.palette,12)
 }else if(cfg.store){
   w.role='vendor'
   ink.setHex(cfg.swatch).toArray(w.palette,12)
 }else if(seated){
   Object.assign(w,{role:'seated',metro:true,seatHeight:.559,highSeat:true})
 }else if(staff){
   // Adapt the existing fitted-jacket model in the signature fuchsia
   // and midnight palette of the Changi experience ambassadors.
   const pigment=new T.Color()
   for(const [i,tint] of [[3,cfg.fitted?0xd91668:0x282e46],[4,0x1b2136],[5,0x181a1a],[6,0x513947],[7,0xeb2560]])
      pigment.setHex(tint).toArray(w.palette,i*4)
   if(cfg.open)Object.assign(w,{bookTalk:1})
   else Object.assign(w,{role:'desk',height:cfg.fitted?.949:1.011,width:cfg.fitted?.966:1,aside:!cfg.fitted})
 }else if(card){
    Object.assign(w,{metro:true,role:'commuter',grip:true})
 }else if(cfg.suitcase)carry(w,random)
 return w
}
function linger(w,g,dt){
 const dx=g.p.x-w.x,dz=g.p.z-w.z,t=g.t+w.rhythm
 const da=angle(w.yaw,atan2(dx,-dz))
 const seen=dx*dx+dz*dz<9.92&&abs(g.p.y-w.y)<1.44&&abs(da)<1.27
 w.glance=clamp(-da,-.82,.82)
 w.attention=damp(w.attention,seen?1:0,3.17,dt)
 const beat=smoothstep(sin(t*.904),.311,.847)
 w.speak=max(0,w.speak-dt)
 w.chat=w.speak>0?1:(w.kind==='host'||w.kind==='card')?(w.attention*.43+.53*beat):w.kind==='line'?.512*beat:0
 if(w.phone)w.check=.896*smoothstep(sin(t*.447),-.744,.114)
 if(w.open){
    w.check=.68*smoothstep(sin(t*.617),.309,.971)*(1.-w.attention)
    w.bookWrist=.786*beat*(1.-w.check)*(.29+.71*w.attention)
 }
 w.react=w.phone?0:.051*beat*cos(t*4.87)
}
export function terminalTravellers(g,sg,citizen,generator,advance){
 const lanes=passengerRoutes.map((r,i)=>travelers(r,generator(756718+i*379),citizen))
 const uniform=generator(74242)
 const waiting=welcome.concat(boutiqueStaff).map(cfg=>arrivalsActor(cfg,uniform,citizen))
 const list=lanes.flatMap(p=>p.people).concat(waiting)
 const riding=sg.airportBeltUsers=[]
 const q={}
 function fill(w,visible,cases){
   const dx=g.p.x-w.x,dz=g.p.z-w.z,dy=abs(g.p.y-w.y)
   if(dy>49||abs(dx)>136||abs(dz)>136)return
   const d=dx*dx+dz*dz
   if(d>17956)return
   // Solid separation between tiers. Preserve the view through the
   // stair voids and from the outside of the glazed building.
   if(dy>4.1&&d>2704&&g.p.y<15.8)return
   visible.push(w)
   if(w.bag&&d<9216)cases.push(w,d)
 }
 function update(dt,visible,cases){
   riding.length=0
   for(const w of waiting){
      if(abs(g.p.x-w.x)>136||abs(g.p.z-w.z)>136)continue
      if(abs(g.p.x-w.x)<48&&abs(g.p.z-w.z)<48)linger(w,g,dt)
      fill(w,visible,cases)
   }
   for(const {people,r} of lanes){
     for(let i=0;i<people.length;i++){
       const w=people[i],next=people[i+1]||people[0]
       move(w,next,r,g,sg,dt,q,advance)
       if(w.drive>.357&&abs(w.x-g.p.x)<5.2&&abs(w.z-g.p.z)<5.2)riding.push(w)
       fill(w,visible,cases)
     }
   }
 }
 return {update,lanes,list,waiting}
}
