import {frameCast} from '../../../src/models/people/cast.js'
import {corridor,occupied as obstacle,pedestrianHull} from './people-clearance.js'
import * as T from 'three'
import {rainGear} from './people-canopy.js'
import {lightPlans,readLight,regulate} from './people-crossing.js'
import {bookshop} from './people-bookshop.js'
import {libraryPeople} from './people-library.js'
import {avenuePeople} from './people-avenue.js'
import {hotelPeople,hotelInterior} from './people-raffles.js'
import {lobbyVisitors} from './people-inn.js'
import {airportPeople} from './passengers.js'
import {gait} from '../../../src/models/actors/rig-gait.js'
import {crowdRenderer,swatches} from './people-pose.js'
import {marketActors,marketFloor,marketBlocked} from './people-market.js'
import {parkUsers} from './people-park.js'
import {promenadeY} from '../places/bay/spectra-plan.js'
import {streetLife} from './people-square.js'
import {closest} from '../map/data.js'
import {chaseSubject} from './people-camera.js'
import {pedestrianReactions} from './people-damage.js'

const {min,max,floor,hypot,sin,cos,atan2,abs,PI}=Math
const {clamp,damp,smoothstep}=T.MathUtils
const head=(x,z)=>atan2(x,-z)
const between=(a,b)=>atan2(sin(b-a),cos(b-a))
const hash=(a,b)=>Math.imul(a|0,73856093)^Math.imul(b|0,19349663)
const generator=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function citizen(style,rand){
 const h=.946+rand()*.085-(style===1||style===3?.036:0)
 return {
   style,height:h,width:h*(.91+rand()*.161),phase:rand(),rhythm:rand()*PI*2,pace:(style===2?2.55:1.17)+.53*rand(),
   x:0,y:0,z:0,yaw:0,glance:0,speed:0,cadence:1,panic:0,attention:0,check:0,
   palette:swatches(style,rand),slopeX:0,slopeZ:0,visible:true,rest:0,chat:0,scare:0,avoid:0
 }
}
// Ground coordinates refer to the local deck below the cushion. The ferry
// owns the world transform and trajectory. The same crowd batch supplies
// clothing and joints, without crowd collisions on the adjacent quayside.
export function deckGuest(style,seed,role,picnicClothes=false){
 const rnd=generator(seed)
 const w=citizen(style,rnd)
 w.role=role;w.variation=rnd();w.pitch=w.bank=w.steer=0
 w.metro=role==='seated'||role==='commuter'
 w.seatHeight=role==='picnic'?.02:role==='seated'?.455:.43
 if(role==='commuter'&&(style===1||style===4))w.check=1
 w.lookSide=rnd()>.5?1:-1
 if(picnicClothes){
    const resort=[0xb96252,0x527b73,0xb9c2ca,0xa77581,0xe6d4ae,0x3b526b,0xbca365,0x62919b,0xe7e3db,0x766890,0x882f35,0x233850,0x46494f]
    new T.Color(resort[(seed>>>3)%resort.length]).toArray(w.palette,12)
    w.murmur=rnd()*PI*2
 }
 if(role==='captain'){
   w.height=.998;w.width=.983
   const c=new T.Color()
   for(const [k,tint] of [[3,0xd9ddd5],[4,0x2f3843],[5,0x282d32],[7,0x253242]])c.setHex(tint).toArray(w.palette,k*4)
 }
 return w
}
export function ferryGuest(style,seed,role='voyager'){
 if(role==='captain')style=15
 else if(role==='commuter')style=style>=0&&style<5?style:0
 else if(style===1||style===4)style=16
 else if(style!==0&&style!==2&&style!==3)style=0
 return deckGuest(style,seed,role)
}
export function lawnCompanion(style,seed){
 return deckGuest([0,16,2,16,17][style]??17,seed,'picnic',true)
}
function advanceFeet(w,dt){
 const measured=w.groundSpeed??w.speed
 w.cadence=gait(w.gait??={},measured,0,.5*(w.width+w.height),true).hz
 w.phase=(w.phase+w.cadence*dt)%1
}

