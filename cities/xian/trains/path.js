import {key} from '../../../src/engine/survey/data.js'
import {old,north} from '../stations/survey.js'

const {hypot,sqrt,max,min,abs,floor}=Math
// Continue the station tracks to the next surveyed switch. Stop inside
// the clear envelope, before the western hut and the eastern road pier.
const schedules={
  old:{site:old,cars:9,pitch:26.576,head:28.489,tail:19.979,west:-158,east:244,dwell:26,offset:16,
    from:[1077.5,-2040.875],to:[1739,-2053.375]},
  north:{site:north,cars:8,pitch:25.65,head:27.525,tail:27.525,west:-549,east:514,dwell:19,offset:21,
    from:[-1510.875,-12647.375,-1459.375,-12663,-1137,-12762],
    to:[-554,-12941,-293.5,-13021.125,-34.75,-13100.25]}
}

function alignment(data,points,site){
  let length=0,origin
  const legs=[]
  for(let i=2;i<points.length;i+=2){
    const [x,z,a,b]=points.slice(i-2,i+2)
    const d=hypot(a-x,b-z)
    if(d<.01)continue
    const c=(a-x)/d,s=(b-z)/d
    legs.push({at:length,end:length+d,x,z,c,s})
    const u=site.across(x,z),v=site.across(a,b)
    if(u<=0&&v>0)origin=length-u*d/(v-u)
    length+=d
  }
  function sample(distance){
    const at=distance+origin
    const seg=legs.find(q=>q.end>=at)??legs.at(-1)
    const x=seg.x+(at-seg.at)*seg.c,z=seg.z+(at-seg.at)*seg.s
    return {x,z,y:data.land(x,z)+.214}
  }
  return sample
}

// Quintic easing gives continuous speed and acceleration at the ends.
// 5.774 is the peak second derivative of that curve, in normalized time.
function timetable({west,east,dwell,offset}){
  const legs=[]
  let begin=0
  function move(start,end,station){
    const time=sqrt(5.774*abs(end-start)/.74)
    const stop=begin+time
    legs.push({start,end,stop,time,until:stop+(station?dwell:14)})
    begin=legs.at(-1).until
  }
  move(west,0,true)
  move(0,east,false)
  move(east,0,true)
  move(0,west,false)
  return t=>{
    const seconds=(t+offset)%begin
    const leg=legs.find(q=>seconds<q.until)
    const u=min(1,max(0,1-(leg.stop-seconds)/leg.time))
    const distance=leg.end-leg.start
    return {
      at:leg.start+distance*u*u*u*(10+u*(-15+6*u)),
      speed:30*u*u*(1-u)*(1-u)*distance/leg.time,
      east:distance>0
    }
  }
}

function outline(car){
  const a=car.length*.5,w=car.width*.5
  const nose=car.end
  if(!nose)return [-a,-w,a,-w,a,w,-a,w]
  const d=car.express?8.6:car.power?2.3:5.4
  return [-a*nose,-w,(a-d)*nose,-w,(a-d*.23)*nose,-w*.81,a*nose,-w*.42,
    a*nose,w*.42,(a-d*.23)*nose,w*.81,(a-d)*nose,w,-a*nose,w]
}

// Reuse the survey's normal wall, camera and roof queries. Reindex a
// carriage only when one of the four bounds crosses a movement cell.
function collider(data,car){
  const shape=outline(car)
  const f={pts:new Float32Array(shape.length),h:car.express?4.31:4.52,bot:.244}
  const occupied=[]
  let left,top,right,bottom
  function clear(){
    for(const cell of occupied){
      const entries=data.walls.get(cell)
      const i=entries.indexOf(f)
      if(i>=0)entries.splice(i,1)
      if(!entries.length)data.walls.delete(cell)
    }
    occupied.length=0
  }
  function update(){
    const {x,z,y,c,s}=car
    f.left=f.top=Infinity
    f.right=f.bottom=-Infinity
    f.baseY=y-.23
    for(let j=0;j<shape.length;j+=2){
      const u=shape[j],v=shape[j+1]
      const a=f.pts[j]=x+u*c-v*s,b=f.pts[j+1]=z+u*s+v*c
      f.left=min(f.left,a)
      f.right=max(f.right,a)
      f.top=min(f.top,b)
      f.bottom=max(f.bottom,b)
    }
    const l=floor((f.left-2.65)/64),r=floor((f.right+2.65)/64)
    const t=floor((f.top-2.65)/64),b=floor((f.bottom+2.65)/64)
    if(occupied.length&&l===left&&t===top&&r===right&&b===bottom)return
    clear()
    left=l;top=t;right=r;bottom=b
    for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
      const cell=key(i,j)
      const entries=data.walls.get(cell)
      if(entries)entries.push(f)
      else data.walls.set(cell,[f])
      occupied.push(cell)
    }
  }
  return {update,clear}
}

export function service(data,{id,pts}){
  const spec=schedules[id],{site,pitch,cars:count}=spec
  const sample=alignment(data,[...spec.from,...pts,...spec.to],site)
  const motion=timetable(spec)
  const express=id==='north'
  const half=(spec.head+spec.tail+pitch*(count-2))*.5
  const coaches=[]
  let rear=-half
  for(let i=0;i<count;i++){
    const end=i===0?-1:i===count-1?1:0
    const power=!express&&end===1
    const span=end===-1?spec.head:end===1?spec.tail:pitch
    const inset=express?.325:.538
    const length=span-(end?inset:inset*2)
    const car={express,end,power,length,width:express?3.36:3.105,number:i+1,
      center:rear+span/2+end*inset/2,separation:express?17.8:power?9:18,inset}
    rear+=span
    car.body=collider(data,car)
    coaches.push(car)
  }
  let clock=0,pace=1
  const run={id,site,sample,motion,coaches,half,advance,clear}
  function clear(){
    for(const car of coaches)car.body.clear()
  }
  function advance(dt,viewer){
    const state=motion(clock)
    const along=site.across(viewer.x,viewer.z),track=sample(along)
    const gap=(along-state.at)*(state.east?1:-1)-half
    let demand=1
    if(gap> -half*2&&viewer.y>track.y-2.15&&viewer.y<track.y+4.6&&hypot(viewer.x-track.x,viewer.z-track.z)<coaches[0].width*.5+.49){
      demand=max(0,min(1,(gap-3.2)/(3.75+state.speed*state.speed*.32)))
    }
    const step=min(.25,max(0,dt))
    pace=min(demand,pace+step*.81/max(1,abs(state.speed)))
    clock+=step*pace
    const {at,east,speed:velocity}=motion(clock)
    run.speed=velocity*pace
    run.at=at
    run.east=east
    for(const car of coaches){
      const distance=at+car.center
      const a=sample(distance-car.separation*.5),b=sample(distance+car.separation*.5)
      const d=hypot(b.x-a.x,b.z-a.z)
      car.c=(b.x-a.x)/d
      car.s=(b.z-a.z)/d
      car.slope=(b.y-a.y)/d
      car.x=(a.x+b.x)*.5
      car.z=(a.z+b.z)*.5
      car.y=(a.y+b.y)*.5
      car.body.update()
    }
  }
  return run
}
