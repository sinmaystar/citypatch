import assert from 'node:assert/strict'
import {test} from 'node:test'
import {survey} from '../support/singapore.mjs'
import {Space} from '../../src/engine/space.js'
import {V} from '../../src/engine/math.js'
import {singaporeSurface} from '../../cities/singapore/surface.js'
import {seaFloor} from '../../cities/singapore/map/bathymetry.js'
import {discover} from '../../tools/cities.mjs'
import {installSolids} from '../../src/engine/footprint.js'
import {checkRoute} from '../../tools/models.mjs'
import {trafficLayout} from '../../tools/build/fleet.mjs'
import {heritageLayout} from '../../cities/singapore/mesh-packets.mjs'

test('the strait remains navigable at the origin and across the former island seam',()=>{
  const map=survey()
  const space=new Space(singaporeSurface(map))
  for (const side of [-1,1]) {
    const p=V(268*side,0,16)
    for(let i=0;i<540;i++) {
      assert.equal(space.ground(p.x,p.z),map.ground(p.x,p.z))
      assert(space.ground(p.x,p.z)<-2)
      assert(seaFloor(map,p.x,p.z)<-2)
      assert(!space.move(p,-side,0,1.2,1.9,.34,'water'))
    }
    assert.equal(p.x,-272*side)
  }
  assert.equal(space.ground(-3074,-1295),2)
  assert(space.ground(41,184)<-2)
  space.block(0,184,70,12,-2,4.5,'metal')
  assert.equal(space.ground(41,184,4.6),4.5)
  assert(space.ground(41,184,0)<-2)
  assert.equal(space.impact(V(41,4.5,184)).kind,'metal')
})

test('collision and underwater samples belong to one map instance',()=>{
  const patch=depth=>({land:()=>-depth,ground:()=>-depth,surface:()=>-depth,water:()=>0})
  const a=patch(4),b=patch(11)
  const x=new Space(singaporeSurface(a)),y=new Space(singaporeSurface(b))
  assert.equal(x.ground(0,0),-4)
  assert.equal(y.ground(0,0),-11)
  assert(Math.abs(seaFloor(a,0,0)-seaFloor(b,0,0)-7)<1e-11)
})

const catalogue=await discover({choice:'singapore'})
const island=catalogue.packs.find(p=>p.city.id==='singapore')

test('the Singapore workshop is clear of surveyed buildings, water and roads',()=>{
  const sg=survey(),space=new Space(singaporeSurface(sg))
  for(const p of island.placements)installSolids(space,p,catalogue.models.get(p.model).geometry.solids)
  for(const p of island.placements){
    const asset=catalogue.models.get(p.model)
    if(asset.meta.kind==='home')checkRoute(asset.geometry,p,[],space)
    if(p.id!=='coast-workshop')continue
    for(let x=p.x-4;x<=p.x+4;x++)for(let z=p.z-11;z<=p.z+9;z++){
      assert(!sg.inside(x,z))
      assert(!sg.road(x,z,1.2,true))
      assert(sg.surface(x,z)>sg.water(x,z)+.4)
      assert(Math.abs(sg.surface(x,z)-p.y)<.13)
    }
  }
})

test('Singapore layouts preserve header and padding, with wide indices at 65536',()=>{
  const header=Buffer.from(JSON.stringify({batches:[[0,65535,2],[2,65536,1]]})+'\n')
  assert.deepEqual(heritageLayout(header),[[0,header.length],[1,65535],[2,2],[1,65536],[3,1]])
  const car=Buffer.alloc(44)
  car.writeUInt32LE(4,4)
  car.writeUInt32LE(1,12)
  car.writeUInt32LE(3,16)
  assert.deepEqual(trafficLayout(car),[[0,12],[0,8],[4,6],[0,4],[4,3],[0,2]])
})

test('a reservoir keeps its own water stage when the shared raster is sampled',()=>{
  const sg=survey(),x=-9497.57512100041,z=-13755.766916833818
  assert.equal(sg.land(x,z),7.440000000000001)
  assert.equal(sg.water(x,z),25.5)
})
