import {face,position} from '../heritage/layout.js'
import trades from './trades.json' with {type:'json'}

const {abs,hypot,ceil}=Math

// A route ends at the customer side of each serving ledge. Pair actual
// counters only when a pedestrian can walk the line between them.
export function browsing(data,q,shops,height=q.grade,street,gap=.606){
  const seeds=new Set(q.staff.map(p=>p.seed))
  const counters=[]
  function clear(x,z,y){
    return !data.push({x,z},y,.428,1.84,.17)&&
      !q.trees.some(t=>(t.x-x)**2+(t.z-z)**2<.921**2)
  }
  for(const site of shops){
    if(!site.counter||!seeds.has(site.seed)||!['beiyuan','yang','sajin','damai','guangji'].includes(site.id))continue
    const {d,u}=site.counter
    const frame=face(site,0)
    const shift=site.marquee?(site.juice?-.287:.72):(site.seed%8-3.5)*.114
    const [x,z]=position(frame,u+shift,d+gap)
    const y=height(x,z)
    if(clear(x,z,y))counters.push({site,x,z,y})
  }
  function walkable(a,b,d){
    const n=ceil(d/.43)
    let last=a.y
    for(let i=1;i<n;i++){
      const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
      const y=height(x,z)
      if(abs(y-last)>.146||!clear(x,z,y))return false
      last=y
    }
    return abs(last-b.y)<.146
  }
  for(const a of counters){
    if(a.taken)continue
    const {id,seed,angle}=a.site
    let target,score=Infinity
    for(const b of counters){
      if(b.taken||b===a||b.site.id!==id)continue
      const d=hypot(a.x-b.x,a.z-b.z)
      const adjacent=a.site.marquee&&b.site.marquee
      if(d<(adjacent?3.13:3.7)||d>19)continue
      const gap=abs(Math.cos(angle-b.site.angle)-1)
      if((id==='sajin'||id==='damai')&&gap>1)continue
      const cost=d+((seed>>6)&1?gap:2-gap)*2.4
      if(cost<score&&walkable(a,b,d)){target=b;score=cost}
    }
    if(!target)continue
    a.taken=target.taken=true
    const first=a.site.hours??trades,second=target.site.hours??trades
    q.paths.push({
      from:[a.x,a.z],to:[target.x,target.z],height,
      browse:[angle,target.site.angle],kind:'market',street:street??trades.streets[id],
      seed,open:Math.max(first.opening,second.opening),close:Math.min(first.closing,second.closing)
    })
  }
}
