import {strict as assert} from 'node:assert'
import {Survey,closest,contains} from '../../src/engine/survey/data.js'

const grid={x:0,z:0,step:8,width:16,height:16}
const city=new Survey(new Uint8Array(520),{grid,projection:{}})
const building=city.obstacle([12,15,108,15,108,57,12,57],8,16)
const west={left:25,right:48,top:20,bottom:40,pts:[25,20,48,20,48,40,25,40]}
const east={left:58,right:87,top:25,bottom:52,pts:[58,25,58,52,87,52,87,25]}
building.innerRings=[west,east]
for(const [x,z] of [[31,26],[61,37],[81,39]]){
  assert.ok(!contains(building,x,z))
  assert.equal(city.inside(x,z),null)
  assert.equal(city.trace({x,y:47,z},{x:0,y:-1,z:0},40),40)
}
assert.equal(city.inside(54,33),building)
assert.equal(city.trace({x:54,y:47,z:33},{x:0,y:-1,z:0},40),23)
assert.equal(city.trace({x:40,y:12,z:27},{x:1,y:0,z:0},120),8)
assert.equal(city.trace({x:84,y:12,z:30},{x:-1,y:0,z:0},120),26)
assert.equal(city.trace({x:84,y:26,z:30},{x:-1,y:0,z:0},120),120)
assert.equal(closest(building,51,37,Infinity,true).f,west)
assert.equal(closest(building,57,33,1.1,true).f,east)
assert.equal(closest(building,57,33,.9,true),null)
const p={x:58.3,z:39}
assert.ok(city.push(p,8,.65,1.8,.3))
assert.ok(Math.abs(p.x-58.65)<.001)
assert.ok(!city.push(p,8,.65,1.8,.3))
assert.ok(!city.push({x:53,z:31},24,.65,1.8,.3))
building.bot=5
assert.equal(city.soffit(55,37,8),13)
assert.equal(city.soffit(62,37,8),undefined)
assert.ok(!city.push({x:55,z:31},8,1.1,3.5,.35))
