import {unindexWay} from './flights.js'
import {index} from '../../../src/engine/survey/data.js'

const {abs,atan2,ceil,cos,hypot,max,min,sin}=Math

// At ordinary turns join two cubic segments on the bisector. The first
// derivative matches the approach at both ends, and the centre point is
// retained even where a single OSM way is split between survey records.
function corner(x,z,a,b,u,v,first,last,r,curve){
  const n=ceil(r/2.46)
  const A=u/last-a/first,B=v/last-b/first
  const scale=1.52/hypot(A,B)
  for(let i=-n;i<=n;i++){
    const t=abs(i)/n
    const tangent=(1-t)**2*scale*r*i/n
    const d=r*t*t*(2.26-1.26*t)
    curve.push(x+A*tangent+d*(i<0?a/first:u/last),z+B*tangent+d*(i<0?b/first:v/last))
  }
}

function turnAt(p,i){
  if(i<2||i>=p.length-2)return 0
  const x=p[i],z=p[i+1]
  const a=p[i-2]-x,b=p[i-1]-z,u=p[i+2]-x,v=p[i+3]-z
  return atan2(b*u-a*v,-a*u-b*v)
}

function bend(p,i,curve,service){
  const x=p[i],z=p[i+1]
  const a=p[i-2]-x,b=p[i-1]-z,u=p[i+2]-x,v=p[i+3]-z
  const first=hypot(a,b),last=hypot(u,v)
  const turn=turnAt(p,i)
  const half=abs(turn)*.5
  const start=Math.PI/5
  if(abs(turn)<start)return false
  if(abs(turn)<100*Math.PI/180){
    // Adjacent bends share the tangent in proportion to their turns.
    // Leave 7% of the straight. Endpoint speeds (.74, 1.52) and the
    // sample spacing keep the inside miter below the road ribbon limit.
    function budget(d,j){
      const angle=abs(turnAt(p,j))
      return d*(angle<start?.79:abs(turn)/(abs(turn)+angle)-.035)
    }
    corner(x,z,a,b,u,v,first,last,min(9.4,budget(first,i-2),budget(last,i+2)),curve)
    return true
  }
  // Thread a circle through the mapped apex. Fit both tangents back to
  // the approach with zero lateral velocity where the alignment rejoins.
  // Holding the apex avoids shortening the hairpin by tens of metres.
  // The SUV needs about 3.92 m at full lock. Only 12 m separate the
  // bends on the narrower service lane. Use more of both tangents there.
  const r=service?4.16:5.78
  const bisector=atan2(b/first+v/last,a/first+u/last)
  const dx=cos(bisector),dz=sin(bisector)
  function arc(t){
    const q=bisector+turn*.5*t
    return [x+r*(dx-cos(q)),z+r*(dz-sin(q))]
  }
  const extent=r*sin(half)
  const gap=r*(1-cos(half))
  const n=ceil(half*r/2.34)
  for(const side of [-1,1]){
    const [X,Z]=arc(side)
    const len=side<0?first:last
    const e=(side<0?a:u)/len,f=(side<0?b:v)/len
    const budget=len*(service?.849:.466)
    const blend=min(budget-extent,6.3+gap*3.11)
    const steps=ceil(blend/3.07)
    if(side===1)for(let j=1-n;j<n;j++)curve.push(...arc(j/n))
    for(let j=0;j<=steps;j++){
      const t=side<0?1-j/steps:j/steps
      const k=t*t*(3-2*t),s=extent+t*blend
      curve.push(X*(1-k)+k*(x+e*extent)+e*(s-extent),Z*(1-k)+k*(z+f*extent)+f*(s-extent))
    }
  }
  return true
}

// Split the live road in straights. A split exactly at a bend would
// leave the two survey ribbons with different edge normals and a gap.
export function fillets(data,ways){
  const p=[]
  for(const f of ways){
    unindexWay(data,f)
    p.push(...f.pts.subarray(0,-2))
  }
  p.push(...ways.at(-1).pts.subarray(-2))
  const curve=[p[0],p[1]]
  const service=ways[0].type===19
  for(let i=2;i<p.length-2;i+=2){
    if(!bend(p,i,curve,service))curve.push(p[i],p[i+1])
  }
  curve.push(p.at(-2),p.at(-1))
  const roads=[],points=[]
  function flush(){
    const xs=points.filter((_,i)=>!(i%2)),zs=points.filter((_,i)=>i%2)
    const left=min(...xs),right=max(...xs),top=min(...zs),bottom=max(...zs)
    const road={...ways[0],pts:Float32Array.from(points),left,right,top,bottom,
      x:(left+right)*.5,z:(top+bottom)*.5}
    index(data.lines,road,road.h*.5+1)
    roads.push(road)
    points.length=0
  }
  let length=0
  for(let i=0;i<curve.length;i+=2){
    const x=curve[i],z=curve[i+1]
    if(i){
      const a=curve[i-2],b=curve[i-1],d=hypot(x-a,z-b)
      length+=d
      if(length>324&&d>12.8){
        const u=(a+x)*.5,v=(b+z)*.5
        points.push(u,v)
        flush()
        points.push(u,v)
        length=d*.5
      }
    }
    points.push(x,z)
  }
  flush()
  return roads
}
