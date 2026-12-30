import {contains,key} from '../../../src/engine/survey/data.js'

const {ceil,abs,max,min,hypot,atan2}=Math
const ceiling=3.46
const noFloor={push:()=>false,trace:(_o,_d,t)=>t}

export function frame([x,z],[a,b]){
  const len=hypot(a-x,b-z)
  const dx=(a-x)/len,dz=(b-z)/len
  const point=(t,c)=>[x+t*dx-c*dz,z+t*dz+c*dx]
  const along=(u,v)=>(u-x)*dx+(v-z)*dz
  const across=(u,v)=>(v-z)*dx-(u-x)*dz
  const rect=(t1,t2,c1,c2)=>[...point(t1,c1),...point(t2,c1),...point(t2,c2),...point(t1,c2)]
  return {x,z,dx,dz,len,along,across,point,rect,yaw:atan2(dx,-dz)}
}

function flight(data,base,source,lift,lip){
  const {start,end,half,id}=source
  const line=frame(start,end),{along,across,len,point,rect}=line
  const level=(t,u=0)=>{
    const [x,z]=point(t,u)
    return data.grade(x,z)+lift
  }
  const street=level(len)
  const count=2*ceil((street-base)/.325)
  const rise=(street-base)/count
  const landing=1.38
  const depth=(len-landing)/count
  const edge=i=>i*depth+(i>=count/2?landing:0)
  const step=t=>max(0,min(count,ceil(min(len-landing,t<depth*count/2?t:max(depth*count/2,t-landing))/depth)))
  const height=t=>base+step(t)*rise
  const inside=(x,z,pad=0)=>{
    const t=along(x,z)
    return t>=-pad&&t<=len+pad&&abs(across(x,z))<=half+pad
  }

  for(const sign of [-1,1]){
    const outer=(half+lip)*sign
    const rail=data.obstacle(rect(-.15,len,half*sign,outer),base-.1,max(level(0),street)-base+1.197)
    rail.roofY=(x,z)=>level(along(x,z),outer)+1.053
  }
  const back=data.obstacle(rect(-.18,0,-half-lip,half+lip),base,level(0)-base+1.047,ceiling)
  back.platform=true
  return {...line,id,base,street,count,half,depth,rise,height,step,edge,inside,level}
}

function wallsOfHall(data,stairs,base,p){
  const walls=[]
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length]
    if(stairs.some(f=>abs(f.along(...a))<.002&&abs(f.along(...b))<.002&&
      abs(f.across(...a))<f.half+.4&&abs(f.across(...b))<f.half+.4))continue
    const line=frame(a,b)
    const wall=data.obstacle(line.rect(-.025,line.len+.025,-.074,.074),base-.21,ceiling+.29,.138)
    wall.platform=true
    walls.push(line)
  }
  return walls
}

export function hall(data,{boundary,stairs:flights},base,lift,lip=.116){
  const stairs=flights.map(source=>flight(data,base,source,lift(source.id),lip))
  const addr=data.obstacle(boundary.flat(),base,ceiling+.22,ceiling)
  addr.platform=true
  const reach=max(...stairs.map(f=>f.len+f.half))+2
  const nearby=(x,z)=>x>=addr.left-reach&&x<=addr.right+reach&&z>=addr.top-reach&&z<=addr.bottom+reach
  const at=(x,z)=>contains(addr,x,z)
  const stairAt=(x,z,r=0)=>nearby(x,z)&&stairs.find(f=>f.inside(x,z,r))
  const roof=base+ceiling
  const walls=wallsOfHall(data,stairs,base,boundary)
  function surface(x,z,upTo,y){
    if(!nearby(x,z))return y
    const f=stairAt(x,z)
    if(f&&y<roof+4)return f.height(f.along(x,z))
    if(upTo<roof+.24&&at(x,z))return base
    return y
  }
  function inside({x,z,y}){
    return y<roof&&nearby(x,z)&&at(x,z)
  }
  function sealed(eye){
    if(!inside(eye))return false
    // A ray to grade must clear both ends of one stair. Test the
    // widest cone in plan and elevation, allowing for the camera near plane.
    for(const f of stairs){
      const depth=max(0,-f.along(eye.x,eye.z)-.35)
      if(depth*(f.street-roof-.33)>f.len*(roof-eye.y+.42))continue
      if(abs(f.across(eye.x,eye.z))<(f.half+.41)*(1+2*depth/f.len))return false
    }
    return true
  }
  function occluded(x,y,z){
    if(nearby(x,z)){
      const f=stairAt(x,z)
      if(f)return y<f.height(f.along(x,z))
      if(y<roof&&at(x,z))return y<base
    }
    return y<max(data.water(x,z)-.08,data.land(x,z))
  }
  // Original street objects are modelled as solid down to bedrock.
  // Give them a lower cap wherever the surveyed passage runs beneath.
  function foundations(){
    const deck={...noFloor,ceiling:roof}
    const seen=new Set()
    for(let i=Math.floor(addr.left/64);i<=Math.floor(addr.right/64);i++)
    for(let j=Math.floor(addr.top/64);j<=Math.floor(addr.bottom/64);j++){
      for(const f of data.walls.get(key(i,j))??[]){
        if(f.bot>0||f.voidDeck||f.right<addr.left||f.left>addr.right||
          f.bottom<addr.top||f.top>addr.bottom||seen.has(f))continue
        seen.add(f)
        if(data.base(f)>roof)f.voidDeck=deck
      }
    }
  }
  return {surface,stairs,stairAt,inside,sealed,occluded,foundations,walls,base,roof,boundary,nearby,at,
    reserve:(x,z)=>!!stairAt(x,z,1.79)}
}

export function footpaths(tracks,base){
  return tracks.filter(f=>f.len>14).flatMap(f=>[-1.05,1.22].map(offset=>({
    from:f.point(.7,offset),to:f.point(f.len-.7,offset),y:base,
    open:6,close:23.5,kind:'centre',spacing:offset>0?8.75:10.23,indoor:true,seed:4
  })))
}
