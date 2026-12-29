import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {infill} from '../cities/xian/geo/infill.js'
import {contains,key,wallsAt} from '../src/engine/survey/data.js'
import {facadeTone,roofTone,clad} from '../cities/xian/blocks/cladding.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import manifest from '../cities/xian/geo/infill.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const read=file=>readFileSync('cities/xian/'+file)
const bytes=read('geo/infill.gz')
assert.equal(bytes.length,manifest.bytes)
assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.sha256)
assert.throws(()=>infill({buildings:[]},gunzipSync(bytes)),/Incompatible/)
const layout=layoutSurface(gunzipSync(read('survey.bin.gz')),survey)
const {data}=layout
const {biomes}=data.region.meta
const {biome}=data.region
const bounds=data.region.meta
assert.ok(bounds.survey.dividers>0)
// The historic rampart ring encloses the whole old town. It is hollow.
const onMedian=f=>(f.right-f.left)*(f.bottom-f.top)<1e6&&contains(f,-1672,-4.5)
assert.equal(data.buildings.some(onMedian),false,'West Street median must stay clear')
assert.equal(data.inside(-1672,-4.5),null,'Keep the West Street divider free of inferred houses')
assert.equal(biomes.cells.reduce((a,b)=>a+b),(bounds.size/biomes.step)**2)
assert.equal(biome(bounds.west-1,0),0)
assert.equal(biome(bounds.west+bounds.size,0),0)
assert.equal(biome(0,bounds.north+bounds.size),0)
const counts=biomes.classes.map(()=>0)
for(let z=bounds.north;z<bounds.north+bounds.size;z+=biomes.step){
  for(let x=bounds.west;x<bounds.west+bounds.size;x+=biomes.step)counts[biome(x,z)]++
}
assert.deepEqual(counts,biomes.cells,'One entry per observed 32 m cell')
const {west,north,width,tile:size,additional,original}=data.neighbourhoods.meta
assert.equal(data.buildings.length,original.records)
assert.equal(data.buildings.filter(f=>f.profile>>>16&15).length,original.facade)
assert.equal(data.buildings.filter(f=>f.profile>>>20&31).length,original.roof)
const {neighbourhoods:districts}=data
const {mosaic}=districts.meta
const {overview}=data.region.blocks
const baseline=Uint8Array.from(overview)
const view=districts.aerial(overview)
assert.equal(Buffer.compare(overview,baseline),0)
assert.equal(view.length,overview.length)
const side=width*size/mosaic.step
let lit=0,paved=0
for(let i=0;i<side*side;i++){
  if(view[4*i+3]>overview[4*i+3])lit++
  if(districts.paved(west+(i%side+.5)*mosaic.step,north+(Math.floor(i/side)+.5)*mosaic.step))paved++
}
assert.equal(paved,mosaic.paved)
assert(lit>mosaic.cells*.4&&lit<=mosaic.cells)
assert(!districts.paved(west-1,north))
assert(!districts.paved(west,north+side*mosaic.step))
assert.throws(()=>districts.aerial(overview.subarray(4)),/Incompatible/)

const bin=(x,z)=>key(Math.floor(x/64),Math.floor(z/64))
let count=0,checked=0,seams=0,hi=0,observed=0,first
for(let row=0;row<width;row++)for(let col=0;col<width;col++){
  const x=west+col*size,z=north+row*size
  if(!data.neighbourhoods.has(x,z))continue
  const tile=data.tile(x,z)
  for(const f of tile.buildings){
    if(!f.infill)continue
    assert.equal(f.infill,++count)
    assert.ok(f.h>0&&f.h<250)
    assert.ok(f.x>=x&&f.x<x+size&&f.z>=z&&f.z<z+size)
    if(f.h>=32)hi++
    if(f.profile>>>20&31)observed++
    if(f.infill%107)continue
    for(const [u,v] of [[f.left,f.top],[f.right,f.bottom]]){
      const list=wallsAt(data,bin(u,v))
      assert.ok(list?.some(other=>other.infill===f.infill),'Missing far corner of '+f.infill)
      if(u<x||v<z||u>=x+size||v>=z+size)seams++
    }
    if(!contains(f,f.x,f.z))continue
    const roof=f.roofY?.(f.x,f.z)??data.base(f)+f.h
    assert.equal(data.inside(f.x,f.z)?.infill,f.infill)
    assert.ok(Math.abs(data.ground(f.x,f.z)-roof)<.003)
    first??={x:f.x,z:f.z,index:f.infill,roof}
    checked++
  }
}
assert.equal(count,additional.records)
assert.equal(observed,additional.roof)
assert.ok(checked>1000&&seams>100&&hi>100)

// Return after traversing the whole grid. Adding, moving and removing
// other occupants must not detach the infill from its collision query.
const {x,z,index,roof}=first
assert.equal(data.inside(x,z)?.infill,index)
assert.equal(data.ground(x,z),roof)
const id=bin(x,z),originalBin=data.walls.get(id)
const active=originalBin??[]
if(!originalBin)data.walls.set(id,active)
const transient={left:x-1,right:x+1,top:z-1,bottom:z+1}
active.push(transient)
assert.ok(wallsAt(data,id).includes(transient))
active.pop()
assert.ok(!wallsAt(data,id).includes(transient))
if(!originalBin)data.walls.delete(id)
const pos={x,z}
assert(data.push(pos,data.land(x,z),.37,1.8,.18))
assert.notEqual(data.inside(pos.x,pos.z)?.infill,index)
const space=layout.createSpace(map)
for(const stop of map.stops){
  assert.ok(!data.inside(stop.x,stop.z)?.infill,stop.id)
  const p={x:stop.x,y:space.height(stop.x,stop.z),z:stop.z}
  assert.ok(!space.move(p,0,0,.38,1.8,.18),stop.id)
}

const tone=0x918b78
assert.equal(facadeTone({},tone,.5),tone)
assert.equal(roofTone({},manifest.palette,tone),tone)
const finishes=new Set()
for(let finish=1;finish<=8;finish++){
  const base=facadeTone({profile:finish<<16},tone,.5)
  finishes.add(base)
  for(let bay=0;bay<16;bay++){
    const code=clad({finish},bay)
    if(bay===8)assert.equal(code,bay)
    else assert.ok(code>=48&&code<176&&(code-48)%16===bay)
  }
}
assert.equal(finishes.size,8)
const sample=k=>roofTone({profile:k<<20},manifest.palette,tone)
assert.notEqual(sample(1),sample(9))
console.log({count,seams,checked,hi,observed,stops:map.stops.length})
