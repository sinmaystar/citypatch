import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {Survey,index} from '../src/engine/survey/data.js'
import {refineBlocks} from '../cities/xian/blocks/layout.js'
import {drawBlocks} from '../cities/xian/blocks/view.js'
import labels from '../cities/xian/blocks/inscriptions.json' with {type:'json'}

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
function well(x,z){
  return {left:x-5,right:x+5,top:z-6,bottom:z+6,
    pts:[x-5,z-6,x+5,z-6,x+5,z+6,x-5,z+6],bot:0,type:2}
}
const atria=block(-485,808,42,25,{innerRings:[well(-494,808),well(-476,808)]})
const skywell=block(801,1262,28,22,{innerRings:[well(801,1262)],flags:4,h:29})
const measured=block(-24,740,21,9,{flags:4,h:38.5})
const raised=block(-205,765,10,9,{bot:5,h:9.1})
const palace=block(310,838,41,22)
const shed=block(5000,809,94,29)
const canopy=block(-200,901,15,8,{type:5,h:3.8})
const office=block(-4120,6250,31,54,{type:3})
const close=block(-1030,-2220,41,14)
const facing=block(-1032,-2192,43,14)
const shallow=block(709,3695,74,14.5)
block(716,3657,49,30.8)
const wide=block(-401,-6460,56,22)
const estate=block(-402,-6399,54,22)
const known=block(945,3075,52,20,{flags:4,h:81.3})
const similar=block(944,3132,52,20)
const restaurant=block(1561,5016,33,21,{type:3,name:labels.qujiang[0],flags:4,h:18.5})
const court=block(255.5,741,35,22,{
  pts:[238,730,273,730,273,752,262,752,262,737,249,737,249,752,238,752]
})
data.osmUses=['','residential','apartments','school']
data.blockHeight=(x,z)=>z>7300?x<0?12:35:0
const pair=(x,z,width,depth,spacing,kind,names)=>names.map((name,i)=>
  block(x,z+i*spacing,width,depth,{profile:kind<<25,name}))
const numbered=pair(-7400,8900,44,11,46,1,['兰园1栋','兰园2栋'])
const plain=pair(-5500,8300,44,19,62,0,['',''])
const dense=pair(3200,9600,44,19,62,0,['',''])
const students=pair(2600,9300,44,19,62,2,['学生1楼','2号学生公寓'])
const school=block(3700,9930,55,24,{profile:3<<25})
const tight=pair(3000,8700,44,19,29,1,['兰园1栋','兰园2栋'])
const reserved=f=>f===palace
refineBlocks(data,reserved)
assert.ok(old.h<12,'Wall-side houses should leave views over the eaves')
assert.equal(measured.h,38.5)
assert.equal(raised.h,9.1)
assert.equal(raised.bot,5)
assert.equal(canopy.h,3.8)
assert.equal(palace.h,33.5)
assert.ok(shed.h<18)
assert.ok(close.h<25&&facing.h<25,'Close parallel walk-ups should not become towers')
assert.ok(shallow.h<25,'A narrow court opposite a deep block should still limit an untagged walk-up')
assert.ok(wide.h>56&&estate.h>56,'Missing paired estate towers')
assert.ok(numbered.every(f=>f.h>56),'Slender numbered estates with broad courts')
assert.ok(dense.every(f=>f.h>62)&&plain.every(f=>f.h<42),'Regional height contrast')
assert.ok(tight.every(f=>f.h<27),'Close rows still need room for daylight')
assert.ok(students.every(f=>f.h<32)&&school.h<32,'School buildings resemble nearby apartment towers')
assert.equal(known.h,81.3)
assert.equal(similar.h,known.h,'Lost the neighbouring surveyed height')
const heights=data.buildings.map(f=>f.h)
const obstacles=()=>[...data.walls.values()].reduce((sum,bin)=>sum+bin.length,0)
const installed=obstacles()
data.buildings.reverse()
refineBlocks(data,reserved)
data.buildings.reverse()
assert.deepEqual(data.buildings.map(f=>f.h),heights)
assert.equal(obstacles(),installed)

