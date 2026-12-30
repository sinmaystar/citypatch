import {point} from './routes.js'
import {journeys} from './journeys.js'

const {hypot,ceil,abs,min,max,sqrt,round}=Math

// Limit lateral acceleration at bends and speed over the terminal points.
// The limits are an operating model, not a published Xi'an timetable.
function limit(run,d){
  const metro=run.line!==0
  let speed=metro?(run.line>=10?100:80)/3.6:65/3.6
  if(run.switch&&d>run.switch[0]-run.length/2)speed=metro?8.5:4.32
  const gap=metro?13:6
  const a=point(run,d-gap),b=point(run,d),c=point(run,d+gap)
  const bend=hypot(a.x+c.x-2*b.x,a.z+c.z-2*b.z)
  return min(speed,gap*sqrt(.879/max(.0001,bend)))
}

function stops(run){
  const dwell=run.line?26:21
  const row=[{d:run.start,wait:run.startPortal?0:run.line?32:14}]
  for(const q of run.stops){
    if(abs(q.d-run.start)<.001){
      row[0].stop=q
      continue
    }
    row.push({d:q.d,wait:dwell,stop:q})
  }
  if(abs(row.at(-1).d-run.end)>.001)row.push({d:run.end,wait:run.endPortal?0:12})
  return row
}

function profile(run){
  const calls=stops(run),nodes=[calls[0]]
  for(let j=1;j<calls.length;j++){
    const a=calls[j-1],b=calls[j]
    const n=ceil((b.d-a.d)/(run.line?5:2.5))
    for(let k=1;k<n;k++)nodes.push({d:a.d+(b.d-a.d)*k/n})
    nodes.push(b)
  }
  // Forward traction envelope followed by a backward braking pass.
  const power=run.line?.941:1.08,brake=run.line?1.011:1.17
  let last=nodes[0]
  last.v=run.startPortal?min(limit(run,last.d),16.67):0
  for(let i=1;i<nodes.length;i++){
    const p=nodes[i]
    p.v=p.wait?0:min(limit(run,p.d),sqrt(last.v**2+2*power*(p.d-last.d)))
    last=p
  }
  if(run.endPortal)last.v=min(last.v,16.67)
  for(let i=nodes.length-2;i>=0;i--){
    const p=nodes[i]
    p.v=min(p.v,sqrt(last.v**2+2*brake*(last.d-p.d)))
    last=p
  }
  let t=0
  for(let i=0;i<nodes.length;i++){
    const a=nodes[i],b=nodes[i+1]
    a.time=t
    a.depart=t+=(a.wait??0)
    if(!b)break
    const dt=2*(b.d-a.d)/(a.v+b.v)
    a.accel=(b.v-a.v)/dt
    t+=dt
  }
  return {run,nodes,calls,duration:t}
}

export function sample(leg,seconds,out={}){
  const {nodes}=leg
  let lo=0,hi=nodes.length
  while(lo+1<hi){
    const k=(lo+hi)>>1
    if(nodes[k].time<=seconds)lo=k
    else hi=k
  }
  const p=nodes[lo],t=max(0,seconds-p.depart)
  const v=p.v+.5*t*(p.accel??0)
  out.d=p.d+t*v
  out.speed=2*v-p.v
  out.stop=t===0?p.stop:null
  return out
}

export function timetable(data){
  return journeys(data).map(pair=>{
    const [a,b]=pair.map(profile)
    const {line,eastern}=a.run
    // Time below ground separates the two passages through a portal.
    const gap=a.run.endPortal?37:0
    const duration=a.duration+gap+b.duration+(b.run.endPortal?47:0)
    const count=max(1,round(duration/(line===0?155:line===14?245:199)))
    return {a,b,gap,duration,count,line,eastern,interval:duration/count}
  })
}

export function moment(plan,t,out={}){
  const {a,b,duration,gap}=plan
  const time=t-duration*Math.floor(t/duration)
  const first=time<a.duration
  const s=first?time:time-a.duration-gap
  const leg=first?a:b
  if(s<0||s>=leg.duration)return
  out.run=leg.run
  return sample(leg,s,out)
}
