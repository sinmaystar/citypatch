import {garage} from '../src/models/vehicles/fleet/cars.js'
import {response,powertrain} from '../plugins/driving/powertrain.js'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const report=[]
const dryWet=(s,fps,wet)=>{
  const c=response(s),dt=1/fps
  let x=0,z=0,distance=0,yaw=0,v={speed:0,yaw:0}
  const run=(count,turn,gas,brake=false,hand=false,boost=false)=>{
    for(let i=0;i<Math.round(count*fps);i++){
      const q=powertrain(s,v,dt,turn,gas,boost,brake,hand,wet,0,0)
      for(const n of Object.values(v.motor))if(typeof n==='number')assert(Number.isFinite(n),s.id+' '+JSON.stringify(v.motor))
      yaw+=q.angle;x+=q.dx;z+=q.dz;distance+=Math.hypot(q.dx,q.dz)
      v.yaw=yaw
      assert(v.speed>=-c.reverse-.001&&v.speed<=c.speed*(boost?1.307:1)+.001)
      assert(v.motor.gear>=1&&v.motor.gear<=7)
      assert(Math.abs(v.motor.steering)<=c.lock+.0001)
    }
  }
  run(3,0,1)
  const v3=v.speed
  run(20,0,1)
  assert(Math.abs(c.speed-v.speed)<.005,s.id+' cap '+v.speed)
  const stop0=distance,peak=v.speed
  run(8,0,0,true)
  assert(Math.abs(v.speed)<.001)
  const stop=distance-stop0,expected=peak*peak/2/c.brake/(1-.265*wet)
  assert(Math.abs(stop-expected)<.01)
  run(6,0,-1)
  assert(v.motor.reverse)
  const reverse=v.speed
  run(4,0,1)
  assert(!v.motor.reverse&&v.speed>0)
  run(3,0,0,true)
  run(.6,1,0)
  const centre=[x,z]
  run(1.2,1,1)
  assert(yaw>0&&x>centre[0]&&z<centre[1])
  const angle=yaw
  run(1,1,0,true)
  const at=yaw
  run(1.4,1,-1)
  assert(yaw<at&&v.motor.reverse)
  run(1.2,1,0,true)
  const before=yaw
  run(15,0,1)
  assert(Math.abs(yaw-before)<.02)
  run(1,1,1)
  const corner=yaw-before
  run(.3,1,1,false,true)
  assert(v.motor.squeal>.4)
  return {v3,peak,stop,reverse,angle,corner}
}
for(const s of garage){
 const ref=dryWet(s,60,0),wet=dryWet(s,60,1)
 assert(wet.stop>ref.stop&&wet.corner<ref.corner)
 const dev={}
 for(const fps of [30,90,120]){
   const r=dryWet(s,fps,0)
   for(const k of Object.keys(r)){
     const d=Math.abs(r[k]-ref[k])
     dev[k]=Math.max(d,dev[k]||0)
     assert(d<({v3:.55,peak:.1,stop:.02,reverse:.11,angle:.039,corner:.037})[k],s.id+' '+k+' '+fps+' '+d)
   }
 }
 report.push({id:s.id,ref,wet,dev})
}
const path='test/output/sg-motor/'
mkdirSync(path,{recursive:true})
writeFileSync(path+'kinematics.json',JSON.stringify(report,null,2))
for(const k of Object.keys(report[0].ref))console.log(k,Math.min(...report.map(x=>x.ref[k])),Math.max(...report.map(x=>x.ref[k])),Math.max(...report.map(x=>x.dev[k])))
console.log(report.length+' vehicles passed')
