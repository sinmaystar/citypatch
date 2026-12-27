// Physical regression tests for the museum forecourt, garden walkways,
// observation deck and lifts. This uses live data and the game's own wall
// resolver instead of relying on a visual overlap test in the modeller.
import * as T from 'three'
import {strict as assert} from 'node:assert'
import {sg,city} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {mountPlugins} from '../src/engine/plugins.js'
import {create} from '../plugins/lifts/index.js'
import {layer} from '../cities/singapore/layers/lift-landings.js'
import settings from '../cities/singapore/plugins/lifts.json' with {type:'json'}
const root=new T.Group(),p=new T.Vector3()
const tick=buildIcons(root,sg,p)

function walk(a,b,r=.439){
 const q={x:0,z:0}
 const len=Math.hypot(a[0]-b[0],a[1]-b[1])
 const n=Math.max(1,Math.ceil(len/.091))
 for(let i=0;i<n;i++){
   q.x=a[0]+i*(b[0]-a[0])/n;q.z=a[1]+i*(b[1]-a[1])/n
   assert.equal(sg.ground(q.x,q.z,24.38),24)
   assert.equal(sg.push(q,24,r,1.84,.368),false,'Skyway clearance at '+q.x+', '+q.z)
 }
 return n
}
const w=sg.ways.find(f=>f.name==='OCBC Skyway'&&f.flags&1)
const points=w.pts
let samples=0
for(let i=2;i<points.length;i+=2)samples+=walk([points[i-2],points[i-1]],[points[i],points[i+1]])
console.log('OCBC Skyway / OSM corridor samples',samples)
assert.ok(samples>=2200)
let time=1
const sound=Object.assign(()=>{}, {pulse(){}})
const notices=[]
const teardown=[]
const lifts=mountPlugins([{id:'lifts'}],(plugin,focus,available)=>({api:create({
 config:settings.config,layers:{'lift-landings':layer(sg,{onDispose:fn=>teardown.push(fn)})},focus,
 get available(){return available()},
 get time(){return time},
 get player(){return {x:p.x,y:p.y,z:p.z}},
 avatar:{settle(){},pose:({position})=>p.copy(position)},
 camera:{cut(){}},sound,notify:notice=>notices.push(notice)
})}),{player:()=>p})
const input={keys:new Set(),taps:new Set(),mx:0,mz:0}
const landings=[[-2010.74,2.113,-778.6],[-2010.74,51.8,-776.6],
 [-2025,2.113,-728.02],[-2033.13,24,-734.132],
 [-1985.08,2.113,-801.8],[-1985.08,24,-803.812]]
for(const [id,loc] of landings.entries()){
 p.fromArray(loc)
 assert.ok(Math.abs(sg.ground(p.x,p.z,p.y+.347)-p.y)<.023)
 assert.equal(sg.push(p.clone(),p.y,.443,1.823,.361),false)
 const gate=root.getObjectByName('Grove lift '+id+' / left')
 let last=gate.position.length()
 for(let j=0;j<=52;j++){
  time+=1/60;tick(p,time)
  const d=gate.position.length()
  assert.ok(d>=last-.0001&&d-last<.141)
  last=d
 }
 assert.ok(Math.abs(last-1.069)<.003)
 assert.match(lifts.near()?.text,/电梯/)
 input.taps.add('KeyE')
 lifts.tick(1/60,input)
 input.taps.clear()
 assert.equal(lifts.id,'lifts')
 for(let j=0;j<141;j++){
  time+=1/60
  lifts.tick(1/60,input)
  tick(p,time)
 }
 assert.equal(lifts.id,undefined)
 assert.equal(notices.length,id+1)
 assert.deepEqual(p.toArray(),landings[id^1])
 assert.ok(gate.position.length()<.001)
}
console.log('All six lift arrivals, sliding leaves and level transfers passed.')
for(let i=0;i<38;i++){
 const r=52.19-i*.201
 const q={x:-2540.76+r*Math.cos(.773),z:-1226.89-r*Math.sin(.773)}
 const y=sg.ground(q.x,q.z,2.92)
 assert.ok(y>=2&&y<2.704)
 assert.equal(sg.push(q,y,.439,1.84,.36),false,'Museum steps')
}
for(const [x,z] of [[-2498.25,-1289.078],[-2540.672,-1286.531],[-2459.063,-1279.188]]){
 const shelter=city.find(f=>Math.hypot(f.x-x,f.z-z)<.01)
 assert.ok(shelter.resortIcon)
 assert.equal(sg.push({x,z},2,.43,1.84,.33),false)
}
for(const name of ['Flower Dome','Cloud Forest','The Canopy']){
 assert.ok(city.find(f=>f.name===name&&Math.abs(f.x+1900)<190)?.resortIcon)
}
console.log('Museum stairs, waterfront shelters, garden surveys passed.')
lifts.dispose()
for(const fn of teardown.reverse())fn()
