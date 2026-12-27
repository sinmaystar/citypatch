import {Singapore} from '../cities/singapore/map/data.js'
import {strict as assert} from 'node:assert'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {indexParkConnectors} from '../cities/singapore/streets/path-grid.js'
import {Paving} from '../cities/singapore/streets/paving.js'
import {linkBanks} from '../cities/singapore/places/punggol/punggol-plan.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
linkBanks(sg)
const before=sg.blocks.size
const begin=performance.now()
indexParkConnectors(sg)
const ms=performance.now()-begin
const blocks=new Map(),{min,max,abs,hypot,floor}=Math
for(const [id,list] of sg.pathDraw){
 assert.ok(sg.blocks.has(id),'Missing rendering region')
 assert.equal(new Set(list).size,list.length)
 for(const f of list){
    assert.equal(f.type,20)
    assert.equal(f.flags&3,0)
    let slots=blocks.get(f)
    if(!slots)blocks.set(f,slots=[])
    slots.push(id)
 }
}
let selected=0,rendered=0,drawSlices=0,gap=0,original=0,aftermath=0
const raw=new Paving(),sliced=new Paving()
let full,endpoints,segments,owner,radius=0,wasRadius=0,previous
// Paving.put uploads Float32 position and roadData attributes. Compare the actual values the GPU receives.
const pair=(a,b)=>a.every((x,i)=>Math.fround(x)===Math.fround(b[i]))
raw.stamp=(sg,f,[a,b,c,d])=>{
  const tile=sg.tile(f.x,f.z),cx=tile.x+128,cz=tile.z+128
  if(!full)endpoints=[a,b]
  wasRadius=max(wasRadius,hypot(a[0]-cx,a[1]-cz),hypot(c[0]-cx,c[1]-cz))
  endpoints[2]=c;endpoints[3]=d;full=c[3]
  original++
}
sliced.stamp=(sg,f,q)=>{
 const block=sg.blocks.get(owner)
 for(const v of q)radius=max(radius,hypot(v[0]-block.x-128,v[1]-block.z-128))
 segments.push(q)
}
const samples=[]
for(const [f,ids] of blocks){
  segments=[];full=0
  raw.way(sg,f,2)
  for(const id of ids){
    owner=id
    sliced.way(sg,f,2,id)
  }
  segments.sort((a,b)=>a[0][3]-b[0][3])
  const first=segments[0],last=segments.at(-1)
  assert.ok(first&&last&&pair(first[0],endpoints[0])&&pair(first[1],endpoints[1]))
  assert.ok(pair(last[2],endpoints[2])&&pair(last[3],endpoints[3]))
  previous=first
  for(let i=1;i<segments.length;i++){
     const current=segments[i]
     gap=max(gap,abs(previous[2][3]-current[0][3]))
     assert.ok(pair(previous[3],current[0])&&pair(previous[2],current[1]),JSON.stringify([previous[3],current[0],previous[2],current[1]]))
     previous=current
  }
  selected++;drawSlices+=segments.length;aftermath+=full
  if(f===sg.ways[41792]||f===sg.ways[40440]||f===sg.ways[39152]||selected%87===0)samples.push(f)
}
for(const f of samples){
 const bed=new Paving()
 for(const id of blocks.get(f))bed.way(sg,f,2,id)
 assert.ok(bed.p.length&&bed.p.every(Number.isFinite))
 assert.equal(bed.p.length*4,bed.uv.length*3)
 for(const i of bed.ix)assert.ok(i>=0&&i<bed.p.length/3)
 rendered+=bed.ix.length/3
}
function marked(x,z){
 return !!sg.bridges.get(floor(x/64)+floor(z/64)*4096)?.walkMask?.[(floor(x/8)&7)+((floor(z/8)&7)<<3)]
}
const deck=marked(2466.055,-15132.123),lawn=marked(-1233.085,-643.46)
assert.ok(sg.pathDraw.get(sg.tile(2466,-15129).id).includes(sg.ways[41792]))
const cells=[...sg.bridges.values()].filter(q=>q.walkMask).length
console.log({ms,selected,original,drawSlices,km:aftermath*.001,tiles:sg.pathDraw.size,newTiles:sg.blocks.size-before,cells,maskBytes:64*cells,gap,wasRadius,radius,sampled:samples.length,rendered,lawn,deck})
assert.ok(selected>3800&&gap===0&&deck&&!lawn&&radius<239)
