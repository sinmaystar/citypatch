import {junctionTraffic,stopAt} from './junctions.js'
import {fleetDamage} from '../../src/gameplay/driving/damage.js'
import {random} from '../../src/engine/sampling.js'
import {distance2,locate,nearest,roadGraph,sample} from './lanes.js'
import {ceiling,radius,stalled,vehicle} from './vehicles.js'

const {abs,min,max,sqrt,sin,cos,atan2}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
// The fastest electric rider (1.1 times nominal) stays below 15 km/h.
const limit=v=>v.kind==='scooter'?3.78:v.f.ring?8:v.f.type===16?19:v.kind==='bus'?11:v.f.type===17?13:8
const bin=(x,z)=>Math.floor(x/32)+4096*Math.floor(z/32)

function obstacle(position,width,length,height,yaw=0,speed=0){
  const fx=sin(yaw),fz=-cos(yaw)
  return {p:position,width,length,height,fx,fz,rx:-fz,rz:fx,speed}
}

// Separating axes give the direction to push an intruding player, including
// at oblique contacts with the front or rear corner of a long bus.
export function overlap(a,b,pad=0){
  const x=a.p.x-b.p.x,z=a.p.z-b.p.z
  if(abs(x)>14||abs(z)>14||a.p.y>b.p.y+b.height-.06||b.p.y>a.p.y+a.height-.06)return
  let depth=Infinity,dx,dz
  for(const v of [a,b]){
    const w=v===a?b:a
    const along=abs(v.fx*w.fx+v.fz*w.fz),cross=abs(v.fx*w.rx+v.fz*w.rz)
    const u=x*v.fx+z*v.fz,r=x*v.rx+z*v.rz
    const d=(v.length+w.length*along+w.width*cross)*.5+pad-abs(u)
    const e=(v.width+w.width*along+w.length*cross)*.5+pad-abs(r)
    if(d<=0||e<=0)return
    if(d<depth){depth=d;dx=u<0?-v.fx:v.fx;dz=u<0?-v.fz:v.fz}
    if(e<depth){depth=e;dx=r<0?-v.rx:v.rx;dz=r<0?-v.rz:v.rz}
  }
  return {depth,dx,dz}
}

const stride=v=>v.kind==='bus'?4:2.55

function lookAhead(map,v){
  const n=stride(v)
  const trace=v.trace??=[]
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  v.joining=false
  for(let i=0;i<10;i++){
    const q=trace[i]??={}
    sample(v.path,v.s+n*i,v.i,q)
    x0=min(x0,q.x);x1=max(x1,q.x);z0=min(z0,q.z);z1=max(z1,q.z)
    if(!v.f.ring&&q.f.ring&&i*n<23)v.joining=true
  }
  v.x0=x0;v.x1=x1;v.z0=z0;v.z1=z1
  v.roadStop=Infinity
  const blocked=map.laneBlocked,pad=(v.length+v.width)*.5
  if(!blocked||map.laneHazards&&!map.laneHazards(x0-pad,z0-pad,x1+pad,z1+pad))return
  // Slow down using the lane already sampled for crossing traffic. Keep a
  // station on the route so the stop stays fixed between driver reactions.
  for(let i=0;i<trace.length-1;i++){
    const q=trace[i],r=trace[i+1],dx=r.x-q.x,dz=r.z-q.z
    const d=Math.hypot(dx,dz)||1
    q.fx=dx/d;q.fz=dz/d
    q.y=map.roadY(q.f,q.x,q.z)
    if(blocked(q.f,q,v.width,v.length,v.height)){
      v.roadStop=v.s+n*max(0,i-1)
      break
    }
  }
}

