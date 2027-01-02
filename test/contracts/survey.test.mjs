import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Survey} from '../../src/engine/survey/data.js'
import {SurveyStream} from '../../src/engine/survey/stream.js'
import {inspectSurvey} from '../../tools/survey/inspect.mjs'
import {validate} from '../../tools/cities.mjs'

const config={
  version:1,sha256:'0'.repeat(64),
  projection:{lon:-4.12,lat:45.6,east:77000,north:110670},
  grid:{x:-8192,z:-1024,width:2048,height:256,step:8,encoding:'uplands'}
}
function coast(){
  const k=2*config.grid.width*config.grid.height
  const data=Buffer.alloc(k+8)
  data.fill(6,0,k/2);data.fill(3,k/2,k)
  return Buffer.concat([data,Buffer.from('[[""],{}]')])
}
test('survey metadata and extents are verified before any user data reaches a renderer',()=>{
  validate('survey',config)
  const data=coast()
  assert.equal(inspectSurvey(data,config).vertices,0)
  for(const [field,value] of [['x',4],['step',7],['width',1250000],['encoding','flat']]){
    assert.throws(()=>validate('survey',{...config,grid:{...config.grid,[field]:value}}))
  }
  assert.throws(()=>inspectSurvey(data.subarray(0,123),config),/Truncated/)
  data.writeUInt32LE(0xffffffff,2*2048*256)
  assert.throws(()=>inspectSurvey(data,config),/counts/)
})

test('projection and terrain are instance-local, including opposite sides of a streamed world',()=>{
  const bytes=coast()
  const a=new Survey(bytes,config)
  a.readVectors(bytes)
  const b=new Survey(bytes,{...config,projection:{...config.projection,lon:12},
    grid:{...config.grid,encoding:'coastal'}})
  const {x,z}=a.project(-4.08,45.604)
  assert.deepEqual(a.toGeo(x,z),[45.604,-4.08])
  assert.equal(a.land(x,z),3)
  assert.equal(b.land(x,z),4)
  assert.notDeepEqual(a.toGeo(x,z),b.toGeo(x,z))
  const foot=[x-1,z-1,x+1,z-1,x+1,z+1,x-1,z+1]
  a.obstacle(foot,3,20)
  assert(a.inside(x,z))
  assert.equal(b.inside(x,z),null)
  assert.equal(a.ground(x,z,4),3)
  assert.equal(a.ground(x,z,24),23)
})

test('collision indexing preserves survey precision and owns each ring across batches',()=>{
  const world=new Survey(coast(),config)
  const edge=61.35-1e-8
  const footprint=[60,-1,edge,-1,edge,1,60,1]
  const shop=world.obstacle(footprint,3,12)
  assert.equal(shop.right,edge)
  assert.equal(shop.pts[2],Math.fround(edge))
  assert.equal(world.walls.has(1),false)
  assert.equal(world.inside(61,0),shop)
  footprint.fill(0)
  for(let i=0;i<2000;i++){
    const x=-4-i
    world.obstacle([x,0,x+1,0,x+1,3,x,3],3,6)
  }
  const plaza=world.obstacle(new Float32Array(18000).fill(-3),3,2)
  assert.equal(plaza.pts.length,18000)
  assert.equal(plaza.pts.at(-1),-3)
  const neighbour=world.obstacle([67,0,69,0,69,3,67,3],3,5)
  assert.equal(world.inside(68,1),neighbour)
  assert.equal(world.inside(61,0),shop)
  assert.equal(world.ground(61,0),15)
})

test('a long shot queries only the roofs along the ray up to its first obstruction',()=>{
  const data=new Survey(coast(),config)
  const building=(x,z)=>data.obstacle([x,z,x+12,z,x+12,z+12,x,z+12],3,20)
  const near=building(-128,-128),far=building(640,640)
  building(-96,256)
  building(480,0)
  const checked=new Set()
  data.roofProfile=f=>{checked.add(f)}
  const direction=new Vector3(1,0,1).normalize()
  const start=new Vector3(-832,10,-832)
  assert(Math.abs(data.trace(start,direction,2400)-704*Math.SQRT2)<1e-6)
  assert.deepEqual([...checked],[near])
  checked.clear()
  direction.negate()
  start.set(704,10,704)
  assert(Math.abs(data.trace(start,direction,2400)-52*Math.SQRT2)<1e-6)
  assert.deepEqual([...checked],[far])
})

test('a large jump evicts remote detail and does not leave partial geometry attached',()=>{
  const bytes=coast()
  const data=new Survey(bytes,config)
  data.readVectors(bytes)
  data.software=true
  const visible=new Set(),dropped=new Set()
  class Client extends SurveyStream{
    *layers(job){job.root={key:job.key};yield}
    attach(root){visible.add(root)}
    drop(root){visible.delete(root);dropped.add(root)}
    discard(root){dropped.add(root)}
  }
  const world=new Client(data)
  const start=new Vector3(-7100,3,0),end=new Vector3(7090,3,0)
  world.advance(start)
  assert(visible.size>0)
  const before=[...visible]
  const pending={key:'distant',root:{}}
  world.queue.push(pending)
  world.advance(end)
  assert(dropped.has(pending.root))
  assert(before.every(root=>dropped.has(root)&&!visible.has(root)))
  assert.equal(visible.size,world.tiles.size)
  assert(visible.size>0)
  assert(!world.queue.length)
})
