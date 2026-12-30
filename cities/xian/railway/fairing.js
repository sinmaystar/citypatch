import {local} from '../overhead/survey.js'
import names from '../overhead/lines.json' with {type:'json'}

const {abs,hypot,min,max}=Math

function along(start,next,d){
  let a=start,b=next
  for(;;){
    const l=hypot(b.x-a.x,b.z-a.z)
    if(d<=l){
      const t=d/l
      return [a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t]
    }
    if(b.via.length!==2)return
    const c=b.via[0]===a?b.via[1]:b.via[0]
    d-=l
    a=b
    b=c
  }
}

function radius(a,stops){
  let weight=1
  for(const station of stops??[]){
    const [u,v]=local(station,a.x,a.z)
    if(abs(v)>station.d/2+12)continue
    const factor=max(0,min(1,(abs(u)-station.w/2-1)/25))
    weight=min(weight,factor*factor*(3-2*factor))
  }
  return weight
}

// A short secant alone gives a poor estimate of the tangent through
// turnouts and changes of radius. Average over distance, not point count.
// Lock the boarding edges, portal joints and branch connections.
export function fair(paths,rails){
  const fixed=new Set()
  for(const f of rails){
    if(f.rapid==null||f.name===names[f.rapid])continue
    const p=f.pts
    for(let i=0;i<p.length;i+=2)fixed.add(p[i]+1048576*p[i+1])
  }
  const change=new Map()
  for(const [f,path] of paths){
    if(!f.rapid)continue
    for(const a of path){
      if(a.via.length!==2||fixed.has(a.x+1048576*a.z))continue
      const weight=radius(a,f.stops)
      if(!weight)continue
      let x=0,z=0
      for(let i=1;i<=6;i++){
        const l=along(a,a.via[0],i*3.25)
        const r=along(a,a.via[1],i*3.25)
        if(!l||!r)break
        const w=(7-i)/42
        x+=w*(l[0]+r[0]-2*a.x)
        z+=w*(l[1]+r[1]-2*a.z)
      }
      const k=weight/max(1,hypot(x,z)/.52)
      change.set(a,[a.x+x*k,a.z+z*k])
    }
  }
  for(const [p,[x,z]] of change){p.x=x;p.z=z}
}
