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
