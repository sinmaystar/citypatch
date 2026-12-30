// Extract the base city's occupied ground before adding infill.
// Run only when compiling the offline geography with infill.py.
import {key} from '../../../src/engine/survey/data.js'
import {placePlatforms} from './halts.mjs'
import {reserved} from '../streets/verge.js'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../layout.js'
import map from '../map.json' with {type:'json'}
import survey from '../survey.json' with {type:'json'}

const unpack=name=>gunzipSync(readFileSync(new URL(name,import.meta.url)))
const {data}=layoutSurface(unpack('../survey.bin.gz'),survey,unpack('region.gz'))
const points=[...map.stops.map(({x,z})=>[x,z,16]),...map.courts.map(({x,z})=>[x,z,27])]
for(const gate of data.metro.gates)points.push([gate.x,gate.z,8])
const plans=new URL('../plugins/',import.meta.url)
for(const name of readdirSync(plans).sort()){
  if(!name.endsWith('.json'))continue
  const plan=JSON.parse(readFileSync(new URL(name,plans)))
  for(const {x,z} of [...plan.vehicles??[],...plan.sites??[]]){
    if(Number.isFinite(x+z))points.push([x,z,name==='road-transit.json'?24:5])
  }
}

const placements=placePlatforms(data,points)
const seen=new Set(data.buildings),obstacles=[]
for(const bin of data.walls.values())for(const f of bin){
  if(seen.has(f))continue
  seen.add(f)
  if(f.bot>8||f.pts.length<6)continue
  obstacles.push(Array.from(f.pts))
}

// A colonnade, park, or path may be open on purpose. Check samples
// against the same reservations that exclude street trees from them.
const nearby=new Set(),exclude=new Set()
for(const district of [data.cultural,data.chanba,data.museums,data.lintong,data.tang,data.southShops,
  data.stations,data.daming,data.quarter,data.modern,data.zhonglou,data.mall,data.guodu]){
  for(const id of district.tiles.keys()){
    for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++)nearby.add(id+key(x,z))
  }
}
const bytes=readFileSync(0)
const samples=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
for(let k=0;k<samples.length;k+=3){
  const i=samples[k],x=samples[k+1],z=samples[k+2]
  if(Math.abs(x)>2500||Math.abs(z)>2200){
    if(!nearby.has(key(Math.floor(x/256),Math.floor(z/256))))continue
  }
  if(!exclude.has(i)&&reserved(data,x,z))exclude.add(i)
}
process.stdout.write(JSON.stringify({obstacles,points,placements,exclude:[...exclude]}))