function separation(v,b){
  const x=b.p.x-v.p.x,z=b.p.z-v.p.z
  const d=x*v.fx+z*v.fz,u=x*v.rx+z*v.rz
  const c=b.fx*v.fx+b.fz*v.fz,s=b.fx*v.rx+b.fz*v.rz
  const merging=v.joining&&b.f?.ring&&c>.25
  // The lead driver has to clear the merge, even if the rear axle
  // hasn't yet crossed from an approach lane onto the ring.
  if(b.id&&c>.7){
    const lead=x*(b.fx+v.fx)+z*(b.fz+v.fz)
    if(abs(lead)<.4?b.id>v.id:lead<0)return Infinity
  }
  if(!merging&&d<0&&(!b.id||c>.45||abs(s)<.3))return Infinity
  const gap=d-.5*(v.length+b.length*abs(c)+b.width*abs(s))
  const room=(v.width+b.width*abs(c)+b.length*abs(s))*.5
  if(d>0&&(!b.id||c>.88||abs(u)<1.6)&&abs(u)<room+1.2){
    const ahead=sample(v.path,v.s+d,v.i,v.ahead)
    const across=(b.p.x-ahead.x)*v.rx+(b.p.z-ahead.z)*v.rz
    if(abs(across)<room+.12){
      const pace=max(0,c*b.speed)
      return min(sqrt(max(0,pace*pace+6*(gap-1.9))),max(0,(gap-1.12)*.89+pace*.52))
    }
  }
  if(v.crossing?.entered&&b.crossing&&!b.crossing.entered&&abs(c)<.7)return Infinity
  if(!b.id||abs(u)>25||!merging&&c>.98&&abs(v.bend)<.04&&abs(b.bend)<.04)return Infinity
  const touch=(v.width+b.width)*.5+.77
  if(v.x0>b.x1+touch||b.x0>v.x1+touch||v.z0>b.z1+touch||b.z0>v.z1+touch)return Infinity
  const n=stride(v),m=stride(b)
  // Pick the same conflict point for both drivers, even on a curved
  // approach. Compare the distances of both front bumpers to that point.
  let priority=Infinity,ours,other
  for(let i=0;i<v.trace.length;i++){
    for(let j=0;j<b.trace.length;j++){
      const reach=i*n+j*m
      if(reach>=priority)break
      const d=distance2(v.trace[i],b.trace[j])
      if(d>touch*touch)continue
      const score=reach+d*.35
      if(score>=priority)continue
      priority=score;ours=i*n-v.length*.5;other=j*m-b.length*.5
    }
  }
  if(!Number.isFinite(priority)||other>8&&b.speed<.2)return Infinity
  if(merging&&ours>0&&other<ours+1.8*b.speed+3){
    return sqrt(max(0,4.8*(ours-4.1)))
  }
  const defer=abs(ours-other)<2.5?
    (v.f.ring!==b.f.ring?b.f.ring:b.id<v.id):ours>other
  return defer?sqrt(max(0,5*(ours-2.1))):Infinity
}

function onCourse(v,x,z,width){
  const s=(x-v.p.x)*v.fx+(z-v.p.z)*v.fz
  const a=sample(v.path,v.s+s,v.i,v.ahead)
  return (a.x-x)**2+(a.z-z)**2<=width*width
}

// A vehicle turning into this lane can sweep a trailer or a flank
// across the following bumper. Leave braking room before the taper.
function follow(v,b){
  const pace=separation(v,b)
  if(!b.id||pace<=.2)return pace
  const x=b.p.x-v.p.x,z=b.p.z-v.p.z
  if(abs(x)>18||abs(z)>18)return pace
  const c=b.fx*v.fx+b.fz*v.fz
  if(c<.32||c>.995&&abs(v.bend)<.02&&abs(b.bend)<.02)return pace
  const ahead=x*(b.fx+v.fx)+z*(b.fz+v.fz)
  if(abs(ahead)<.4?b.id>v.id:ahead<0)return pace
  const reach=v.length/2+b.length/2
  const width=(v.width+b.width)*.5+.39
  const d=x*v.fx+z*v.fz
  if(d<.21||d>reach+10)return pace
  // At a roundabout exit two lane centres can stay parallel while
  // the coach's rear corner moves into the inside lane. Project the
  // tail along each upcoming heading before the car draws alongside.
  const exiting=b.kind==='bus'&&b.f.ring&&!b.trace[4].f.ring
  const tail=exiting?b.length/(2*stride(b)):0
  for(let j=0;j<4;j++){
    const q=b.trace[j],r=b.trace[j+1]
    if(onCourse(v,q.x,q.z,width)||
      tail&&onCourse(v,q.x+(q.x-r.x)*tail,q.z+(q.z-r.z)*tail,width)){
      return min(pace,sqrt(max(0,5.5*(d-reach-1.88)+b.speed*b.speed*c*c)))
    }
  }
  return pace
}

