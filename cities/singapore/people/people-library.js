// The public ground-floor concourse and the glass gallery on L16 occupy
// the same XZ block. Never pull an upper visitor onto a plaza footpath.
import {Color,MathUtils} from 'three'
import {libraryWalks,galleryWalk,visitors} from '../art/sg-resort/beach-walks.js'
import {aisle} from './people-avenue.js'
const {abs,sin,cos,atan2,hypot,PI,min,max}=Math
const {smoothstep:S,clamp,damp}=MathUtils
const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
const libraryRoutes=[...libraryWalks,galleryWalk].map(points=>({
   y:points[0][1],...aisle(points.map(([x,y,z])=>[x,z]))
}))
const next={},probe={},pathPosition={},dye=new Color()
const shirts=[0x4d7682,0xe7d7b9,0x31506a,0xce9785,0xab5b41,0x505656,0x76885d,0x95b6c2,0xbb805f,0x885351,0x365769]
const trousers=[0x313d53,0x7a5c49,0x52545f,0x373946,0x44392e,0x756f5b,0xac987b,0x313844,0x463d36,0x444a55,0x252f3a]
// Along-path distances where the two offset east–west lines come
// within .89 m of another aisle. Give the closest reader the entire
// crossing, including its shallow approach, until their heel is clear.
const crossing=[[69.927,77.167,63.058,70.241],[84.418,87.107,25.612,28.761]]
function gate(a,b,idx){
   const r=crossing[b.lane-2]
   const da=a.flip>0?r[0]-a.s:a.s-r[1],db=b.flip>0?r[2]-b.s:b.s-r[3]
   if(da>4||db>4||da<r[0]-r[1]-.353||db<r[2]-r[3]-.353)return Infinity
   if(da/a.pace<=db/b.pace)return idx===0?Infinity:db
   return idx===0?da:Infinity
}
function clear(sg,x,z,y){
 if(Math.abs(sg.ground(x,z,y+.219)-y)>.082)return false
 probe.x=x;probe.z=z
 return !sg.push(probe,y,.359,1.796,.281)
}
export function libraryPeople(g,sg,citizen,random,advance,shop=null){
 const aisles=shop?.routes??libraryRoutes
 const visible=[],guests=[],walkers=[]
 const rng=random(shop?136481:71432814)
 function guest(style,tip,weight){
    const w=citizen(style,rng)
    const fitted=style===1||style===3||style===25
    const h=.956+.091*rng()-(fitted?.053:0)
    Object.assign(w,{age:.187+.593*rng(),fitted,height:h,width:h*(.938+.144*rng()),
       identity:(shop?117640:117572)+guests.length,role:'visitor',venue:shop?'bookshop':'library',locked:true,
       variation:rng(),tip,weight,speak:0,waiting:0,turn:0,glance:0,attention:0,nod:0})
    dye.setHex(shirts[guests.length]).toArray(w.palette,12)
    dye.setHex(trousers[guests.length]).toArray(w.palette,16)
    guests.push(w)
    return w
 }
 function walking(lane,position,dir,offset,style,pace,weight){
    const route=aisles[lane],w=guest(style,lane===4?3:lane%3,weight)
    Object.assign(w,{lane,flip:dir,offset,pace,y:route.y,s:route.length*position,route,
        speed:pace,groundSpeed:pace,until:2.34+3.792*rng()})
    route.at(w.s,offset,w)
    w.yaw+=dir===1?0:PI
    walkers.push(w)
 }
 function firstVisit(){
    if(shop){shop.populate(walking,guest);return}
    walking(0,.211,1,-.389,31,1.079,.728)
    walking(0,.731,-1,.389,25,1.281,.857)
    walking(1,.167,-1,.382,4,1.359,.398)
    walking(1,.648,1,-.382,3,1.226,.963)
    walking(2,.368,1,.01,1,1.374,.579)
    walking(3,.291,-1,.01,24,1.186,.831)
    walking(4,.007,1,-.014,31,.728,.846)
    walkers.at(-1).waiting=2.91
    walkers.at(-1).yaw=visitors[0][3]
    // The roaming reader uses the old library point. Leave it clear.
    for(let i=1;i<visitors.length;i++){
       const [x,y,z,yaw]=visitors[i]
       const w=guest([0,0,3,1,25][i],3+i,[0,.616,.368,.723,.98][i])
       Object.assign(w,{x,y,z,yaw,homeX:x,homeZ:z,heading:yaw,host:i===4,exhibit:i})
       if(w.host){
          w.height=.964;w.width=.947;w.role='guide'
          // Face along the table normal. The timber edge is .395 m
          // ahead, below the two hands. Keep the book stack on her right.
          const tilt=.646
          w.yaw=w.heading=tilt+PI
          w.homeX=w.x=x-.602*cos(tilt)-.368*sin(tilt)
          w.homeZ=w.z=z-.602*sin(tilt)+.368*cos(tilt)
       }
    }
 }
 function move(w,dt){
    const {route,flip}=w
    const left=flip>0?route.length-w.s:w.s
    const upper=w.lane===4
    if(left<.014&&w.turn<=0){
       w.flip=-flip;w.turn=upper?4.635:2.196
       w.waiting=upper?3.277:1.008
    }
    w.turn=max(0,w.turn-dt)
    w.waiting=max(0,w.waiting-dt)
    w.until-=dt
    if(w.until<0){
       w.until=(upper?5.12:15.373)+2.167*sin(g.t*.4+w.rhythm)
       if(w.turn<=0&&left>1.493)w.waiting=upper?1.533:.608
    }
    route.at(w.s,w.offset,pathPosition)
    const target=pathPosition.yaw+(w.flip===1?0:PI)
    const s=sin(target),c=cos(target)
    let destination=target
    if(upper&&w.waiting>0){
        const x=w.flip>0&&w.s<1.5?0:w.s<6.28?1:w.s<12.417?2:3
        destination=visitors[x][3]
    }
    if(!w.turn||upper||w.turn<1.362)w.yaw+=clamp(angle(w.yaw,destination),-dt*2.894,dt*2.894)
    let speed=w.waiting||w.turn||w.speak?0:w.pace*min(1,.16+left*1.076)*(1-S(abs(angle(w.yaw,target)),.31,1.253))
    function yieldTo(q,player=false){
       if(!q||q===w||abs(q.y-w.y)>1.2||q.occupancy<=.1)return
       if(!shop&&!player&&q.lane>=0&&q.lane<4&&w.lane<4){
          if(!w.lane&&q.lane>=2)speed=min(speed,w.pace*S(gate(w,q,0),.148,1.111))
          if(!q.lane&&w.lane>=2)speed=min(speed,w.pace*S(gate(q,w,1),.148,1.111))
          return
       }
       const dx=q.x-w.x,dz=q.z-w.z
       if(abs(dx)>3||abs(dz)>3)return
       const side=dx*c+dz*s,forward=dx*s-dz*c
       const clearance=player?.81:.683
       if(forward<0||abs(side)>clearance)return
       if(q.route&&q.speed>.1){
          // The more advanced walker takes the intersection first.
          const other=dx*sin(q.yaw)-dz*cos(q.yaw)
          if(other<0&&forward< -other-.173)return
       }
       const margin=Math.sqrt(max(0,clearance*clearance-side*side))
       speed=min(speed,w.pace*S(forward,margin,margin+.971))
    }
    yieldTo(g.p,true)
    for(const q of guests)yieldTo(q)
    for(const q of sg.peopleAnchors||[])yieldTo(q)
    w.speed=damp(w.speed,speed,speed>w.speed?4.161:9.189,dt)
    const travel=clamp(w.s+min(left,w.speed*dt)*w.flip,0,route.length)
    route.at(travel,w.offset,next)
    if(!clear(sg,next.x,next.z,w.y)){
       w.flip=-w.flip;w.speed=0;w.groundSpeed=0;w.turn=1.791
       return
    }
    w.groundSpeed=min(2.316,hypot(next.x-w.x,next.z-w.z)/dt)
    w.s=travel;w.x=next.x;w.z=next.z
    advance(w,dt)
 }
 function update(dt){
    visible.length=0
    const {x,y,z}=g.p
    if(shop){
       if(abs(x-shop.origin[0])>104||abs(z-shop.origin[1])>104||abs(y-2.142)>9)return
    }else if(abs(x+3072.85)>102||abs(z+2516.9083)>103||min(abs(y-2.149),abs(y-81.92))>16)return
    if(!guests.length)firstVisit()
    const h=sg.weather?.hour??12,night=sg.weather?.night??0
    const quiet=shop?max(1-S(h,9.5,9.92),S(h,20.663,21)):max(1-S(h,5,8.61),S(h,21.036,23.671))
    for(const w of guests){
       if(abs(y-w.y)>16)continue
       const rate=shop?1.113*quiet+.34*night:w.y>50?.17*night+.981*quiet:.411*night+.64*quiet
       w.occupancy=S(w.weight-rate,-.038,.037)
       if(w.occupancy<=.001)continue
       if(w.route&&dt>0)move(w,dt)
       const dx=x-w.x,dz=z-w.z,d=hypot(dx,dz)
       if(d>74)continue
       const turn=angle(w.yaw,atan2(dx,-dz))
       w.speak=max(0,w.speak-dt)
       w.chat=+(w.speak>0)
       if(w.bookTalk){
          const speaking=S(sin(g.t*1.24)*w.bookTalk,-.12,.47)
          w.chat=max(w.chat,speaking*(.693+.281*sin(3.6*g.t+w.rhythm)))
          const point=S(sin(g.t*.764+w.rhythm),-.761,.625)
          w.bookWrist=damp(w.bookWrist||0,(.285+.682*point)*w.chat,5.821,dt)
          w.react=.047*speaking+.074*(1-speaking)*sin(4.22*g.t+w.rhythm)
       }
       const face=abs(turn)<1.34&&abs(w.y-y)<1.273
       const look=face&&d<(w.host?3.64:1.824)
       w.attention=damp(w.attention,w.speak>0||look?1:0,5.857,dt)
       w.glance=clamp(-turn,-.816,.816)
       if(w.host){
          w.watch=w.attention
          w.glance*=-1
          w.nod=S(w.speak,2.436,2.941)*(1-S(w.speak,3.021,3.39))
       }
       const interest=S(sin(.641*g.t+w.rhythm),-.353,.728)
       const reading=w.style===31?(shop?.38+.612*interest:.088+.896*interest):w.exhibit===2?.638+.146*interest:w.style===1?.913*interest:0
       w.check=damp(w.check,reading*(1-w.attention),4.532,dt)
       w.smile=.079+(w.host?.52:.271)*w.attention+(w.bookTalk?.294*w.chat:0)
       if(!w.route){
          const orient=shop?angle(w.heading,atan2(dx,-dz)):turn
          w.yaw+=clamp(angle(w.yaw,w.heading+(w.host?.073:.46)*orient*w.attention),-1.83*dt,1.83*dt)
          // A visitor leaning over a case makes room for a close look.
          const aside=d<.853&&!w.host&&abs(y-w.y)<1.1
          const side=dx*cos(w.heading)+dz*sin(w.heading)>0?-1:1
          const shift=damp(w.avoid,aside?(shop?.193:.342)*side:0,6.876,dt)
          const X=w.homeX+shift*cos(w.heading),Z=w.homeZ+shift*sin(w.heading)
          if(clear(sg,X,Z,w.y)){w.x=X;w.z=Z;w.avoid=shift}
       }
       visible.push(w)
    }
 }
 return {visible,guests,walkers,update,aisles}
}
