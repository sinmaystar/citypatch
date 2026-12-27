// Hail a current taxi, board at the kerb, and follow a marked road trip.
import assert from 'node:assert/strict'
import {surveyRoads,hailTaxi,measureTaxi} from './fixtures/traffic-survey.mjs'

const {sg,ride}=surveyRoads()
const start={x:-5881,y:28,z:-3482,yaw:2.07}
const goals=[[-5615,-3335],[-3112,-1266],[-4200,-940],[-5663,-3210],[-4699,-1985]]
for(const [x,z] of goals.slice(0,+(process.argv[2]||5))){
  const rig=ride(start)
  const {traffic,context,player,messages,step}=rig
  context.navigation.waypoint={x,z,name:'目的地'}
  step(undefined,0)
  const nearest=v=>Math.hypot(v.position.x-start.x,v.position.z-start.z)
  const taxi=traffic.state.vehicles.filter(v=>v.kind==='taxi'&&v.road==='Orchard Road').sort((a,b)=>nearest(a)-nearest(b))[0]
  assert.ok(taxi)
  hailTaxi(rig,sg,taxi)
  const trip=measureTaxi(rig,sg)
  console.log('Trip',x,z,trip,messages)
  assert.equal(context.focus.owns,false)
  assert.ok(trip.remaining<24&&messages.at(-1).includes('已下车'),'missed road destination')
  assert.equal(trip.wrongWay,0)
  assert.equal(trip.inside,0)
  assert.ok(trip.maximumTurn<.18&&trip.maximumStep<.59)
  assert.ok(player.visible&&!sg.inside(player.x,player.z))
  assert.equal(context.save.read().taxi,1)
}
