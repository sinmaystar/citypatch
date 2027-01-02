import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Scene} from 'three'
import {damageWorld} from '../src/engine/damage.js'
import {V} from '../src/engine/math.js'
import {key,wallsAt} from '../src/engine/survey/data.js'
import {installDestruction} from '../src/client/destruction.js'
import {Effects} from '../src/models/effects.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {buildingLayer} from '../src/models/survey/building-layer.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const layout=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=layout,space=layout.createSpace(map),scene=new Scene()
const p=V(),player={p,space,scene,fx:new Effects(scene),audio:{play(){}}}
player.damage=damageWorld((...args)=>space.trace(...args),e=>player.destruction.hit(e))
player.destruction=installDestruction(player)
const {structures,dirty}=data.destruction
const north=V(0,0,-1)

function breach(x,z,shoulder=0){
  p.set(x,space.height(x,z),z)
  const origin=p.clone().add(V(shoulder,shoulder?1.65:1.42,0))
  const distance=space.trace(origin,north,15)
  assert(distance>8.8&&distance<9.7)
  const position=origin.clone().addScaledVector(north,distance)
  const f=data.inside(position.x,position.z-.04)
  assert(f&&!structures.hides(f))
  const shot={position,distance,direction:north}
  if(shoulder||!f.infill){
    const first=shoulder?{kind:'rifle',damage:143}:{kind:'bullet',damage:22}
    assert(player.damage.strike({...shot,...first}))
    assert(!structures.hides(f))
  }
  assert(player.damage.strike({...shot,kind:'rifle',damage:143}))
  player.destruction.step(1/60,p)
  assert(structures.hides(f))
  assert(dirty.has(data.tile(f.x,f.z).id))
  assert(space.trace(origin,north,15)>distance+1)
  const root=new Group()
  root.blockTile={buildings:[f]}
  buildingLayer(root,data,root.blockTile,1,false,()=>assert.fail('intact wall redrawn over the opening'))
  assert.equal(root.userData.buildings.children.length,0)
  return {origin,distance,f}
}

const regular=breach(161.5625,-99.1)
assert(!regular.f.infill)
const pitched=breach(145.25,296.9)
assert.ok(data.roofProfile(pitched.f))
// The shoulder camera at the alley waypoint sees the masonry beside the window.
const {origin,distance,f}=breach(303.8125,219.4,.9)
assert.equal(f.infill,265545)

// Evict both decoded houses and their collision cells. The object returned
// for the same address should now be new, but its opening must survive.
const {west,north:top,width}=data.neighbourhoods.meta
let cells=0
for(let j=0;j<width&&cells<4300;j++)for(let i=0;i<width&&cells<4300;i++){
  const x=west+i*256,z=top+j*256
  if(!data.neighbourhoods.has(x,z))continue
  data.tile(x,z)
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){
    if(wallsAt(data,key(x/64+a,z/64+b))?.some(w=>w.infill))cells++
  }
}
const again=data.tile(f.x,f.z).buildings.find(w=>w.infill===f.infill)
assert(again&&again!==f)
assert(structures.hides(again))
assert.equal(structures.owner(again),f)
assert(space.trace(origin,north,15)>distance+1)
assert(space.trace(regular.origin,north,15)>regular.distance+1)

const tower=data.buildings.find(w=>w.roofScreen?.length)
const attachment=tower.blockRoof
const roof=data.base(tower)+tower.h
const hit=V(tower.left+2,roof,tower.z)
assert(!structures.hides(attachment))
player.damage.blast({kind:'bomb',position:hit.add(V(0,.06,0)),radius:19,damage:580})
assert(structures.hides(tower))
assert(structures.hides(attachment))
assert(tower.roofScreen.every(part=>structures.hides(part)))
console.log('Xi’an façade, gabled roof, evicted Overture home and rooftop screen damage persist')
