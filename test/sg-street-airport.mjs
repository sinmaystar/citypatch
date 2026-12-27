// Follow the real approach, ring while moving and alight at the next bay.
import assert from 'node:assert/strict'
import {surveyRoads} from './fixtures/traffic-survey.mjs'

const {sg,ride}=surveyRoads({airport:true})
let tunnelError=0
for(const q of sg.t4Cut.rows){
  assert.ok(sg.inT4Tunnel(q.x,q.z,q.y))
  tunnelError=Math.max(tunnelError,Math.abs(q.y-sg.surface(q.x,q.z,q.y+.38)))
}
assert.ok(tunnelError<.04)
for(const bay of [
  {x:11868.77,y:4.18,z:-9004.84,destination:'T4 Departure',baseline:244.65,distance:2239.90},
  {x:11248.566,y:4.18,z:-7073.22,destination:'T2 Arrival',baseline:379.52,distance:3538.60}
]){
  const {traffic,context,player,step,messages,events}=ride({...bay,yaw:-1.04})
  step()
  assert.match(traffic.near()?.text,/搭乘/)
  traffic.near().fn()
  assert.equal(traffic.state.passenger?.kind,'bus')
  assert.equal(player.visible,false)
  let last={...player},minY=player.y,distance=0,maximumStep=0,rung=false
  for(let i=0;i<26000&&context.focus.owns;i++){
    if(!rung&&/到站下车/.test(traffic.near().text)){
      traffic.near().fn()
      assert.ok(traffic.state.passenger.ring)
      rung=true
    }
    step()
    minY=Math.min(minY,player.y)
    if(!context.focus.owns)break
    const delta=Math.hypot(player.x-last.x,player.y-last.y,player.z-last.z)
    maximumStep=Math.max(maximumStep,delta)
    distance+=delta
    last={...player}
  }
  assert.ok(rung)
  assert.equal(context.focus.owns,false)
  assert.equal(player.visible,true)
  assert.ok(messages.at(-1).includes(bay.destination),messages.at(-1))
  assert.ok(distance>2050&&Math.abs(distance-bay.distance)<12)
  assert.ok(Math.abs(context.time-bay.baseline)<4&&maximumStep<.58)
  assert.ok(!sg.inside(player.x,player.z))
  assert.equal(traffic.record().bus,1)
  assert.equal(events.filter(event=>event.name==='travel.ride').length,1)
  if(bay.destination==='T2 Arrival')assert.ok(minY< -3.38)
  console.log(bay.destination,{seconds:context.time,distance,maximumStep,minY,
    end:[player.x,player.y,player.z],persisted:context.save.read()})
}
