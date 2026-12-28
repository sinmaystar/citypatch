import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync,inflateSync} from 'node:zlib'
import {strict as assert} from 'node:assert'
import {resortMesh} from '../cities/singapore/mesh-packets.mjs'
import {packet} from '../cities/singapore/art/sg-resort/packets.mjs'
import {restorePlanes} from '../src/engine/mesh-planes.js'
import {reduceSurface,skyline} from '../cities/singapore/portable.mjs'
import {readyLandmarks,queueModel,prepareModel,onApproach} from '../cities/singapore/map/model-load.js'
const folder='cities/singapore/art/sg-resort'
const rows=s=>JSON.parse(s.split('export const geometry=')[1].split('\n')[0])
let groups=0,n=0,size=0
const compare=[]
const deferred=[]
let delayed
for(const file of readdirSync(folder).filter(name=>name.endsWith('.js'))){
  const raw=readFileSync(folder+'/'+file,'utf8')
  const built=packet(raw,resortMesh)
  if(!built)continue
  const a=rows(raw),b=rows(built.body)
  if(file==='flyer-ride.js')delayed={rows:b,packet:Uint8Array.from(built.data)}
  else queueModel(b,Uint8Array.from(built.data))
  if(['airside.js','jewel.js'].includes(file)){
    onApproach(b)
    deferred.push(b)
  }
  compare.push([a,b]);groups++
}
await readyLandmarks(true)
assert.equal(deferred.length,2)
for(const b of deferred){
  assert(b.every(row=>typeof row[7]==='number'))
  const pending=prepareModel(b)
  assert.equal(prepareModel(b),pending)
  await pending
}
const cover=Buffer.from([0x10,0xf4,0,0])
assert.deepEqual([...reduceSurface(cover,Buffer.from([0,4,0,4,5,0,5,2]),2,2,2)],[0x82,2,3])
const full=gunzipSync(readFileSync('cities/singapore/art/sg-heritage/raffles.gz'))
const small=Buffer.from(restorePlanes(Uint8Array.from(gunzipSync(skyline(full))).buffer))
const header=data=>JSON.parse(data.toString('utf8',0,data.indexOf(10)))
assert.deepEqual(header(small).batches,header(full).batches.filter(batch=>batch[0]===0))
assert(small.length<full.length/8)
assert.throws(()=>skyline(full.subarray(0,-1)),/Invalid monument/)
assert(delayed,'Missing optional geometry packet')
assert(delayed.rows.every(row=>typeof row[7]==='number'))
queueModel(delayed.rows,delayed.packet)
const prepared=prepareModel(delayed.rows)
assert.equal(prepareModel(delayed.rows),prepared)
await prepared
for(const [a,b] of compare){
  assert.equal(a.length,b.length)
  for(let i=0;i<a.length;i++){
    assert.deepEqual(a[i].slice(0,7),b[i].slice(0,7))
    const raw=inflateSync(Buffer.from(a[i][7],'base64'))
    assert.equal(Buffer.compare(raw,b[i][7]),0,a[i][0])
    n++;size+=raw.length
  }
}
console.log({groups,sections:n,bytes:size})
