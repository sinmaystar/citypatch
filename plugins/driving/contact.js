import {clamp} from '../../src/engine/math.js'

const {abs,atan2,cos,hypot,max,min,sin,sqrt,tan}=Math
const layouts=new WeakMap()
export const sweepLength=.18
const probeHeight=.56

export function wheelStations(spec){
  let wheels=layouts.get(spec)
  if(!wheels){
    const half=spec.track*.5
    wheels=[[-half,spec.frontZ],[-half,spec.rearZ],[half,spec.frontZ],[half,spec.rearZ]]
    layouts.set(spec,wheels)
  }
  return wheels
}

const curbLimit=spec=>min(.145,.44*spec.radius)
function plane(spec,levels){
  const [fl,rl,fr,rr]=levels
  const along=(rl+rr-fl-fr)/(2*spec.wheelbase)
  const across=(fr+rr-fl-rl)/(2*spec.track)
  return {height:(rl+rr)*.5-along*spec.rearZ,along,across}
}

export function steerAngle(spec,x,steering){
  const k=tan(steering)
  return atan2(k,1-k*x/spec.wheelbase)
}

// A short height sweep sees the riser before the axle reaches it. A long
// continuous grade can rise much farther than a kerb over the wheelbase.
export function sweepContact(ground,spec,from,oldYaw,to,yaw){
  const limit=curbLimit(spec),upTo=from.y+probeHeight
  const c0=cos(oldYaw),s0=sin(oldYaw),c1=cos(yaw),s1=sin(yaw)
  const levels=[]
  let rise=0
  for(const [x,z] of wheelStations(spec)){
    const A=from.x+c0*x-s0*z,B=from.z+s0*x+c0*z
    const X=to.x+c1*x-s1*z,Z=to.z+s1*x+c1*z
    const dx=X-A,dz=Z-B,d=hypot(dx,dz)
    const start=ground(A,B,upTo),end=ground(X,Z,upTo)
    const change=abs(end-start)
    if(change>limit)return null
    if(d>1e-5){
      const lead=spec.radius*.77/d,u=dx*lead,w=dz*lead
      if(ground(X+u,Z+w,upTo)-ground(A+u,B+w,upTo)>limit)return null
    }
    levels.push(end)
    rise=max(rise,change)
  }
  return {height:plane(spec,levels).height,rise}
}

export function parkingFooting(ground,spec,p,yaw){
  const c=cos(yaw),s=sin(yaw),upTo=p.y+probeHeight
  const sample=(x,z)=>ground(p.x+c*x-s*z,p.z+s*x+c*z,upTo)
  const {height,along,across}=plane(spec,wheelStations(spec).map(([x,z])=>sample(x,z)))
  if(max(abs(along),abs(across))>.14||abs(p.y-height)>.10)return false
  for(const x of [-spec.track*.5,0,spec.track*.5])for(const z of [spec.frontZ,0,spec.rearZ]){
    if(abs(sample(x,z)-(height+along*z+across*x))>.046)return false
  }
  return true
}

function tyreFooting(ground,X,Z,upTo,radius,direction,limit){
  const h=ground(X,Z,upTo)
  const reach=.8*radius,dx=sin(direction)*reach,dz=-cos(direction)*reach
  let support=h
  for(const side of [-1,1]){
    const x=dx*side,z=dz*side,edge=ground(X+x,Z+z,upTo),rise=edge-h
    if(rise<=.004||rise>limit)continue
    const middle=ground(X+x*.5,Z+z*.5,upTo)
    if(abs(middle-(h+edge)*.5)<.008){
      support=max(support,h+radius*(hypot(1,rise/reach)-1))
    }else{
      let lo=0,hi=1
      for(let i=0;i<5;i++){
        const t=(lo+hi)*.5
        if(ground(X+x*t,Z+z*t,upTo)>edge-.009)hi=t
        else lo=t
      }
      const offset=hi*reach
      support=max(support,edge-radius+sqrt(radius*radius-offset*offset))
    }
  }
  return support
}

export function roadStance(ground,spec,p,yaw,steering){
  const c=cos(yaw),s=sin(yaw),upTo=p.y+probeHeight,limit=curbLimit(spec)
  const levels=wheelStations(spec).map(([x,z],i)=>tyreFooting(ground,p.x+c*x-s*z,p.z+s*x+c*z,
    upTo,spec.radius,yaw+(i%2?0:steerAngle(spec,x,steering)),limit))
  return {...plane(spec,levels),levels}
}

// Solve the suspension displacement in wheel coordinates after the two
// body rotations. The projected rolling radius shortens as the axle tilts.
export function wheelDisplacement(matrix,level,spec,x,z,steering){
  const across=matrix[1],up=matrix[5],along=matrix[9],height=matrix[13]
  const r=spec.radius,rolling=along*cos(steering)-across*sin(steering)
  return clamp((level-height-across*x-along*z+r*hypot(up,rolling))/up-r,-.19,.19)
}
