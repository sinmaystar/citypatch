import {gradeClearance} from '../../../src/engine/destruction/asphalt.js'
import {closest,key} from '../../../src/engine/survey/data.js'
import {gait} from '../../../src/models/actors/rig-gait.js'
import {random} from '../../../src/engine/sampling.js'
import {apron,range,circle} from '../geo/roundabout.js'
import {routes,turnout,priority,layerCost} from './footpaths.js'
import {reacting} from './damage.js'
import {figure} from './batch.js'
import {turning} from '../xiaozhai/returns.js'
import {marketTrips} from '../transit/market.js'

const {sin,cos,atan2,hypot,abs,floor,min,max,PI}=Math
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))

function streetClear(data,x,z,r){
  if(data.avenue?.between(x,z)||turning(x,z,r+.18))return false
  if(data.pedestrianHall?.(x,z)?.stairAt(x,z,r+.14))return false
  if(x> -161&&x<35&&abs(z)<98&&(range(x,z)<circle.outer+r+.17||apron(x,z,r+.21)))return false
  for(const f of data.lines.get(key(floor(x/64),floor(z/64)))??[]){
    if(f.type>18&&f.type!==21||f.flags&3||f.arc)continue
    const pad=f.h*.5+r+.31
    if(x>f.right+pad||x<f.left-pad||z<f.top-pad||z>f.bottom+pad)continue
    if(closest(f,x,z,pad*pad))return false
  }
  return true
}

function covers(box,x,z,pad){
  if(box.rotated)return box.rotated.covers(x,z,pad)
  return x>=box.min.x-pad&&x<=box.max.x+pad&&z>=box.min.z-pad&&z<=box.max.z+pad
}

// Space adds the active shelter panels, seats and other fixtures after
// the survey is loaded. Read the same 10 m cells used by foot movement.
function obstructed(data,x,y,z,r){
  const {fixturesAt}=data.life
  if(fixturesAt){
    for(let i=floor((x-r)/10);i<=floor((x+r)/10);i++)
    for(let j=floor((z-r)/10);j<=floor((z+r)/10);j++){
      const cell=fixturesAt(i*65536+j)
      if(!cell)continue
      for(const box of cell){
        if(box.disabled||box.min.y>=y+1.86||(box.roof?box.roof(x,z):box.max.y)<=y+.17)continue
        if(covers(box,x,z,r))return true
      }
    }
  }
  return data.push({x,z},y,r,1.86,.17)
}

