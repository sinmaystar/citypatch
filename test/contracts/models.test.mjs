import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkMeshRoute,checkRoute,inspectGlb,parseDocument,readMarkers} from '../../tools/models.mjs'
import {installSolids, transformPoint} from '../../src/engine/footprint.js'
import {Space} from '../../src/engine/space.js'
import {V} from '../../src/engine/math.js'
import {roadBlocked} from '../../src/engine/hulls.js'

const house=readFileSync('models/tide-house/model.glb')
const model=await inspectGlb(house,'home')
const flat=()=>0
const plot={water:()=>-1,ground:flat,surface:flat,land:flat,occluded:()=>false,
  bounds:{west:-10000,east:10000,south:10000,north:-10000}}

test('the actual Blender export includes two reachable rooms and a working light pair',()=>{
  assert.equal(model.warnings,0)
  assert(model.route.length>=4 && model.triangles>1000)
  assert.equal(model.lights[0].id,'reading')
  for(const yaw of [0,.367,-1.911,Math.PI/2,Math.PI]){
    const lot={x:35,y:4,z:-119,yaw}
    checkRoute(model,lot)
    const other={...lot,geometry:model,z:lot.z+3*Math.cos(yaw),x:lot.x-3*Math.sin(yaw)}
    const column={x:0,y:0,z:0,width:1,depth:.1,height:3,yaw:0}
    assert.throws(()=>checkRoute(model,lot,[{...other,geometry:{solids:[column]}}]),/Blocked/)
  }
})

test('visible furniture cannot silently disagree with a clear collision path',async()=>{
  const doc=parseDocument(house)
  const path=[{x:0,y:.05,z:-1.6},{x:4.5,y:.05,z:-1.6}]
  await assert.rejects(checkMeshRoute(doc,house,path),/Visible geometry/)
})

test('reject missing GLB pieces, gaps in the doorway route and malformed marker names',()=>{
  assert.throws(()=>parseDocument(house.subarray(0,99)),/Truncated/)
  const document=parseDocument(house)
  const first=document.nodes.find(node=>node.name==='CITYPATCH_PATH_00')
  first.name='CITYPATCH_PATH_09'
  assert.throws(()=>readMarkers(document,'home'),/gaps/)
  first.name='CITYPATCH_TEST_INPUT'
  assert.throws(()=>readMarkers(document,'home'),/Unknown/)
  const carrier=parseDocument(house)
  carrier.buffers[0].uri='https://example.invalid/asset.bin'
  const header=Buffer.from(JSON.stringify(carrier).padEnd(house.readUInt32LE(12)+256))
  const prefix=Buffer.from(house.subarray(0,20))
  prefix.writeUInt32LE(header.length,12)
  const file=Buffer.concat([prefix,header,house.subarray(20+house.readUInt32LE(12))])
  file.writeUInt32LE(file.length,8)
  assert.throws(()=>parseDocument(file),/inside the GLB/)
})

test('walls use the same orientation for footsteps, tyres, camera and impacts',()=>{
  const placement={x:400,y:0,z:5,yaw:Math.PI/4}
  const world=new Space(plot)
  const at=(x,y,z)=>Object.assign(V(),transformPoint(placement,{x,y,z}))
  installSolids(world,placement,[{x:0,y:0,z:0,width:12,depth:.2,height:3,yaw:0,material:'wood'}])
  const p=at(0,0,2),v={p,yaw:placement.yaw,spec:{width:.68,length:1.868,height:1.105}}
  assert.equal(world.ground(p.x,p.z),0,'miss the broad-phase box')
  assert.equal(roadBlocked(world,v,.35,1.83),false)
  assert.equal(world.ground(400,5),3)
  const eye=at(0,1.63,2)
  const dir=at(0,1.63,0).sub(eye).normalize()
  assert(Math.abs(world.trace(eye,dir,5)-1.9)<.0001)
  assert.equal(world.impact(at(0,1,.1)).kind,'wood')
  assert(world.impact(at(0,1,.1)).normal.dot(dir)<-.999)
  assert.equal(world.impact(at(0,1,1)).kind,'stone')
  for(let i=0;i<45;i++)world.move(p,dir.x*.05,dir.z*.05,.33,1.8,.2)
  assert(Math.abs(p.distanceTo(at(0,0,0))-.43)<.0001)
  assert(roadBlocked(world,v,.35,1.83))
})

test('the room, wall and switch exist before the mesh, and a late mesh inherits each lamp independently',async t=>{
  const {Scene}=await import('three')
  const {loadPlaces}=await import('../../src/models/places.js')
  // Use the real Blender geometry. For Node's image-free loader only, omit
  // references to textures in the GLB JSON while preserving material names.
  const buffer=Buffer.from(house)
  const doc=parseDocument(buffer)
  for(const material of doc.materials){
    for(const group of [material,material.pbrMetallicRoughness??{}]){
      for(const key of Object.keys(group))if(key.endsWith('Texture'))delete group[key]
    }
  }
  delete doc.textures
  delete doc.images
  const data=Buffer.from(JSON.stringify(doc))
  const end=20+buffer.readUInt32LE(12)
  assert(data.length<=end-20)
  buffer.fill(32,20,end)
  data.copy(buffer,20)
  const url=URL.createObjectURL(new Blob([buffer]))
  t.after(()=>URL.revokeObjectURL(url))
  const game={p:V(0,0,0),t:0,space:new Space(plot),scene:new Scene(),notify(){}}
  const placements=[2200,2210].map((x,index)=>({x,y:0,z:200,yaw:0,id:String(index),model:'house',name:'studio'}))
  const pack={city:{preset:'survey'},library:{house:{...model,id:'house',url}},placements}
  const homes=await loadPlaces(game,pack)
  const [a,b]=homes.list
  assert.equal(game.space.boxes.length,2*model.solids.length)
  const lamp=a.lamps[0]
  assert.equal(homes.inside({...lamp,y:0}),a)
  lamp.set(true)
  assert(!a.root.children.length)
  homes.update(a)
  assert(game.scene.children.some(o=>o.isInstancedMesh),'A wall is still visible on a slow connection')
  await homes.prepare(b)
  homes.update(a)
  assert(!game.scene.children.some(o=>o.isInstancedMesh))
  assert(a.root.visible&&b.root.visible&&a.root.children.length)
  assert.equal(a.root.children[0].geometry,b.root.children[0].geometry)
  const lit=place=>place.root.children.some(o=>o.material.emissiveIntensity>2)
  assert(lit(a)&&!lit(b))
  assert.equal(homes.prepare(a),null)
  assert.equal(game.space.boxes.length,2*model.solids.length)
})
