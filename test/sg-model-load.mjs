import {readFileSync,readdirSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {strict as assert} from 'node:assert'
import {resortMesh} from '../cities/singapore/mesh-packets.mjs'
import {packet} from '../cities/singapore/art/sg-resort/packets.mjs'
import {reduceSurface} from '../cities/singapore/portable.mjs'
import {readyLandmarks,queueModel,prepareModel} from '../cities/singapore/map/model-load.js'
const folder='cities/singapore/art/sg-resort'
const rows=s=>JSON.parse(s.split('export const geometry=')[1].split('\n')[0])
let groups=0,n=0,size=0
const compare=[]
const deferred=[]
let delayed
const files=readdirSync(folder).filter(name=>name.endsWith('.js'))
for(const file of [...files,'../sg-durians/halls.js']){
  const raw=readFileSync(folder+'/'+file,'utf8')
  const built=packet(raw,resortMesh)
  if(!built)continue
  const a=rows(raw),b=rows(built.body)
  if(file==='flyer-ride.js')delayed={rows:b,packet:Uint8Array.from(built.data)}
  else{
    const eager=!['airside.js','jewel.js'].includes(file)
    queueModel(b,Uint8Array.from(built.data),eager)
    if(!eager)deferred.push(b)
  }
  compare.push([a,b]);groups++
}
await readyLandmarks()
assert.equal(deferred.length,2)
for(const b of deferred){
  assert(b.every(row=>typeof row[7]==='number'))
  const pending=prepareModel(b)
  assert.equal(prepareModel(b),pending)
  await pending
}
const cover=Buffer.from([0x10,0xf4,0,0])
assert.deepEqual([...reduceSurface(cover,Buffer.from([0,4,0,4,5,0,5,2]),2,2,2)],[0x82,2,3])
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
