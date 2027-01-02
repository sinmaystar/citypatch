import {stalled} from './vehicles.js'
import {distance2,sample} from './lanes.js'

const {abs,max,min,sqrt,sin,cos}=Math

export function stopAt(map,signal,time,d,speed){
  const {x,z,yaw}=signal
  const phase=map.signalPhase(x,z,yaw,time)
  return phase==='red'||phase==='amber'&&d>.16*speed**2
}

// Follow the lane from the stop line to the exit. On a wide divided
// road the opposing left turn can lie beyond normal following distance.
function approach(map,v){
  if(v.f.bridge||!map.junction(v.p.x,v.p.z,60))return
  let line,light
  for(let i=v.i+1;i<v.path.length&&v.path[i].s-v.s<80;i++){
    const q=v.path[i]
    if(!q.signal?.junction)continue
    line=q.s-q.signal.stop
    light=q.signal
    break
  }
  // The initial load can find a through driver already in the crossing.
  if(!light){
    if(!map.junction(v.p.x,v.p.z))return
    line=v.s
  }
  const path=[]
  for(let s=line;s<line+68;s+=2.1){
    const point=sample(v.path,s,v.i)
    if(s>line+7&&!map.junction(point.x,point.z))break
    path.push({x:point.x,z:point.z,s})
  }
  const yaw=light?.yaw??v.yaw
  const exit=path.at(-1),after=sample(v.path,exit.s+6,v.i)
  const left=(after.x-exit.x)*cos(yaw)+(after.z-exit.z)*sin(yaw)< -3
  return {light,path,line:line-v.length*.5,
    axis:abs(sin(yaw))>.7?'x':'z',left,releases:new WeakMap()}
}

// Keep a reservation only until the back of the first vehicle clears
// the last common point. Cars in parallel lanes can depart together.
function conflict(v,b){
  const a=v.crossing,c=b.crossing
  if(a.axis===c.axis&&!a.left&&!c.left)return false
  let gap=a.releases.get(c)
  if(!gap){
    gap={first:Infinity,last:-Infinity}
    const reach=((v.width+b.width)*.5+.85)**2
    for(const q of c.path)for(const p of a.path){
      if(distance2(p,q)>=reach)continue
      gap.first=min(gap.first,p.s-v.length*.5)
      gap.last=max(gap.last,q.s+b.length*.5)
    }
    a.releases.set(c,gap)
  }
  if(b.s>gap.last)return false
  // A stopped car at the opposite stop line takes several seconds
  // to reach the last lane. Permit a start once the other driver's
  // rear bumper will clear it, allowing for moderate braking.
  if(!c.entered||b.speed<3||b.pace<b.speed||v.s>=gap.first)return true
  const t=min(2,(sqrt(v.speed*v.speed+6*(gap.first-v.s))-v.speed)/3)
  return b.s+t*max(0,b.speed-1.5*t)<=gap.last
}

export function junctionTraffic(map){
  const moving=[],waiting=[]
  return function reserve(vehicles,time){
    moving.length=waiting.length=0
    for(const v of vehicles){
      if(stalled(v))continue
      const a=v.crossing??=approach(map,v)
      if(!a)continue
      const gap=a.line-v.s
      if(gap< -11&&!map.junction(v.p.x,v.p.z,v.length*.5)){
        v.crossing=null
        continue
      }
      a.entered=!a.light||gap<-.12
      a.yield=false
      if(a.entered)moving.push(v)
      else if(gap<36&&!stopAt(map,a.light,time,gap,v.speed)){
        // A left turn waiting at red gets the first gap on green.
        a.priority=v.wait-gap+(a.left&&gap<1&&v.wait>6?18:0)
        waiting.push(v)
      }
    }
    waiting.sort((a,b)=>b.crossing.priority-a.crossing.priority)
    for(const v of waiting){
      const a=v.crossing
      a.yield=moving.some(b=>conflict(v,b))
      // After half a cycle at the stop line, claim the next gap even
      // while the last opposing vehicle is clearing the crossing.
      const queued=v.wait>18&&a.line-v.s<1
      if(queued||!a.yield&&a.line-v.s<max(4,v.speed*1.2))moving.push(v)
    }
  }
}