const top=data.ground(-150,798)
assert.ok(Math.abs(top-(410+old.h))<.001)
assert.ok(top-data.ground(-150,802.9)>.85,'Missing pitched roof')
assert.equal(data.ground(-150,805),410)
assert.equal(data.soffit(-205,765,410),415)
assert.equal(data.push({x:-205,z:765},410,.35,1.8,.4),false)
assert.equal(data.push({x:-150,z:803.2},410,.35,1.8,.4),true)
const deck=data.ground(office.x,office.z+14)
assert.ok(data.ground(office.x,office.z)>deck+2)
const walker={x:office.x,z:office.z+14}
let contact=false
for(let t=14;t>0&&!contact;t-=.1){
  walker.z=office.z+t
  contact=data.push(walker,deck,.32,1.72,.26)
  assert.ok(Math.abs(walker.z-(office.z+t))<.33,'Crossing the rooftop pushes a walker off the roof')
}
assert.equal(contact,true)
console.log('Xi’an eaves, survey and landmark heights, raised floors and wall collisions')

const ray=(root,x,y,z,dx,dy,dz,limit=80)=>
  new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,limit).intersectObject(root)
data.places.push([old.x,old.bottom+.2,'restaurant',labels.kitchen[0]])
for(const compact of [true,false]){
  const uniforms={compact:{value:compact}}
  for(const level of [2,1,0,-1,-2]){
    const root=new Group()
    drawBlocks(root,data,{buildings:[old,measured,raised,canopy,court,office,atria,skywell]},level,uniforms)
    const height=(x,z)=>ray(root,x,481,z,0,-1,0)[0]?.point.y
    assert.ok(Math.abs(height(-24,740)-448.5)<.002,'Storey height at level '+level)
    for(const [x,z] of [[801,1262],[-494,808],[-476,808]]){
      if(level===-2&&z===808)continue
      assert.equal(height(x,z),undefined,'No roof over an inner ring')
      assert.equal(data.ground(x,z),410)
      for(const sign of [-1,1]){
        assert.ok(ray(root,x,412,z,sign,0,0,5.02).length,'Courtyard return face')
        assert.ok(Math.abs(height(x+7*sign,z+2)-data.ground(x+7*sign,z+2))<.02)
      }
    }
    for(const x of [-4120,-4107]){
      const hit=ray(root,x,410+office.h+10,6251.1,0,-1,0)[0]
      assert.ok(Math.abs(hit.point.y-data.ground(x,6251.1))<.008,'Service room at level '+level)
    }
    if(level===-2)continue
    for(const x of [243,255.9,256,256.1,267]){
      assert.ok(height(x,734)>410,'Missing north wing at '+x)
      const ground=data.ground(x,744)
      if(x>249&&x<262){
        assert.equal(ground,410)
        assert.equal(height(x,744),undefined,'Roof crosses the courtyard at '+x)
      }else assert.ok(Math.abs(height(x,744)-ground)<.008,'Wing height at '+x)
    }
    for(const z of [793.1,795.8,797.55,799,802.95]){
      const y=data.ground(-151,z)
      assert.ok(Math.abs(height(-151,z)-y)<.008,'Rendered roof lost contact at '+z)
    }
    assert.equal(ray(root,-222,411.6,765,1,0,0,27).length,0)
    assert.ok(ray(root,-222,416,765,1,0,0,27).length)
    assert.ok(ray(root,-205,411.7,765,0,1,0).length)
    assert.equal(ray(root,-209,411.7,901,1,0,0,20).length,0)
    assert.ok(ray(root,-201,411.7,901,0,1,0).length)
    assert.ok(ray(root,-150,411,815,0,0,-1,15).length)
    if(level>=1){
      const front=ray(root,-148,412.36,815,0,0,-1,15)[0].point.z
      assert.ok(front>old.bottom+.075,'Missing fascia by the surveyed restaurant')
      assert.ok(front<old.bottom+.71,'Shop overhang extends into the street')
    }
    if(level>=0){
      const hall=new Group()
      drawBlocks(hall,data,{buildings:[restaurant]},level,uniforms)
      const sign=ray(hall,1526,426.55,5016,1,0,0)[0]
      assert.ok(sign.point.x<restaurant.left-.25,'The venue sign should face the pedestrian axis')
    }
  }
}
console.log('Xi’an roofs, canopies, raised buildings and wall faces across streamed levels')
