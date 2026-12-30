import {point} from './routes.js'

const {abs,min,max,hypot}=Math
const clamp=(x,l,h)=>max(l,min(h,x))
const code=(x,z)=>x+z*1048576

// Positive curvature drops the rail on the train's right. Approximate
// the design speed on these bends by 11 m/s and balance 78% of lateral
// acceleration. Limit the difference across the 1.22 m gauge to 87 mm.
function crossSlope(run,d){
  if(d<=run.stops[0].d||d>=run.stops.at(-1).d)return 0
  for(const s of run.stops)if(abs(d-s.d)<29)return 0
  const a=point(run,d-16),b=point(run,d),c=point(run,d+16)
  const x=b.x-a.x,z=b.z-a.z,u=c.x-b.x,v=c.z-b.z
  const curvature=(x*v-z*u)/16**3
  return clamp(curvature*(.78*11**2/9.81),-.071,.071)
}

function slopes(run,joints){
  const {points}=run
  const target=points.map(p=>crossSlope(run,p.d))
  // Ease into turns over several short survey chords. The deck and the
  // moving coach draw from the same bank through a way boundary.
  for(let i=0;i<points.length;i++){
    const p=points[i]
    let sum=0,total=0
    for(let j=i;j>0&&p.d-points[j].d<13;j--){
      const w=(13-p.d+points[j].d)*(points[j].d-points[j-1].d)
      sum+=w*target[j];total+=w
    }
    for(let j=i+1;j<points.length&&points[j].d-p.d<13;j++){
      const w=(13+p.d-points[j].d)*(points[j].d-points[j-1].d)
      sum+=w*target[j];total+=w
    }
    p.cant=sum/(total||1)
    if(!target[i])p.cant=0
  }
  for(let i=1;i<points.length;i++){
    const a=points[i-1],p=points[i]
    if(a.cant*p.cant>=0)continue
    const bound=.0017*(p.d-a.d)
    a.cant=clamp(a.cant,-bound,bound)
    p.cant=clamp(p.cant,-bound,bound)
  }
  for(const step of [1,-1]){
    for(let i=step>0?1:points.length-2;i>=0&&i<points.length;i+=step){
      const p=points[i],a=points[i-step],bound=.0034*abs(p.d-a.d)
      const limit=abs(a.cant)+bound
      p.cant=clamp(p.cant,-limit,limit)
    }
  }
  let start=0
  for(let i=1;i<points.length;i++){
    const p=points[i]
    if(!joints.has(code(p.x,p.z)))continue
    const q=points[start]
    for(let j=start+1;j<i;j++){
      const b=points[j]
      b.cant=q.cant+(p.cant-q.cant)*(b.d-q.d)/(p.d-q.d)
    }
    start=i
    if(!p.cant||i===points.length-1)continue
    const a=points[i-1],b=points[i+1]
    joints.set(code(p.x,p.z),{slope:p.cant,x:b.x-a.x,z:b.z-a.z})
  }
}

export function bankShuttle(lines,ways){
  const joints=new Map()
  for(const f of ways)if(f.rapid===0){
    for(let i=0;i<f.pts.length;i+=2)joints.set(code(f.pts[i],f.pts[i+1]),null)
  }
  for(const line of lines)if(line.line===0)slopes(line,joints)
  for(const f of ways)if(f.rapid===0){
    const p=f.pts,bank=f.cant=new Float32Array(p.length/2)
    for(let i=0;i<p.length;i+=2){
      const q=joints.get(code(p[i],p[i+1]))
      if(!q)continue
      const a=max(0,i-2),b=min(p.length-2,i+2)
      const x=p[b]-p[a],z=p[b+1]-p[a+1]
      if(hypot(x,z)>.01)bank[i/2]=x*q.x+z*q.z>0?q.slope:-q.slope
    }
  }
}
