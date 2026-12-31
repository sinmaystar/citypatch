import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {Survey} from '../src/engine/survey/data.js'
import {plain} from '../cities/xian/geo/grade.js'
import {region} from '../cities/xian/geo/region.js'
import {waterways} from '../cities/xian/geo/water.js'
import {claimsModern,installModern} from '../cities/xian/modern/layout.js'
import {drawModern} from '../cities/xian/modern/view.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
const area=region(gunzipSync(input('geo/region.gz')),plain(data))
data.readVectors(area.blocks.routes,0)
data.shore=waterways(area)
data.grade=area.grade
data.land=data.shore.land
data.water=data.shore.height

// Only one mapped building should leave the neighbourhood stream.
const local=data.buildings.filter(f=>f.right>=-429&&f.left<=-309&&f.top<1078&&f.bottom>971)
const matches=local.filter(claimsModern)
assert.equal(matches.length,1)
const [plot]=matches
assert.deepEqual([plot.left,plot.right,plot.top,plot.bottom],[-425.125,-319,976.5,1066.375])
for(const [id,list] of data.walls)data.walls.set(id,list.filter(f=>!claimsModern(f)))
const modern=installModern(data)
const tile=data.tile(plot.x,plot.z)
const sites=modern.tiles.get(tile.id)
assert.equal(sites.length,1)
const base=sites[0].y
const blocked=(x,y,z)=>data.push({x,y,z},y,.34,1.78,.2)
for(const [x,z] of [[-411,977],[-408,1010],[-385,1050],[-370,1043],[-338,1065],[-321,1057]]){
  assert.ok(blocked(x,data.land(x,z),z),'open podium at '+[x,z])
}
for(let i=0;i<=170;i++){
  const x=-430+i*.5,z=974.61
  assert.equal(blocked(x,data.land(x,z),z),false,'blocked approach at '+x)
}
for(const [x,z,face] of [[-411.11,975.19,976.539],[-366.86,1031.94,1033.91]]){
  const low=data.land(x,z)
  assert.equal(blocked(x,low,z),false,'blocked canopy')
  assert.ok(Math.abs(data.soffit(x,z,low)-base-4.46)<.01,'canopy clearance')
  assert.ok(blocked(x,low,face-.52),'walked through hotel doors')
}
assert.equal(blocked(-403,base+89,1009),false,'mast blocked nearby airspace')
assert.equal(blocked(-401.99,base+89,1018.78),true,'missing south mast')
assert.equal(blocked(-355,base+65,1060),false,'false rooftop over barrel')

const triangles=[],labels=[]
for(const level of [2,1,0,-1,-2]){
  const root=new Group()
  drawModern(root,data,tile,level,{})
  const {geometry}=root.children.find(mesh=>mesh.name==='Xi’an towers')
  triangles.push(geometry.index.count/3)
  for(const field of Object.values(geometry.attributes)){
    assert.ok(field.array.every(Number.isFinite),'invalid hotel vertex at '+level)
  }
  function sample(x,z,y,maxGap=.18){
    const origin=new Vector3(x,base+117,z)
    const ray=new Raycaster(origin,new Vector3(0,-1,0))
    const roof=ray.intersectObjects(root.children,false)[0]?.point.y
    const solid=data.ground(x,z)
    assert.ok(Math.abs(roof-solid)<maxGap,'roof mismatch at '+[level,x,z,roof,solid])
    assert.ok(Math.abs(solid-base-y)<.06,'unexpected roof at '+[x,z,solid-base])
    if(level===2)labels.push((solid-base).toFixed(2))
  }
  // Both masts, the cupola, the flared canopy and the shared podium.
  sample(-401.99,1018.78,99.68)
  sample(-403.43,1016.22,98.29)
  sample(-402.71,1017.5,82.56)
  sample(-395.36,1017.5,79.92)
  sample(-414.1,1017.5,75.44)
  sample(-388,1040,16.95)
  sample(-398.62,1049,18.59)
  sample(-411.11,975.19,5.49)
  sample(-366.86,1031.94,5.49)
  sample(-326,1057,16.95)
  // The barrel profile must agree at both ends, even at the far LOD.
  for(const x of [-365,-351,-342.42]){
    sample(x,1060.3,63.11)
    sample(x,1057.3,62.29)
    sample(x,1063.3,62.29)
  }
  for(const mesh of root.children)mesh.geometry.dispose()
}
assert.ok(triangles.at(-1)<triangles[0])
console.log('Ginwa Plaza tower heights above datum',base.toFixed(3),labels,'triangles',triangles)
