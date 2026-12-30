import survey from '../geo/passage.json' with {type:'json'}
import {contains,key} from '../../../src/engine/survey/data.js'

const {ceil,abs,max,min,hypot,atan2}=Math
const addr={pts:survey.boundary.flat(),left:-180,right:42,top:-115,bottom:92}
const nearby=(x,z)=>x>=-181&&x<=46&&z>=-118&&z<=106
const at=(x,z)=>contains(addr,x,z)
const ceiling=3.46,lip=.116
const noFloor={push:()=>false,trace:(_o,_d,t)=>t}

function frame([x,z],[a,b]){
  const len=hypot(a-x,b-z)
  const dx=(a-x)/len,dz=(b-z)/len
  const point=(t,c)=>[x+t*dx-c*dz,z+t*dz+c*dx]
  const along=(u,v)=>(u-x)*dx+(v-z)*dz
  const across=(u,v)=>(v-z)*dx-(u-x)*dz
  const rect=(t1,t2,c1,c2)=>[...point(t1,c1),...point(t2,c1),...point(t2,c2),...point(t1,c2)]
  return {x,z,dx,dz,len,along,across,point,rect,yaw:atan2(dx,-dz)}
}

function flight(data,base,source){
  const {start,end,half,id}=source
  const line=frame(start,end),{along,across,len,point,rect}=line
  const level=(t,u=0)=>{
    const [x,z]=point(t,u)
    return data.grade(x,z)+(id==='tower'?.158:id==='west'?.133:.041)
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

const profile=[1.086,1.149,1.309,1.528,1.861,2.24,2.584,2.877,3.089,3.21,
  3.28,3.31,3.33,3.34,3.34,3.34,3.34,3.34,3.34]

function shelter(data,f){
  const {len,half,level}=f
  const span=half+.084
  const ribs=profile.map((height,i)=>{
    const t=len*i/(profile.length-1)
    return {t,y:level(t)+height}
  })
  const camber=c=>.103*(1-(c/span)**2)
  const sections=[]
  for(let i=1;i<ribs.length;i++){
    const a=ribs[i-1],b=ribs[i]
    const base=min(a.y,b.y)-.14,height=max(a.y,b.y)-base+.145
    const cap=data.obstacle(f.rect(a.t,b.t,-span,span),base,height,.047)
    cap.platform=true
    cap.roofY=(x,z)=>a.y+(b.y-a.y)*(f.along(x,z)-a.t)/(b.t-a.t)+camber(f.across(x,z))+.037
    for(const side of [-1,1]){
      const low=level(a.t)+.96
      const post=data.obstacle(f.rect(a.t,b.t,side*half,side*(span+.044)),low,base+height-low)
      post.roofY=(x,z)=>cap.roofY(x,z)
    }
    sections.push({a,b,i})
  }
  data.obstacle(f.rect(len-.09,len+.09,-half,half),f.street,3.369,2.593)
  return {sections,ribs,camber,span}
}

function wallsOfHall(data,stairs,base){
  const walls=[],p=survey.boundary
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length]
    if(stairs.some(f=>abs(f.along(...a))<.002&&abs(f.along(...b))<.002&&
      abs(f.across(...a))<f.half+.4&&abs(f.across(...b))<f.half+.4))continue
    const line=frame(a,b)
    const wall=data.obstacle(line.rect(-.025,line.len+.025,-.074,.074),base-.21,ceiling+.29,.138)
    wall.platform=true
    walls.push(line)
  }
  const cap=data.obstacle(addr.pts,base,ceiling+.22,ceiling)
  cap.platform=true
  return walls
}

export function installPassage(data){
  const base=data.grade(-60.625,-1.3125)-5.65
  const stairs=survey.stairs.map(source=>flight(data,base,source))
  for(const f of stairs)if(f.id==='south'||f.id==='hotel'||f.id==='southeast')f.shelter=shelter(data,f)
  const stairAt=(x,z,r=0)=>nearby(x,z)&&stairs.find(f=>f.inside(x,z,r))
  const rails=survey.gates.map(({code,ref,position,end})=>{
    const line=frame(position,end)
    const [x,z]=line.point(1.92,0)
    data.obstacle(line.rect(7.14,7.83,-2.71,2.71),base,2.54,.015).platform=true
    return {line,x,z,code,ref,y:base,indoor:true,yaw:line.yaw}
  })
  const roof=base+ceiling
  const walls=wallsOfHall(data,stairs,base)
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
    for(let i=-3;i<=0;i++)for(let j=-2;j<=1;j++){
      for(const f of data.walls.get(key(i,j))??[]){
        if(f.bot>0||f.voidDeck||f.right<addr.left||f.left>addr.right||
          f.bottom<addr.top||f.top>addr.bottom||seen.has(f))continue
        seen.add(f)
        if(data.base(f)>roof)f.voidDeck=deck
      }
    }
  }
  const tracks=survey.tracks.flatMap(pts=>pts.slice(1).map((p,i)=>{
    // The survey ends at the back wall. Stop the guide strip and the
    // pedestrian route at the face of the ticket barriers.
    const gate=rails.find(g=>hypot(g.line.along(...p)-g.line.len,g.line.across(...p))<.01)
    return frame(pts[i],gate?gate.line.point(7.14,0):p)
  }))
  const paths=tracks.filter(f=>f.len>14).flatMap(f=>[-1.05,1.22].map(offset=>({
    from:f.point(.7,offset),to:f.point(f.len-.7,offset),y:base,
    open:6,close:23.5,kind:'centre',spacing:offset>0?8.75:10.23,indoor:true,seed:4
  })))
  return data.passage={surface,stairs,stairAt,inside,sealed,occluded,foundations,paths,rails,tracks,walls,
    base,roof,boundary:survey.boundary,nearby,at,reserve:(x,z)=>!!stairAt(x,z,1.79)}
}
