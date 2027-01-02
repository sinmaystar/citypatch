import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Scene,Vector3} from 'three'
import {Survey} from '../src/engine/survey/data.js'
import {destructionSolids} from '../src/engine/destruction/solids.js'
import {destructibleTrees} from '../src/models/destruction/trees.js'
import {streets} from '../src/models/destruction/streets.js'
import {groves} from '../cities/xian/canopy/placement.js'
import {litDistrict,spill} from '../cities/xian/render/spill.js'
import {drawHardware} from '../cities/xian/streets/hardware.js'
import {streetPlan} from '../cities/xian/streets/fixtures.js'
import {installLanding,landing} from '../cities/xian/kerbside/layout.js'
import {installFixtures} from '../cities/xian/destruction/fixtures.js'

function district(){
  const data=new Survey(new Uint8Array(8200),{grid:{x:0,z:0,width:64,height:64},projection:{}})
  const signal={x:4,z:160,ux:1,uz:0,stop:6,half:4,yaw:Math.PI/2,phaseOffset:0}
  Object.assign(data,{land:()=>410,water:()=>0,grade:()=>410,cover:()=>2,zone:()=>2,places:[],
    shore:{signed:()=>30},crossings:{get:t=>({lights:t.id===0?[signal]:[],stripes:[]}),at:()=>false},
    districts:{reserve:()=>false,trees:[12,48,96].map(x=>({x,y:410,z:122,h:11,kind:'plane'}))}})
  data.plants=groves(data,{spawn:{x:82,z:18},stops:[]},[])
  data.furniture=streetPlan(data)
  installFixtures(data)
  const scene=new Scene(),solids=destructionSolids(data),dirtyCanopy=new Set()
  const space={map:data,trace:data.trace.bind(data)}
  const context={data,scene,solids,space,emit(){},dirtyCanopy}
  const trees=destructibleTrees(context),fixtures=streets(context)
  data.destruction={solids,streets:fixtures,trees,dirtyCanopy,structures:{hides:()=>false}}
  return {data,trees,fixtures,scene}
}

test('Xi’an uses the same standing trunks for shots, movement, ramming and offscreen blasts',()=>{
  const {data,trees,scene}=district()
  const eye=new Vector3(12,411.5,119),direction=new Vector3(0,0,1)
  const ray=()=>data.trace(eye,direction,5)
  const distance=ray()
  assert(distance<3)
  assert(data.push({x:12,z:122},410,.3,1.8,.2))
  const shot={position:eye.clone().addScaledVector(direction,distance),direction,damage:70,kind:'rifle'}
  assert(trees.impact(shot))
  assert.equal(ray(),distance)
  assert(trees.impact(shot))
  assert.equal(ray(),5)
  assert(!data.push({x:12,z:122},410,.3,1.8,.2))
  trees.explode({position:new Vector3(48,411,121),radius:4,damage:300})
  assert(trees.isDown(48,122))
  assert(trees.ram({position:new Vector3(96,410,123),yaw:0,width:2,length:5,height:2,speed:12,mass:3800,dt:1/60}))
  assert(trees.isDown(96,122))
  trees.present(eye)
  assert(scene.getObjectByName('Falling street tree'))
  for(let i=0;i<180;i++)trees.advance(1/60)
  trees.present(eye)
  assert(scene.getObjectByName('Felled street trees and stumps'))
  assert(data.trace(new Vector3(12,413,124),new Vector3(0,-1,0),5)<3)
})

function mount(data,level=2){
  const tile=data.tile(1,1),root=new Group()
  root.userData.emitters=[{x:30,y:410,z:43,k:2,gain:.8,r:5}]
  drawHardware(root,data,tile,level,{sgNight:{value:1}})
  data.destruction.streets.attach(root)
  return root
}

function shoot(data,post){
  const direction=new Vector3(1,0,0),origin=new Vector3(post.x-2,post.y+1.6,post.z)
  const distance=data.trace(origin,direction,4)
  assert(distance>1&&distance<2)
  const position=origin.addScaledVector(direction,distance)
  const contact=data.destruction.solids.contact(position)
  assert(contact)
  assert(data.destruction.streets.impact({...contact,position,direction,damage:150,kind:'rifle'}))
}