// Retain cumulative distances for a whole way. Walkers follow the bends,
// not the straight line between the two end nodes of a curved promenade.
const walks=new WeakMap()
function measured(f){
 const a=f.civicWalk||f.pts
 const cached=walks.get(f)
 if(cached?.a===a)return cached
 const u=new Float32Array(a.length>>1)
 let distance=0
 for(let i=2;i<a.length;i+=2){
   distance+=hypot(a[i]-a[i-2],a[i+1]-a[i-1])
   u[i>>1]=distance
 }
 const pier=f.name==='Bedok Jetty'
 const path={a,pts:a,u,f,length:distance,shoulder:f.type!==20,pier,
   cross:pier&&abs(a[2]-a[0])>abs(a[3]-a[1])}
 walks.set(f,path)
 return path
}
function position(path,s,offset,out){
 const {u,a}=path
 let lo=0,hi=u.length-1
 while(lo+1<hi){
   const mid=(lo+hi)>>1
   if(s<u[mid])hi=mid
   else lo=mid
 }
 const k=lo*2,length=max(.001,u[hi]-u[lo]),d=s-u[lo]
 const dx=(a[k+2]-a[k])/length,dz=(a[k+3]-a[k+1])/length
 out.x=a[k]+dx*d-dz*offset
 out.z=a[k+1]+dz*d+dx*offset
 out.yaw=head(dx,dz)
 return out
}
function onCourt(sg,x,z){
 return !!sg.courts?.at(x,z,.406)?.crowdRestricted
}
function valid(sg,path,x,z){
 if(hotelInterior(x,z)||onCourt(sg,x,z)||sg.inJewel?.(x,z)||sg.airportCrowd?.(x,z)||sg.inside(x,z)||marketBlocked(sg,x,z)||(x+3060)**2+(z+1303)**2<22.56)return false
 if(!(path.f.flags&1)&&sg.land(x,z)<(sg.water?.(x,z)??0)+.32)return false
 if(!(path.f.flags&1)&&!path.pier){
    const q=sg.road(x,z,14)
    if(q&&q.d<q.f.h*.5+.32&&!(q.f.flags&1)){
       if(path.shoulder)return false
       // A mapped crossing can run across a road. A path parallel to
       // traffic must not send commuters along the centre of a lane.
       const nearest=closest(path,x,z,4.3)
       if(nearest){
          const {i}=nearest,a=path.a
          const angle=head(a[i]-a[i-2],a[i+1]-a[i-1])
          if(abs(cos(q.yaw-angle))>.769)return false
       }
    }
 }
 return true
}
function height(sg,path,x,z){
 if(marketFloor(x,z))return 2.115
 let base=path.shoulder?sg.land(x,z)+(path.f.type<=18?.139:.067):sg.roadY(path.f,x,z)
 if(!path.shoulder&&!path.pier&&!(path.f.flags&1)){
   const r=sg.road(x,z,12)
   if(r&&r.f.type<=18&&!(r.f.flags&1)&&r.d>=r.f.h*.5+.2&&r.d<=r.f.h*.5+1.81)
     base=max(base,sg.land(x,z)+.139)
 }
 return promenadeY(sg,x,z,max(base,sg.stopY?.(x,z)??-Infinity,sg.gateY?.(x,z,base+.269)??-Infinity))
}
function nearbyPaths(sg,x,z){
 const near=[],edge=[],seen=new Set()
 for(let i=floor((x-114)/64);i<=floor((x+114)/64);i++)
 for(let j=floor((z-114)/64);j<=floor((z+114)/64);j++){
    const list=sg.lines?.get(i+j*4096)??sg.tile(i*64,j*64).ways
    if(!list)continue
    for(const f of list){
      if(f.flags&2||f.type<17||f.type>20||seen.has(f)||f.type<20&&f.flags&1)continue
      if(f.left>x+114||f.right<x-114||f.top>z+114||f.bottom<z-114)continue
      seen.add(f)
      const path=measured(f)
      if(path.length>9)(path.shoulder?edge:near).push(path)
    }
 }
 return {near,edge}
}
const sample={},look={},ahead={}
function connect(sg,w,rand){
 // Join OSM ways sharing an actual endpoint. Prefer to carry on through
 // a junction. Dead ends become a brief pause followed by a U turn.
 const {path,direction}=w,pt=position(path,direction>0?path.length:0,0,sample)
 const list=sg.lines?.get(floor(pt.x/64)+floor(pt.z/64)*4096)
 let best=-Infinity,way,dir
 if(list&&!path.shoulder)for(const f of list){
   if(f===path.f||f.type!==20||f.flags&2)continue
   const next=measured(f),a=f.pts,n=a.length
   if(next.length<4.2)continue
   const start=hypot(pt.x-a[0],pt.z-a[1])<.16,end=hypot(pt.x-a[n-2],pt.z-a[n-1])<.16
   if(!start&&!end||next.cross||path.pier!==next.pier)continue
   const q=position(next,start?1:next.length-1,0,look)
   const turn=abs(between(w.yaw,q.yaw+(start?0:PI)))
   const score=rand()*.89-turn
   if(turn<2.15&&score>best&&valid(sg,next,q.x,q.z)&&abs(height(sg,next,pt.x,pt.z)-w.y)<.27){way=next;best=score;dir=start?1:-1}
 }
 if(way){
    w.path=way;w.direction=dir;w.arc=dir>0?0:way.length
    if(dir!==direction)w.offset=-w.offset
    return
 }
 w.direction=-direction;w.rest=1.21+rand()*3.41;w.speed=0
}
function placeWalker(sg,w,path,s,offset,direction,rand){
 w.path=path;w.offset=offset;w.direction=direction;w.arc=s
 w.floorAt=(x,z)=>height(sg,w.path,x,z)
 const q=position(path,s,offset,sample)
 w.x=q.x;w.z=q.z;w.y=height(sg,path,w.x,w.z)
 w.yaw=q.yaw+(direction>0?0:PI)
 w.speed=w.pace;w.until=6+rand()*26
 w.identity=hash(w.x*17,w.z*17)>>>0
 return w
}

