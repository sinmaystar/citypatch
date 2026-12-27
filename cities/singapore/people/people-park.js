// Promenade users share the moving civilian rig and dressed hands. Lines
// follow the surveyed walks. Direction changes happen at the ends of a
// complete out-and-back loop, without teleporting a person in the lens.
import * as T from 'three'
import {makeCycle} from '../../../src/models/vehicles/garage-cycles.js'
import {promenadeY} from '../places/bay/spectra-plan.js'
import {cityDog} from './people-pet.js'
const {PI,sin,cos,hypot,min,max,abs,atan2}=Math
const {clamp,smoothstep,damp}=T.MathUtils
const angle=(x,z)=>atan2(x,-z)
const wrap=(a,b)=>atan2(sin(b-a),cos(b-a))
const inRange=(a,p,r)=>abs(p.x-a.x)<r&&abs(p.z-a.z)<r
const junction={name:'Jubilee Bridge',h:6,type:20,flags:1}
const bridge=[
 [-3068.875,-1325.875],[-3074.75,-1345.375],[-3077.75,-1365.5],[-3079.5,-1391.625],
 [-3078.875,-1414.375],[-3077.125,-1432.5],[-3073.375,-1451.75],[-3062,-1484.375]]
const front=[
 [-2747.8,-844.1],[-2712.375,-871.25],[-2683.51,-910.65],[-2654.625,-950.25],
 [-2650.491,-976.35],[-2645.5,-1009.125],[-2632.7,-1024.63],[-2619.625,-1041],
 [-2599.25,-1059.25],[-2582.36,-1079.847]]
const mall=[
 [-2728.4,-834.17],[-2710.5,-852.75],[-2673,-896.125],[-2649.66,-927.69],
 [-2632.25,-951.25],[-2608.02,-993.67],[-2588.5,-1028],[-2574,-1054.75]]
const quay=[[-3634.4,-1484.4],[-3629.125,-1464.25],[-3627.625,-1445.875],
 [-3630.19,-1423.38],[-3632.75,-1400.875],[-3632.375,-1378.625],[-3626.45,-1350.64]]
