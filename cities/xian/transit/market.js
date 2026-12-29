import signs from '../quarter/west/signs.json' with {type:'json'}
import {random,spotSeed} from '../../../src/engine/sampling.js'

const {abs,atan2,cos,hypot,max,min,PI,sin}=Math
const clamp=(n,a,b)=>max(a,min(b,n))

export function marketLane(f){
  return f.type===17&&f.name===signs.street&&!(f.flags&3)
}

// Both directions follow the surveyed centre. Leave room before the
// junctions to turn at walking speed, clear of the parked tricycles.
function circuit(f){
  const p=f.pts,r=1.657
  const north=p[1]+12,south=p.at(-1)-18
  const straight=south-north,half=straight+PI*r,length=half*2
  function centre(z){
    let j=2
    while(j+3<p.length&&z>p[j+1])j+=2
    return p[j-2]+(p[j]-p[j-2])*(z-p[j-1])/(p[j+1]-p[j-1])
  }
  function point(out,s,lateral){
    s=(s+length)%length
    const sign=s<half?1:-1
    if(sign===-1)s-=half
    const turn=s>=straight
    const angle=turn?(s-straight)/r:0
    const z=sign===1?south-min(s,straight):north+min(s,straight)
    out.z=z-sign*(r+lateral)*sin(angle)
    out.x=centre(z)+sign*(r+lateral)*cos(angle)
    out.yaw=(sign===1?0:-PI)-angle
    if(!turn){
      const dx=centre(z-1.37)-centre(z+1.37)
      out.yaw+=atan2(dx,2.74)*min(1,s*.5,(straight-s)*.5)
    }
    return out
  }
  function bend(s){
    const t=(s+half)%half
    return clamp(min(t,straight-t)/6,0,1)
  }
  return {length,north,south,bend,point}
}

function riders(track,rng,capacity){
  const gap=track.length/capacity
  const riders=[]
  for(let i=0;i<capacity;i++){
    const seed=spotSeed(917+i*7,287)
    const s=gap*(i+.114+rng()*.732)
    const parcel=seed%5===1,style=23
    const pace=(parcel?4.08:3.12)+rng()*1.5
    const rider=track.point({
      s,seed,pace,style,speed:0,personal:!parcel,phase:0,active:false,priority:rng(),
      role:'courier',r:.837,street:signs.street,dir:1,route:{},offset:0,bank:0
    },s,0)
    riders.push(rider)
  }
  return riders
}

function demand(hour,rain){
  const early=clamp((hour-5)/2,0,1),closing=clamp((23.7-hour)/2,0,1)
  const lunch=clamp(1-Math.abs(hour-12)/3,0,1)
  return (.159+.655*early*closing+.186*lunch)*(1-.281*rain)
}

const none=()=>{}
export function marketTrips(data,show,clear){
  const lane=data.ways?.find(marketLane)
  if(!lane||!show)return {limit:0,update:none,leave:none}
  const track=circuit(lane),limit=58
  const fleet=riders(track,random(531782),limit)
  const centre=(lane.left+lane.right)/2
  const proposal={},front={},rear={}
  const height=({x,z})=>data.roadY(lane,x,z)+.01
  let away=true
  function locate(a){
    const {point}=track
    point(a,a.s,a.offset)
    const f=height(point(front,a.s+.583,a.offset)),b=height(point(rear,a.s-.536,a.offset))
    a.y=.479*f+.521*b
    a.pitch=atan2(f-b,1.119)
    a.route.dx=sin(a.yaw)
    a.route.dz=-cos(a.yaw)
    a.bank=.103*(1-track.bend(a.s))*clamp(a.speed*.714,0,1)
  }
  function advance(a,p,dt,vehicles,other,rain){
    const {s,x,z,y,offset,route:{dx,dz}}=a
    const turn=track.bend(s)
    let speed=(1.27+turn*(a.pace-1.27))*(1-.18*rain)
    const lead=(p.x-x)*dx+(p.z-z)*dz
    const across=(p.z-z)*dx-(p.x-x)*dz
    let shift=0
    const fromPath=across+offset
    if(abs(y-p.y)<1.76&&lead> -3.12&&lead<9&&abs(fromPath)<1.38){
      const side=fromPath>.034?-1:1
      const room=clamp(1.316+side*fromPath,0,1.335)
      shift=side*room*turn*clamp((9-lead)/4.16,0,1)*clamp((lead+3.12)/1.58,0,1)
      if(lead>=0&&abs(across)<1.226)speed=min(speed,max(0,lead-1.375))
    }
    // The front wheel stays outside the preceding rider's footprint
    // even when traffic at a market entrance stops the entire line.
    for(const b of show){
      if(b===a)continue
      const gap=(b.s-s+track.length)%track.length
      speed=min(speed,max(0,(gap-2.17)*1.52))
    }
    const next=offset+clamp(shift-offset,-1.21*dt,1.21*dt)
    const v=clamp(speed,a.speed-4.23*dt,a.speed+1.61*dt)
    const to=(s+dt*v)%track.length
    track.point(proposal,to,next)
    const close=(b,pad)=>abs(b.y-y)<1.74&&(b.x-proposal.x)**2+(b.z-proposal.z)**2<pad*pad
    const free=(!close(p,1.21)||hypot(p.x-x,p.z-z)<hypot(p.x-proposal.x,p.z-proposal.z))&&
      clear(vehicles,proposal.x,y,proposal.z,a.r)&&!other.some(b=>close(b,a.r+b.r))&&
      !show.some(b=>b!==a&&close(b,1.795))
    if(!free){
      a.speed=0
      return
    }
    a.s=to
    a.speed=v
    a.offset=next
    locate(a)
  }
  function leave(){
    away=true
    show.length=0
  }
  function update(t,dt,p,hour,rain,vehicles,walkers){
    if(abs(p.x-centre)>456||p.z<track.north-456||p.z>track.south+456||abs(p.y-data.land(p.x,p.z))>147){
      return leave()
    }
    const density=demand(hour,rain)
    show.length=0
    for(const a of fleet){
      if(away||a.priority>=density&&(abs(p.x-a.x)>136||abs(p.z-a.z)>136))a.active=false
      if(a.active)show.push(a)
    }
    // A resting bike keeps its last place on the circuit. Reserve moving
    // traffic first in case the gap has filled up since its last shift.
    for(const a of fleet){
      if(a.active||a.priority>=density||!away&&abs(p.x-a.x)<=136&&abs(p.z-a.z)<=136)continue
      a.offset=0
      locate(a)
      if(hypot(p.x-a.x,p.z-a.z)<1.86||!clear(vehicles,a.x,a.y,a.z,a.r))continue
      if(show.some(b=>hypot(a.x-b.x,a.z-b.z)<2.48))continue
      if(walkers.some(b=>abs(b.y-a.y)<1.74&&hypot(a.x-b.x,a.z-b.z)<a.r+b.r))continue
      a.active=true
      a.speed=track.bend(a.s)*a.pace
      a.joined=away?undefined:t
      show.push(a)
    }
    away=false
    for(const a of show)advance(a,p,dt,vehicles,walkers,rain)
  }
  return {update,limit,leave}
}
