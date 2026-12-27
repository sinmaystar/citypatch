import assert from 'node:assert/strict'
import test from 'node:test'
import {Space} from '../../src/engine/space.js'
import {V} from '../../src/engine/math.js'
import {deckHeight,dismountPoint,parkContact,roadBlocked} from '../../src/engine/hulls.js'
import {vehicleTools} from '../../src/client/world-queries.js'

function register(spec,yaw){
  const vehicles=[]
  const space={vehicles,map:{},cells:new Map()}
  const tools=vehicleTools({space,vehicles},[],()=>{},{})
  tools.add({id:'launch',kind:'boat',position:{x:10,y:0,z:8},yaw,spec})
  const point=(z,x=0)=>({x:10+x*Math.cos(yaw)-z*Math.sin(yaw),z:8+x*Math.sin(yaw)+z*Math.cos(yaw),y:0})
  return {point,space,vehicles}
}

test('a rotated twelve metre vehicle supports landing and separates pedestrians and other vehicles at both ends',()=>{
  for(const yaw of [0,Math.PI*.25,Math.PI*.5,-1.3])for(const side of [-1,1]){
    const spec={width:2,length:12,height:2}
    const {vehicles,point,space}=register(spec,yaw)
    assert.equal(deckHeight(vehicles,point(5*side).x,point(5*side).z,3,0),2)
    assert.equal(deckHeight(vehicles,point(5*side).x,point(5*side).z,1,0),0)
    const p=point(6.12*side),pos={...p}
    assert.equal(parkContact(vehicles,p,pos,.35,1.8,.3,'foot'),true)
    const clear=point(6.35*side)
    assert(Math.hypot(pos.x-clear.x,pos.z-clear.z)<1e-6)
    const other={spec,yaw,p:point(11.5*side)}
    vehicles.push(other)
    assert.equal(roadBlocked(space,other,.2,1.9),true)
    assert.equal(parkContact(vehicles,other.p,{...other.p},1,2,.1,'vehicle'),true)
    other.p=point(12.01*side)
    assert.equal(roadBlocked(space,other,.2,1.9),false)
  }
})

test('a stepped bow may extend beyond its chassis and stays detached from author edits',()=>{
  const spec={width:2,length:3,height:2,sections:[[1,-1,1,2],[.8,-7,-1,.9]]}
  const {vehicles,point}=register(spec,0)
  spec.sections[1][1]=-3
  const p=point(-6.9)
  assert.equal(deckHeight(vehicles,p.x,p.z,1,0),.9)
  assert(parkContact(vehicles,p,{...p},.3,2,.3,'foot'))
  assert.throws(()=>register(undefined,0),/requires a spec/)
  assert.throws(()=>register({...spec,sections:[]},0),/sections/)
})

test('side and end exits clear the full hull and reject a blocked or submerged landing',()=>{
  const space=new Space({ground:()=>2,surface:()=>2,land:()=>2,water:()=>0,
    bounds:{west:-50,east:50,north:-50,south:50}})
  const v={p:V(0,2,0),yaw:0,spec:{width:4,length:12,height:3}}
  space.vehicles.push(v)
  const side=dismountPoint(space,v)
  assert(Math.abs(side.x)>2.35)
  for(const x of [-2.2,2.2])space.block(x,0,.19,1,2,5)
  const end=dismountPoint(space,v)
  assert(Math.abs(end.z)>6.35)
  space.map.water=()=>2.5
  assert.equal(dismountPoint(space,v),undefined)
})