function desired(map,v,time){
  const ahead=sample(v.path,v.s+max(8,v.speed*1.1),v.i,v.ahead)
  const x=ahead.x-v.p.x,z=ahead.z-v.p.z
  v.bend=atan2(x*v.rx+z*v.rz,x*v.fx+z*v.fz)
  v.steer=clamp(v.bend*.74,-.47,.47)
  let target=limit(v)*v.scale/(1+abs(v.bend)*1.83)
  if(v.joining)target=min(target,6.4)
  const stop=v.next?.s??v.end??Infinity
  let gap=stop-v.s
  v.red=(v.roadStop??Infinity)-v.s
  for(let i=v.i+1;i<v.path.length;i++){
    const q=v.path[i]
    if(q.s-v.s>90)break
    if(!q.signal)continue
    const d=q.s-v.s-v.length*.5-q.signal.stop
    if(d>52)break
    if(d<-.12)continue
    if(v.crossing?.yield&&v.crossing.light===q.signal||stopAt(map,q.signal,time,d,v.speed))v.red=min(v.red,d)
  }
  gap=min(gap,v.red)
  if(v.hold>0||v.depart>0)return 0
  target=min(target,sqrt(max(0,(v.kind==='bus'?4.6:6.4)*gap)),max(0,gap*1.8))
  return target
}

