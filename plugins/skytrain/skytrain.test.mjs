import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,Vector2} from 'three'
import {create} from './index.js'
import {shuttleSDK} from '../../test/support/shuttle-sdk.js'

const config={
  title:'湾区捷运',banner:'B A Y   T R A I N',
  photo:{profile:'bay-window',title:'湾区捷运车窗',subjectId:'cascade'},
  scenery:{subject:'海瀑',valley:'海谷',concourse:'大厅',appearance:'瀑布'},
  stations:[{name:'西站',en:'West Terminal',label:'二楼'}, {name:'东站',en:'East Terminal',label:'二楼'}]
}
function harness({touch,record}={}){
  const layer={
    route:{
      level:16,center:320,path:[[0,5,1,0,0],[645,5,1,0,645]],origin:[100,-38],yaw:0,
      platforms:[{id:6,x:20,y:10.1,z:5,sign:-1},{id:5,x:622,y:10.1,z:5,sign:1}]
    },
    cast(){},guest:()=>({rhythm:0}),
    makeArt(){
      return {root:new Group(),body:[],materials:{Carbody:new MeshBasicMaterial(),Cabins:new MeshBasicMaterial()},
        fixtures:{slides:[],parts:[]},reflection:{value:new Vector2()}}
    }
  }
  let travelled=0
  const sdk=shuttleSDK({layer:{skytrain:layer},config,touch,record,
    observe(topic,payload){
      if(topic==='camera.frame')return {subject:'cascade',framed:true}
      if(topic==='camera.caption')return '海瀑   89 分'
      if(topic==='travel.distance')travelled+=payload.metres
    }
  })
  return {sdk,train:sdk.use(create),get metres(){return travelled}}
}
function advance(sdk,ticks,key){
  if(key)sdk.input.taps.add(key)
  for(let i=0;i<ticks;i++)sdk.step()
}
function board(sdk,train,index=0){
  const {x,y,z}=train.destinations[index]
  // An overlapping underground rail station does not board this service.
  sdk.state.position.set(x,y-6,z)
  assert.equal(train.near(),undefined)
  sdk.state.position.y=y
  assert.match(train.near().text,index===0?/T5 · 途经海瀑/:/T6 · 途经海瀑/)
  train.near().fn()
  assert.equal(sdk.ctx.focus.owns,true)
}
test('only actual rail movement counts and a skip cannot award its distance',()=>{
  const run=harness()
  const {sdk,train}=run
  board(sdk,train)
  advance(sdk,40,'KeyJ')
  assert.equal(train.state.stage,'transfer')
  assert.equal(run.metres,0)
  assert.deepEqual(sdk.prints,[])
  advance(sdk,95)
  assert.equal(train.state.stage,'service')
  advance(sdk,40,'ArrowRight')
  assert.ok(train.state.distance>100)
  assert.ok(run.metres<3)
  advance(sdk,720)
  assert.ok(run.metres>40)
  train.near().fn()
  advance(sdk,34)
  assert.equal(sdk.ctx.focus.owns,false)
  assert.equal(sdk.state.visible,true)
  assert.ok(sdk.state.position.distanceTo(train.destinations[1])<.001)
  const done=sdk.events.find(e=>e.topic==='travel.ride')
  assert.equal(done.payload.metres,run.metres)
  assert.equal(done.payload.station,'T5')
})
test('touch and keyboard labels follow pose and capture profile-scoped prints',()=>{
  const {sdk,train}=harness({touch:true,record:{window:{src:'last-window'}}})
  train.collection('collection')
  assert.deepEqual(sdk.mounted[0].print,{src:'last-window'})
  board(sdk,train,1)
  advance(sdk,225)
  const standing=sdk.state.camera.position.y
  advance(sdk,219,'Space')
  assert.equal(train.buttons.Space,'起身')
  assert.ok(sdk.state.camera.position.y<standing-.25)
  advance(sdk,230,'KeyF')
  assert.equal(train.buttons.Space,'坐下')
  assert.ok(sdk.state.camera.position.y>standing-.05)
  advance(sdk,1,'Mouse0')
  assert.equal(sdk.record.window.src,'window-1')
  assert.equal(sdk.sounds.at(-1),'snap')
  assert.deepEqual(sdk.events.at(-1),{topic:'camera.shutter',payload:{profile:'bay-window'}})
  assert.equal(sdk.ctx.focus.end('reset'),true)
  assert.equal(sdk.state.visible,true)
  assert.deepEqual(train.buttons,{})
  assert.ok(sdk.state.position.distanceTo(train.destinations[1])<.001)
})
