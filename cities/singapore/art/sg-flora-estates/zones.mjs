// Build using the game's exact OSM rings, HDB survey joins and road widths.
// The exported vertices stay in the same Cartesian metre grid throughout.
import {Singapore} from '../../map/data.js'
import {estate} from '../../places/buildings/survey.js'
import {readFileSync,createWriteStream} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const floor=Math.floor,tiles=new Set()
const iterate=(f,halo,op)=>{
 for(let i=floor((f.left-halo)/256);i<=floor((f.right+halo)/256);i++)
 for(let j=floor((f.top-halo)/256);j<=floor((f.bottom+halo)/256);j++)if(op(i+j*4096))return true
}
const lines=createWriteStream('test/output/geo/courtyard-edges.jsonl')
function emit(offset,f,kind=0){
 lines.write(JSON.stringify([offset,kind,...f.pts])+'\n')
}
let n=0,m=0
for(const f of sg.buildings){
 const e=estate(f)
 if(!e||e.floors<3||f.bot>2)continue
 iterate(f,72,k=>{tiles.add(k)})
 emit(e.floors<=5?34:53,f,1)
 n++
}
const hit=k=>tiles.has(k)
for(const f of sg.buildings){
 if(f.flags&2||f.bot>3||!iterate(f,6,hit))continue
 emit(f.type===2?(estate(f)?.shops?4.3:2.38):f.type===5?.67:2.1,f,2)
 m++
}
for(const f of sg.ways){
 if(f.flags&3||f.type>21||!iterate(f,f.h*.5+3,hit))continue
 const shoulder=f.type===20?.38:f.type===18?.694:f.type===21?.16:1.388
 emit(f.h*.5+shoulder,f,3)
 m++
}
lines.end()
console.log({n,m,tiles:tiles.size})