// Vehicles have a much longer footprint than their centre-point radius,
// especially along a bus side. Check in lane coordinates and ignore decks
// above/below this path. Test the near-future front bumper as well so a
// person at a junction can wait at the kerb without entering the lane.
function trafficOccupied(cars,x,z,y,lookahead=0,source=null){
 for(const v of cars){
   const dx=x-v.position.x,dz=z-v.position.z
   if(abs(dx)>41||abs(dz)>41||abs(y-v.position.y)>1.728)continue
   const side=abs(dx*v.rx+dz*v.rz)-v.width*.5
   if(side>(lookahead?.611:.381))continue
   const along=dx*v.fx+dz*v.fz,front=along-v.length*.5
   const gap=max(side,front-v.speed*lookahead,-along-v.length*.5)
   if(gap>(lookahead?.611:.381))continue
   // A turning bus can sweep an already occupied corner. Do not pin a
   // person there, always permit a step which increases body clearance.
   if(source){
      const ax=source.x-v.position.x,az=source.z-v.position.z
      const here=max(abs(ax*v.rx+az*v.rz)-v.width*.5,abs(ax*v.fx+az*v.fz)-v.length*.5)
      if(here<.386&&here<=max(side,abs(along)-v.length*.5)+.00001)continue
   }
   return true
 }
 return false
}
// A long vehicle turning across the corner can sweep over a waiting
// pedestrian. Let the pedestrian sidestep before the front edge arrives.
// This uses real lateral displacement, capped by stride speed.
function sidestep(sg,w,dt,out,cars,hulls){
 let pressure=0,car,lateral,retreat
 for(const v of cars){
   const dx=w.x-v.position.x,dz=w.z-v.position.z
   if(abs(dx)>21||abs(dz)>21||abs(w.y-v.position.y)>1.728)continue
   const forward=dx*v.fx+dz*v.fz,side=dx*v.rx+dz*v.rz
   const dist=abs(side)-v.width*.5
   const cushion=.692+.085*min(v.speed,2)+(v.length>6?.464:0)
   if(dist>cushion||abs(forward)>v.length*.5+.723+max(0,v.speed*.917))continue
   if(forward< -v.length*.5-.623)continue
   if(dist>0&&forward>v.length*.5+1.34&&v.speed<.51)continue
   const dose=cushion+.01-dist
   if(dose<=pressure)continue
   pressure=dose
   const shift=min(dt*(dist<.388?4.18:2.49),dose)*(side<0?-1:1)
   const front=forward-v.length*.5
   const escape=front>-.341&&front<.996&&dist<.41?
      min(.836-front,max(0,v.speed)*dt+dt*.85):0
   car=v;lateral=shift;retreat=max(0,escape)
 }
 if(!car)return false
 // A second lane can be full of stopped vehicles. If a diagonal
 // shuffle would hit one, take a shorter sidestep or go straight
 // ahead of the moving bumper until either shoulder is clear.
 for(let i=0;i<(retreat>0?4:1);i++){
    const shift=i===0?lateral:i===1?lateral*.49:i===2?0:-lateral
    const x=w.x+car.rx*shift+car.fx*retreat
    const z=w.z+car.rz*shift+car.fz*retreat
    if(obstacle(hulls,x,z,w.y)||onCourt(sg,x,z)||sg.inside(x,z)||marketBlocked(sg,x,z)||
       !(w.path.f.flags&1)&&sg.land(x,z)<=(sg.water?.(x,z)??0)+.32||
       abs(height(sg,w.path,x,z)-w.y)>.16||trafficOccupied(cars,x,z,w.y,0,w))continue
    out.x=x;out.z=z
    return true
 }
 return false
}
function populate(sg,crowd,p,reset,quality,cars,hulls){
 const {near,edge}=nearbyPaths(sg,p.x,p.z)
 if(!near.length&&!edge.length)return
 const seed=hash(floor(p.x/28),floor(p.z/28))
 const rand=generator(seed)
 const cover=sg.cover(p.x,p.z),green=cover===3||cover===4
 const limit=min(quality?30:18,cover===4?9:green?18:cover===2?11:30)
 // A spatially diverse sample. On first entry, distribute some walkers
 // within the nearest block before filling the longer vistas. Otherwise a
 // long waterfront path can have every sampled point in the next district.
 const local=[]
 if(reset)for(const path of near){
   const hit=closest(path,p.x,p.z,30*30)
   if(!hit)continue
   const k=hit.i>>1
   local.push({path,d:hit.d2,s:path.u[k-1]+hit.t*(path.u[k]-path.u[k-1])})
 }
 local.sort((a,b)=>a.d-b.d)
 const count=near.length+edge.length
 const attempts=min(205,57+24*count)
 for(let i=0;i<attempts&&crowd.length<limit;i++){
   const close=local.length&&i<32&&crowd.length<min(8,limit*.38)?local[i%min(5,local.length)]:null
   const select=near.length&&(!edge.length||i<58||rand()>.137)?near:edge
   let path=close?close.path:select[floor(rand()*select.length)]
   if(path.cross||path.pier&&path.length<23)continue
   // A short link or a narrow promenade gets only a handful of walkers.
   // This is per continuous way as well as per 30 m of neighbouring ways.
   const capacity=path.pier?max(1,floor(path.length/68)):
     max(1,floor(path.length/(path.f.h<2.1?19:11.4)))
   let same=0
   for(const w of crowd)if(w.path===path)same++
   if(same>=capacity)continue
   let s=close?clamp(close.s+(rand()-.5)*(i<10?22:45),.67,path.length-.67):.86+rand()*(path.length-1.72)
   const direction=rand()<.5?-1:1
   let offset=path.shoulder?direction*(path.f.h*.5+.99+.46*rand()):
       (rand()-.5)*min(path.pier?1.73:1.64,.625*path.f.h)
   const q=position(path,s,offset,sample)
   if(!path.shoulder&&!path.pier&&!(path.f.flags&1)){
      const r=sg.road(q.x,q.z,14)
      if(r&&!(r.f.flags&1)&&r.d<r.f.h*.5+.39){
        // A pedestrian line such as Orchard Promenade can coincide with
        // the centre of a second, much wider way. Use that road's actual
        // kerb instead. Never spawn part way through crossing traffic.
        if(abs(cos(q.yaw-r.yaw))<.769||r.f.type<17)continue
        path=measured(r.f)
        const k=r.i>>1
        s=path.u[k-1]+r.t*(path.u[k]-path.u[k-1])
        const delta=(q.x-r.x)*cos(r.yaw)+(q.z-r.z)*sin(r.yaw)
        const side=r.d<.817?direction:delta<0?-1:1
        offset=side*(r.f.h*.5+.87+.734*rand())
        position(path,s,offset,q)
      }
   }
   const d=hypot(q.x-p.x,q.z-p.z)
   if(d<(reset?5.7:52)||d>93||!valid(sg,path,q.x,q.z))continue
   const clearance=path.pier?31:path.f.h<2.1?5.27:close?2.67:3.21
   if(crowd.some(w=>(w.x-q.x)**2+(w.z-q.z)**2<clearance**2))continue
   // Reject islands between walls. Both sides of the spawn must have
   // a navigable approach, including the offset from the kerb.
   const h=height(sg,path,q.x,q.z)
   if(sg.peopleAnchors?.some(a=>!a.dead&&!a.responding&&hypot(a.x-q.x,a.z-q.z)<1.158&&abs(a.y-h)<1.35))continue
   if(obstacle(hulls,q.x,q.z,h)||trafficOccupied(cars,q.x,q.z,h,1.62))continue
   const blocked=ds=>{
      const a=position(path,clamp(s+ds,0,path.length),offset,look)
      return !valid(sg,path,a.x,a.z)||abs(height(sg,path,a.x,a.z)-h)>.56
   }
   if(blocked(-2.35)||blocked(2.35))continue
   const zone=sg.cover(q.x,q.z)
   const choices=zone===3||zone===4?[2,1,2,4,4,1,2]:[0,1,3,4,0,3,4,1,2,0]
   const who=citizen(choices[floor(rand()*choices.length)],rand)
   crowd.push(placeWalker(sg,who,path,s,offset,direction,rand))
 }
}

