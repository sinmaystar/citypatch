// Positions are local to Beach Road and match raffles_tea.py. The four
// playable tables and the centre carpet stay clear throughout service.
import {Color,MathUtils} from 'three'
import {hotelPoint,hotelLocal,hotelAxis} from '../places/heritage/raffles-plan.js'
const {cos,sin,hypot,atan2,PI,max,min,abs,sqrt}=Math
const {damp,clamp,smoothstep:S}=MathUtils
const tint=new Color()
const colour=(p,n,c)=>tint.setHex(c).toArray(p.palette,n*4)
const choose=(r,p)=>p[Math.floor(r()*p.length)]
const suites=[0xf1eee2,0x79989f,0xd3b4aa,0xe1dace,0x89929d,0xa3baca,0x284050]
const silk=[0x596f75,0xe2d5bb,0x933e49,0x335a59,0x8d7363,0xbd9e81,0xfcf1df,0x50688b]
const jacket=[0x28394c,0x4a5557,0xa89274,0x464042]
const slacks=[0x343434,0x2b3040,0x7d715f,0x756556,0x323c3f,0x52535a]
const leather=[0x332b23,0x211e20,0x2a2625,0x3c322b]
const hallHeight=2.568
export const hotelInterior=(x,z)=>{
 if(abs(x+3040)>61||abs(z+2175)>64)return false
 const {u,b}=hotelLocal(x,z)
 return u>-20.7&&u<20.7&&b> -36.45&&b<4.42
}
function wardrobe(p,r){
 const k=p.style
 p.fitted=k===25||k===28||k===30
 p.variation=r()
 p.lookSide=r()>.5?-1:1
 p.age=.127+.697*r()
 p.height=.935+(p.fitted?0:.05)+.068*r()
 p.width=p.height*(.922+.103*r()+.028*p.age)
 p.pitch=p.bank=0
 let shirt=choose(r,k===24?suites:k===29?jacket:silk)
 let legs=choose(r,slacks),shoe=choose(r,leather)
 if(k===26||k===28){
    shirt=k===26?0x1a3045:0x223649
    legs=0x1b2530;shoe=0x151b20
    p.age=.22+r()*.183
    colour(p,2,0x211b19)
 }else if(k===27){
    colour(p,1,0x995938);colour(p,2,0x29201e)
    p.height=1.071;p.width=1.114;p.age=.46
    shirt=0xf4eddb;legs=0xf0ece2;shoe=0x201e1e
 }else if(p.age>.726&&k===29)colour(p,2,0x6e6661)
 if(k===30)colour(p,6,0x894f28)
 colour(p,3,shirt);colour(p,4,legs);colour(p,5,shoe)
 colour(p,7,k===27?0x252930:k===28?0xe2a679:choose(r,[0x915249,0x44545e,0xc39056,0x394d52]))
}
function payAttention(w,p,d){
 const x=p.x-w.x,z=p.z-w.z,s=sin(w.yaw),c=cos(w.yaw)
 const angle=atan2(x*c+z*s,x*s-z*c)
 w.glance=clamp(angle,-.813,.813)
 w.attention=(1-S(d,1.55,4.49))*(1-S(abs(angle),1.073,1.692))
}
export function hotelPeople(g,sg,citizen,random,advanceFeet){
 const guests=[],visible=[]
 const r=random(6978751)
 function actor(style,role,u,b,angle=0,y=hallHeight){
   const p=citizen(style,r)
   Object.assign(p,hotelPoint(u,b),{role,y,yaw:angle-hotelAxis,identity:371274+guests.length})
   wardrobe(p,r);guests.push(p)
   return p
 }
 function table(side,bay,slot,pair,density){
   const x=[3.797,7.696,12.693][slot],z=-9.35-4.52*bay
   const index=(bay+slot+(side<0?0:1))%5
   const theta=.13367*sin(bay*3.177+x),a=.048*sin(index)
   const cue=r()*PI*2
   for(let i=0;i<2;i++){
      const s=i?1:-1
      const b=s*.763
      const yaw=(i?0:PI)-PI*(.01*i+.01414*sin(index*1.756))
      const w=actor(pair[i],'tea',side*x+a*cos(theta)+b*sin(theta),z-a*sin(theta)+b*cos(theta),yaw-theta)
      Object.assign(w,{cafe:true,cue,reply:s,density,seatHeight:.508,listen:0,table:[side,bay,slot],cup:pair[i]===30})
   }
 }
 function route(k,u,b,endU,endB,start,pace,density=.986,level=hallHeight){
   const len=hypot(endU-u,endB-b),a=atan2(endU-u,b-endB)
   const w=actor(k,k===26?'waiter':'visitor',u,b,a,level)
   w.route={x:w.x,z:w.z,angle:w.yaw,len,d:start*len,flip:1,pace,wait:0}
   w.x+=sin(w.yaw)*start*len;w.z-=cos(w.yaw)*start*len
   w.locked=true;w.density=density
   return w
 }
 function open(){
   // The decorative flower-only settings have room for an animated
   // teacup. Do not duplicate a porcelain cup already on the table.
   table( 1,0,2,[30,24],.944)
   table(-1,0,2,[29,25],.493)
   table( 1,1,1,[29,30],.782)
   table( 1,1,2,[25,24],.413)
   table(-1,2,2,[24,25],.735)
   table(-1,4,0,[25,29],.279)
   table( 1,4,2,[24,25],.176)
   Object.assign(actor(27,'porter',3.156,.082,PI+.337,2.594),{smile:.331,nod:0,watch:0})
   Object.assign(actor(28,'register',.24,-9.063,PI),{smile:.274,nod:0,watch:0})
   route(26,9.078,-29.418,9.078,-6.314,.757,.887)
   route(26,-13.892,-6.679,-13.892,-29.41,.314,.976,.696)
   // The cross aisle does not intersect either server route. The
   // matching pair turn together and drift apart when one yields.
   route(29,-6.593,-22.732,6.559,-22.732,.304,.962,.805)
   route(25,-6.593,-23.645,6.559,-23.645,.321,.963,.805)
   route(24,-7.536,25.716,-7.536,7.681,.253,1.093,.814,2.137)
   route(25,8.604,7.903,8.604,26.417,.661,1.022,.557,2.137)
   route(29,7.641,7.903,7.641,26.417,.677,1.026,.557,2.137)
   route(24,18.417,-8.228,18.417,-36.878,.641,.974,.866)
   route(25,-18.187,-32.596,-18.187,-8.923,.371,1.133,.77)
 }
 function walk(p,dt,d){
   const v=p.route
   const target=v.angle+(v.flip<0?PI:0)
   const steer=atan2(sin(target-p.yaw),cos(target-p.yaw))
   p.yaw+=clamp(steer,-dt*2.547,dt*2.547)
   const ahead=sin(p.yaw)*(g.p.x-p.x)-cos(p.yaw)*(g.p.z-p.z)
   const give=d>2.43||ahead<-.12?1:S(d,.824,2.124)
   const left=v.flip<0?v.d:v.len-v.d
   const speed=v.wait>0?0:min(v.pace,sqrt(3.011*left))*give*(1-S(abs(steer),.383,1.226))
   p.speed=damp(p.speed,speed,6.128,dt)
   const travel=min(max(0,left),dt*p.speed)
   v.d=clamp(v.d+travel*v.flip,0,v.len)
   if(left<=.0001){
     if(v.wait<=0)v.wait=p.role==='waiter'?2.81:.895
     else if((v.wait-=dt)<=0)v.flip*=-1
   }
   p.groundSpeed=dt?travel/dt:p.speed
   p.x=v.x+sin(v.angle)*v.d;p.z=v.z-cos(v.angle)*v.d
   if(dt)advanceFeet(p,dt)
   payAttention(p,g.p,d)
 }
 function update(dt){
   visible.length=0
   if(abs(g.p.y-2)>26||(g.p.x+3050)**2+(g.p.z+2184)**2>118*118)return
   if(!guests.length)open()
   const t=g.t,night=sg.weather?.night||0,h=sg.weather?.hour??14
   const closed=h>22.4||h<6.3
   const busy=S(h,10.76,12.57)*(1-S(h,17.457,18.641))
   const level=closed?.98:.147+.692*night-.146*busy
   for(const w of guests){
      const d=hypot(g.p.x-w.x,g.p.z-w.z)
      w.occupancy=w.density==null?1:S(w.density-level,-.031,.031)
      if(w.role==='tea'){
        const cycle=w.reply*sin(t*.637+w.cue+.31*sin(t*.871+w.cue))
        w.chat=S(cycle,.22,.47)
        w.listen=S(-cycle,.108,.49)
        w.smile=.094+.349*w.listen*S(sin(t*2.014+w.cue),-.061,.67)
      }else if(w.route)walk(w,dt,d)
      else{
         payAttention(w,g.p,d)
         w.watch=damp(w.watch,w.attention,6.41,dt)
         w.smile=.163+.433*w.watch
         if(w.attention>.217&&!(w.next>t))w.next=t+5.72
         const u=t+5.72-(w.next??0)
         w.nod=S(u,.018,.381)*(1-S(u,.427,.958))*w.watch
      }
      if(d<63&&w.occupancy>0)visible.push(w)
   }
 }
 return {update,visible,guests}
}
