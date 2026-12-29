import {closest,key} from '../../../src/engine/survey/data.js'
import {gait} from '../../../src/models/actors/rig-gait.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {apron,range,circle} from '../geo/roundabout.js'
import {figure} from './batch.js'

const {sin,cos,atan2,hypot,abs,floor,min,max,PI}=Math
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))

// The road survey omits the paths people take across squares and forecourts.
// Each row follows one side of a known pedestrian space. The last two fields
// set spacing in metres and the reason people gather here.
const paths=[
  [-161,40,-111,42,3.7,'tower'],[-139,44,-110,49,4.5,'tower'],
  [-110,46,-85,73,3.5,'tower'],[-88,71,-94,85,4,'tower'],
  [-158,-40,-116,-43,4,'tower'],[-95,-62,-119,-39,4,'tower'],
  [-30,69,-7,50,4.5,'tower'],[-15,56,14,65,3.5,'tower'],
  [-100.3,58,-88.1,74,2.15,'tower'],[-102.3,58,-90.1,79,2.54,'centre'],
  [-93.5,80,-89.1,110,2.08,'centre'],[-87.7,105,-89.1,148,3.19,'tower'],
  [-20.3,60,-34.63,80,2.11,'tower'],[-17.4,62,-31.1,85,2.37,'centre'],
  [-31.1,80,-33.87,115,2.04,'centre'],[-34.97,107,-36,153,3.34,'tower'],
  [-321,-39,-149,-34,4.2,'tower'],[-298,-49,-162,-52,6,'tower'],
  [-390,-39,-334,-42,3,'tower'],[-369,-51,-341,-56,3,'tower'],
  [-388,-110,-379,-161,4,'market'],[-378,-128,-375,-198,4.1,'market'],
  [-381,-143,-376,-248,3.8,'market'],[-382,-217,-378,-297,4.3,'market'],
  [-376,-233,-370,-349,3.2,'market'],[-372,-273,-366,-375,3.6,'market'],
  [-373,-378,-374,-301,3,'market'],[-364,-363,-363,-338,3.5,'market'],
  [-85,83,-84,151,4.6,'centre'],[-86,161,-85,241,5,'centre'],
  [-84,188,-83,82,39,'delivery'],[-84,313,-83,167,43,'delivery'],
  [-88,280,-87,414,6,'centre'],[-85,455,-85,621,6,'centre'],
  [21,722,146,722,4,'wall'],[34,718,107,718,4.5,'wall'],
  [-69,994,-70,1028,5.4,'wall'],[-58,1029,-60,983,4.7,'wall'],
  [-71,1034,-66.4,1079,5.9,'wall'],[-57.5,1078,-55,1034,4.1,'wall'],
  [-66,1078,-69,1131,6.9,'wall'],[-58.5,1132,-60.8,1079,5.6,'wall'],
  [-70,1133,-89,1147,5.7,'wall'],[-42,1149,-58,1134,4.9,'wall'],
  [-1860,839,-195,840.5,14,'parapet'],[26,837,419,828,17,'parapet'],
  [-198,838.6,-117,838.3,7,'parapet'],[-127,842.7,-198,842.8,8,'parapet'],
  [-1318,816,-1089,817,6,'wall'],[-1048,817,-821,817,7,'wall'],
  [-542,2262,-543,2289,4.2,'temple'],[-529,2264,-556,2255,5,'temple'],
  [1552,4512,1509,4498,4.7,'temple'],[1523,4505,1558,4523,5,'temple'],
  [1483,4921,1485,5043,3.7,'qujiang'],[1482,4943,1491,4948,3.1,'qujiang'],
  [1493,4937,1491,5120,4.7,'qujiang'],[1538,5113,1532,4926,4,'qujiang'],
  [1528,4843,1497,4845,4.2,'qujiang'],[1496,4840,1495,4771,5.6,'qujiang'],
  [1533,4797,1535,4873,4,'qujiang'],[1485,5103,1485,5877,5.3,'qujiang'],
  [1534,5205,1532,5851,5.1,'qujiang'],[3231,6752,3274,6776,6,'park'],
  [3236,6759,3280,6784,7,'park'],[2748,5108,2748,5149,6,'park'],
  [5366,29952.4,5403,29952.5,9,'park'],[6145,-12072,6143,-11982,13,'park'],
  [-5311,11208,-5064,11217,5,'college'],[-5110,11206,-5283,11201,4.6,'college'],
  [-5310,11214,-5144,11219,42,'delivery'],[-5199,11265,-5041,11271,5.8,'college']
]

