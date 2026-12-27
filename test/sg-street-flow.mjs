// Measure the normal fleet on five real street networks.
import assert from 'node:assert/strict'
import {surveyRoads} from './fixtures/traffic-survey.mjs'

const {sg,ride}=surveyRoads()
const sites=[[-5881,-3482,2.07],[-3074,-1295,1.84],[-4220,-941,-1.19],[1895,-4325,1.24],[6595,-3638,2.78]]
const places=process.argv[2]?sites.slice(0,+process.argv[2]):sites
const ticks=+(process.argv[3]||5400)
const horizontal=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function overlap(a,b){
  const p=a.position,q=b.position,dx=q.x-p.x,dz=q.z-p.z
  if(Math.abs(q.y-p.y)>2.36||horizontal(p,q)>Math.sqrt(147))return false
  const gap=(x,z)=>Math.abs(dx*x+dz*z)*2<
    [a,b].reduce((d,{yaw,length,width})=>
      d+Math.abs(Math.sin(yaw)*x-Math.cos(yaw)*z)*length+
        Math.abs(Math.cos(yaw)*x+Math.sin(yaw)*z)*width,-.125)
  return [a.yaw,b.yaw].every(yaw=>
    gap(Math.sin(yaw),-Math.cos(yaw))&&gap(Math.cos(yaw),Math.sin(yaw)))
}
for(const [x,z,yaw] of places){
  const {step,traffic}=ride({x,y:sg.surface(x,z),z,yaw})
  let count=0,hits=0,buried=0,wrongWay=0,peak=0,peakYaw=0
  const prior=new Map()
  for(let i=0;i<ticks;i++){
    step()
    const cars=traffic.state.vehicles
    for(const [j,vehicle] of cars.entries()){
      const {id,position:p,yaw:angle}=vehicle
      const old=prior.get(id)
      if(old){
        peak=Math.max(peak,Math.hypot(horizontal(p,old.position),p.y-old.position.y))
        const difference=angle-old.yaw
        peakYaw=Math.max(peakYaw,Math.abs(Math.atan2(Math.sin(difference),Math.cos(difference))))
      }
      prior.set(id,vehicle)
      if(i%15)continue
      count++
      if(vehicle.flags&4&&vehicle.step<0)wrongWay++
      if(p.y<.1||sg.inside(p.x,p.z))buried++
      for(let k=j+1;k<cars.length;k++)if(overlap(vehicle,cars[k]))hits++
    }
  }
  const rolling=traffic.state.vehicles.filter(v=>v.speed>2).length
  console.log({x,z,count,hits,buried,wrongWay,peak,peakYaw,rolling})
  assert.ok(count>ticks/15*20&&rolling>=8,'traffic remained present and in motion')
  assert.ok(peak<.59&&peakYaw<.18,'discontinuity between adjacent samples')
  assert.equal(hits,0,'vehicle overlap in sampled road population')
  assert.equal(wrongWay,0,'wrong-way travel on one-way edge')
  assert.equal(buried,0,'vehicle centre crossed a building outline')
}
