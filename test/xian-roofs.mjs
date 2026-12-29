import assert from 'node:assert/strict'
import {key,index} from '../src/engine/survey/data.js'
import {roofField} from '../cities/xian/render/roofs.js'

const walls=new Map(),groves=new Map()
const data={walls,base:f=>f.baseY,plants:{cached:id=>groves.get(id)}}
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
update({x:0,z:0})
assert.deepEqual(sample(-67,-63),[448.25,255,255])
assert.deepEqual(sample(-35,-63),[0,0,0])
assert.deepEqual(sample(11,5),[460.25,255,255])
assert.deepEqual(sample(1,-1),[462.75,255,255])
assert.deepEqual(sample(255,19),[0,0,0])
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
console.log('Xi’an roof heights, occlusion through gaps, crown streaming and overlap after re-centring')