export function traffic(ctx,map,lines,capacity,skin){
  const graph=roadGraph(map),rng=random(68157)
  const reserve=map.junction&&junctionTraffic(map)
  const traffic=[],bins=new Map(),close=[]
  const damage=ctx.physics.damage&&fleetDamage(ctx,visit=>traffic.forEach(visit),skin)
  let serial=0,origin,refresh=0,lastImpact=-1,roadRevision=map.roadRevision
  const bodies=(x,z,r)=>traffic.filter(v=>distance2(v.p,{x,z})<r*r).map(v=>{
    const {id,kind,p,yaw,speed,width,length,height,model:m}=v
    return {type:'vehicle',waterborne:false,id,kind,position:{x:p.x,y:p.y,z:p.z},yaw,speed,width,length,height,
      damage:v.damage?.phase,beam:stalled(v)?undefined:[-m.headZ,m.headX,m.headY,v.kind==='bus'?2.45:1.97]}
  })

  function obstructed(v){
    // A wall parapet may project over an open arch. Match its vertical
    // interval to the coach, just as for a car on a crossing bridge.
    const {x,y,z}=v.p
    if(map.laneBlocked?.(v.f,{x,y,z,fx:v.fx,fz:v.fz},v.width,v.length,v.height))return true
    const wall=ctx.terrain.inside(x,z)
    return wall&&wall.base<y+v.height&&wall.base+wall.h>y+.13
  }

  function clear(v,others,margin=9){
    if(obstructed(v))return false
    for(const b of others){
      if(abs(v.p.y-b.p.y)>2.3)continue
      const x=b.p.x-v.p.x,z=b.p.z-v.p.z
      if(abs(x)>20||abs(z)>20)continue
      if(overlap(v,b,.42))return false
      if(abs(x*v.rx+z*v.rz)<(v.width+b.width)*.5+.38&&
        abs(x*v.fx+z*v.fz)<(v.length+b.length)*.5+margin)return false
    }
    return true
  }

  function coach(line,s,others){
    const v=vehicle(++serial,rng,line)
    v.s=s;v.next=line.stops.find(stop=>stop.s>=s)
    v.end=line.path.at(-1).s-6
    locate(map,v)
    if(!clear(v,traffic)||!clear(v,others))return
    v.speed=min(8,desired(map,v,ctx.time))
    traffic.push(v)
    return v
  }

  function dispatch(line,stop){
    const inbound=traffic.filter(v=>v.line===line&&!stalled(v)&&(v.served===stop&&v.depart>.5||v.next===stop))
      .sort((a,b)=>b.s-a.s)
    if(inbound[0]?.s>=stop.s-70)return inbound[0]
    const others=obstacles(ctx.player)
    for(const offset of [47,33,62,78,20,8]){
      if(stop.s>offset){
        const bus=coach(line,stop.s-offset,others)
        if(bus)return bus
      }
    }
    return inbound[0]
  }

  function obstacles(p,riding){
    const list=[]
    for(const b of ctx.vehicles.nearby(p.x,p.z,350)){
      if(!b.waterborne)list.push(obstacle(b.position,b.width,b.length,b.height,b.yaw,b.speed))
    }
    if(!riding&&!p.seated)list.push(obstacle(p,.75,.75,1.75))
    for(const q of ctx.physics.bystanders(p.x,p.z,130))list.push(obstacle(q,.63,.63,1.76))
    return list
  }

  function replenish(p,reset,others,altitude,demand){
    for(const line of lines){
      const q=nearest(line.path,p)
      if(q.d>270)continue
      const s=clamp(q.s+(reset?line===lines[0]?56:-130:-260),12,line.path.at(-1).s-25)
      if(!reset&&distance2(sample(line.path,s),p)<136**2)continue
      const stop=reset&&line.stops.find(o=>distance2(o.site,p)<o.site.radius**2&&abs(o.site.y-p.y)<1.4)
      if(stop){
        const v=coach(line,stop.s,others)
        if(v){dock(v,stop);v.depart=12;v.doors=1}
      }else if(!traffic.some(v=>v.line===line&&!stalled(v)&&abs(v.s-s)<412))coach(line,s,others)
    }
    const target=Math.ceil(capacity*(demand?.volume??1))
    if(traffic.length>=target)return
    const seeds=graph.seeds(p,radius-48,rng,altitude,demand)
    for(const seed of seeds){
      if(traffic.length>=target)break
      if(seed.d<(reset?9:147))continue
      const kerb=seed.rank===0&&!seed.leg.f.bridge&&seed.rate?.kerb
      const v=vehicle(++serial,rng,null,kerb)
      if(!graph.start(v,seed,rng)||v.end!=null)continue
      locate(map,v,seed.d>140)
      // Loading a red approach with the front bumper beyond the line
      // would commit that driver to crossing against moving traffic.
      if(map.junction?.(v.p.x,v.p.z,v.length*.5)&&
        (v.f.type===18||map.signalPhase(v.p.x,v.p.z,v.yaw,ctx.time)!=='green'))continue
      if(!clear(v,traffic,seed.rate?.gap)||!clear(v,others))continue
      v.speed=min(desired(map,v,ctx.time),limit(v)*(.45+rng()*.41))
      if(!reset)v.born=ctx.time
      traffic.push(v)
    }
  }

  function dock(v,stop){
    v.s=stop.s;v.served=stop
    v.next=v.line.stops[v.line.stops.indexOf(stop)+1]
    v.speed=0;v.depart=5.6;v.brake=true;v.doorSound=true
    locate(map,v)
  }

  function stop(v){
    v.speed=v.reverse=v.depart=0
    v.brake=v.doorSound=false
    v.crossing=v.served=null
  }

  function advance(v,dt){
    if(stalled(v)){v.wait+=dt;return}
    v.depart=max(0,v.depart-dt);v.hold=max(0,v.hold-dt)
    if(v.line){
      v.doors=clamp(v.doors+(v.depart>.65?1:-1)*dt*1.8,0,1)
      if(v.depart<=0)v.served=null
    }else graph.extend(v,rng)
    const reach=v.scan?32:13
    const x0=Math.floor((v.p.x-reach)/32),x1=Math.floor((v.p.x+reach)/32)
    const z0=Math.floor((v.p.z-reach)/32),z1=Math.floor((v.p.z+reach)/32)
    let target=desired(map,v,ctx.time)
    if(v.scan)v.pace=Infinity
    close.length=0
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const row=bins.get(i+4096*j)
      if(!row)continue
      for(const b of row)if(b!==v){
        const x=b.p.x-v.p.x,z=b.p.z-v.p.z
        if(abs(x)>32||abs(z)>32)continue
        if(x*x+z*z<13**2)close.push(b)
        if(!v.scan||abs(v.p.y-b.p.y)>2.15)continue
        const safe=follow(v,b)
        // On a shallow turn a coach's rear corner can sweep across
        // a car running alongside. The car must pull forward even
        // though it sees the coach's front bumper ahead of its own.
        const beside=b.pinned===v.id&&ctx.time-b.pinnedAt<.75&&abs(x*v.rx+z*v.rz)>(v.width+b.width)*.4
        const creep=b.id&&v.wait>2.6&&b.wait>1.1&&b.speed<.3&&
          (beside||abs(v.fx*b.fz-v.fz*b.fx)>.25)
        v.pace=min(v.pace,creep?max(safe,.78):safe)
      }
    }
    const {power=1,grip=1}=v.damage??{}
    target=min(v.pace,target*power)
    const prev=v.s
    const speed=v.speed+clamp(target-v.speed,-dt*grip*(v.kind==='bus'?4:6),dt*power*(v.kind==='bus'?1.89:2.87))
    v.brake=target<v.speed-.3||speed<.25
    v.speed=max(0,speed)
    const gap=min(v.red,(v.next?.s??v.end??Infinity)-v.s)
    if(v.reverse>0){
      v.reverse=max(0,v.reverse-dt)
      v.speed=0
      v.s=max(v.path[0].s,v.s-dt*.95)
    }else v.s+=min(max(0,gap),v.speed*dt)
    if(v.s!==prev){
      locate(map,v,v.distant)
      let conflict,normal
      for(const b of close){
        normal=overlap(v,b,.08)
        if(normal){conflict=b;break}
      }
      if(conflict||obstructed(v)){
        // A trailer corner sweeping across a taper can pin two stopped
        // vehicles. Let the rear driver open the gap at walking speed.
        if(conflict?.id){
          v.pinned=conflict.id;v.pinnedAt=ctx.time
          // Ignore the clearance margin and parallel motion through a merge.
          if(damage&&normal.depth>.08){
            const b=conflict,{dx,dz}=normal
            const impact=b.speed*(dx*b.fx+dz*b.fz)-v.speed*(dx*v.fx+dz*v.fz)
            damage.crash(v,impact)
            damage.crash(b,impact)
          }
        }
        if(conflict?.id&&v.wait>1&&conflict.wait>1){
          const x=conflict.p.x-v.p.x,z=conflict.p.z-v.p.z
          const rear=x*v.fx+z*v.fz>0?v:conflict
          const sign=rear===v?1:-1
          // Beside a turning bus the way out can be forwards. Backing
          // into its tail would keep both drivers pinned indefinitely.
          // A coach can foul the side of the adjacent car with its
          // rear overhang. Back past that corner even when the side
          // is almost exactly parallel to the retreating lane.
          const tail=rear!==v&&(v.kind==='bus'||v.f.ring&&rear.wait>4)
          if(!stalled(rear)&&!rear.served&&rear.hold<=0&&(normal.dx*rear.fx+normal.dz*rear.fz)*sign<(tail?.018:-.08)){
            rear.reverse=tail?2.6:1.55
            rear.hold=rear.reverse+(tail?.9:.85)
          }
        }
        v.s=prev;v.speed=0;v.brake=true
        locate(map,v,v.distant)
      }
    }
    if(v.next&&v.next.s-v.s<.08)dock(v,v.next)
    v.wait=v.speed<.9?v.wait+dt:0
    v.spin=(v.spin+(v.s-prev)/v.model.radius)%(Math.PI*2)
  }

  function step(dt,rider){
    const p=ctx.player,others=obstacles(p,rider)
    if(roadRevision!==map.roadRevision){
      roadRevision=map.roadRevision
      for(const v of traffic)locate(map,v,v.distant)
    }
    const reset=!origin||distance2(origin,p)>360**2
    bins.clear()
    close.length=0
    if(reset||refresh<=0||distance2(origin,p)>64**2||abs(p.y-origin.y)>96){
      origin={x:p.x,y:p.y,z:p.z};refresh=2.6
      const altitude=p.y-ctx.terrain.land(p.x,p.z)
      if(altitude>ceiling&&!rider){
        traffic.length=0
        damage?.step(0)
        return
      }
      const demand=map.demand?.()
      for(let i=traffic.length-1;i>=0;i--){
        const v=traffic[i],d=distance2(v.p,p)
        if(v===rider)continue
        if(d>radius**2)traffic.splice(i,1)
        // A normal red lasts 19 s. Allow another phase for a long
        // queue before retiring stranded cars out of walking range.
        else if(v.retiring==null&&d>180**2){
          // Keep arrivals coming on the busiest approaches without
          // raising the vehicle cap. Only fade distant outbound traffic.
          const range=!v.line&&altitude<120&&demand?.road(v.f)?.recycle
          const outbound=(v.p.x-p.x)*v.fx+(v.p.z-p.z)*v.fz
          if(v.wait>42||range&&d>range*range&&outbound>range*.5)v.retiring=ctx.time
        }
      }
      replenish(p,reset||!traffic.length,others,altitude,demand)
    }
    refresh-=dt
    for(let i=traffic.length-1;i>=0;i--){
      const v=traffic[i]
      if(v.retiring==null)continue
      if(v===rider||distance2(v.p,p)<134**2)v.retiring=null
      else if(ctx.time-v.retiring>.7)traffic.splice(i,1)
    }
    for(const list of [traffic,others])for(const v of list){
      const k=bin(v.p.x,v.p.z)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(v)
    }
    // Only the driver's prediction of other traffic is staggered.
    // Every step still checks lights, walls and moving body contacts.
    for(const v of traffic){
      if(stalled(v))stop(v)
      const d=distance2(v.p,p)+(v.p.y-p.y)**2
      v.distant=!v.line&&d>140**2
      v.scan=!v.trace||!!v.line||d<34**2||v.reaction<=0
      if(v.scan){
        if(v.trace)v.reaction=v.distant?.164:.082
        lookAhead(map,v)
      }
      v.reaction-=dt
    }
    reserve?.(traffic,ctx.time)
    for(const v of traffic)advance(v,dt)
    damage?.step(dt)
    // A secondary blast can ignite a neighbour that already advanced this frame.
    for(const v of traffic)if(stalled(v))stop(v)
  }

  function contact(body){
    if(body.waterborne)return
    const foot=body.type==='pedestrian'
    const p={...body.position}
    const player=obstacle(p,body.width,body.length,body.height,body.yaw,body.speed)
    let hit=0,touched=false
    for(const v of traffic){
      const q=overlap(player,v,.055)
      if(!q)continue
      v.hold=.7
      const force=v.speed*(q.dx*v.fx+q.dz*v.fz)-body.speed*(q.dx*player.fx+q.dz*player.fz)
      v.speed=0
      if(!foot)damage?.crash(v,force,p)
      hit=max(hit,force)
      const position={x:p.x+q.dx*q.depth,y:p.y,z:p.z+q.dz*q.depth}
      const blocked=foot?ctx.terrain.inside(position.x,position.z):ctx.physics.hullBlocked({...body,position})
      if(!blocked)Object.assign(p,position)
      touched=true
    }
    if(!touched)return
    if(!foot&&hit>2.6&&ctx.time-lastImpact>.45){
      ctx.sound('hit')
      lastImpact=ctx.time
    }
    return {position:p,speed:foot?body.speed:body.speed*.12,hit,shake:ctx.reducedMotion?0:min(.19,hit*.018)}
  }
  function reset(keep){
    traffic.length=0
    bins.clear()
    close.length=0
    if(keep)traffic.push(keep)
    damage?.step(0)
    origin=null
  }

  return {vehicles:traffic,dispatch,dock,step,reset,contact,bodies,dispose(){damage?.dispose()}}
}