function neighbourhood(x,z){
  if(x< -295&&x> -1350&&z< -97&&z> -883)return 'market'
  if(x> -112&&x<636&&z>698&&z<880)return 'wall'
  if(z>10900&&z<15500&&x< -1600&&x> -11300)return 'college'
  if(x>1304&&x<1837&&z>4230&&z<6300)return 'qujiang'
  if(x> -430&&x<270&&z> -431&&z<713)return 'centre'
  return 'street'
}

function activity(kind,h){
  if(h<5.5)return kind==='delivery'?.21:.035
  if(h>=23)return kind==='college'||kind==='market'?.24:.085
  if(kind==='qujiang')return h>=17?.99:h<9?.23:.69
  if(kind==='market')return h<8?.52:h<11?.79:h<22?.97:.45
  if(kind==='college'||kind==='delivery')return h>=7&&h<9||h>=11&&h<14||h>=16&&h<21?1:.51
  if(kind==='park'||kind==='parapet')return h>=19.5?.22:h<9||h>16?.9:.54
  if(h<7||h>=21.5)return .371
  return .856
}

function turnout(route,hour,wet){
  return activity(route.kind,hour)*(wet&&!route.deck?.indoor ? .677 : 1)
}

// A terrace stays visible over the empty carriageways of the roundabout.
// Give its visitors the same priority as the opposite pavement, while
// retaining the near field around the player's feet.
function priority(d2,deck){
  return deck?.overlook?min(d2,26*26+.34*d2):d2
}

function layerCost(dy,deck){
  // A single shop floor separates two streams as much as a city street.
  const factor=deck?.overlook?1.36:3.6
  return (dy*factor)**2
}

function routes(data,p,radius,hour){
  const found=[],seen=new Set()
  const streetLevel=data.grade(p.x,p.z)
  function line(x,z,u,v,spacing,kind,street='',offset=0,deck){
    const reach=deck?.overlook?max(radius,131):radius
    if(x>p.x+reach&&u>p.x+reach||x<p.x-reach&&u<p.x-reach||
       z>p.z+reach&&v>p.z+reach||z<p.z-reach&&v<p.z-reach)return
    const len=hypot(u-x,v-z)
    if(len<(deck?.browse?3:6))return
    const dx=(u-x)/len,dz=(v-z)/len
    x-=offset*dz
    z+=offset*dx
    const seed=spotSeed(x*8,z*8)
    const rng=random(seed)
    const route={x,z,dx,dz,len,kind,street,deck,yaw:atan2(dx,-dz)}
    if(deck?.browse){
      const at=rng()<.5?.035:len-.035
      const a=x+dx*at,b=z+dz*at
      const d2=(a-p.x)**2+(b-p.z)**2+layerCost(deck.height(a,b)-p.y,deck)
      if(d2<=reach*reach)found.push({route,at,x:a,z:b,seed,d2,score:d2*.64})
      return
    }
    const start=1.38+rng()*min(len-3,spacing)
    for(let at=start;at<len-1.4;at+=spacing*(.72+.7*rng())){
      const a=x+dx*at,b=z+dz*at
      const y=deck?.height?.(a,b)??deck?.y??streetLevel
      const d2=(a-p.x)**2+(b-p.z)**2+layerCost(y-p.y,deck)
      if(d2>reach*reach)continue
      const seed=spotSeed(a*16+(deck?.seed??0)*739,b*16)
      found.push({route,at,x:a,z:b,seed,d2,score:priority(d2,deck)})
    }
  }
  for(const deck of data.life.paths){
    if(hour>=deck.open&&hour<deck.close){
      line(...deck.from,...deck.to,deck.spacing,deck.kind,deck.street,0,deck)
    }
  }
  for(const path of paths)line(...path)
  for(let i=floor((p.x-radius)/64);i<=floor((p.x+radius)/64);i++)
  for(let j=floor((p.z-radius)/64);j<=floor((p.z+radius)/64);j++){
    for(const f of data.lines.get(key(i,j))??[]){
      if(seen.has(f)||f.flags&3||f.arc||f.type<=16||f.type>20)continue
      seen.add(f)
      const points=f.pts
      for(let k=2;k<points.length;k+=2){
        const x=points[k-2],z=points[k-1],u=points[k],v=points[k+1]
        const kind=neighbourhood(x,z)
        const walk=f.type===20
        const spacing=kind==='street'?walk?12:18:walk?5.9:10.8
        const d=walk?.461:f.h*.5+1.49
        for(const side of [-1,1])line(x,z,u,v,spacing,kind,f.name,d*side)
      }
    }
  }
  return found.sort((a,b)=>a.score-b.score)
}

