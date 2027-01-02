import {Matrix4} from 'three'
import {closest,contains} from '../survey/data.js'
import {random,spotSeed} from '../sampling.js'
import {wallPiece,wallPosition} from './structure-layout.js'

const {abs,ceil,cos,floor,hypot,max,min,sin,sqrt}=Math
const tau=2*Math.PI
const corners=[[1,0],[0,1],[-1,0],[0,-1]]

function lineExit(plan,x,z,dx,dz){
  let best=Infinity
  for(const edge of plan.edges){
    const det=dx*edge.dz-dz*edge.dx
    if(abs(det)<1e-6)continue
    const sx=edge.x-x,sz=edge.z-z
    const length=(sx*edge.dz-sz*edge.dx)/det,along=(sx*dz-sz*dx)/det
    if(length>.07&&along>=0&&along<=edge.width)best=min(length,best)
  }
  return best
}

export function ruinPassage(plan,entry){
  const fallback=plan.edges.reduce((a,b)=>a.width>b.width?a:b)
  const edge=entry?.edge??fallback
  const u=min(edge.width-.01,max(.01,entry?.u??edge.width*.5))
  const [x,,z]=wallPosition(edge,u,0)
  const dx=-edge.nx,dz=-edge.nz
  const exit=lineExit(plan,x,z,dx,dz)
  const length=Number.isFinite(exit)?exit:Math.sqrt(plan.area)
  function distance(px,pz){
    const sx=px-x,sz=pz-z
    const along=max(-1.8,min(length+1.8,sx*dx+sz*dz))
    return hypot(sx-along*dx,sz-along*dz)
  }
  return {x,z,dx,dz,length,distance}
}

function chip(x,z,w,d,y,height,yaw,rng,wave,tilt=0,plate=false){
  const pts=[],c=cos(yaw),s=sin(yaw)
  const phase=tau*rng()
  const point=(u,v)=>pts.push(x+u*w*c-v*d*s,z+u*w*s+v*d*c)
  if(plate){
    for(const [u,v] of corners){
      const a=.24+.11*rng(),b=.21+.15*rng()
      point(.46*u-a*v,.46*v+a*u)
      point(b*u-.46*v,b*v+.46*u)
    }
  }else for(let i=0;i<6;i++){
    const t=(i+.24*rng())*tau/6,radius=.36+.16*rng()
    point(cos(t)*radius,sin(t)*radius)
  }
  return {kind:'rubble',pts,x,z,y,top:y+height,w,d,yaw,wave,plate,variant:rng(),
    material:'stone',riseX:tilt*cos(phase),riseZ:tilt*sin(phase)}
}

function wallStubs(plan,ground,distance,rng,parts){
  const perimeter=plan.edges.reduce((total,edge)=>total+edge.width,0)
  const interval=max(3.56,perimeter/144)
  for(const edge of plan.edges){
    const bays=max(1,ceil(edge.width/interval))
    const stride=edge.width/bays,width=min(6.2,stride)
    for(let i=0;i<bays;i++){
      const start=i*stride+(stride>width?(stride-width)*rng():0)
      const u=start+width*.5
      const [x,,z]=wallPosition(edge,u,0)
      if(distance(x,z)<1.14+width*.53||rng()<.24)continue
      const height=.42+rng()**1.34*min(3.17,(plan.roof-plan.floor0)*.51)
      let a=start
      const pieces=width>1.5&&height>.84?3:1
      for(let j=0;j<pieces;j++){
        const b=start+(j+1===pieces?1:(j+1+rng()*.53-.26)/pieces)*width
        const h=height*(.58+rng()*.42)
        if(b>a+.05){
          const part=wallPiece(plan,edge,a,b,0,h)
          part.grade=ground(part.x,part.z)
          part.y=part.grade-.07;part.top+=part.y
          part.jagged=true;part.variant=rng()
          parts.push(part)
        }
        a=b
      }
    }
  }
}