function kerbWalkers(p,quality,sg,lights,crowd,reset,cars,hulls){
 let quota=(quality?6:3)-crowd.filter(w=>w.path.f.signal).length
 for(const f of lights.lanes){
    if(quota<=0)break
    if(crowd.some(w=>w.path.f.signal===f.signal&&w.path.f.stream===f.stream))continue
    const seed=hash(f.signal.x*184,f.signal.z*37)^f.stream
    const r=generator(seed)
    const path=measured(f)
    for(const direction of [f.stream,-f.stream]){
       // First view of a block can include people already waiting for
       // the light. Arriving on foot, add newcomers beyond the lens.
       const at=direction>0?path.u[f.start]:path.u[f.start+1]
       const spread=r()<.71?.021:2.283
       const s=clamp(at-direction*spread,.029,path.length-.029)
       const q=position(path,s,0,sample)
       if(hypot(q.x-p.x,q.z-p.z)<(reset?2.063:53)||!valid(sg,path,q.x,q.z))continue
       const y=height(sg,path,q.x,q.z)
       if(crowd.some(a=>hypot(q.x-a.x,q.z-a.z)<.89&&abs(a.y-y)<1.56)||
          obstacle(hulls,q.x,q.z,y)||trafficOccupied(cars,q.x,q.z,y,.45))continue
       const citizenAtLight=placeWalker(sg,citizen([1,0,3,4,3,0][floor(r()*6)],r),path,s,0,direction,r)
       citizenAtLight.speed=0
       crowd.push(citizenAtLight)
       quota--
       break
    }
 }
}
function step(sg,w,g,dt,rand,crowd,sweep,lights,{cars,hulls,seat,disturbance,reserved}){
 const dx=g.p.x-w.x,dz=g.p.z-w.z,range=hypot(dx,dz),footLevel=abs(g.p.y-w.y)<3
 const gap=between(w.yaw,head(dx,dz))
 const attention=w.chat>0||range<3.72&&abs(gap)<1.21&&footLevel&&!g.mount
 const alarm=disturbance&&abs(disturbance.y-w.y)<3&&hypot(disturbance.x-w.x,disturbance.z-w.z)<disturbance.radius
 if(alarm||footLevel&&(range<g.noiseRadius||seat&&range<6.5&&abs(seat.speed)>6)){
    if(!w.scare&&abs(gap)<PI*.5)w.direction*=-1
    w.scare=2.75+rand()*1.12
    w.rest=w.chat=0
 }
 w.attention=damp(w.attention,attention?1:0,8,dt)
 w.glance=damp(w.glance,clamp(-gap,-1.16,1.16),12,dt)
 w.chat=max(0,w.chat-dt);w.scare=max(0,w.scare-dt)
 w.rest=max(0,w.rest-dt);w.until-=dt
 if(w.until<0){
   if(!w.scare&&!w.chat&&w.style!==2)w.rest=1.2+rand()*2.96
   w.until=13+rand()*21
 }
 const signal=readLight(w,g.t,lights)
 if(signal)w.rest=0
 if(signal?.look&&!attention){
    const check=sin(g.t*1.273+w.rhythm)*.58+.187*sin(g.t*2.271+w.rhythm)
    w.attention=damp(w.attention,1,11,dt)
    w.glance=damp(w.glance,check,16,dt)
 }
 const phone=(w.style===1||w.style===4)&&!attention&&!w.scare&&(!signal||signal.waiting)
 w.check=damp(w.check,phone?(w.rest>0?1:.94):0,5,dt)
 w.panic=damp(w.panic,w.scare>0?1:0,6,dt)
 // Someone approaching the edge of a broad footway can pass by.
 // Reserve a full stop for an occupied lane, rather than stopping a
 // runner behind the shoulder as the player turns to face away.
 const paused=w.chat>0||w.rest>0||!signal?.entered&&footLevel&&range<1.51&&!g.mount&&
      abs(gap)<1.01&&abs(range*sin(gap))<.687
 let target=regulate(w,signal,paused?0:w.scare?4.74:w.pace)
 let side=0
 const lane=w.path.pier?1.055:max(.233,w.path.f.h*.5-.459)
 const limit=w.path.shoulder?.36:lane
 const facing=sin(w.yaw),across=cos(w.yaw)
 if(target>0&&cars.length){
    const distance=clamp(target*.642,.836,1.68)
    const blocked=trafficOccupied(cars,w.x+facing*distance,w.z-across*distance,w.y,1.791,w)
    w.crossing=blocked?(w.crossing||0)+dt:0
    if(blocked)target=0
    if(w.crossing>5.167&&!signal){
       w.direction*=-1;w.rest=.581;w.speed=0;w.crossing=0
    }
 }
 if(reserved&&abs(reserved.y-w.y)<1.27){
    // Stop short of a reserved walking lane. Let anyone already in it finish crossing.
    const {from}=reserved
    const X=w.x-from.x,Z=w.z-from.z
    const vx=reserved.x-from.x,vz=reserved.z-from.z
    const t=clamp((X*vx+Z*vz)/max(.01,vx*vx+vz*vz),0,1)
    const ax=X-vx*t,az=Z-vz*t,r=hypot(ax,az)
    const verge=reserved.startRadius+(reserved.endRadius-reserved.startRadius)*t
    if(r<verge+.665){
      const inward=az*across-ax*facing
      if(r>verge-.75&&inward>.116){
         target=0
         side=w.avoid
      }else if(!w.chat&&!w.scare&&!w.crossing){
         w.rest=0
         target=w.pace
         side=w.direction*(ax*across+az*facing<0?-1:1)*1.274
      }
    }
 }
 const off=dx*across+dz*facing
 const oncoming=dx*facing-dz*across
 if(footLevel&&range<3.97&&abs(off)<1.45&&oncoming>-.913&&!w.chat){
    const urgency=(1-smoothstep(abs(off),.734,1.45))*smoothstep(oncoming,-.913,-.083)*(1-smoothstep(range,2.93,3.97))
    let direction=off>=0?-1:1
    const base=w.offset*w.direction
    if(!w.path.shoulder&&abs(base+direction*.909)>limit&&abs(base-direction*.909)<limit)direction*=-1
    side+=(direction*w.direction*(.988-abs(off)*.227)-side)*urgency
    if(range<.86&&abs(off)<.5&&w.rest<=0&&!signal?.entered){
        w.direction*=-1;w.rest=.38;w.speed=0
    }
 }
 for(const other of crowd){
   if(other===w||other.dead||other.responding||other.occupancy<=.001)continue
   const ax=other.x-w.x,az=other.z-w.z
   const sq=ax*ax+az*az
   if(sq>10||abs(w.y-other.y)>.9)continue
   const ahead=ax*sin(w.yaw)-az*cos(w.yaw)
   if(ahead<0)continue
   const lateral=ax*cos(w.yaw)+az*sin(w.yaw)
   if(w.path.f.signal||other.path.f.signal){
      // Crossing the waiting queue at a right angle needs a different
      // yield test from following a walker in the same direction. Look
      // ahead along both trajectories before committing the next step.
      const ux=sin(other.yaw),uz=-cos(other.yaw)
      const sideSlip=abs(ux*across+uz*facing)
      if(sideSlip>.46){
         const dvx=other.speed*ux-target*facing,dvz=other.speed*uz+target*across
         const when=clamp(-(ax*dvx+az*dvz)/max(.001,dvx*dvx+dvz*dvz),0,.943)
         const off=abs(ax*uz-az*ux)
         if(hypot(ax+dvx*when,az+dvz*when)<.824&&off>.394){
            const his=other.signal?.entered||other.path.f.signal&&other.signal?.allowed&&abs(lateral)<off+.26
            if(his||!signal?.allowed&&!w.path.f.signal)target=min(target,max(0,ahead-.744)*1.43)
         }
      }
   }
   if(abs(lateral)>.74)continue
   if(abs(between(w.yaw,other.yaw))>1.73)side=-.73*w.direction
   else if(ahead<1.96)target=min(target,signal?.entered?max(.44,(ahead-.605)*2.736):max(.06,other.speed*(ahead-.59)*.81))
 }
 // A separate lane around people who pause for a photo, a queue,
 // or a bench. Permit a U turn if the street is too narrow to pass.
 for(const a of sg.peopleAnchors||[]){
    if(a.dead||a.responding)continue
    const x=a.x-w.x,z=a.z-w.z
    if(abs(x)>3.41||abs(z)>3.41||abs(a.y-w.y)>1.19)continue
    const distance=x*facing-z*across,lateral=x*across+z*facing
    if(distance<-.204||distance>3.15||abs(lateral)>.92)continue
    const desired=w.direction*(lateral>0?-1:1)
    const gap=a.spot?1.135:.862
    side=(abs(w.offset+desired*gap)>limit&&abs(w.offset-desired*gap)<limit?-desired:desired)*gap
    if(distance<.879&&abs(lateral)<.614){
       target=0
       if(!a.speed&&distance<.669&&abs(lateral)<.412&&w.rest<=0&&!signal?.entered){
          w.direction*=-1;w.rest=.342;w.speed=0
       }
    }
 }
 w.speed=damp(w.speed,target,target?4.6:9.7,dt)
 // The two waiting queues have dedicated lanes through the dashes.
 // Steering by heading alone can send both into the middle at once.
 if(w.path.f.signal&&signal){
    const line=w.path.f.line
    const room=clamp(w.path.f.signal.width-abs(signal.u)-.236,0,1)
    const press=footLevel&&oncoming>-.12&&oncoming<1.87&&abs(off)<.872
    side=-Math.sign(line)*room*clamp(press?.864:min(.394,abs(side)),0,1)
 }
 if(w.path.shoulder)side=clamp(side,-limit,limit)
 else side=clamp(w.offset+side,-limit,limit)-w.offset
 w.avoid=damp(w.avoid,side,6.52,dt)
 const {path}=w
 const prevX=w.x,prevZ=w.z
 const next=w.arc+w.speed*dt*w.direction
 if(next<0||next>path.length){
   connect(sg,w,rand)
   w.arc=clamp(w.arc,0,w.path.length)
   return
 }
 const q=position(path,next,w.offset+w.avoid,sample)
 const moving=hypot(w.x-q.x,w.z-q.z)
 const dest=position(path,clamp(next+w.direction*.689,0,path.length),w.offset+w.avoid,ahead)
 const yaw=hypot(dest.x-w.x,dest.z-w.z)>.17?head(dest.x-w.x,dest.z-w.z):q.yaw+(w.direction===1?0:PI)
 const wish=w.chat?head(dx,dz):yaw
 w.yaw+=clamp(between(w.yaw,wish),-dt*4.89,dt*4.89)
 const travel=min(moving,(w.speed+1.15)*dt)
 const k=travel/max(.00001,moving)
 let px=w.x+(q.x-w.x)*k,pz=w.z+(q.z-w.z)*k
 // A hard body radius backs up the softer predictive steering. Only
 // translate a nearby person by the minimum separation needed, so
 // strafing into a paused walker cannot push them through a wall.
 if(footLevel&&range<.83&&!g.mount){
    const vx=px-g.p.x,vz=pz-g.p.z,d=max(.001,hypot(vx,vz))
    if(d<.697){
       const extra=min(.697-d,dt*7.49)
       px+=vx*extra/d;pz+=vz*extra/d
    }
 }
 // At intersections the nearest road may switch from the first to the
 // second carriageway while a car turns. Permit temporary evasive steps
 // across that kerb. The ordinary route still rejects parallel lane travel.
 const personal=sweep.avoid(w,px,pz,dt,look,(x,z,v,far)=>{
    if(sg.inside(x,z)||onCourt(sg,x,z)||marketBlocked(sg,x,z)||hotelInterior(x,z)||sg.inJewel?.(x,z)||sg.airportCrowd?.(x,z)||
       !(path.f.flags&1)&&sg.land(x,z)<=(sg.water?.(x,z)??0)+.32||
       abs(height(sg,path,x,z)-w.y)>(far?.274:.16)||obstacle(hulls,x,z,w.y,v)||trafficOccupied(cars,x,z,w.y,far?.24:0,w))return false
    for(const other of crowd){
       if(other===w||other.dead||other.responding||!other.visible||abs(other.y-w.y)>1.54)continue
       const d=(other.x-x)**2+(other.z-z)**2
       if(d<.286&&d<(other.x-w.x)**2+(other.z-w.z)**2)return false
    }
    return true
 })
 const giveWay=personal||cars.length&&sidestep(sg,w,dt,look,cars,hulls)
 if(giveWay){
    px=look.x;pz=look.z
    if(personal){
       w.chat=w.rest=0
       w.attention=damp(w.attention,1,14,dt)
       const facing=hypot(px-w.x,pz-w.z)>.001?head(px-w.x,pz-w.z):head(dx,dz)
       w.yaw+=clamp(between(w.yaw,facing),-dt*9.41,dt*9.41)
       w.glance=damp(w.glance,clamp(-gap,-.93,.93),16,dt)
       w.check=damp(w.check,0,17,dt)
    }
    w.speed=damp(w.speed,0,14,dt)
 }
 // Someone following another footway may pass behind the waiting line
 // as the light changes. Hold a step if the other body is still there.
 let blocked=false,slide=false
 if(!giveWay)for(const a of crowd){
   if(a===w||a.dead||a.responding||a.occupancy<=.162||abs(a.y-w.y)>.86||!(a.path.f.signal||w.path.f.signal))continue
   const d=(px-a.x)**2+(pz-a.z)**2
   if(d<.613**2&&d<(w.x-a.x)**2+(w.z-a.z)**2){
      const opposed=cos(a.yaw-w.yaw)
      const across=(a.x-w.x)*cos(w.yaw)+(a.z-w.z)*sin(w.yaw)
      if((opposed<-.38||signal?.entered)&&(!signal||signal.allowed)){
         // Slide tangentially around an oncoming walker. A pure stop
         // would deadlock two bodies approaching on overlapping ways.
         const r=hypot(w.x-a.x,w.z-a.z)||.001
         const gap=max(.601,r)
         const turn=abs(across)<.112?1:Math.sign(across)
         const delta=turn*dt*1.344/gap,c=cos(delta),s=sin(delta)
         const nx=(w.x-a.x)*gap/r,nz=(w.z-a.z)*gap/r
         px=a.x+nx*c-nz*s;pz=a.z+nz*c+nx*s;slide=true
      }else blocked=true
      break
   }
 }
 if(slide)for(const a of crowd){
    if(a===w||a.dead||a.responding||a.occupancy<=.162||abs(a.y-w.y)>.86)continue
    const d=(px-a.x)**2+(pz-a.z)**2
    if(d<.577**2&&d<(w.x-a.x)**2+(w.z-a.z)**2){blocked=true;break}
 }
 if(blocked||trafficOccupied(cars,px,pz,w.y,0,w)){
   w.speed=0
 }else if((!giveWay&&!valid(sg,path,px,pz))||obstacle(hulls,px,pz,w.y,personal?sweep.activeHull:null)){
   // Do not move through a building merely to keep following a survey
   // centreline. A blocked path is treated as a cul-de-sac.
   if(w.rest<=0){w.direction*=-1;w.rest=.52;w.speed=0;w.avoid=0}
 }else{
   const y=height(sg,path,px,pz)
   if(abs(w.y-y)<=.16){
      if(!giveWay)w.arc=next
      w.y=y;w.x=px;w.z=pz
   }else{w.speed=0;w.direction*=-1;w.rest=.82}
 }
 // A detour or a dodge may cover more ground than the distance along
 // the footway. The sole follows the actual travelled distance.
 w.locked=true
 const actual=hypot(w.x-prevX,w.z-prevZ)/max(.00001,dt)
 w.groundSpeed=min(5.42,actual)
 advanceFeet(w,dt)
 if(range<57){
   w.slopeX=clamp(height(sg,path,w.x+.5,w.z)-height(sg,path,w.x-.5,w.z),-.38,.38)
   w.slopeZ=clamp(height(sg,path,w.x,w.z+.5)-height(sg,path,w.x,w.z-.5),-.38,.38)
 }
}

