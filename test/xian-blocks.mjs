import assert from 'node:assert/strict'
import {Survey,index} from '../src/engine/survey/data.js'
import {refineBlocks} from '../cities/xian/blocks/layout.js'

const data=Object.create(Survey.prototype)
Object.assign(data,{walls:new Map(),lines:new Map(),buildings:[],places:[],base:()=>410,land:()=>410,zone:x=>x>4000?3:1})

function block(x,z,width,depth,options={}){
  const left=x-width/2,right=x+width/2,top=z-depth/2,bottom=z+depth/2
  const pts=[left,top,right,top,right,bottom,left,bottom]
  const f={x,z,left,right,top,bottom,pts,type:2,h:33.5,bot:0,flags:0,...options}
  data.buildings.push(f)
  if(f.type!==5)index(data.walls,f,2.4)
  return f
}

const old=block(-150,798,18,10)
const measured=block(-24,740,21,9,{flags:4,h:38.5})
const raised=block(-205,765,10,9,{bot:5,h:9.1})
const palace=block(310,838,41,22)
const shed=block(5000,809,94,29)
const canopy=block(-200,901,15,8,{type:5,h:3.8})
const reserved=f=>f===palace
refineBlocks(data,reserved)
assert.ok(old.h<12,'Wall-side houses should leave views over the eaves')
assert.equal(measured.h,38.5)
assert.equal(raised.h,9.1)
assert.equal(raised.bot,5)
assert.equal(canopy.h,3.8)
assert.equal(palace.h,33.5)
assert.ok(shed.h<18)
const heights=data.buildings.map(f=>f.h)
refineBlocks(data,reserved)
assert.deepEqual(data.buildings.map(f=>f.h),heights)

const top=data.ground(-150,798)
assert.ok(Math.abs(top-(410+old.h))<.001)
assert.ok(top-data.ground(-150,802.9)>.85,'Missing pitched roof')
assert.equal(data.ground(-150,805),410)
assert.equal(data.soffit(-205,765,410),415)
assert.equal(data.push({x:-205,z:765},410,.35,1.8,.4),false)
assert.equal(data.push({x:-150,z:803.2},410,.35,1.8,.4),true)
console.log('Xi’an eaves, survey and landmark heights, raised floors and wall collisions')