// Keep the entry line open even where an entire floor slides into a pile.
// A heaped base carries thinner broken plates with their own surface normals.
function piles(plan,ground,distance,direction,rng,parts){
  const {f,area,roof,floor0}=plan
  const span=sqrt(area),step=max(3.24,min(10.2,span/5))
  const width=f.right-f.left,depth=f.bottom-f.top
  const nx=min(10,ceil(width/step)),nz=min(10,ceil(depth/step))
  const size=min(2.4,.78+sqrt(roof-floor0)*.127)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=f.left+width*(i+.28+.44*rng())/nx,z=f.top+depth*(j+.28+.44*rng())/nz
    if(!contains(f,x,z))continue
    const clearance=distance(x,z)-.89
    if(clearance<.58)continue
    const room=sqrt(closest(f,x,z,Infinity,true).d2)
    const reach=min(clearance*.94,room+.38,step*(.57+rng()*.27),6.4)
    if(reach<.59)continue
    const w=reach*1.85,d=w*(.67+rng()*.3),yaw=tau*rng(),y=ground(x,z)
    const back=((x-f.x)*direction.x+(z-f.z)*direction.z)/max(7,span)
    const h=min(reach*.71,(.25+.47*rng()+max(-.09,back*.36))*size)
    const tilt=min(.17,.46*h/reach),embed=.13+reach*tilt
    const base=chip(x,z,w,d,y-embed,h+embed,yaw,rng,0,tilt)
    base.pile=true;base.grade=y
    parts.push(base)
    if(reach<.84)continue
    const twist=yaw+(rng()-.5)*1.71
    const slab=chip(x,z,w*.89,d*.78,y+h-.11,.23+size*rng()*.37,twist,rng,1,.12+rng()*.24,true)
    slab.grade=y
    parts.push(slab)
    if(reach<1.18||rng()<.26)continue
    const cap=chip(x,z,w*.77,d*(.22+rng()*.41),slab.top-.09,.21+size*rng()*.39,
      twist+.48+rng(),rng,2,.08+rng()*.22,true)
    cap.beam=true;cap.grade=y
    parts.push(cap)
  }
}

function spall(plan,ground,line,rng,parts){
  const {f}=plan,{dx,dz,length}=line
  const count=min(13,ceil(length*.57))
  for(let i=0;i<count;i++){
    const along=(i+.18+rng()*.62)*length/count,across=(rng()-.5)*1.84
    const x=line.x+dx*along+dz*across,z=line.z+dz*along-dx*across
    if(!contains(f,x,z))continue
    const w=min(.58+rng()*1.32,sqrt(closest(f,x,z,Infinity,true).d2)*1.65)
    if(w<.18)continue
    const grade=ground(x,z),h=.088+rng()*.042
    const slab=chip(x,z,w,w*(.35+rng()*.52),grade-.067,h,tau*rng(),rng,2,.029,true)
    slab.spall=true;slab.grade=grade
    parts.push(slab)
  }
}

export function structureRuin(ground,plan,entry,direction){
  const {f,area,roof,floor0}=plan
  const rng=random(spotSeed(f.x*8,f.z*8)),line=ruinPassage(plan,entry),{distance}=line
  const parts=[]
  wallStubs(plan,ground,distance,rng,parts)
  piles(plan,ground,distance,direction,rng,parts)
  const target=min(105,floor(12+area*.26+(roof-floor0)*.31))
  const scale=min(2.7,.76+sqrt(area)*.043)
  for(let n=0,attempt=0;n<target&&attempt<target*7;attempt++){
    const x=f.left+(f.right-f.left)*rng(),z=f.top+(f.bottom-f.top)*rng()
    if(!contains(f,x,z))continue
    const clearance=distance(x,z)
    const large=clearance>1.46&&rng()<.42
    const room=sqrt(closest(f,x,z,Infinity,true).d2)*1.8
    const w=min(room,(large?1.18+rng()*1.56:.2+rng()*.92)*scale)
    const d=min(room,(large?.74+rng()*1.19:.18+rng()*.73)*scale)
    if(w<.13||d<.13)continue
    if(large&&clearance<.96+max(w,d)*.56)continue
    const safe=clearance<.84+max(w,d)*.53
    if(safe&&rng()<.54)continue
    const height=safe?.096+rng()*.065:large?.28+rng()*.72:.12+rng()*.33
    const grade=ground(x,z)
    const part=chip(x,z,w,d,grade-.065,height,tau*rng(),rng,floor(rng()*3),safe?0:min(.19,height*.72/w))
    part.grade=grade
    parts.push(part)
    n++
  }
  spall(plan,ground,line,rng,parts)
  return parts
}

function lower(part,drop){
  part.y-=drop;part.top-=drop;part.grade-=drop
}

// Stacked plates share a support height, so they descend together. Future
// waves only need a new landing height. Pieces already in play fall there.
export function loosenRuin(parts,ground,x,z,reach,loose,stage=3){
  let changed=false
  for(const part of parts){
    if((part.x-x)**2+(part.z-z)**2>reach*reach)continue
    const drop=part.grade-ground(part.x,part.z)
    if(drop<.02)continue
    if((part.wave??0)>=stage){lower(part,drop);continue}
    const body=loose.get(part)
    if(body){body.target=max(drop,body.target);continue}
    loose.set(part,{pieces:[part],pose:new Matrix4(),target:drop,speed:0,drop:0})
    changed=true
  }
  return changed
}

export function settleRuin(loose,dt){
  let resting=true
  for(const body of loose.values()){
    body.drop=min(body.target,body.drop+dt*(body.speed+4.905*dt))
    body.pose.makeTranslation(0,-body.drop,0)
    if(body.drop===body.target)body.speed=0
    else{body.speed+=9.81*dt;resting=false}
  }
  if(resting)for(const [part,body] of loose)lower(part,body.drop)
  return resting
}
