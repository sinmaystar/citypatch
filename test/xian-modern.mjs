import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {Survey} from '../src/engine/survey/data.js'
import {Space} from '../src/engine/space.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {plain} from '../cities/xian/geo/grade.js'
import {claimsModern,installModern} from '../cities/xian/modern/layout.js'
import {drawModern} from '../cities/xian/modern/view.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
data.land=data.grade=plain(data)
for(const [id,list] of data.walls)data.walls.set(id,list.filter(f=>!claimsModern(f)))
const modern=installModern(data)
assert.equal(modern.mirrors.length,8,'Jinye Road reflection volumes')
const natural=data.surface.bind(data)
data.surface=(x,z,top=Infinity)=>modern.surface(x,z,top,natural(x,z,top))
const space=new Space(surveySurface({},data))

function walk(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.26)
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n,y=space.height(a,b)
    assert.equal(space.move({x:a,y,z:b},0,0,.38,1.78,.2),false,'blocked at '+[a,b])
  }
}

assert.ok(data.inside(-106,7027),'TV tower base')
assert.ok(!data.inside(-102,7164),'museum courtyard')
walk(-106,7060,-106,7179)
walk(-77,7008,-77,7043)
// The two towers straddle a public court. The tall cadastral envelope
// formerly filled this space all the way to the pavement.
const local=(u,v)=>[-6155+u*Math.cos(2.6)-v*Math.sin(2.6),7397+u*Math.sin(2.6)+v*Math.cos(2.6)]
walk(...local(0,58),...local(0,-39))
walk(...local(-4.24,56),...local(-4.24,27))
assert.ok(data.inside(...local(-2.92,46.5)),'canopy support')
assert.ok(!data.inside(-6155,7397),'open square below bridge')
const clear=data.land(-6155,7397)
assert.ok(Math.abs(data.soffit(-6155,7397,clear)-clear-100)<.25,'bridge soffit')
walk(-6005,7296,-6005,7328.8)
walk(-6050,7363,-6050,7416)
walk(-5872,7317,-5872,7334)
walk(-6160,7549,-6160,7567)
walk(-6141,7498,-6124,7498)
walk(-6195,7219,-6195,7185)
assert.ok(data.inside(-6132,7494.24),'cafe table')
walk(-5611,7017,-5508,7017)
walk(-5428,7017,-5327,7017)
walk(-5467,6896,-5467,6949)
walk(-5467,7145,-5467,7087)
const a=Math.PI+.5106
const hotel=(u,v)=>[-4581+u*Math.cos(a)-v*Math.sin(a),3985+u*Math.sin(a)+v*Math.cos(a)]
walk(...hotel(-2,58),...hotel(-2,25))
walk(...hotel(-68,48.97),...hotel(73,48.97))
walk(...hotel(-72,45),...hotel(-72,-5))
assert.ok(data.inside(...hotel(3.3,44.7)),'sculpture')
assert.ok(data.inside(...hotel(-2,21.9)),'revolving door')
walk(-5287,5950,-5269.4,5950)
walk(-5104,5988,-5104,5981.4)
walk(-10404,5841,-10404,5983)
walk(-10493,6036,-10249,6036)
walk(-10463,6038,-10463,6026.5)
assert.ok(data.inside(-10463,6022),'A8 lobby')
assert.ok(data.inside(-10264,5967),'A9 annex')
walk(-10444,4773,-10444,4810)
walk(-10492,4801,-10392,4801)
walk(-10443,4923,-10443,4912)
assert.ok(data.inside(-10444,4815),'conference centre')
walk(-16252,65,-16096,65)
walk(-16168,38,-16168,68.8)
assert.ok(data.inside(-16170,70),'construction gate')
const deck=data.ground(-16165,107,data.land(-16165,107)+76)
const fly=(above)=>({x:-16165,y:deck+above,z:88})
assert.ok(Math.abs(deck-data.land(-16165,107)-73.7)<.18,'glass section')
assert.ok(Math.abs(data.trace(fly(2.3),{x:0,y:0,z:1},40)-27.26)<.025,'exposed floor bay')
assert.ok(Math.abs(data.trace(fly(4.51),{x:0,y:0,z:1},40)-12.1)<.24,'steel floor slab')
const totals=[],uniforms={}
for(const level of [2,1,0,-1,-2]){
  const group=new Group()
  for(const id of modern.tiles.keys())drawModern(group,data,{id},level,uniforms)
  let triangles=0
  for(const {geometry} of group.children){
    const positions=geometry.getAttribute('position')
    assert.ok(positions.count>0)
    for(const value of positions.array)if(!Number.isFinite(value))throw Error('Non-finite vertex')
    triangles+=geometry.index.count/3
  }
  function height(x,z,start=420){
    const ray=new Raycaster(new Vector3(x,data.land(x,z)+start,z),new Vector3(0,-1,0))
    return ray.intersectObjects(group.children,false)[0]?.point.y
  }
  function skyline(x,z,h,tolerance=.18){
    const rendered=height(x,z),physical=data.ground(x,z)
    assert.ok(Math.abs(physical-data.land(x,z)-h)<tolerance,'incorrect height at '+[x,z,physical])
    assert.ok(Math.abs(physical-rendered)<tolerance,'roof mismatch at '+[level,x,z,physical,rendered])
  }
  skyline(-106,7027,249)
  skyline(-5229.4,5950.21,208.49,.38)
  skyline(-5259,5950,216.39,.56)
  skyline(-5118,5972,36,.3)
  skyline(-16170.7,130,300,.24)
  skyline(-16175,106,203.3,.23)
  skyline(-16170,70,7.44,.24)
  for(const above of [2.3,4.51]){
    const {x,y,z}=fly(above)
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,0,1))
    const distance=ray.intersectObjects(group.children,false)[0]?.distance
    assert.ok(Math.abs(data.trace(fly(above),{x:0,y:0,z:1},40)-distance)<.02,'rendered steel floor bay')
  }
  skyline(-10444,4859,20.34,.22)
  skyline(-10444,4800,23.7,.22)
  skyline(-10444,4918,16.98,.22)
  skyline(-10311,5811,47.67,.26)
  skyline(-10442,5821,47.67,.26)
  skyline(-10380,5823,81.69,.26)
  skyline(-10538,5983,40.6,.26)
  skyline(-10477,5924,17.43,.26)
  skyline(-10464,5995,21.21,.26)
  skyline(-10264,5967,5.45,.26)
  skyline(-102.1,6853.6,45)
  skyline(...hotel(1,9),88.6)
  skyline(...hotel(-33,6),75.08,.29)
  skyline(...hotel(43,22),20.5,.31)
  skyline(-5467,7017,74.39)
  for(const [x,z] of [[-5544,6950],[-5392,6951],[-5389,7082],[-5542,7083]])skyline(x+14,z,72.6,.26)
  skyline(-6005,7359,350)
  skyline(-5872,7357,225)
  skyline(-6160,7602,212)
  skyline(-5894,7496,211.78,.28)
  skyline(-5856,7490,33.6,.23)
  skyline(-6168,7156,270)
  skyline(-6293,7183,270)
  skyline(-6182,7162,263.6,.26)
  skyline(-6190,7170,105.86,.22)
  skyline(-6274,7195,156.2,.18)
  skyline(-6155,7397,110,.25)
  skyline(-6133,7384,216,.26)
  skyline(-6172,7423,155.4,.35)
  if(level>=0)for(const [x,z] of [[-106,7064],[-77,7033],[-10404,5919],[-10447,4797],[-6155,7397],local(-4.24,38)]){
    assert.ok(Math.abs(height(x,z,1)-space.height(x,z))<.04,'uneven path '+[x,z])
  }
  totals.push(triangles)
  for(const mesh of group.children)mesh.geometry.dispose()
}
assert.ok(totals[0]>totals.at(-1))
console.log('Xi’an modern landmarks, plaza crossings and roof heights. Triangles by distance',totals)