function pavement(data,x,z,route,r){
  if(route.deck){
    if(route.deck.canStand&&!route.deck.canStand(x,z,r))return
    const y=route.deck.height?.(x,z)??route.deck.y
    const floor=data.surface(x,z,y+.19)
    if(abs(floor-y)>.17||obstructed(data,x,floor,z,r))return
    return floor
  }
  const wall=route.kind==='parapet'
  if(!wall&&data.destruction?.asphalt?.depression(x,z)>gradeClearance)return
  const ground=data.land(x,z)
  const y=data.surface(x,z,ground+(wall?12.7:.32))
  if(wall?y<ground+8:y<data.water(x,z)+.42||!streetClear(data,x,z,r))return
  if(obstructed(data,x,y,z,r))return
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

function companion(point,a,wet){
  const {route,seed}=point
  if(!route.social||seed%100>=39||a.role==='courier'||a.role==='runner')return
  const rng=random(seed^7383955)
  const width=(rng()>.5?1:-1)*((wet?1.32:.914)+rng()*.241)
  const dx=route.dx,dz=route.dz
  const at=point.at+.51*rng()-.255
  const other={...route,x:route.x-width*dz,z:route.z+width*dx}
  return {route:other,at,x:other.x+at*dx,z:other.z+at*dz,seed:(seed^0xb71ac8)>>>0}
}

function spawn(data,point,hour,wet,player,vehicles,t,others,friend){
  const {route,x,z,at,seed}=point
  const rand=random(seed),kind=route.kind
  const threshold=friend?.threshold??rand()
  if(threshold>turnout(route,hour,wet))return
  const browse=route.deck?.browse
  const role=browse&&!route.deck.spectator?'shopper':occupation(kind,rand()),outfits=clothes[role]
  const style=outfits[floor(rand()*outfits.length)]
  const delivery=role==='courier'
  const r=delivery?.835:.375
  const y=pavement(data,x,z,route,r)
  if(y===undefined||!clearOfVehicles(vehicles,x,y,z,r+.16))return
  if(hypot(player.x-x,player.z-z,player.y-y)<(route.social?2.72:1.46)||data.life.reserve(x,z))return
  for(const a of others){
    if(abs(a.y-y)>=1.8)continue
    const neighbours=route.deck?.turnout&&a.route?.deck?.turnout
    const gap=a===friend?.076:!wet&&(route.social||neighbours)?.144:.488
    if((a.x-x)**2+(a.z-z)**2<(a.r+r+gap)**2)return
  }
  const dir=friend?friend.dir:browse?(at<route.len*.5?1:-1):route.deck?.belt?Math.sign(route.deck.belt.speed):rand()<.5?1:-1
  const heading=route.yaw+(dir<0?PI:0)
  if(pavement(data,x+dir*route.dx*1.17,z+dir*route.dz*1.17,route,r)===undefined)return
  const {height,width}=figure(style,seed)
  const pace=friend?friend.pace:delivery?3.75+rand()*1.9:role==='runner'?2.25+rand()*.87:
    role==='visitor'||role==='shopper'?.755+rand()*.412:1.086+rand()*.529
  const pause=friend?friend.wait>t:route.waiting!=null||!!browse||
    !route.deck?.belt&&!delivery&&role!=='runner'&&rand()<.247
  const counterYaw=browse?.[dir>0?0:1],phase=rand()
  const wait=friend?friend.wait:route.waiting!=null?t+7+rand()*25:
    route.deck?.turnout?t+13+rand()*31:browse?t+3+rand()*8:pause?t+1+rand()*5:0
  const sightseeing=seed%7<3||style===1||style===4
  const tower=!sightseeing?null:route.deck?.subject??
    (kind==='tower'?data.heritage.find(h=>h.id===(x< -223?'drum':'bell')):null)
  const gaze=route.waiting??(tower?atan2(tower.x-x,z-tower.z)+(route.deck?.overlook?PI:0):null)
  return {x,y,z,at,seed,heading,gaze,yaw:counterYaw??(pause?gaze:null)??heading,counterYaw,role,street:route.street,style,height,width,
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

function needsUmbrella(data,a,rain){
  if(!a.dry||a.role==='courier'||a.route.deck?.indoor)return false
  const threshold=.174+.28*(a.seed%73)/73
  if(rain<threshold-(a.umbrella?.064:0))return false
  const {x,y,z}=a
  const cell=data.life.fixturesAt?.(floor(x/10)*65536+floor(z/10))
  if(cell)for(const box of cell){
    if(box.disabled||box.min.y<y+2||box.min.y>y+4.2)continue
    if(covers(box,x,z,0))return false
  }
  return true
}

function motion(data,a,t,dt,player,vehicles,rain,others){
  if(a.responding&&reacting(a,dt)){
    // The blast may have opened the street beneath a stationary actor.
    const revision=data.destruction?.asphalt?.revision
    if(a.responding.groundRevision!==revision){
      a.responding.groundRevision=revision
      a.y=data.surface(a.x,a.z,a.y+.17)
    }
    return
  }
  const {route,x,y,z,r,dir,seed}=a
  const dx=player.x-x,dz=player.z-z
  const chatting=t<a.chatUntil
  const rest=!a.responding&&t<a.wait
  const delivery=a.role==='courier'
  const {deck}=route
  const lane=deck?.belt
  a.carried=!!(lane&&deck.powered()&&x>lane.start&&x<lane.end)
  a.umbrella=needsUmbrella(data,a,rain)
  let pace=deck?.stairs?min(1.027,a.pace):a.responding?3.46+.04*(seed%17):a.pace,shift=0
  const ahead=(dx*route.dx+dz*route.dz)*dir
  const across=dz*route.dx-dx*route.dz
  for(const b of others){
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
  const centre=across+a.offset
  if(ahead>-(r+.5)&&ahead<3.13&&abs(centre)<r+.625&&abs(player.y-y)<1.75){
    shift=centre+(centre>0?-1:1)*(r+.62)
    if(ahead>=0&&ahead<r+.526&&abs(across)<r+.34)pace=0
  }
  a.ordering=!chatting&&rest&&a.counterYaw!=null
  const mate=a.responding||a.partner==null?null:others.find(b=>b.seed===a.partner)
  let facing
  if(mate&&abs(y-mate.y)<.39&&(mate.x-x)**2+(mate.z-z)**2<2.45**2){
    facing=atan2(mate.x-x,z-mate.z)
  }
  const view=((route.kind==='tower'||route.deck?.subject)&&a.gaze!=null)||(a.ordering&&deck?.spectator)
  const photo=(a.style===1||a.style===4)&&!!view&&
    rest&&!chatting&&!a.umbrella&&facing==null
  const aimed=chatting?atan2(dx,-dz):a.ordering?a.counterYaw:
    !rest?a.heading:photo?a.gaze:route.waiting!=null?route.waiting+a.look*.72:
      facing??(a.gaze??a.heading)+a.look*1.82
  const turnBy=turn(a.yaw,aimed)
  a.yaw+=max(-dt*3.88,min(dt*3.88,turnBy))
  a.photo=photo&&abs(turnBy)<.41&&a.wait>t+.23
  a.glance=facing==null?0:max(-.791,min(.791,turn(a.yaw,facing)))
  if(!a.carried&&(rest||chatting)){
    a.speed=a.stall=0
    return
  }
  if(abs(turnBy)>1)pace=0
  const speed=a.carried?abs(lane.speed):a.speed+max(-dt*7,min(dt*3,pace-a.speed))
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
  const playerGap=(nextX-player.x)**2+(nextZ-player.z)**2
  let occupied=!edge&&abs(nextY-player.y)<1.75&&playerGap<(r+.34)**2&&playerGap<dx*dx+dz*dz
  if(!edge&&!occupied){
    for(const b of others){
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
  if(edge||occupied){a.speed=0;return}
  a.speed=speed
  a.at=at
  a.x=nextX
  a.z=nextZ
  a.y=nextY
  a.offset=offset
  if(!delivery&&!a.carried)a.phase=(a.phase+dt*gait(a.step,speed,0,a.width,true).hz)%1
  if(!delivery&&!deck?.next&&!deck?.browse&&t>a.wait+6&&sin(t*.169+seed)>.9992)a.wait=t+1.24+1.82*abs(a.look)
}

// A 6 m cell covers a walker's 3 m anticipation plus the furthest
// travel in one update (a courier at 5.65 m/s for 0.28 s).
function neighbours(){
  const cells=new Map(),pool=[],near=[]
  const keyAt=(x,z)=>floor(x/6)+32768*floor(z/6)
  function clear(){
    for(const list of cells.values()){
      list.length=0
      pool.push(list)
    }
    cells.clear()
  }
  function add(a){
    const key=keyAt(a.x,a.z)
    let list=cells.get(key)
    if(!list)cells.set(key,list=pool.pop()??[])
    list.push(a)
  }
  function around(a){
    near.length=0
    const cell=keyAt(a.x,a.z)
    for(let dz=-32768;dz<=32768;dz+=32768){
      for(let dx=-1;dx<=1;dx++){
        const list=cells.get(cell+dx+dz)
        if(list)near.push(...list)
      }
    }
    return near
  }
  return {clear,add,around}
}

// Spread obstacle and pavement checks over several frames and render the
// motion between tested endpoints. Carry the same stride through a handoff.
function snapshot(a,q){
  q.at=a.at
  q.offset=a.offset
  q.x=a.x
  q.y=a.y
  q.z=a.z
  q.yaw=a.yaw
  q.phase=a.phase
  q.speed=a.speed
}

function walkAhead(data,a,t,p,vehicles,rain,grid){
  if(!a.last){
    a.last={duration:.204}
    snapshot(a,a.last)
    a.umbrella=needsUmbrella(data,a,rain)
    a.next=t+.204*(a.seed%79)/79
  }
  if(t<a.next)return
  const q=a.last
  snapshot(a,q)
  q.duration=.218+.041*(a.seed%31)/31
  a.next=max(t-.107,a.next)+q.duration
  motion(data,a,t,q.duration,p,vehicles,rain,grid.around(a))
}

function interpolate(data,a,t){
  const q=a.last
  if(!q)return a
  const b=a.display??={...a}
  const f=max(0,min(1,1+(t-a.next)/q.duration))
  b.at=q.at+(a.at-q.at)*f
  b.offset=q.offset+(a.offset-q.offset)*f
  b.x=q.x+(a.x-q.x)*f
  b.y=q.y+(a.y-q.y)*f
  b.z=q.z+(a.z-q.z)*f
  // A curb changes support at a specific point along the step.
  if(abs(a.y-q.y)>.024)b.y=data.surface(b.x,b.z,max(a.y,q.y)+.035)
  b.yaw=q.yaw+(a.yaw-q.yaw)*f
  b.speed=q.speed+(a.speed-q.speed)*f
  b.phase=(q.phase+(a.phase-q.phase+1)%1*f)%1
  b.responding=a.responding
  b.dead=a.dead
  b.chatUntil=a.chatUntil
  b.photo=a.photo
  b.glance=a.glance
  b.umbrella=a.umbrella
  return b
}

export function pedestrians(data,compact){
  const {walkers,riders=[],distant=[]}=data.life
  const trips=marketTrips(data,riders,clearOfVehicles)
  const blend=(a,t)=>interpolate(data,a,t)
  const radius=compact?97:147,limit=compact?86:166
  // At 360 px a person at 300 m is about two pixels high. Reserve more
  // of the budget for ground-level interaction than for chasing that edge.
  const extent=compact?324:414,farLimit=compact?356:438
  const active=new Set(),grid=neighbours()
  let ox=Infinity,oz=Infinity,oy=Infinity,previous,period,approach=false,nextSwap=0
  function update(t,p,hour,rain=0,eye){
    const dt=previous===undefined?0:min(.28,max(0,t-previous))
    previous=t
    const riseAbove=p.y-data.land(p.x,p.z)
    if(abs(riseAbove)>147){
      walkers.length=distant.length=0
      trips.leave()
      ox=Infinity
      return
    }
    const wet=rain>.174,slot=floor(hour*2)+48*wet
    const vehicles=data.streetVehicles?.()??[]
    const distance=hypot(ox-p.x,oz-p.z),rise=abs(oy-p.y)
    const moved=distance>14||rise>2.75
    const cut=distance>radius*1.5||period!==undefined&&abs(period%48-slot%48)>1
    grid.clear()
    trips.update(t,dt,p,hour,rain,vehicles,walkers)
    for(const a of riders)grid.add(a)
    if(cut||moved||slot!==period||approach){
      approach=false
      nextSwap=t+.6
      ox=p.x
      oz=p.z
      oy=p.y
      period=slot
      const reach=data.mall.inside(p)||data.pedestrianHall?.(p.x,p.z)?.sealed(p)?0:extent
      const keep=[]
      if(!cut)for(const a of [...walkers,...distant]){
        const {deck}=a.route
        if(deck&&(hour<deck.open||hour>=deck.close))continue
        const range=(a.x-ox)**2+(a.z-oz)**2
        if(range>16**2&&a.threshold>turnout(a.route,hour,wet))continue
        a.score=priority(range+layerCost(a.y-p.y,deck),deck)
        a.range=range
        keep.push(a)
      }
      active.clear()
      walkers.length=distant.length=0
      let visitors=0
      function add(a,near){
        if(near){
          walkers.push(a)
          if(a.route.deck?.overlook)visitors++
          if(a.last)snapshot(blend(a,t),a)
          a.last=a.display=null
        }else distant.push(a)
        grid.add(a)
        active.add(a.seed)
      }
      for(const a of keep.sort((a,b)=>a.score-b.score)){
        const {deck}=a.route
        const nearby=a.range<((deck?.overlook?max(radius,131):radius)+12)**2
        const local=!moved||walkers.length<floor(limit*.78)||a.score<29**2
        if(nearby&&local&&walkers.length<limit)add(a,true)
        else if(reach&&a.route.outdoors&&a.range<(reach+12)**2&&distant.length<farLimit)add(a,false)
      }
      const background=[]
      function recruit(point,friend){
        const a=spawn(data,point,hour,wet,p,vehicles,t,grid.around(point),friend)
        // At the 60° walk FOV an adult fills the frame at about 1.5 m.
        // Only reserve this space on arrival. Turning never removes a walker.
        if(a&&cut&&eye&&eye.y>a.y-.2&&eye.y<a.y+2.24&&
          (a.x-eye.x)**2+(a.z-eye.z)**2<(1.2+a.r)**2)return
        return a
      }
      function place(point,near){
        const list=near?walkers:distant,cap=near?limit:farLimit
        if(list.length>=cap||active.has(point.seed))return
        const person=recruit(point)
        if(!person)return
        if(!cut)person.joined=t
        add(person,near)
        if(list.length>=cap)return
        const pair=companion(point,person,wet)
        if(!pair||active.has(pair.seed))return
        const friend=recruit(pair,person)
        if(friend){
          friend.joined=person.joined
          person.partner=friend.seed
          friend.partner=person.seed
          add(friend,near)
        }
      }
      for(const point of routes(data,p,radius,hour,reach)){
        const clear=point.route.outdoors&&!point.route.deck?32:10
        if(active.has(point.seed)||!cut&&point.d2<clear*clear)continue
        // Keep space for conversations at street level. Visitors across
        // the roundabout still move, using the slower background updates.
        const gallery=point.route.deck?.overlook&&point.d2>46*46&&visitors>=limit*.29
        if(point.near&&!gallery&&walkers.length<limit){
          place(point,true)
        }else if(point.route.outdoors&&point.range>32**2&&point.range<reach**2){
          background.push(point)
        }
      }
      // Preserve long street views even when a parallel road and a covered
      // arcade add many closer candidates on the same block.
      background.sort((a,b)=>a.farScore-b.farScore)
      for(const point of background){
        if(distant.length>=farLimit)break
        place(point,false)
      }
    }else{
      for(const a of walkers)grid.add(a)
      for(const a of distant)grid.add(a)
    }
    for(const a of walkers){
      motion(data,a,t,dt,p,vehicles,rain,grid.around(a))
      if(hypot(a.x-p.x,a.z-p.z)<7){
        a.floorAt??=(x,z)=>data.surface(x,z,a.y+.245)
      }else a.floorAt=null
      a.shift=wet?'rain':hour<8?'morning':hour>=19?'evening':'day'
    }
    for(const a of distant){
      walkAhead(data,a,t,p,vehicles,rain,grid)
      if(t>=nextSwap&&abs(a.y-p.y)<2.6&&(a.x-p.x)**2+(a.z-p.z)**2<14**2)approach=true
    }
  }
  return {update,limit,distant,farLimit,extent,blend,riders,riderLimit:trips.limit}
}