function streetClear(data,x,z,r){
  if(data.avenue?.between(x,z))return false
  if(data.passage?.stairAt(x,z,r+.14))return false
  if(x> -161&&x<35&&abs(z)<98&&(range(x,z)<circle.outer+r+.17||apron(x,z,r+.21)))return false
  for(const f of data.lines.get(key(floor(x/64),floor(z/64)))??[]){
    if(f.type>18&&f.type!==21||f.flags&3||f.arc)continue
    const pad=f.h*.5+r+.31
    if(x>f.right+pad||x<f.left-pad||z<f.top-pad||z>f.bottom+pad)continue
    if(closest(f,x,z,pad*pad))return false
  }
  return true
}

function pavement(data,x,z,route,r){
  if(route.deck){
    const y=route.deck.height?.(x,z)??route.deck.y
    const floor=data.surface(x,z,y+.19)
    if(abs(floor-y)>.17||data.push({x,z},floor,r,1.86,.17))return
    return floor
  }
  const wall=route.kind==='parapet'
  const ground=data.land(x,z)
  const y=data.surface(x,z,ground+(wall?12.7:.32))
  if(wall?y<ground+8:y<data.water(x,z)+.42||!streetClear(data,x,z,r))return
  if(data.push({x,z},y,r,1.86,.17))return
  return y
}

function clearOfVehicles(vehicles,x,y,z,r){
  for(const v of vehicles){
    const dx=x-v.p.x,dz=z-v.p.z
    if(abs(dx)>12||abs(dz)>12||abs(y-v.p.y)>2.8)continue
    const c=cos(v.yaw),s=sin(v.yaw)
    if(abs(c*dx+s*dz)<v.spec.width*.5+r&&abs(c*dz-s*dx)<v.spec.length*.5+r)return false
  }
  return true
}

const clothes={
  student:[1,4,1,4,16],commuter:[0,3,0,6,17],visitor:[11,12,1,16,4,6],
  runner:[2,22],neighbour:[6,16,17,3],shopper:[3,11,12,16],courier:[23]
}

function occupation(kind,draw){
  if(kind==='delivery')return 'courier'
  if(kind==='park'||kind==='parapet')return draw<.4?'runner':'visitor'
  if(kind==='college')return draw<.78?'student':'neighbour'
  if(kind==='market')return draw<.342?'shopper':draw<.76?'visitor':'neighbour'
  if(kind==='centre'||kind==='street')return draw<.42?'commuter':draw<.7?'neighbour':'shopper'
  return draw<.674?'visitor':draw<.842?'shopper':'neighbour'
}

function spawn(data,point,hour,wet,player,vehicles,t){
  const {route,x,z,at,seed}=point
  const rand=random(seed),kind=route.kind
  const threshold=rand()
  if(threshold>turnout(route,hour,wet))return
  const browse=route.deck?.browse
  const role=browse?'shopper':occupation(kind,rand()),outfits=clothes[role]
  const style=outfits[floor(rand()*outfits.length)]
  const delivery=role==='courier'
  const r=delivery?.835:.375
  const y=pavement(data,x,z,route,r)
  if(y===undefined||!clearOfVehicles(vehicles,x,y,z,r+.16))return
  if(hypot(player.x-x,player.z-z,player.y-y)<1.46||data.life.reserve(x,z))return
  for(const a of data.life.walkers){
    if(abs(a.y-y)<1.8&&(a.x-x)**2+(a.z-z)**2<(a.r+r+.488)**2)return
  }
  const dir=browse?(at<route.len*.5?1:-1):route.deck?.belt?Math.sign(route.deck.belt.speed):rand()<.5?1:-1
  const heading=route.yaw+(dir<0?PI:0)
  if(pavement(data,x+dir*route.dx*1.17,z+dir*route.dz*1.17,route,r)===undefined)return
  const {height,width}=figure(style,seed)
  const pace=delivery?3.75+rand()*1.9:role==='runner'?2.25+rand()*.87:
    role==='visitor'||role==='shopper'?.755+rand()*.412:1.086+rand()*.529
  const pause=!!browse||!route.deck?.belt&&!delivery&&role!=='runner'&&rand()<.247
  const counterYaw=browse?.[dir>0?0:1],phase=rand()
  const wait=browse?t+3+rand()*8:pause?t+1+rand()*5:0
  return {x,y,z,at,seed,heading,yaw:counterYaw??heading,counterYaw,role,street:route.street,style,height,width,
    r,route,dir,pace,threshold,speed:pause?0:pace,phase,wait,stall:0,
    dry:rand()<.849,look:rand()-.5,step:{},offset:0}
}

