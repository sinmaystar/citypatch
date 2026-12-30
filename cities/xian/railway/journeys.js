import {point} from './routes.js'
import {lengths} from '../rolling/formation.js'

const {hypot,min,max,abs}=Math

// Chainage on the indicated main. Exclude distant loops and sidings.
function project(run,x,z){
  let best=3,result
  const {points}=run
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
    if(abs(a.x-x)>12||abs(a.z-z)>12)continue
    const t=max(0,min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
    const d=hypot(x-a.x-t*dx,z-a.z-t*dz)
    if(d<best){best=d;result=a.d+t*(b.d-a.d)}
  }
  if(result===undefined)throw Error('Detached main at '+x+', '+z)
  return result
}

function reverseAt(data,turn,arrival,departure){
  const {f,tail}=turn,p=f.pts
  // Each switch is recorded in one of two orientations.
  const near=turn.line===0?0:p.length-2
  const far=near?0:p.length-2
  const a=project(arrival,p[near],p[near+1])
  const b=project(departure,p[far],p[far+1])
  const points=arrival.points.filter(q=>q.d<a-.02)
  function append(q){
    const prev=points.at(-1)
    const d=hypot(q.x-prev.x,q.z-prev.z)
    if(d>.01)points.push({...q,d:prev.d+d})
  }
  append(point(arrival,a))
  for(let i=near?near-2:2;i!==far;i+=near?-2:2){
    const x=p[i],z=p[i+1]
    append({x,z,y:data.roadY(f,x,z)})
  }
  append(point(departure,b))
  const join=points.at(-1).d
  for(let j=departure.points.length-1;j>=0;j--){
    const v=departure.points[j]
    if(v.d<b-.02)points.push({...v,d:join+b-v.d})
  }
  const length=join+b,origin=departure.stops[0]
  const start=tail||origin.d,end=length-start
  const stops=arrival.stops.slice()
  // An eastbound Line 5 and a southbound Line 10 reverse at the
  // platform. The two short shuttle tracks reverse beyond it.
  if(!tail)stops[stops.length-1]={...origin,d:end,right:!origin.right}
  Object.assign(arrival,{points,stops,distance:length,end,endPortal:false,switch:[a,join]})
  Object.assign(departure,{start,startPortal:false})
}

function service(run){
  const sizes=lengths(run.line),length=sizes.reduce((a,b)=>a+b)
  let front=length*.5
  const cars=sizes.map(length=>{
    front-=length
    return front+length*.5
  })
  return {...run,cars,length,start:-length*.5,end:run.distance+length*.5,
    startPortal:true,endPortal:true}
}

export function journeys(data){
  const services=[]
  for(const outbound of data.railLines){
    if(!outbound.outbound)continue
    const {line,eastern}=outbound
    const back=data.railLines.find(r=>r.line===line&&!r.outbound&&r.eastern===eastern)
    const a=service(outbound),b=service(back)
    if(!eastern)for(const t of data.turnouts)if(t.line===line){
      reverseAt(data,t,t.high?a:b,t.high?b:a)
    }
    // Start a non-circular duty at its tunnel entrance. The entire
    // formation will be out of sight when the duty resets.
    services.push(!a.startPortal&&b.startPortal?[b,a]:[a,b])
  }
  return services
}
