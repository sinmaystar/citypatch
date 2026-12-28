import test from 'node:test'
import assert from 'node:assert/strict'
import {blocks as drawBlocks} from '../../src/models/survey/blocks.js'
import {Group,Vector3} from 'three'
import {SurveyStream} from '../../src/engine/survey/stream.js'

// Exercise the public stream with the same far-building filter as the scene.
// A controlled clock makes each layer as expensive as the test needs.
function city(t,{software=false,compact=false,land=0}={}){
  let now=0
  t.mock.method(performance,'now',()=>now)
  const blocks=new Map()
  for(const i of [0,5,10,14]){
    blocks.set(i,{id:i,x:i*256,z:0,buildings:[55,32].map(h=>({
      x:h,z:100,h,bot:0,baseY:0,pts:[h,100,h+8,100,h+8,104,h,104]
    }))})
  }
  class Scene extends SurveyStream{
    visible=new Map()
    discarded=[]
    cost=0
    tick(ms){now+=ms}
    *layers(job,p){
      const {key,tile,level}=job
      job.root={key,level}
      if(tile&&level===-2){
        const mesh=new Group()
        drawBlocks(mesh,this.survey,tile.buildings,level,p.y>380)
        const vertices=mesh.children[0].geometry.attributes.position
        const roofs=new Set()
        for(let i=0;i<vertices.count;i++)if(vertices.getY(i)>0)roofs.add(vertices.getY(i))
        job.root.heights=[...roofs]
      }
      this.tick(this.cost)
      yield
      job.root.complete=true
    }
    attach(root){
      assert(root.complete)
      assert(!this.visible.has(root.key))
      this.visible.set(root.key,root)
    }
    drop(root){
      assert(this.visible.delete(root.key))
      this.tick(this.cost)
    }
    discard(root){this.discarded.push(root)}
  }
  return new Scene({software,compact,blocks,base:()=>0,land:()=>land,cover:()=>0,
    grid:{x:-16384,z:-16384,width:4096,height:4096}})
}

for(const software of [true,false]){
  test(`climb and descent refresh a mixed skyline without a horizontal move, software=${software}`,t=>{
    const scene=city(t,{software})
    const key=software?5:10
    const p=new Vector3(128,380,128)
    scene.advance(p)
    assert.deepEqual(scene.visible.get(key).heights,[55])
    scene.advance(p.setY(381))
    assert.deepEqual(scene.visible.get(key).heights,[55,32])
    scene.advance(p.setY(380))
    assert.deepEqual(scene.visible.get(key).heights,[55])
  })

  test(`high flight reduces terrain detail and a mountain landing restores it, software=${software}`,t=>{
    const scene=city(t,{software,land:720})
    const p=new Vector3(128,1500,128)
    scene.advance(p)
    assert(scene.visible.get('ground0').level>8)
    assert.equal(scene.visible.get(0).level,0)
    scene.advance(p.setY(720))
    assert.equal(scene.visible.get('ground0').level,8)
    assert.equal(scene.visible.get(0).level,software?1:2)
  })
}

test('compact hardware expands the flight view progressively and restores street detail on landing',t=>{
  const scene=city(t,{compact:true})
  const p=new Vector3(128,0,128)
  scene.advance(p)
  assert.equal(scene.visible.get(0).level,1)
  assert(!scene.visible.has(10))
  assert(!scene.visible.has('ground6'))
  scene.advance(p.setY(250))
  assert(scene.visible.has('ground6'))
  assert(!scene.visible.has(10))
  scene.advance(p.setY(800))
  assert(scene.visible.has(10))
  assert(!scene.visible.has(14))
  scene.advance(p.setY(0))
  assert(!scene.visible.has('ground6'))
  assert.equal(scene.visible.get('ground0').level,8)
})

test('fast travel loads the skyline and terrain ahead without leaving holes behind',t=>{
  const scene=city(t,{software:true})
  const p=new Vector3(128,800,256)
  scene.advance(p)
  // The next surface starts outside the normal airborne radius to the east.
  const ahead='ground14'
  assert(!scene.visible.has(ahead))
  assert(!scene.visible.has(14))
  scene.tick(200)
  assert.equal(scene.advance(p.setX(178)),false)
  assert(scene.visible.has(ahead))
  assert(scene.visible.has(14))
  assert(!scene.visible.has('ground15'))
  assert(scene.visible.has('ground-14'))
  scene.cost=.25
  for(let i=0;i<320;i++){
    scene.tick(50)
    assert.equal(scene.advance(p.setX(p.x+12.5)),false)
    assert(scene.visible.has('ground'+Math.floor(p.x/512)))
  }
  assert(!scene.visible.has('ground-14'))
})

test('walking the same distance keeps the street radius',t=>{
  const scene=city(t,{software:true})
  const p=new Vector3(128,0,256)
  scene.advance(p)
  scene.tick(10000)
  scene.advance(p.setX(178))
  assert(!scene.visible.has('ground5'))
  assert.equal(scene.visible.get('ground0').level,8)
})

test('a descent budgets evictions and never installs an unfinished or superseded layer',t=>{
  const scene=city(t,{software:true})
  const p=new Vector3(128,800,128)
  scene.advance(p)
  const before=scene.visible.size,ground=scene.visible.get('ground0')
  scene.cost=3
  assert.equal(scene.advance(p.setY(20)),false)
  assert(scene.visible.size>=before-1)
  assert.equal(scene.visible.get('ground0'),ground)
  scene.advance(p.setY(800))
  assert.equal(scene.discarded.length,1)
  assert(!scene.discarded[0].complete)
  assert.equal(scene.visible.get('ground0'),ground)
  scene.cost=0
  scene.advance(p.setY(20))
  assert(scene.visible.size<before)
  assert.equal(scene.visible.get('ground0').level,8)
})
