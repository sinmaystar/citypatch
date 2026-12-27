import assert from 'node:assert/strict'
import test from 'node:test'
import {mountPlugins} from '../../src/engine/plugins.js'
import {create} from './index.js'
import {check} from './build.mjs'
import {translator} from '../../src/engine/locale.js'
import cn from './locales/zh-CN.json' with {type:'json'}

const t=translator('swimming',{'zh-CN':cn},'zh-CN')

function fixture(state={},options={}){
 const data={x:-9,z:0,y:18,yaw:Math.PI/2,swimming:true,velocity:{x:0,y:0,z:0},...options.player}
 const config=options.config??{basins:[{id:'terrace',name:'计时池',origin:[0,0,0],rotationY:0,water:18,sections:[[-10,-2,2],[10,-2,2]],
   axis:'length',reward:30,...options.basin}]}
 let time=0,writes=structuredClone(state),coins=0,api
 const notes=[],sounds=[]
 function walk(dt,input){
   const sprint=input.keys.has('ShiftLeft')||input.keys.has('ShiftRight')
   const profile=api.movement(data,{sprint,forward:+input.keys.has('KeyW')-input.keys.has('KeyS')},dt)
   data.velocity.x=input.keys.has('KeyW')?(profile?.speed??4):input.keys.has('KeyS')?-(profile?.speed??4):0
   data.x+=data.velocity.x*dt
 }
 const runtime=mountPlugins([{id:'swimming'}],(entry,focus,available)=>{
   api=create({
     config,t,touch:false,save:{read:()=>writes,
       write:data=>{writes=structuredClone(data);return true},
       award(amount,data){
         if(options.blocked)return false
         coins+=amount
         return this.write(data)
       }},
     get player(){return {...data,velocity:{...data.velocity}}},
     get time(){return time},
     get available(){return available()},
     focus,avatar:{walk,locomotion:()=>Symbol()},
     sound:name=>sounds.push(name),notify:text=>notes.push(text)
   })
   return {api}
 })
 function step(seconds,keys=[],taps=[]){
   const count=Math.ceil(seconds/.02),dt=seconds/count
   for(let i=0;i<count;i++){
     time+=dt
     runtime.tick(dt,{keys:new Set(keys),taps:new Set(i?[]:taps),mx:0,mz:0},walk)
   }
 }
 return {data,config,runtime,api,step,notes,sounds,get record(){return writes},get coins(){return coins}}
}

test('pool end is interactive on the upper floor and carries the swimming sprint hint',()=>{
 const q=fixture()
 assert.match(q.runtime.near()?.text,/20 米计时/)
 assert.equal(q.runtime.at(q.data),'计时池')
 assert.equal(q.api.movementButtons.ShiftLeft,'冲刺')
 const pace=q.api.movement(q.data,{sprint:false},0)
 const sprint=q.api.movement(q.data,{sprint:true},0)
 assert.ok(sprint.speed>pace.speed)
 assert.equal(sprint.mode,'swim')
 assert.equal(typeof sprint.locomotion,'symbol')
 q.data.y=0
 assert.equal(q.runtime.near(),undefined)
 q.data.swimming=false
 assert.equal(q.api.movement(q.data,{sprint:true},0),undefined)
 assert.equal(q.runtime.canFloat(q.data.x,q.data.z),true)
 q.runtime.dispose()
})

test('a failed wallet write leaves the timed lane available for its first reward',()=>{
 const q=fixture({}, {blocked:true})
 q.step(.02,[],['KeyE'])
 q.step(8.3,['KeyW','ShiftLeft'])
 assert.equal(q.coins,0)
 assert.deepEqual(q.record,{})
 assert.deepEqual(q.runtime.records.swimming,{best:{}})
 assert.match(q.notes.at(-1),/未保存/)
 const next=fixture(q.record)
 next.step(.02,[],['KeyE'])
 next.step(8.3,['KeyW','ShiftLeft'])
 assert.equal(next.coins,30)
 next.runtime.dispose()
 q.runtime.dispose()
})

test('crossing the pool writes a personal best and reloading displays it at either wall',()=>{
 const q=fixture()
 q.step(.02,[],['KeyE'])
 assert.equal(q.runtime.id,'swimming')
 assert.equal(q.runtime.states.swimming.started,null)
 q.step(8.3,['KeyW','ShiftLeft'])
 const best=q.record.best.terrace
 assert.ok(best>6&&best<9,best)
 assert.equal(q.runtime.id,undefined)
 assert.equal(q.coins,30)
 assert.deepEqual(q.runtime.records.swimming,{best:{terrace:best}})
 assert.match(q.notes.at(-1),/个人最佳/)
 const next=fixture(q.record,{player:{x:9.3}})
 assert.match(next.runtime.near()?.text,/最快/)
 next.step(.02,[],['KeyE'])
 next.step(8.4,['KeyS','ShiftRight'])
 assert.equal(next.runtime.id,undefined)
 assert.equal(next.coins,0)
 next.runtime.dispose()
 q.runtime.dispose()
})

test('interaction cancellation or leaving mid-lane prevents a reward and saved time',()=>{
 for(const leave of [false,true]){
   const q=fixture()
   q.step(.02,[],['KeyE'])
   q.step(3.2,['KeyW'])
   assert.ok(q.runtime.states.swimming.started>0)
   if(leave){q.data.z=3;q.step(.02)}
   else q.step(.02,[],['KeyE'])
   assert.equal(q.runtime.id,undefined)
   assert.deepEqual(q.record,{})
   assert.equal(q.coins,0)
   q.runtime.dispose()
 }
})

test('build rejects missing geometry and section data that cannot define a lane',()=>{
 assert.throws(()=>check({config:{basins:[{id:'absent'}]},layers:new Set()}),/absent.*needs geometry/)
 const q=fixture()
 const [basin]=q.config.basins
 basin.sections.reverse()
 assert.throws(()=>check({config:q.config,layers:new Set()}),/terrace\/sections/)
 q.runtime.dispose()
})


test('free swim works without a race, never pays or saves a time and stops on shore',()=>{
 const q=fixture({}, {config:{}})
 assert.equal(q.runtime.near(),undefined)
 const normal=q.api.movement(q.data,{forward:1},0)
 assert.equal(normal.speed,4.1)
 assert.ok(q.api.movement(q.data,{sprint:true},0).speed>normal.speed)
 q.step(1.11,['KeyW'])
 assert.equal(q.sounds.filter(name=>name==='swim-stroke').length,2)
 assert.deepEqual(q.api.movementButtons,{ShiftLeft:'冲刺'})
 q.data.swimming=false
 q.step(.8,['KeyW'])
 assert.deepEqual(q.api.movementButtons,{})
 assert.equal(q.sounds.filter(name=>name==='swim-stroke').length,2)
 assert.deepEqual(q.record,{})
 assert.equal(q.coins,0)
 q.runtime.dispose()
})