export function cityPeople(g,sg){
 // Passengers and park companions submit poses before the crowd is drawn.
 const cast=frameCast()
 sg.voyagers=cast.poses
 sg.beginFrame=cast.beginFrame
 sg.submitGuest=cast.submit
 const sweep=corridor(),lights=lightPlans(sg)
 const canopy=rainGear(g,sg)
 const crowd=[],rand=generator(73749)
 const draw=crowdRenderer(g.scene,144,canopy,{spectra:sg.eventPlaza,stageCue:sg.durians?.cue})
 const places=streetLife(g,sg,citizen,generator,ferryGuest)
 const market=marketActors(g,sg,citizen,generator)
 const airport=airportPeople(g,sg,citizen,generator,advanceFeet)
 const reception=lobbyVisitors(airport,citizen,generator,ferryGuest)
 const hotel=hotelPeople(g,sg,citizen,generator,advanceFeet)
 const avenue=avenuePeople(g,sg,citizen,generator,advanceFeet)
 const library=libraryPeople(g,sg,citizen,generator,advanceFeet)
 const books=libraryPeople(g,sg,citizen,generator,advanceFeet,bookshop)
 const park=parkUsers(g,sg,citizen,generator,advanceFeet)
 sg.peopleAnchors=places.visible
 sg.extras=places.extras
 sg.streetGroups=[crowd,market.visible,places.visible]
 const scenery=sg.crowdScenery={street:crowd,market:market.visible,venues:places.visible,
   terminal:airport.visible,hotel:hotel.visible,avenue:avenue.visible}
 const riverGuests=[]
 const layers=Object.values(scenery)
 const reactions=pedestrianReactions(g,sg,[...layers,riverGuests],advanceFeet)
 sg.bystanders=reactions?[...layers,riverGuests,reactions.visible]:layers
 let lastX=Infinity,lastZ=Infinity,parked=false
 // Population is stepped before the camera. A teleport, scripted pan or
 // long lens may leave the previous block behind *without* a physics
 // tick. Resolve the live lens again before submitting any visible pass.
 const eye=new T.Vector3(),view=new T.Quaternion()
 const riverSeats=new WeakMap(),seated=[]
 const riverside=()=>{
   seated.length=0
   for(let i=1;i<layers.length;i++)for(const actor of layers[i])seated.push(actor)
   if(reactions)for(const actor of reactions.visible)seated.push(actor)
   for(const w of riverGuests)seated.push(w)
   return seated
 }
 const updateRiver=()=>{
   riverGuests.length=0
   if(!sg.visitors?.length)return
   for(const place of sg.visitors){
      let w=riverSeats.get(place)
      if(!w&&place.role==='staff'){
        const seed=hash(place.x*37,place.z*37)>>>0,r=generator(seed)
        w=citizen([8,7,0][(place.face??seed)%3]??7,r)
        w.role='host';w.variation=r();w.sorting=w.style===7
        riverSeats.set(place,w)
      }
      if(!w){
        // Opposite chairs share a stable table phase and take turns
        // speaking even when the far chair has just entered the batch.
        const x=Math.round((place.x+.721*sin(place.yaw))*10)
        const z=Math.round((place.z-.721*cos(place.yaw))*10)
        const table=hash(x,z)>>>0,other=cos(place.yaw+.0623)<0
        const seed=hash(place.x*37,place.z*37)>>>0
        const style=[0,3,2,16][(table+(other?1+(table>>>9)%3:0))%4]
        w=ferryGuest(style,seed)
        w.day=(table%417)/417;w.cafe=true;w.reply=other?-1:1;w.cue=table%4096*.00153398
        riverSeats.set(place,w)
      }
      w.x=place.x;w.y=place.y;w.z=place.z;w.yaw=place.yaw
      if(w.role==='host'){
        const dx=g.p.x-w.x,dz=g.p.z-w.z,d=hypot(dx,dz)
        const glance=Math.atan2(cos(w.yaw)*dx+sin(w.yaw)*dz,sin(w.yaw)*dx-cos(w.yaw)*dz)
        w.glance=clamp(glance,-.59,.59)
        w.attention=(1-smoothstep(d,1.5,4.8))*(1-smoothstep(abs(glance),1.0,1.8))
        riverGuests.push(w)
        continue
      }
      w.occupancy=1-smoothstep((sg.weather?.night||0)*.246-w.day-.038,-.038,.027)
      if(w.occupancy<=.001)continue
      w.seatHeight=place.seatHeight??.451
      const cue=w.reply*sin(g.t*.826+w.cue+.31*sin(g.t*.986+w.cue))
      w.chat=smoothstep(cue,.167,.476)
      w.listen=smoothstep(-cue,.07,.437)
      riverGuests.push(w)
   }
 }
 let fov=-1
 const submit=()=>{
   if(parked)return
   eye.copy(g.camera.position);view.copy(g.camera.quaternion);fov=g.camera.fov
   updateRiver()
   draw(crowd,g.t,g.camera,riverside(),sg.voyagers,chaseSubject(g,g.camera))
 }
 const reframe=()=>{
   const c=g.camera
   if(!parked&&(abs(fov-c.fov)>.68||eye.distanceToSquared(c.position)>.043||abs(view.dot(c.quaternion))<.9988))submit()
 }
 const before=g.scene.onBeforeRender
 g.scene.onBeforeRender=function(renderer,scene,camera,...args){
   before?.call(this,renderer,scene,camera,...args)
   if(camera===g.camera)reframe()
 }
 const update=dt=>{
   const {x,y,z}=g.p
   const stepTime=min(dt,.076)
   const land=sg.land(x,z),altitude=y-land
   const lowFlight=reactions&&g.plugins?.id==='flight'&&altitude>16&&altitude<=135
   market.update(stepTime)
   places.update(stepTime,lowFlight?land:y)
   airport.update(stepTime)
   hotel.update(stepTime)
   const hulls=(g.vehicles??[]).flatMap(({p,yaw,spec})=>{
     const hull=pedestrianHull(p,yaw,spec)
     return hull?[hull]:[]
   })
   avenue.update(stepTime,hulls)
   library.update(stepTime)
   for(const reader of library.visible)places.visible.push(reader)
   books.update(stepTime)
   for(const reader of books.visible)places.visible.push(reader)
   park.park(stepTime,places.visible)
   reactions?.update(stepTime)
   const inactive=!lowFlight&&(y>215||altitude>99)
   if(inactive&&parked)return
   if(inactive){
     parked=true;crowd.length=0;draw(crowd,g.t,g.camera);lastX=lastZ=Infinity;return
   }
   parked=false
   const cars=(g.plugins?.bodies(null,x,z,160)??[]).flatMap(body=>{
     const hull=pedestrianHull(body.position,body.yaw,body.spec??body)
     if(!hull)return []
     const rx=cos(body.yaw),rz=sin(body.yaw)
     return [{...body,width:hull.halfWidth*2,length:hull.halfLength*2,rx,rz,fx:rz,fz:-rx}]
   })
   const mounted=g.mount?g.plugins?.current?.body:null
   const collider=mounted&&hulls.find(({position})=>position===mounted.position)
   // The mounted pose supplies steering. Its registered ground hull
   // supplies all physical dimensions, including the vertical extent.
   const seat=collider&&{...collider,speed:mounted.speed,slip:mounted.slip,
     rearZ:mounted.rearZ,yawRate:mounted.yawRate}
   const disturbance=g.plugins?.query('spectator.disturbance')
   const reserved=g.plugins?.query('crowd.corridor')
   const motion={cars,hulls,seat,disturbance,reserved}
   const shift=hypot(x-lastX,z-lastZ)
   if(shift>27){
     const reset=shift>105
     lastX=x;lastZ=z
     for(let i=crowd.length-1;i>=0;i--)if(reset||hypot(crowd[i].x-x,crowd[i].z-z)>113)crowd.splice(i,1)
     lights.refresh(g.p)
     kerbWalkers(g.p,g.save.quality,sg,lights,crowd,reset,cars,hulls)
     populate(sg,crowd,g.p,reset,g.save.quality,cars,hulls)
   }
   const night=sg.weather?.night||0
   sweep.prepare(seat,stepTime)
   for(const w of crowd){
     const fraction=w.style===2?.81:.576
     w.occupancy=night?1-smoothstep(night*fraction-(w.identity%829)/829-.048,-.048,.054):1
     if(stepTime>0&&!w.responding&&!w.dead&&w.occupancy>.001)step(sg,w,g,stepTime,rand,crowd,sweep,lights.near,motion)
   }
   canopy.update(crowd,stepTime)
   submit()
 }
 update.canopy=canopy
 update.lights=lights
 update.airport=airport
 update.reception=reception
 update.hotel=hotel
 update.avenue=avenue
 update.library=library
 update.books=books
 // The long outdoor near plane should protect distant facades without
 // cutting across the head of a person passing a metre from the lens.
 // Bound the frustum in front of the camera by a pedestrian's depth,
 // allowing their face and arms to clear the sensor before releasing it.
 // Ease over shoulders on the street, especially during a turn when
 // the far end of the chase arm sweeps a much longer arc than the player.
 update.shoulderLift=(eye,target)=>{
   const dx=target.x-eye.x,dz=target.z-eye.z
   const d2=dx*dx+dz*dz
   if(parked||d2<6.25)return 0
   let rise=0
   for(const people of sg.bystanders)for(const p of people){
      if(!p.visible||p.dead||p.responding||p.response?.fall>.4||p.occupancy<.1||p.seatHeight!=null||abs(p.y-target.y)>.614)continue
      const x=p.x-eye.x,z=p.z-eye.z
      if(x*x+z*z>12.4)continue
      const k=(x*dx+z*dz)/d2
      if(k<-.211||k>.59)continue
      const off=x*dz-z*dx
      const side=1-smoothstep(off*off/d2,.14,3.89)
      if(side<.002)continue
      const above=eye.y+(target.y+.966-eye.y)*k-p.y
      const extra=clamp((1.841*(p.height||1)-above+.138)/max(.45,1-k),.0,.734)
      rise=max(rise,extra*side*smoothstep(k,-.211,.034)*(1-smoothstep(k,.38,.59)))
   }
   return rise
 }
 update.nearLimit=(camera,limit)=>{
   if(parked||limit<.113)return limit
   const eye=camera.position,q=camera.quaternion
   const fx=-2*(q.x*q.z+q.w*q.y),fy=2*(q.w*q.x-q.y*q.z),fz=2*(q.x*q.x+q.y*q.y)-1
   let gap=5.7
   for(const people of sg.bystanders)for(let k=0;k<people.length;k++){
     const p=people[k],dx=p.x-eye.x,dz=p.z-eye.z
     if(dx*dx+dz*dz>28.91||!p.visible||p.dead||p.responding||p.response?.fall>.4||p.occupancy<.02)continue
     const dy=p.y+.91-eye.y
     if(abs(dy)>3.34)continue
     const d=dx*fx+dy*fy+dz*fz
     if(d<-.87)continue
     const side=abs(dz*fx-dx*fz)
     const wing=max(0,side-.74-max(d,0)*camera.aspect*.776)
     const clearance=max(0,d-abs(fy)*.76)+wing*1.52
     gap=min(gap,clearance)
   }
   return min(limit,.112+1.682*smoothstep(gap,1.36,4.42))
 }
 update.routes=park.routes
 update.dispose=reactions?.dispose
 update.venues=places.visible
 update.redraw=submit
 update.reframe=reframe
 update.crowd=crowd
 update.market=market.visible
 return update
}

