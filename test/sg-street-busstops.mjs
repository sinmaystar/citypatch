// Wait under actual surveyed shelters, board, ring and alight.
import assert from 'node:assert/strict'
import {installPlatforms} from '../cities/singapore/streets/layout.js'
import {busRoutes} from '../plugins/traffic/routes.js'
import {timetable} from '../plugins/traffic/bus.js'
import {surveyRoads} from './fixtures/traffic-survey.mjs'

const {sg,road,ride}=surveyRoads({airport:true})
const routes=busRoutes(road,'Singapore'),graph=road.topology()
installPlatforms(sg)
const shelter=sg.points.map((_,index)=>road.stop(index)).filter(point=>point?.bus.refs.length)
  .map(point=>road.platforms(point.x,point.z).find(stop=>stop.pt===point)).filter(Boolean)
const available=shelter.filter(stop=>timetable(routes,road,graph,stop).length)
const targets='09169 03011 84089 08121 82159 96091 75401 95209 42089'.split(' ')
const extra=+(process.argv[2]||0),start=+(process.argv[3]||0)
const codes=process.env.CODES?.split(',')||(extra?Array.from({length:extra},(_,i)=>available[(start+i*193)%available.length].pt.bus.code):targets)
console.log({services:routes.services,sheltered:shelter.length,scheduled:available.length,targets:codes.length})
for(const code of codes){
  const q=available.find(stop=>stop.pt.bus.code===code)
  assert.ok(q,'No scheduled shelter '+code)
  const {traffic,context,messages,player,step}=ride({
    x:q.x+q.ux*.459,y:q.y+.184,z:q.z+q.uz*.459,yaw:Math.atan2(q.ux,-q.uz)
  })
  context.time=start*.3476
  step()
  const hint=traffic.near()
  assert.match(hint?.text,/等候|搭乘/)
  hint.fn()
  let peakStep=0,peakTurn=0
  const before=context.time
  while(!context.focus.owns&&context.time-before<102&&traffic.state.waiting){
    step()
    if(traffic.state.waiting?.ready)traffic.near().fn()
  }
  assert.ok(context.focus.owns,'Arrival failed at '+code+' '+JSON.stringify(messages))
  const rider=traffic.state.passenger,target=rider.nextStop,wait=context.time-before
  assert.ok(rider.doors>.54&&rider.speed<.45)
  step('KeyF')
  let last=traffic.state.passenger??rider,distance=0
  for(let i=0;i<58800&&context.focus.owns;i++){
    step()
    const v=traffic.state.vehicles.find(row=>row.id===rider.id)
    const a=last.position,b=v.position
    const delta=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),angle=v.yaw-last.yaw
    distance+=delta;peakStep=Math.max(peakStep,delta)
    peakTurn=Math.max(peakTurn,Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle))))
    last=v
    if(v.waiting>45)break
  }
  assert.equal(context.focus.owns,false,'Did not reach '+target+' '+JSON.stringify(messages))
  assert.equal(last.stop,target)
  assert.ok(last.doors>.57&&last.speed<.36)
  assert.ok(peakStep<.61&&peakTurn<.174)
  assert.ok(player.visible&&player.y>0&&!sg.inside(player.x,player.z))
  assert.ok(Math.hypot(player.x-last.position.x,player.z-last.position.z)>=1.55)
  console.log({code,service:rider.service,model:rider.model,wait,distance,peakStep,peakTurn,target})
}
