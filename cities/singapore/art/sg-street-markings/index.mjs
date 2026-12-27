// Geometry identity for the companion OSM turn-lane metadata. Endpoints
// survive the .21 m simplification in bake.py. Use integer 125 mm units.
import {Singapore} from '../../map/data.js'
import {gunzipSync} from 'node:zlib'
import {writeFileSync,readFileSync} from 'node:fs'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const {ways,points}=sg
const table=new Int32Array(2+ways.length*6+points.length*3)
table[0]=ways.length;table[1]=points.length
let off=2
for(const f of ways){
  const a=f.pts
  table[off++]=a[0]*8;table[off++]=a[1]*8
  table[off++]=a[a.length-2]*8;table[off++]=a[a.length-1]*8
  table[off++]=f.type;table[off++]=Math.round(f.h*10)
}
for(const p of points){
  table[off++]=p.x*8;table[off++]=p.z*8;table[off++]=p.type
}
writeFileSync('test/output/geo/lane-keys.i32',Buffer.from(table.buffer))
console.log(ways.length,points.length)