function connect(a,deck){
  const next=deck.next()
  // Carry the same shopper around the return. They turn before stepping
  // on the next lane, so the gap never has to be hidden with a teleport.
  const target=next.belt?.speed<0?next.from:next.to
  const len=hypot(target[0]-a.x,target[1]-a.z)
  if(len<.28)return
  const dx=(target[0]-a.x)/len,dz=(target[1]-a.z)/len
  const yaw=atan2(dx,-dz)
  a.route={x:a.x,z:a.z,dx,dz,len,deck:next,yaw,kind:next.kind,street:''}
  a.heading=yaw
  a.dir=1
  a.stall=a.speed=a.offset=a.at=0
}

function motion(data,a,t,dt,player,vehicles,wet){
  const {route,x,y,z,r,dir,seed}=a
  const dx=player.x-x,dz=player.z-z
  const chatting=t<a.chatUntil
  const rest=t<a.wait
  const delivery=a.role==='courier'
  const {deck}=route
  const lane=deck?.belt
  a.carried=!!(lane&&deck.powered()&&x>lane.start&&x<lane.end)
  a.umbrella=wet&&a.dry&&!delivery&&!route.deck?.indoor
  let pace=a.pace,shift=0
  const ahead=(dx*route.dx+dz*route.dz)*dir
  const across=dz*route.dx-dx*route.dz
  if(ahead>-.2&&ahead<3.13&&abs(across)<r+.625&&abs(player.y-y)<1.75){
    shift=(across>0?-1:1)*(r+.62)
    if(ahead<r+.526)pace=0
  }
  for(const b of data.life.walkers){
    if(a===b||abs(b.x-x)>3||abs(b.z-z)>3||abs(b.y-y)>1.8)continue
    const towards=((b.x-x)*route.dx+(b.z-z)*route.dz)*dir
    const beside=(b.z-z)*route.dx-(b.x-x)*route.dz
    const distance=b.r+r+(a.umbrella?.4:.063)
    if(towards<=0||towards>2.26||abs(beside)>distance)continue
    const opposite=b.dir*dir*(route.dx*b.route.dx+route.dz*b.route.dz)<-.32
    if(opposite)shift=dir*distance*.588
    else if(towards<1.31)pace=min(pace,b.speed)
    if(towards<distance&&abs(beside)<distance*.741)pace=0
  }
  a.ordering=!chatting&&rest&&a.counterYaw!=null
  const aimed=chatting?atan2(dx,-dz):a.ordering?a.counterYaw:a.heading+(rest?a.look*1.82:0)
  const turnBy=turn(a.yaw,aimed)
  a.yaw+=max(-dt*3.88,min(dt*3.88,turnBy))
  if(chatting||rest||abs(turnBy)>1)pace=0
  const speed=a.carried?abs(lane.speed):chatting?0:a.speed+max(-dt*7,min(dt*3,pace-a.speed))
  const at=a.at+dir*speed*dt
  if(deck?.browse&&!chatting&&!rest&&speed>0&&(dir>0?at>=route.len-.055:at<=.055)){
    a.dir=-dir
    a.counterYaw=deck.browse[dir>0?1:0]
    a.heading=route.yaw+(dir>0?PI:0)
    a.wait=t+5.8+(seed%23)*.38
    a.speed=a.stall=0
    return
  }
  if(deck?.next&&(dir>0?at>=route.len-.054:at<=.054)){
    connect(a,deck)
    return
  }
  if(deck?.next)shift=0
  let offset=a.offset+max(-dt*1.42,min(dt*1.42,shift-a.offset))
  let nextX,nextY,nextZ
  for(let i=0;i<2;i++){
    nextX=route.x+route.dx*at-route.dz*offset
    nextZ=route.z+route.dz*at+route.dx*offset
    nextY=pavement(data,nextX,nextZ,route,r)
    if(nextY!==undefined&&abs(nextY-y)<.207&&clearOfVehicles(vehicles,nextX,nextY,nextZ,r))break
    offset=a.offset
    nextY=undefined
  }
  const margin=deck?.next||deck?.browse?0:.26
  const edge=at<margin||at>route.len-margin||nextY===undefined||data.life.reserve(nextX,nextZ)
  let occupied=false
  if(!edge){
    for(const b of data.life.walkers){
      if(a===b||abs(b.y-y)>1.84||abs(b.x-nextX)>2||abs(b.z-nextZ)>2)continue
      const d=.823*(b.r+r)+(a.umbrella||b.umbrella?.162:0)
      if((b.x-nextX)**2+(b.z-nextZ)**2<d*d){occupied=true;break}
    }
  }
  if(!deck?.next&&!chatting&&!rest&&abs(turnBy)<1&&(edge||occupied||pace===0)){
    a.stall+=dt
    if(a.stall>(edge?.165:.631+(seed%7)*.102)){
      a.dir=-dir
      a.counterYaw=null
      a.heading=route.yaw+(dir>0?PI:0)
      a.wait=t+(delivery?.21:.364+abs(a.look)*2.5)
      a.stall=0
    }
  }else a.stall=0
  if(edge||occupied||!a.carried&&(chatting||rest)){a.speed=0;return}
  a.speed=speed
  a.at=at
  a.x=nextX
  a.z=nextZ
  a.y=nextY
  a.offset=offset
  if(!delivery&&!a.carried)a.phase=(a.phase+dt*gait(a.step,speed,0,a.width,true).hz)%1
  if(!delivery&&!deck?.next&&!deck?.browse&&t>a.wait+6&&sin(t*.169+seed)>.9992)a.wait=t+1.24+1.82*abs(a.look)
}