function corridor(name,points,deck,r,offset=0){
 const path=[],step=1.29
 const add=(i,sign)=>{
    const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)]
    const [x,z]=points[i],yaw=angle(b[0]-a[0],b[1]-a[1])
    const d=offset+r*sign
    path.push(new T.Vector3(x+cos(yaw)*d,0,z+sin(yaw)*d))
    if(sign>0&&i===points.length-1||sign<0&&!i){
       path.push(new T.Vector3(x+cos(yaw)*offset+sin(yaw)*sign*r,0,
           z+sin(yaw)*offset-cos(yaw)*sign*r))
    }
 }
 for(let i=0;i<points.length;i++)add(i,1)
 for(let i=points.length-1;i>=0;i--)add(i,-1)
 const spline=new T.CatmullRomCurve3(path,true,'centripetal')
 spline.arcLengthDivisions=690
 const length=spline.getLength(),n=Math.ceil(length/step),samples=spline.getSpacedPoints(n)
 const measurement={name,deck,samples,length,spacing:length/n,n,users:[]}
 measurement.bounds=new T.Box3().setFromPoints(samples)
 return measurement
}
const next={},base={},ahead={},before={},eye={}
function point(way,d,side,v){
 const {n,spacing,length,samples}=way
 const k=((d+length)%length)/spacing
 const i=min(n-1,Math.floor(k)),p=samples[i],q=samples[i+1]
 const a=samples[(i+n-1)%n],b=samples[(i+2)%n]
 const yaw=angle(q.x-a.x,q.z-a.z)
 v.yaw=yaw+wrap(yaw,angle(b.x-p.x,b.z-p.z))*(k-i)
 v.x=p.x+(q.x-p.x)*(k-i)+cos(v.yaw)*side
 v.z=p.z+(q.z-p.z)*(k-i)+sin(v.yaw)*side
 return v
}
const onBridge=(sg,x,z)=>sg.roadY(junction,x,z)+.003
const walkDeck=(sg,x,z)=>promenadeY(sg,x,z,max(2.047,sg.surface(x,z,3.025)))
const quayDeck=(sg,x,z)=>promenadeY(sg,x,z,max(2.065,sg.surface(x,z,2.674)))
const rect=(a,p,r)=>p.x>a.min.x-r&&p.x<a.max.x+r&&p.z>a.min.z-r&&p.z<a.max.z+r
function makeRoutes(citizen,generator){
 const tracks=[]
 const add=(name,path,deck,r,offset,entries)=>{
   const way=corridor(name,path,deck,r,offset)
   tracks.push(way)
   for(const [style,pos,lane=0,pace=1.28,kind='walk'] of entries){
      const side=kind==='jog'||kind==='cycle'?-.421:kind==='dog'?-.271:.356+lane*.387
      const identity=(tracks.length*75623+way.users.length*345287)>>>0
      const rand=generator(identity)
      const w=citizen(style,rand)
      const arc=pos>0?pos:way.length+pos
      const p=point(way,arc,side,base)
      Object.assign(w,{x:p.x,z:p.z,yaw:p.yaw,arc,way,side,identity,
         movement:kind,locked:true,pace,speed:pace,day:rand(),
         variation:rand(),dogPhase:0,visible:false,turn:0})
      if(kind==='cycle'){w.width=w.height=1;w.day=.94}
      if(kind==='dog'){w.dog=true;w.day=.71}
      way.users.push(w)
   }
 }
 add('Jubilee',bridge,onBridge,1.067,0,[
    [3,4.89,-.114,1.25],[2,14.931,-.423,2.843,'jog'],[1,24.338,.318,1.64],
    [0,45.85,-.331,1.44],[22,58.62,.476,2.92,'jog'],[0,81.51,.167,1.46],
    [1,101.21,-.127,1.29],[2,124.77,.48,2.659,'jog'],[4,147.05,-.59,1.32],
    [4,-9.164,-.288,1.458,'dog'],[0,-19.43,.319,1.325],[3,-31.827,-.416,1.148],
    [1,-55.1,-.311,1.348],[0,-55.67,.451,1.348],[3,-80.53,.192,1.21],
    [2,-102.55,.144,2.734,'jog'],[4,-114.173,-.44,1.656],[1,-131.38,.046,1.46]
 ])
 add('Olympic',front,walkDeck,1.346,.271,[
   [1,7.96,.47,1.22],[2,18.113,-.575,2.855,'jog'],[0,27.51,.347,1.56],
   [3,58.66,.257,1.32],[4,79.817,.418,1.35],[22,117.1,-.449,2.829,'jog'],
   [0,141.07,.03,1.35],[1,159.03,.46,1.416],[3,174.21,-.28,1.34],[0,207.5,.07,1.56],[22,236.1,.14,2.69,'jog'],
   [0,-17.64,.23,1.34],[4,-47.44,-.317,1.51],[1,-64.27,-.45,1.44],[0,-82.78,.311,1.27],
   [2,-109.27,-.09,2.84,'jog'],[23,-155.35,-.564,2.726,'cycle'],[3,-171.44,.411,1.29],
   [0,-202.14,-.25,1.26],[2,-223.74,.09,2.54,'jog'],[3,-242.97,-.212,1.367]
 ])
 add('Shoppes',mall,walkDeck,1.213,-1.829,[
   [1,4,-.263,1.26],[4,18,.2,1.349],[0,39,-.226,1.27],[3,54,.33,1.44],
   [2,73,.417,2.91,'jog'],[0,107,.32,1.226],[3,117,-.19,1.145],[4,142,.054,1.48],
   [1,163,-.44,1.208],[3,191,.171,1.361],[0,221,-.348,1.42],[3,248,.063,1.21],
   [0,-9,.11,1.5],[1,-38,.38,1.315],[3,-63,.11,1.374],[4,-98,-.114,1.45,'dog'],
   [0,-118,-.29,1.429],[3,-151,-.154,1.41],[22,-186,.21,2.66,'jog'],
   [4,-212,-.323,1.331],[1,-237,.19,1.324]
 ])
 add('Boat Quay',quay,quayDeck,1.185,.421,[
   [1,7,.112,1.42],[3,26,-.251,1.32],[4,41,.36,1.42],[2,54,-.156,2.712,'jog'],
   [0,77,.2,1.45],[3,97,.051,1.42],[4,118,-.279,1.47],
   [0,-18,-.173,1.33],[22,-31,.411,2.72,'jog'],[3,-50,-.191,1.375],
   [1,-70,.131,1.449],[0,-90,.389,1.29],[3,-111,-.22,1.417]
 ])
 return tracks
}
function locomotion(w,dt,advanceFeet,d){
 w.groundSpeed=dt>.00001?min(5.7,d/dt):w.speed
 if(w.dog)w.dogPhase=(w.dogPhase+d/.714)%1
 advanceFeet(w,dt)
}
function follow(g,sg,w,dt,t,advanceFeet,actors){
 const {pace,way}=w,cycle=w.movement==='cycle',withDog=w.dog
 const s=sin(w.yaw),c=cos(w.yaw)
 const p=g.p,dx=p.x-w.x,dz=p.z-w.z
 let drift=0,speed=pace
 const steer=(x,z,other)=>{
    if(abs(x)>5.3||abs(z)>5.3)return
    const along=x*s-z*c,side=x*c+z*s
    if(along<-.16||along>(cycle?4.429:3.52)||abs(side)>1.19)return
    const clearance=cycle?1.076:withDog&&side>0?1.354:.814
    if(abs(side)>clearance)return
    const same=other?.way===way
    const parallel=same&&cos(w.yaw-other.yaw)>.48
    const overtaking=parallel&&w.pace>other.pace+.226
    if(parallel&&along<.042&&w.identity>other.identity)return
    const sign=overtaking?-1:parallel&&other.pace>w.pace+.226?1:side>=0?-1:1
    const amount=sign*(clearance-abs(side)*.716)
    if(abs(amount)>abs(drift))drift=amount
    if(along<(cycle?2.76:withDog?2.31:1.53)&&abs(side)<.604)
       speed=min(speed,pace*smoothstep(along,cycle?1.142:withDog?1.042:.648,cycle?2.89:2.05))
 }
 if(abs(p.y-w.y)<1.72||!w.y)steer(dx,dz)
 for(const a of actors){
   if(a===w||!a.visible||abs(a.y-w.y)>1.387&&w.y)continue
   steer(a.x-w.x,a.z-w.z,a)
 }
 w.speed=damp(w.speed,speed,speed>0?4.6:9.7,dt)
 const maxLane=way.name==='Jubilee'?withDog?.176:.819:way.name==='Boat Quay'?.697:.895
 const want=clamp(w.side+drift,-.716,maxLane)
 w.avoid=damp(w.avoid,want-w.side,cycle?3.45:5.07,dt)
 const side=w.side+w.avoid,arc=(w.arc+dt*w.speed)%way.length
 point(way,arc,side,next)
 point(way,arc+1.379,side,ahead)
 point(way,arc-1.186,side,before)
 const angleNext=angle(ahead.x-before.x,ahead.z-before.z)
 const turning=wrap(w.yaw,angleNext)
 w.yaw+=clamp(turning,-dt*2.42,dt*2.42)
 if(cycle)w.turn=damp(w.turn,clamp(turning*2.24,-.78,.78),4.642,dt)
 // Resolve against the last submitted positions in both directions.
 // Keep a bounded stride through the hairpin where an offset arc has
 // more or less travel than the centreline.
 let X=next.x,Z=next.z,stopped=false
 const stride=(w.speed+1.177)*dt
 const limit=()=>{const step=hypot(X-w.x,Z-w.z);if(step>stride&&step>.0001){
    X=w.x+(X-w.x)*stride/step;Z=w.z+(Z-w.z)*stride/step
 }}
 limit()
 for(const actor of actors){
    if(actor===w||!actor.visible||abs(X-actor.x)>.92||abs(Z-actor.z)>.92||w.y&&abs(w.y-actor.y)>1.41)continue
    const gap=cycle||actor.movement==='cycle'?.781:.603
    const vx=X-actor.x,vz=Z-actor.z,d=hypot(vx,vz)
    if(d>=gap||d<.0001)continue
    X+=vx*(gap-d)/d;Z+=vz*(gap-d)/d
    if((actor.x-w.x)*s-(actor.z-w.z)*c>.05)stopped=true
 }
 limit()
 const distance=hypot(X-w.x,Z-w.z)
 if(!stopped)w.arc=arc
 w.x=X;w.z=Z
 const floor=way.deck(sg,w.x,w.z)
 w.y=w.y?damp(w.y,floor,way.name==='Jubilee'?92:21,dt):floor
 if(way.name==='Jubilee'){
   w.slopeZ=(onBridge(sg,w.x,w.z+.437)-onBridge(sg,w.x,w.z-.437))/.874
 }
 const look=wrap(w.yaw,angle(dx,dz))
 w.attention=damp(w.attention,hypot(dx,dz)<3.28&&abs(look)<1.14?.823:0,7.124,dt)
 w.glance=damp(w.glance,clamp(-look,-1.07,1.07),10,dt)
 w.check=w.style===1||w.style===4&&!w.dog?.72+.28*sin(t*.84+w.rhythm):0
 locomotion(w,dt,advanceFeet,distance)
}
function turnstiles(g,sg,citizen,generator,advanceFeet){
 const stations=new WeakMap()
 function build(a){
    const x=cos(a.yaw),z=sin(a.yaw)
    const commuters=[]
    const rand=generator(Math.imul(a.x*31,3324813)^Math.imul(a.z*37,73856093))
    // The centre aisle is 1.14m wide. Ticket kiosks and awning supports
    // stand outside it. Move to the side after clearing the entrance.
    const local=(u,v)=>[a.x+x*u+z*v,a.z+z*u-x*v]
    for(const [u,v,style,reverse] of [[-.32,.211,0,false],[.337,.432,3,true],
        [-.281,.831,1,false],[.318,.918,4,true]]){
       const lane=a.deck?u*2.33:u
       let clear=true
       for(let j=-4.5;j<2.87;j+=.37){
          const [x,z]=local(lane,j)
          if(sg.inside(x,z)||abs(sg.surface(x,z,a.y+.9)-a.y)>.49){clear=false;break}
       }
       // Some doors meet the corner of a shophouse. Do not walk a
       // generated commuter straight through that wall or down a bank.
       if(!clear)continue
       let outer=-4.5
       for(let j=-5;j>=-15;j--){
         const [X,Z]=local(lane+Math.sign(u)*(abs(j)-4)*.444,j)
         const road=sg.road(X,Z,9),ground=sg.surface(X,Z,a.y+.91)
         if(sg.inside(X,Z)||abs(ground-a.y)>.495||road&&road.d<road.f.h*.5+.18&&!(road.f.flags&1))break
         outer=j
       }
       const c=citizen(style,rand)
       Object.assign(c,{entry:a,progress:v,outer,u,lane,reverse,movement:'commute',day:rand(),locked:true,
           pace:1.247+rand()*.386,visible:true,first:true,speed:1.23})
       commuters.push(c)
    }
    const record={local,commuters}
    stations.set(a,record)
    return record
 }
 return (dt,visible,night)=>{
   const a=sg.rail?.nearestGate?.(g.p.x,g.p.z,32)
   if(!a||!inRange(g.p,a,32)||abs(g.p.y-a.y)>3.679)return
   const {local,commuters}=stations.get(a)??build(a)
   for(const w of commuters){
     const length=2.873-w.outer
     if(w.first)w.yaw=a.yaw+(w.reverse?PI:0)
     w.progress=(w.progress+dt*w.speed/length)%1
     const progress=w.reverse?1-w.progress:w.progress,v=w.outer+length*progress
     const turn=smoothstep(-v,3.33,6.423)
     const side=w.lane+Math.sign(w.u)*turn*max(0,abs(v)-4)*.444
     const [x,z]=local(side,v),d=w.first?0:hypot(x-w.x,z-w.z)
     const y=sg.gateY?.(x,z,a.y+.92)??sg.surface(x,z,a.y+.92)
     const dir=a.yaw+(w.reverse?PI:0)-Math.sign(w.u)*turn*.426
     w.yaw+=clamp(wrap(w.yaw,dir),-dt*3.28,dt*3.28)
     const dx=g.p.x-x,dz=g.p.z-z,front=dx*sin(w.yaw)-dz*cos(w.yaw)
     const flank=abs(dx*cos(w.yaw)+dz*sin(w.yaw))
     const halt=abs(g.p.y-y)<1.56&&front>0&&flank<.572&&hypot(dx,dz)<1.287
     w.speed=damp(w.speed,halt?0:w.pace,7.215,dt)
     w.attention=halt?.74:0;w.glance=clamp(-wrap(w.yaw,angle(dx,dz)),-.67,.67)
     w.check=w.style===1&&turn>.13?turn:0
     w.x=x;w.z=z;w.y=y;w.first=false
     if(d>.92)w.feet=null
     locomotion(w,dt,advanceFeet,d>.92?0:d)
     const cover=smoothstep(v,w.outer,w.outer+1.91)*(1-smoothstep(v,1.858,2.753))
     w.occupancy=cover*(1-smoothstep(night*.513-w.day-.044,-.043,.044))
     w.visible=w.occupancy>.001
     if(w.visible)visible.push(w)
   }
 }
}
export function parkUsers(g,sg,citizen,generator,advanceFeet){
 const routes=makeRoutes(citizen,generator),station=turnstiles(g,sg,citizen,generator,advanceFeet)
 const publicActors=[],empty=[]
 let bike
 const pets=new Map()
 function park(dt,visible){
   if(bike)bike.visible=false
   for(const dog of pets.values())dog.root.visible=false
   publicActors.length=0
   if(g.p.y>65)return
   const night=sg.weather?.night||0
   station(dt,visible,night)
   for(const a of visible)publicActors.push(a)
   for(const way of routes)if(rect(way.bounds,g.p,97))for(const a of way.users){
      a.visible=inRange(a,g.p,92)&&a.occupancy!==0
      if(a.visible)publicActors.push(a)
   }
   for(const way of routes){
      if(!rect(way.bounds,g.p,97))continue
      for(const w of way.users){
         const local=inRange(w,g.p,91)
         follow(g,sg,w,dt,g.t,advanceFeet,local?publicActors:empty)
         w.occupancy=1-smoothstep(night*.694-w.day-.055,-.055,.051)
         w.visible=local&&abs(w.y-g.p.y)<21&&w.occupancy>.001
         if(!w.visible)continue
         visible.push(w)
         if(w.movement==='cycle'){
            if(!bike){bike=makeCycle(false);bike.name='Waterfront rider';g.scene.add(bike)}
            bike.visible=true
            bike.position.set(w.x,w.y,w.z);bike.rotation.y=-w.yaw
            bike.userData.pose({dt,speed:w.speed,driver:true,turn:w.turn})
            w.bicycle={seat:bike.userData.seat,pedalling:bike.userData.pedalling}
         }
         if(w.dog){
           let dog=pets.get(w)
           if(!dog){dog=cityDog(g.scene);pets.set(w,dog)}
           w.pet=dog
           dog.move(w,g.t)
         }
      }
   }
 }
 return {park,routes}
}
