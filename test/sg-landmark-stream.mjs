import assert from 'node:assert/strict'
import test from 'node:test'
import {setImmediate as turn} from 'node:timers/promises'
import {landmarkStream} from '../cities/singapore/map/landmark-stream.js'
import {arrival} from '../src/client/arrival.js'

test('approach, map and retry share detail without moving the player on failure',async()=>{
 const landmarks=landmarkStream(),home={x:0,z:0},site={x:500,z:45}
 const gate=Promise.withResolvers(),visited=[]
 let loads=0,released=0
 landmarks.add(p=>p.x>400,async()=>{
   if(++loads===1)await gate.promise
   return {bytes:70*1024*1024,dispose(){released++}}
 })
 landmarks.update(home)
 assert.equal(landmarks.prepare(home),null)
 await turn()
 assert.equal(loads,0)
 landmarks.update(site)
 const button={firstChild:{nodeValue:'Go'},isConnected:true,title:'',setAttribute(){},removeAttribute(){},getClientRects:()=>[{}],focus(){}}
 const trip=arrival({landmarks,arrive:p=>visited.push(p)},()=>{},()=>{})
 trip.visit(button,site)
 assert.equal(button.disabled,true)
 gate.reject(Error('503'))
 await turn()
 assert.equal(loads,1)
 assert.equal(button.disabled,false)
 assert.deepEqual(visited,[])
 trip.visit(button,site)
 await turn()
 assert.equal(loads,2)
 assert.deepEqual(visited,[site])
 assert.equal(landmarks.prepare(site),null)
 landmarks.update(home)
 assert.equal(released,1)
 await landmarks.prepare(site)
 assert.equal(loads,3)
})

test('short returns across the approach radius keep large detail until departure',async()=>{
 const stream=landmarkStream()
 let loads=0,released=0
 stream.add((p,approaching,margin=0)=>p.x<812+margin,async()=>{
   loads++
   return {bytes:87*1024*1024,dispose(){released++}}
 })
 for(const x of [828,803,828,803,828,803,828]){
   stream.update({x,z:0})
   await turn()
 }
 assert.equal(loads,1)
 assert.equal(released,0)
 stream.update({x:1100,z:0})
 assert.equal(released,1)
 stream.update({x:828,z:0})
 await turn()
 assert.equal(loads,1)
})

test('a failed approach warns nearby players and an explicit retry clears it',async()=>{
 const warnings=[],stream=landmarkStream(text=>warnings.push(text))
 let attempts=0
 stream.add((p,approaching)=>p.x<(approaching?9000:6000),async()=>{
   if(++attempts===1)throw Error('503')
   return {bytes:0}
 },()=> 'Retry from map')
 stream.update({x:8000,z:0})
 await turn()
 stream.update({x:7900,z:0})
 assert.deepEqual(warnings,[])
 stream.update({x:5000,z:0})
 stream.update({x:4900,z:0})
 assert.deepEqual(warnings,['Retry from map'])
 await stream.prepare({x:0,z:0})
 assert.equal(attempts,2)
 stream.update({x:2000,z:0})
 assert.equal(warnings.length,1)
})

test('a phone keeps one nearby monument and still prepares the airport on travel',async()=>{
 const stream=landmarkStream(undefined,true)
 const loads=[],released=[]
 for(const x of [0,200]){
   stream.addMonument({x,y:0,z:0},()=>true,async()=>{
     loads.push(x)
     return {bytes:1,dispose(){released.push(x)}}
   })
 }
 stream.add(p=>p.x>1000,async()=>{loads.push('airport');return {bytes:0}})
 const visit=x=>({x,z:0})
 stream.update(visit(0))
 await turn()
 stream.update(visit(115))
 await turn()
 assert.deepEqual(loads,[0])
 await stream.prepare(visit(200))
 stream.update(visit(200))
 assert.deepEqual(loads,[0,200])
 assert.deepEqual(released,[0])
 await stream.prepare(visit(1200))
 stream.update(visit(1200))
 assert.deepEqual(loads,[0,200,'airport'])
 assert.deepEqual(released,[0,200])
 stream.update(visit(0))
 await turn()
 assert.deepEqual(loads,[0,200,'airport',0])
})
