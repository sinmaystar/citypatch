// Turn graph repair candidates. Simplification can remove a point from
// the interior of a straight road while preserving it on the approach.
// The second pass checks that the raw OSM node ID really is shared.
import {Singapore,closest} from '../../map/data.js'
import {Streets} from '../../transit/roadnet.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync} from 'node:fs'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const net=new Streets(sg)
const index=new Map(sg.ways.map((f,i)=>[f,i])),rows=[]
for(const [f,id] of index){
 if(f.type>19||f.flags&3)continue
 const list=net.spans.get(f)
 if(!list?.length)continue
 for(const e of [list[0].reverse,list.at(-1).forward]){
   if(!e||e.end.next.some(q=>q.end!==e.start))continue
   const {x,z}=e.end,k=Math.floor(x/64)+Math.floor(z/64)*4096
   for(const g of sg.lines.get(k)??[]){
     if(g===f||g.type>19||g.flags&3)continue
     const p=closest(g,x,z,.324**2)
     if(!p||p.t<=.0001||p.t>=.9999)continue
     rows.push([Math.sign(e.step)*(id+1),index.get(g),p.i])
   }
 }
}
writeFileSync('test/output/geo/branch-keys.json',JSON.stringify(rows))
console.log(rows.length,'branch candidates')