test('a knocked-down street light loses its light and pole while neighbouring shopfronts stay lit',()=>{
  const {data,fixtures,scene}=district(),tile=data.tile(1,1)
  const lamp=data.furniture.get(tile).props.find(d=>d.kind==='lantern')
  assert(lamp)
  const root=mount(data)
  assert(root.getObjectByName('Lantern glow'))
  assert(root.getObjectByName('Lamplight on sidewalks and lanes'))
  const outdoors=litDistrict(),u={}
  scene.add(outdoors)
  outdoors.add(root)
  const update=spill({extensions:{has:()=>false}},u)
  const sample=channel=>{
    update(scene,{position:lamp})
    return u.irradiance.value.image.data.some((value,i)=>i%4===channel&&value>0)
  }
  assert(sample(0)&&sample(2))
  const lit=root.userData.emitters
  assert(data.push({...lamp},lamp.y,.2,1.8,.2))
  shoot(data,lamp)
  assert(!sample(0)&&sample(2))
  assert.equal(root.userData.emitters.length,lit.length-1)
  assert.deepEqual(root.userData.emitters,[{x:30,y:410,z:43,k:2,gain:.8,r:5}])
  assert(!root.getObjectByName('Lantern glow'))
  assert(!root.getObjectByName('Lamplight on sidewalks and lanes'))
  assert(root.getObjectByName('Falling street lamp'))
  assert(!data.push({...lamp},lamp.y,.2,1.8,.2))
  for(let i=0;i<180;i++)fixtures.step(1/60)
  assert(!root.getObjectByName('Falling street lamp'))
  const probe=()=>data.trace(new Vector3(lamp.x+3,lamp.y+3,lamp.z),new Vector3(0,-1,0),5)
  assert(probe()<3)
  fixtures.drop(root)
  assert.equal(probe(),5)
  const next=mount(data,1)
  assert(!next.getObjectByName('Lantern glow'))
  assert(probe()<3)
})

test('offscreen blasts affect the neighbouring tile’s signal, even without an original survey block',()=>{
  const {data,fixtures}=district(),tile=data.tile(1,1)
  const post=data.furniture.get(tile).props.find(d=>d.kind==='signal')
  assert(post&&post.x<0)
  assert(!data.blocks.has(tile.id))
  assert(data.push({...post},post.y,.2,1.8,.2))
  fixtures.explode({position:new Vector3(post.x,post.y+1,post.z-1),radius:3,damage:350})
  assert(fixtures.isDown(tile,'signal',post))
  assert(!data.push({...post},post.y,.2,1.8,.2))
  for(let i=0;i<180;i++)fixtures.step(1/60)
  const root=mount(data)
  assert(!root.getObjectByName('Red, amber and green lenses'))
  assert(root.getObjectByName('Lantern glow'))
})

test('bus-stop boards and poles clear each movement cell without removing a nearby shelter',()=>{
  const {data,fixtures}=district(),tile=data.tile(1,1)
  const stops=[0,1,2].map(kind=>landing(data,[[0,0,'',0,'']],[0,64*16,(64+kind*12)*16,0,kind]))
  for(const p of stops)installLanding(data,p)
  data.kerbside={tiles:new Map([[tile.id,stops]])}
  const root=mount(data,0)
  for(const p of stops.slice(0,2)){
    const x=p.kind?p.x+.518:p.x
    assert(data.push({x,z:p.z+.04},p.y,.2,1.7,.2))
    assert(data.push({x,z:p.z-.04},p.y,.2,1.7,.2))
    const direction=new Vector3(0,0,1),origin=new Vector3(p.x,p.y+2,p.z-2)
    const distance=data.trace(origin,direction,4)
    assert(distance>1.8&&distance<2)
    const position=origin.addScaledVector(direction,distance)
    assert(fixtures.impact({...data.destruction.solids.contact(position),position,direction,damage:50,kind:'melee'}))
    assert(root.getObjectByName('Falling street sign'))
    assert(!data.push({x,z:p.z+.04},p.y,.2,1.7,.2))
    assert(!data.push({x,z:p.z-.04},p.y,.2,1.7,.2))
    for(let i=0;i<180;i++)fixtures.step(1/60)
    assert.equal(data.trace(new Vector3(p.x,p.y+2,p.z-2),direction,4),4)
    assert(data.trace(new Vector3(p.x,p.y+3,p.z+2),new Vector3(0,-1,0),5)<3)
  }
  const shelter=stops[2]
  assert.equal(data.soffit(shelter.x,shelter.z,shelter.y),shelter.y+2.54)
  assert(data.push({x:shelter.x,z:shelter.z-.18},shelter.y,.2,1.7,.2))
})
