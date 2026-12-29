import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera} from 'three'
import {litDistrict,spill,shopfront,lantern} from '../cities/xian/render/spill.js'

const scene=new Scene(),district=litDistrict(),eye=new PerspectiveCamera(),u={}
const update=spill({extensions:{has:()=>false}},u)
const road=new Group(),bazaar=new Group()
scene.add(district)
district.add(road,bazaar)

lantern(road,{x:4,z:0,y:410,height:11,yaw:0,kind:'lamp'})
lantern(bazaar,{x:904,z:0,y:417,height:6,yaw:0,kind:'lantern'})
shopfront(bazaar.userData.emitters,{x:-2.5,z:-.83,w:5,c:1,s:0},410,true)
const texture=u.irradiance.value
function sample(x=0,z=0){
  update(scene,eye)
  const centre=u.irradianceOrigin.value
  const {data,width,height}=texture.image
  const t=4*((z-centre.z+height/2)*width+x-centre.x+width/2)
  return Array.from(data.slice(t,t+4))
}

eye.position.set(0,412,0)
const [lanterns,street,windows,datum]=sample()
assert.equal(lanterns,0)
assert.ok(street>.9&&windows>.72)
assert.ok(Math.abs(datum+2*(street+windows))<1e-5)
const first=texture.version
eye.position.x=5
sample()
assert.equal(texture.version,first)
eye.position.x=17
assert.deepEqual(sample(),[0,street,windows,datum])
road.visible=false
assert.deepEqual(sample(),[0,0,windows,-2*windows])
district.visible=false
assert.deepEqual(sample(),[0,0,0,0])
district.visible=true
eye.position.set(905,419,0)
const [red,white,gold]=sample(901)
assert.ok(red>.7&&white===0&&gold===0)
district.remove(bazaar)
assert.deepEqual(sample(901),[0,0,0,0])
console.log('Streetlights follow visible Xi’an tiles across camera shifts, tunnel entry and unload')