// Isolated studio for checking clothing silhouettes and the gait cycle.
// Unreferenced export is removed from the release bundle by esbuild.
export function peopleStudio(g,mode,standingGuest){
 const rand=generator(5126),draw=crowdRenderer(g.scene,7)
 if(mode.startsWith('peopleDuo')){
   return (dt,{actor,clock,values}={})=>{
     const p={...actor.values,...values,x:0,y:0,z:0,yaw:0,palette:Float32Array.from(actor.palette)}
     g.t=clock??actor.t
     draw([p],g.t,g.camera)
   }
 }
 if(mode==='peopleLawn'){
    const guests=[1,0,2,1,2].map((style,i)=>{
       const w=(i>2?standingGuest:lawnCompanion)(style,65041+1771*i)
       w.variation=[.163,.449,.975,.243,.774][i]
       w.x=(i-2)*1.32;w.lookSide=i%2?1:-1
       return w
    })
    return (dt,{person}={})=>{
       guests.forEach((w,i)=>{w.visible=person==null||person===i})
       draw([],g.t,g.camera,[],guests)
    }
 }
 if(mode==='peopleMRT'){
   const guests=[1,3,0,4,2].map((style,i)=>{
      const w=ferryGuest(style,118951+113*i,i===0||i===4?'seated':'commuter')
      w.grip=i>0&&i<4
      w.x=i-2
      return w
   })
   return dt=>draw([],g.t,g.camera,[],guests)
 }
 if(mode==='peopleFerry'){
   const guests=[0,1,0,2,3].map((style,i)=>{
      const w=ferryGuest(style,114777+577*i,i===2?'captain':'voyager')
      w.x=i-2
      return w
   })
   return dt=>draw([],g.t,g.camera,[],guests)
 }
 const dock=mode==='peopleDock'
 const crowd=(dock?[6]:[3,0,1,2,4]).map((style,i)=>{
    const p=citizen(style,rand)
    p.x=i-2;p.yaw=.07*(2-i);p.speed=p.pace;p.check=+(style===1||style===4)
    if(dock){p.x=0;p.speed=0;p.yaw=0;p.height=1}
    return p
 })
 return (dt,display)=>{
   for(const p of crowd){
      if(mode==='peopleMotion'||mode==='peopleBlink'||mode==='peopleRound'||mode==='peopleShoes'||mode==='peopleArm'){
         p.visible=p.style===display?.style;p.yaw=0
         if(mode==='peopleShoes'){
            p.speed=0;p.phase=0;p.height=1
         }
         if(mode==='peopleBlink'){
            p.speed=0;p.rhythm=.4
            if(display.seed!=null){
               g.t=(1+.193-p.rhythm)/(.196+.043*sin(p.rhythm*2))
               p.height=1
            }
         }
      }
      advanceFeet(p,dt)
   }
   draw(crowd,g.t,g.camera)
 }
}
