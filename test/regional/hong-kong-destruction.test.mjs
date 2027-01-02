import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {gunzipSync} from 'node:zlib'
import {runFlight} from '../../plugins/flight/support.mjs'
import {installDestruction} from '../../src/client/destruction.js'
import {V} from '../../src/engine/math.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {Effects} from '../../src/models/effects.js'

// Hong Kong runs the shared survey renderer with patrols but no ground
// weapons. Take off from a flat stretch south of a glazed facade.
test('a VTOL burst opens the surveyed windows and the firing lane survives a return flight',()=>{
  const read=file=>readFileSync('cities/hong-kong/'+file)
  const {config,sites}=JSON.parse(read('plugins/flight.json'))
  const bytes=gunzipSync(read('survey.bin.gz'))
  const data=new Survey(bytes,JSON.parse(read('survey.json')))
  data.readVectors(bytes)
  const map=surveySurface(JSON.parse(read('map.json')),data)
  Object.assign(map,{walls:data.walls,base:f=>data.base(f),
    cover:(x,z)=>data.cover(x,z),inside:(x,z)=>data.inside(x,z)})
  const {x,z}=data.project(114.0540388,22.5077387)
  const spawn={x,z,y:map.ground(x,z),yaw:0,pitch:-.048}
  let world
  const contacts=[]
  const session=runFlight({config,spawn,sites,map,city:'hong-kong',scenery:event=>{
    assert.equal(event.kind,'cannon')
    const origin=event.position.clone().addScaledVector(event.direction,-2)
    const range=()=>session.space.trace(origin,event.direction,20)
    const before=range()
    if(!world.hit(event))return false
    const after=range()
    if(after>before+1)contacts.push({x:event.position.x,before,range,after})
    return true
  }})
  const {scene,space,damage,step,move,player}=session
  const p=V().copy(player),fx=new Effects(scene)
  world=installDestruction({scene,space,damage,p,fx,audio:{play(){}}})
  step('KeyY')
  move(3.8)
  for(let i=0;i<180&&!session.runtime.near();i++)step('KeyW')
  step('KeyE')
  assert(session.flight.active)
  move(1.2)
  step('KeyX','KeyW')
  assert(session.flight.armed)
  for(let i=0;i<280;i++){
    step('KeyJ')
    world.step(1/60,p.copy(player))
    fx.update(session.camera,1/60)
  }
  assert(contacts.some(hit=>hit.x<x-.6)&&contacts.some(hit=>hit.x>x+.6),'expected holes on both sides of the nose')
  const hit=contacts[0]
  assert(Math.abs(hit.before-2)<.01)
  world.step(1/60,V(config.base.x,config.base.y,config.base.z))
  assert.equal(hit.range(),hit.after)
  world.step(1/60,p)
  assert.equal(hit.range(),hit.after)
})
