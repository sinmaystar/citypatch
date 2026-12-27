import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Vector3} from 'three'
import {makeActor} from '../../src/models/actors/actors.js'
import {createRodGesture} from './models/rod.js'

const cases=[
 {cast:{stage:0,phase:0},tip:[.471385257,2.158981759,-2.205608681],bend:.046},
 {cast:{stage:0,phase:.277},tip:[.497910785,1.707742960,-2.464391504],bend:.046},
 {cast:{stage:1,phase:.17},tip:[.475221031,2.106850293,-2.231470909],bend:.055447268},
 {cast:{stage:2,phase:.137,tension:.57},tip:[.981436208,2.709148025,-1.520722755],bend:.561802924},
 {cast:{stage:2,phase:1.431,tension:.487},tip:[.820893216,2.305075472,-1.974723762],bend:.416783719},
 {landing:{phase:.276},tip:[.290763504,3.150174512,-1.015913155],bend:.509454557},
 {landing:{phase:.627},tip:[.232566797,3.070816839,-1.195210746],bend:.413821307},
 {seated:true,cast:{stage:2,phase:1.431,tension:.487},tip:[.716037725,2.890274541,-1.733001949],bend:.337289153}
]

test('rod keeps the observed line anchor and flex from the cast to release and deck',()=>{
 const actor=makeActor(),rod=createRodGesture(),tip=new Vector3()
 assert.equal(actor.getObjectByName('fishing-rod'),undefined)
 for(const [i,{cast,landing,tip:expected,bend,seated}] of cases.entries()){
   if(seated){
     rod.reset()
     actor.userData.pose({casual:true,t:4+7*.091,dt:.091})
     assert.equal(actor.getObjectByName('fishing-rod'),undefined)
   }
   const t=4+(seated?8:i)*.091,dt=i===0?0:.091
   actor.userData.pose({casual:true,t,dt,rider:seated?{}:undefined,gesture:rod.pose(t,dt,!!seated,cast,landing)})
   const actual=actor.userData.anchor('tool-tip',tip.set(0,0,0))
   assert.ok(actual.distanceTo(new Vector3(...expected))<2e-9)
   assert.ok(Math.abs(actor.getObjectByName('fishing-rod').morphTargetInfluences[0]-bend)<2e-9)
 }
 actor.userData.pose({casual:true})
 assert.equal(actor.getObjectByName('fishing-rod'),undefined)
 rod.dispose()
})

const boats=new URL('../boating/models/speedboat.js',import.meta.url)
test('A seated rod gesture adopts and releases its own equipment',{skip:!existsSync(boats)},async()=>{
 const hero=makeActor()
 const {boatModels}=await import(boats)
 const models=boatModels(),boat=models.make(),rod=createRodGesture()
 boat.userData.seat.add(hero)
 const gesture=rod.pose(0,1/60,true)
 const rider=boat.userData.seat.userData.rider
 hero.userData.pose({rider,gesture})
 const prop=hero.getObjectByName('fishing-rod')
 assert(prop?.visible)
 assert(prop.getWorldPosition(new Vector3()).y>1)
 hero.userData.pose({rider})
 assert.equal(hero.getObjectByName('fishing-rod'),undefined)
 rod.dispose()
 models.dispose()
})
