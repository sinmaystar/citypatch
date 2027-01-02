import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,PerspectiveCamera,Raycaster} from 'three'
import {dir,V} from '../src/engine/math.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {infill} from '../cities/xian/geo/infill.js'
import {blockHeights} from '../cities/xian/geo/heights.js'
import {estimateBlocks} from '../cities/xian/blocks/layout.js'
import {drawBlocks} from '../cities/xian/blocks/view.js'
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

// The low business park never cuts off the top half of the flats from
// the east end of Shidai station. Keep both stagger and rooftop height.
{
  const block=name=>data.buildings.find(f=>f.name===name)
  const park=block('企业壹号公园-J12栋')
  const high=block('盛世长安南区-39栋')
  const mid=block('盛世长安南区-10栋')
  assert.ok(data.base(park)+park.h<440,'clear above the park')
  assert.ok(high.h>87&&high.h<99&&mid.h>50&&mid.h<60,'Shengshi Chang’an skyline')
  assert.ok(block('金宇蓝苑-8栋').h>72)
  assert.notEqual(high.wallTone,mid.wallTone)
}

// Seen west from Zhuque, three roofs on 解家村路 line up above the
// parapet. The gaps between them survive in the 1280 × 960 photograph.
{
  const camera=new PerspectiveCamera(20.183,4/3,.1,22000)
  camera.position.set(-538.87,424.071,840.626)
  camera.lookAt(camera.position.clone().add(dir(-91.367*Math.PI/180,.876*Math.PI/180)))
  camera.updateMatrixWorld()
  function parapet(x,z,row,error){
    const tower=data.buildings.find(f=>Math.abs(f.x-x)<2&&Math.abs(f.z-z)<2)
    assert.ok(tower,'Missing west skyline footprint at '+[x,z])
    const y=data.base(tower)+Math.max(tower.h,...(tower.roofScreen??[]).map(p=>p.h))
    const columns=[]
    for(let i=0;i<tower.pts.length;i+=2){
      const p=V(tower.pts[i],y,tower.pts[i+1]).project(camera)
      assert.ok(Math.abs(480*(1-p.y)-row)<error,'West skyline roof at '+[x,z])
      columns.push(640*(1+p.x))
    }
    return {left:Math.min(...columns),right:Math.max(...columns),tower}
  }
  // The two closer blocks along 环城南路 descend towards the gap on
  // the left. The wall conceals their ground floors.
  parapet(-1110,981,421,8)
  parapet(-1245,999,449,7)
  const rear=parapet(-2622,796,431,3)
  assert.ok(Math.abs(rear.right-786)<3)
  let previous=-Infinity
  for(const [z,u,top] of [[877,656,402],[814,742,396],[743,836,401]]){
    const {left,right,tower}=parapet(-2562,z,403,4)
    assert.ok(Math.abs((left+right)/2-u)<4&&left-previous>30,'West skyline gap at '+z)
    if(z===814){
      const exposed=rear.right-right
      assert.ok(rear.left>left&&exposed>15&&exposed<23,'Only the north end of the next roof clears the middle tower')
    }
    const y=data.base(tower)+tower.blockRoof.h
    const p=V(tower.x,y,tower.z).project(camera)
    assert.ok(Math.abs(480*(1-p.y)-top)<1.8,'West skyline plant at '+z)
    previous=right
  }
  // The bright slits under the beam span just two rows. Cast through
  // the buildings themselves, starting beyond the foreground wall.
  const buildings=data.buildings.filter(f=>Math.abs(f.x+2562)<2&&(Math.abs(f.z-814)<2||Math.abs(f.z-743)<2))
  const sample=Object.assign(Object.create(data),{buildings,places:[]})
  const sightlines=[]
  for(const x of [721,727,733,757,762,815,827,741,837])for(const y of [405,407.5,411]){
    const ray=V((x+.5)/640-1,1-y/480,.25).unproject(camera).sub(camera.position).normalize()
    const origin=camera.position.clone().addScaledVector(ray,1940)
    const open=y===407.5&&x!==741&&x!==837
    assert.equal(data.trace(origin,ray,150)===150,open,'Roof collision at '+[x,y])
    sightlines.push({x,y,open,cast:new Raycaster(origin,ray,0,150)})
  }
  for(const compact of [true,false])for(const level of [-2,-1,0,1,2]){
    const root=new Group()
    drawBlocks(root,sample,sample,level,{compact:{value:compact}})
    for(const {x,y,open,cast} of sightlines){
      assert.equal(cast.intersectObject(root).length===0,open,'Roof screen at '+[x,y,compact,level])
    }
  }
}

{
  const field=blockHeights({west:-200,north:20,width:2,height:2,dx:100,dz:100},[0,12,27,45])
  assert.equal(field(-150,70),0)
  assert.equal(field(-100,120),28)
  assert.equal(field(-50,120),28.5)
  assert.equal(field(-201,170),0)
  assert.equal(field(0,170),0)
  assert.equal(field(-50,220),0)
  const at=(col,row)=>data.project(108.94255+100*(col-109.5)/92007,34.26105-100*(row-114.5)/110940)
  for(const [col,row,metres] of [[110,115,23],[108,112,24],[90,141,84]]){
    const {x,z}=at(col,row)
    assert.ok(Math.abs(data.blockHeight(x,z)-metres)<1e-6)
  }
  assert.equal(data.blockHeight(28400,-17000),0)
  const typed=data.buildings.filter(f=>data.osmUses[f.profile>>>25])
  assert.equal(typed.length,manifest.original.osmUse)
  assert.ok(typed.some(f=>data.osmUses[f.profile>>>25]==='apartments'))
  assert.ok(manifest.osmHeights.length>100)
  for(const [i,way,metres,levels] of manifest.osmHeights){
    const f=data.buildings[i]
    assert.ok(f.flags&4,'Missing surveyed tag on way '+way)
    const expected=metres||Math.round(((f.type===3?3.6:3.08)*levels+.55)*10)/10
    assert.equal(f.h,expected,'Overrode the survey for way '+way)
  }
}
// Mask all tagged heights together, including adjacent siblings. Keep
// dedicated landmark replacements out of both the plan and the errors.
{
  const buildings=[],targets=new Map()
  for(const tile of data.blocks.values())for(const f of tile.buildings){
    if(f.bot||f.type===5)continue
    if(!(f.flags&4)){
      buildings.push(f)
      continue
    }
    const copy={...f,flags:f.flags&~4,h:0}
    buildings.push(copy)
    targets.set(copy,f.h)
  }
  const {zone,osmUses,blockHeight}=data
  let error=0,n=0,wrongTall=0
  estimateBlocks({buildings,zone,osmUses,blockHeight},()=>false,(f,m,h)=>{
    if(!targets.has(f))return
    const truth=targets.get(f)
    error+=Math.abs(h-truth)
    n++
    if(truth<33&&h>50)wrongTall++
  })
  assert.equal(n,targets.size)
  assert(n>900)
  assert(error/n<17.5&&wrongTall<20,'Lost the distinction between courts and towers')
  console.log('Xi’an masked OSM heights',{n,meanAbsoluteErrorMetres:error/n,wrongTall})
}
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
