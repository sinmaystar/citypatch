import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawBlocks} from '../cities/xian/blocks/view.js'
import {drawQuarter} from '../cities/xian/quarter/view.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const world=layoutSurface(gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url))),survey)
const {data}=world,space=world.createSpace(map)
const tile=data.tile(-794,-96)
const floor=(x,z)=>space.height(x,z,data.land(x,z)+.42)
function travel(points,r=.37,h=1.82){
  const [[x,z]]=points,p={x,z,y:floor(x,z)}
  for(const [u,v] of points.slice(1)){
    const {x,z}=p
    const count=Math.ceil(Math.hypot(u-x,v-z)/.19)
    for(let i=1;i<=count;i++){
      const a=x+(u-x)*i/count,b=z+(v-z)*i/count
      assert.equal(space.move(p,a-p.x,b-p.z,r,h,.18),false,'Obstruction at '+[a,b])
      const next=space.ground(p.x,p.z,p.y+.18)
      assert.ok(Math.abs(next-p.y)<.18,'Step at '+[a,b])
      p.y=next
    }
  }
}

// The road bends at the north gate. Test the kerb-side rider, both
// traffic lanes and the narrower strip on foot inside each passage.
const route=[[-794.25,-29.25],[-794.25,-34.125],[-793.875,-55.375],
  [-793.875,-79],[-793.625,-113],[-793.25,-129.5],[-793.25,-134.875]]
for(const sign of [-1,1]){
  const shifted=d=>route.map(([x,z])=>[x+d*sign,z])
  travel(shifted(1.53),1.085,3.33)
  travel(shifted(2.93),.382,1.85)
  for(const [i,j] of [[2,4],[4,6]])travel(shifted(3.76).slice(i,j),.346)
}

const house=data.buildings[72639]
const origin=data.base(house)
// This tile also supplies the skyline when detailed blocks unload.
// The fallback prism for the original ring would seal both portals.
assert.ok(!tile.buildings.includes(house))
const front=floor(-782,-54)
assert.ok(data.push({x:-782,z:-54.87},front,.37,1.8,.18),'Missing shop threshold')
assert.equal(data.push({x:-782,z:-54.39},front,.37,1.8,.18),false)

for(const level of [-2,-1,0,1,2]){
  const street=new Group(),u={compact:{value:false}}
  drawQuarter(street,data,tile,level,u)
  if(level>=0)drawBlocks(street,data,tile,level,u)
  street.updateMatrixWorld()
  const ray=(x,y,z,dx,dy,dz,len)=>new Raycaster(new Vector3(x,y,z),
    new Vector3(dx,dy,dz),0,len).intersectObject(street)[0]
  const roof=(x,z)=>ray(x,origin+35,z,0,-1,0,36)?.point.y
  for(const z of [-55.39,-62,-78.99,-113.01,-120,-129.49]){
    const y=floor(-794,z)
    const ceiling=ray(-794,y+1.6,z,0,1,0,6)?.point.y
    assert.ok(Math.abs(ceiling-data.soffit(-794,z,y))<.02,'Missing overhead slab at '+[level,z])
    for(const dx of [-1,1]){
      const wall=ray(-794,y+1.61,z,dx,0,0,6)
      assert.ok(wall&&wall.distance>3.35,'Open side wall at '+[level,z,dx])
    }
  }
  for(const x of [-795.5,-794,-792.25]){
    assert.ok(!ray(x,origin+1.6,-48,0,0,-1,85),'Sealed road at '+[level,x])
    assert.equal(roof(x,-96),undefined,'Roof over the courtyard')
  }
  if(level>=0){
    for(const [x,z] of [[-803,-122],[-813.85,-96],[-776,-99]]){
      const top=data.ground(x,z)
      assert.ok(top>origin+house.h+.95,'Missing rooftop service block')
      assert.ok(Math.abs(roof(x,z)-top)<.1,'Walkable height of a rooftop service block at '+level)
    }
    const threshold=ray(-782,front+1.62,-53,0,0,-1,3)
    assert.ok(threshold&&threshold.distance>1.85&&threshold.distance<2.43,'Shop front at '+level)
  }
  const peak=roof(-794,-65),eave=roof(-794,-55.52)
  assert.ok(peak-eave>1,'Flat roof over the south passage at level '+level)
  for(const z of [-57.2,-62,-68,-77.4,-120]){
    assert.ok(Math.abs(roof(-794,z)-data.ground(-794,z))<.06,'Roof and collision disagree at '+[level,z])
  }
}
console.log('North Guangji Street traffic, both covered passages, the open court and its roofs')
