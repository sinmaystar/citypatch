import test from 'node:test'
import assert from 'node:assert/strict'
import {frameInterior,interiorWeight,takeLook} from '../../src/engine/interior.js'
import {V} from '../../src/engine/math.js'
import {Footprint} from '../../src/engine/footprint.js'
import {Space} from '../../src/engine/space.js'

function fixture(){
  const zone=new Footprint(0,-4,3,4,0,3.7,0)
  const place={area:zone,zones:[zone]}
  const space=new Space({})
  space.block(1.97,0,1.03,.08,0,3)
  const focus={x:1.58,y:1.47,z:-2.67}
  return {places:{list:[place]},space,p:V(0,0,-1.37),camera:{aspect:.46},
    t:4,lastLook:0,vel:V(),yaw:0,pitch:.18,plugins:{near:()=>({focus})}}
}

test('the view contracts through a doorway but stays outside opaque walls',()=>{
  const {space,places}=fixture()
  const weight=(x,y,z)=>interiorWeight(V(x,y,z),places.list,space)
  assert.equal(weight(0,0,6),0)
  assert.equal(weight(0,0,-1),1)
  assert.equal(weight(2,0,.55),0)
  assert.equal(weight(2,5,-1),0)
  let earlier=0
  for(let z=4;z>=-2;z-=.05){
    const now=weight(0,0,z)
    assert(now>=earlier&&now-earlier<=.025)
    earlier=now
  }
})

test('framing preserves heading, respects reduced motion and yields to manual look',()=>{
  const g=fixture()
  for(let i=0;i<60;i++)frameInterior(g,1/60,true)
  assert(g.glance>.6)
  assert.equal(g.yaw,0)
  const view=g.glance
  takeLook(g)
  assert.equal(g.yaw,view)
  g.t+=4
  frameInterior(g,.1,true)
  assert.equal(g.glance,0)
  const quiet=fixture()
  quiet.reducedMotion=true
  frameInterior(quiet,1,true)
  assert.equal(quiet.glance,0)
})