export function pedestrians(data,compact){
  const {walkers}=data.life
  const radius=compact?97:147,limit=compact?86:166
  const active=new Set()
  let ox=Infinity,oz=Infinity,oy=Infinity,previous,period
  function update(t,p,hour,rain){
    const dt=previous===undefined?0:min(.28,max(0,t-previous))
    previous=t
    if(abs(p.y-data.land(p.x,p.z))>147){
      walkers.length=0
      ox=Infinity
      return
    }
    const wet=rain>.174,slot=floor(hour*2)+48*wet
    const vehicles=data.streetVehicles?.()??[]
    const distance=hypot(ox-p.x,oz-p.z),rise=abs(oy-p.y)
    const moved=distance>14||rise>2.75
    const cut=distance>radius*1.5||period!==undefined&&abs(period%48-slot%48)>1
    if(cut||moved||slot!==period){
      ox=p.x
      oz=p.z
      oy=p.y
      period=slot
      active.clear()
      if(cut)walkers.length=0
      let keep=0
      for(const a of walkers){
        const range=hypot(a.x-ox,a.z-oz)
        const {deck}=a.route
        if(deck&&(hour<deck.open||hour>=deck.close))continue
        const reach=deck?.overlook?max(radius,131):radius
        if(range>reach+12||range>16&&a.threshold>turnout(a.route,hour,wet))continue
        a.score=priority(range*range+layerCost(a.y-p.y,deck),deck)
        walkers[keep++]=a
      }
      walkers.length=keep
      if(moved&&keep>limit*.78){
        walkers.sort((a,b)=>a.score-b.score)
        while(walkers.length>limit*.78&&walkers.at(-1).score>29*29)walkers.pop()
      }
      let visitors=0
      for(const a of walkers){
        active.add(a.seed)
        if(a.route.deck?.overlook)visitors++
      }
      for(const point of routes(data,p,radius,hour)){
        if(walkers.length>=limit)break
        if(active.has(point.seed)||!cut&&point.d2<100)continue
        if(point.route.deck?.overlook&&point.d2>46*46&&visitors>=limit*.29)continue
        const person=spawn(data,point,hour,wet,p,vehicles,t)
        if(person){
          walkers.push(person)
          if(point.route.deck?.overlook)visitors++
        }
      }
    }
    for(const a of walkers){
      motion(data,a,t,dt,p,vehicles,wet)
      if(hypot(a.x-p.x,a.z-p.z)<7){
        a.floorAt??=(x,z)=>data.surface(x,z,a.y+.245)
      }else a.floorAt=null
      a.shift=wet?'rain':hour<8?'morning':hour>=19?'evening':'day'
    }
  }
  return {update,limit}
}
