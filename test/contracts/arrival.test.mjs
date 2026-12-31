import test from 'node:test'
import assert from 'node:assert/strict'
import {withoutAvatar} from '../../src/client/scene-tools.js'
import {Player} from '../../src/client/player.js'
import {Space} from '../../src/engine/space.js'
import {V} from '../../src/engine/math.js'
import {controlStack} from '../../src/engine/focus.js'
import {routeLevelHint,waypointReached} from '../../src/engine/navigation.js'
import {checkLayout} from '../../tools/layout.mjs'

test('the title leaves the selected camera ready for the first walk frame',()=>{
  for(const visible of [true,false]){
    const host={hero:{visible}}
    const draw=()=>host.hero.visible
    assert.equal(withoutAvatar(host,draw),false)
    assert.equal(draw(),visible)
    assert.throws(()=>withoutAvatar(host,()=>{
      withoutAvatar(host,draw)
      assert.equal(draw(),false)
      throw Error('lost context')
    }),/lost context/)
    assert.equal(draw(),visible)
  }
})

test('a blocked landing preserves the ride, route and position until a clear retry',()=>{
  const floor=()=>0
  const space=new Space({bounds:{west:-10,east:10,north:-10,south:10},
    land:floor,surface:floor,ground:floor,water:()=>-2})
  const parked={p:V(5,0,5),yaw:0,spec:{width:2,length:4,height:1.5}}
  space.vehicles.push(parked)
  const stack=controlStack(),calls=[]
  const cab=stack.forEntry({api:{exit:reason=>calls.push(reason)}})
  assert(cab.start())
  const waypoint={x:7,y:0,z:7}
  const host=Object.assign(Object.create(Player.prototype),{
    p:V(-5,0,-5),waypoint,space,
    resolveLanding(point){return this.clearLanding(point)?point:undefined},
    landAt(point){this.p.copy(point);this.waypoint=null},
    plugins:{get canTravel(){return stack.canTravel},leave:stack.leave,reset:(...args)=>calls.push(args)}
  })
  const destination={x:5,y:0,z:5,name:'Courtyard'},feedback=[]
  const attempt=()=>host.arrive(destination,text=>feedback.push(text))
  assert.equal(attempt(),false)
  assert.equal(feedback.length,1)
  assert.deepEqual(host.p.toArray(),[-5,0,-5])
  assert.equal(host.waypoint,waypoint)
  assert(cab.owns)
  assert.deepEqual(calls,[])
  parked.p.set(1,0,0)
  assert(attempt())
  assert(!cab.active)
  assert.deepEqual(host.p.toArray(),[5,0,5])
  assert.equal(host.waypoint,null)
  assert.deepEqual(calls,['travel',['arrival',destination]])
})

test('an overlay cannot partly unwind a stack when travel is refused',()=>{
  const stack=controlStack(),calls=[]
  const entry={api:{platform:{role:'ride'},travel:false,exit(reason){calls.push(['ride',reason]);return false}}}
  const ride=stack.forEntry(entry)
  const guest=stack.forEntry({api:{exit:reason=>calls.push(['guest',reason])},overlays:['ride']})
  assert(ride.start()&&guest.start())
  assert.equal(stack.leave('travel'),false)
  assert(ride.active&&guest.owns)
  assert.deepEqual(calls,[])
  entry.api.travel=true
  assert(stack.leave('travel'))
  assert(!guest.active&&!ride.active)
  assert.deepEqual(calls,[['guest','travel'],['ride','travel']])
})

test('navigation keeps a marker one floor above or below the player',()=>{
  const goal={x:-3039.3215,y:2.149,z:-2515.2977},upstairs={...goal,y:81.92}
  assert.equal(waypointReached(upstairs,goal),false)
  const hint=routeLevelHint(upstairs,goal)
  assert(hint&&hint!==routeLevelHint(goal,upstairs))
  assert(waypointReached({...goal,x:goal.x+1,y:goal.y+.3},goal))
  assert(!waypointReached({...goal,z:goal.z+4.1},goal))
  assert.equal(routeLevelHint(goal,goal),'')
})


test('district atlas checks an authored upper stop at its actual floor',()=>{
  const map={
    bounds:{west:-20,east:20,north:-10,south:20},spawn:{x:-5,z:1},vehicles:[],
    blocks:[{x:5,z:5,yaw:0,width:4,depth:4,height:3}]
  }
  const stop={name:'Upper deck',x:5,z:5}
  assert.throws(()=>checkLayout({...map,stops:[stop]},[]),/Obstructed arrival at Upper deck/)
  assert.doesNotThrow(()=>checkLayout({...map,stops:[{...stop,y:3}]},[]))
})
