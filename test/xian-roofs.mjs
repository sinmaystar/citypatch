import assert from 'node:assert/strict'
import {key,index} from '../src/engine/survey/data.js'
import * as T from 'three'
import {castDistrict,districtShadow} from '../cities/xian/render/district-shadow.js'
import {roofField} from '../cities/xian/render/roofs.js'

const walls=new Map(),groves=new Map()
const data={walls,grade:()=>414,base:f=>f.baseY,plants:{cached:id=>groves.get(id)}}
const u={},update=roofField(data,u)
const map=u.xaRoof.value
function sample(x,z){
  const centre=u.xaRoofCentre.value
  const {data,width}=map.image
  const k=4*(width*(width/2+Math.floor((z-centre.y)/2))+width/2+Math.floor((x-centre.x)/2))
  return [(256*data[k]+data[k+1])/16,data[k+2],data[k+3]]
}

// Concave lot across both bin and tile boundaries. A steep roof at the
// corner should occlude the shorter ridge but leave the entrance clear.
const lot={pts:[-85,-81,-55,-81,-55,-37,-15,-37,-15,-81,33,-81,33,13,-85,13],
  baseY:414.5,h:33.75,top:-81,left:-85,right:33,bottom:13}
index(walls,lot,2)
const returnWing={pts:[-23,-13,31,-13,31,7,-23,7],baseY:412,h:51,
  top:-13,left:-23,right:31,bottom:7,roofY:x=>463-Math.abs(x)*.25}
index(walls,returnWing,2)
const passage={pts:[43,-41,73,-41,73,17,43,17],platform:true,baseY:408.25,h:3.68,
  top:-41,left:43,right:73,bottom:17}
const ramp={...passage,h:9,roofY:x=>414+(x-61)*.18}
index(walls,passage,2)
index(walls,ramp,2)
update({x:0,z:0})
assert.deepEqual(sample(-67,-63),[448.25,255,255])
assert.deepEqual(sample(-35,-63),[0,0,0])
assert.deepEqual(sample(11,5),[460.25,255,255])
assert.deepEqual(sample(1,-1),[462.75,255,255])
assert.deepEqual(sample(255,19),[0,0,0])
assert.deepEqual(sample(47,3),[0,0,0],'Buried concourse cannot shadow the plaza')
assert.deepEqual(sample(61,3),[0,0,0],'Ramp reaches street grade')
assert.deepEqual(sample(71,3),[415.8125,255,255],'Keep the exposed part of the ramp')
const version=map.version
update({x:35,z:3})
assert.equal(map.version,version)
groves.set(key(0,0),[{x:255,z:19,y:401,h:11,radius:.3,kind:'plane'}])
update({x:42,z:8})
assert(map.version>version)
const canopy=sample(257,19)
assert(canopy[0]>409&&canopy[2]>0&&canopy[2]<200)
const slice=map.version
update({x:145,z:120})
assert.equal(map.version,slice)
update({x:149,z:-154})
assert(map.version>slice)
assert.deepEqual(sample(257,19),canopy)
assert.deepEqual(sample(11,5),[460.25,255,255])
assert.deepEqual(sample(-67,-63),[448.25,255,255])
update({x:4718,z:1354})
assert.deepEqual(sample(4719,1355),[0,0,0])
update({x:-15,z:-2})
assert.deepEqual(sample(1,-1),[462.75,255,255])
assert.deepEqual(sample(257,19),canopy)
data.destruction={structures:{version:1,hides:f=>f===returnWing},trees:{version:0}}
update({x:-15,z:-2})
assert.deepEqual(sample(1,-1),[448.25,255,255])
assert.deepEqual(sample(257,19),canopy)
data.plants.standing=trees=>trees.filter(t=>t.x!==255)
data.destruction.trees.version++
update({x:-15,z:-2})
assert.deepEqual(sample(257,19),[0,0,0])
assert.deepEqual(sample(-67,-63),[448.25,255,255])
console.log('Xi’an roof heights, occlusion through gaps, crown streaming and overlap after re-centring')

const scene=new T.Scene(),district=new T.Group(),tile=new T.Group()
const eye=new T.PerspectiveCamera(),first=new T.WebGLRenderTarget(1,1)
scene.add(district)
district.userData.litDistrict=true
district.add(tile)
scene.background=new T.Color(0x12171d)
const front=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial())
const glass=front.clone()
glass.material=glass.material.clone()
glass.material.transparent=true
front.castShadow=glass.castShadow=true
tile.add(front,glass)
assert.ok(castDistrict(tile))
eye.position.set(-108,433,-114)
let target=first,captures=0,abort=false
const renderer={
 shadowMap:{autoUpdate:true,needsUpdate:true},
 getRenderTarget:()=>target,
 setRenderTarget:v=>target=v,
 render(world,camera){
  assert.equal(world,scene)
  assert.ok(!world.background&&world.overrideMaterial)
  assert.ok(target.depthTexture)
  assert.ok(!renderer.shadowMap.autoUpdate&&!renderer.shadowMap.needsUpdate)
  assert.ok(front.layers.test(camera.layers))
  assert.equal(glass.layers.test(camera.layers),false)
  if(abort)throw Error('interrupted capture')
  captures++
 }
}
const sky={sgLightDir:{value:new T.Vector3(.92,.22,-.33).normalize()},sgDirect:{value:1},sgDay:{value:1},xaHeightAGL:{value:19}}
const darken=districtShadow(renderer,sky,true,false)
darken(scene,eye)
const origin=new T.Vector3(-108,414,-114).applyMatrix4(sky.xaProjectionMatrix.value)
assert.ok(origin.length()<.002)
eye.position.x+=3
sky.sgLightDir.value.x+=.00001
sky.sgLightDir.value.normalize()
darken(scene,eye)
assert.equal(captures,1,'one stride should retain the distant shadow')
sky.sgDirect.value=0
eye.position.x+=110
darken(scene,eye)
assert.equal(sky.xaShadowStep.value,0)
assert.equal(captures,1,'night')
sky.sgDirect.value=1
darken(scene,eye)
assert.equal(captures,2,'moved beyond coverage')
district.userData.shadowVersion=1
darken(scene,eye)
assert.equal(captures,3,'new buildings')
sky.sgLightDir.value.set(.2,.78,.5).normalize()
abort=true
assert.throws(()=>darken(scene,eye),/interrupted capture/)
assert.equal(scene.background.getHex(),0x12171d)
assert.equal(scene.overrideMaterial,null)
assert.equal(target,first)
assert.ok(renderer.shadowMap.autoUpdate&&renderer.shadowMap.needsUpdate)
abort=false
darken(scene,eye)
assert.equal(captures,4,'restore the light after interruption')
sky.xaHeightAGL.value=720
eye.position.y+=701
darken(scene,eye)
assert.equal(captures,5,'aerial coverage')
console.log('District depth pass, cache, new tiles, low sun, flight and renderer state')
