// A directed continuation at a junction where a straight OSM through
// road lost its shared vertex during simplification. Read only links
// confirmed by source node ID. Neither the route graph's surveyed arrays
// nor the offsets used by scheduled services are changed.
import {installTurns} from './turns.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import data from '../art/sg-street-markings/joins.json' with {type:'json'}
let table
const {hypot,abs}=Math
export function installConnections(sg,graph){
 if(!graph?.spans||graph.branchLinks||!sg.laneSurvey||data.count!==sg.ways.length)return
 installTurns(sg,graph)
 if(!table){
    const p=gunzipSync(Uint8Array.from(atob(data.bytes),c=>c.charCodeAt(0)))
    table=new Int32Array(p.buffer,p.byteOffset,p.byteLength>>2)
 }
 // Index by source edge but delay allocating the new segments until a
 // vehicle reaches one. The offset table also retains service roads.
 const links=graph.branchLinks=new WeakMap()
 let count=0
 for(let j=0;j<table.length;j+=3){
   const start=table[j],f=sg.ways[abs(start)-1]
   const list=graph.spans.get(f)
   if(!list?.length)continue
   const source=start>0?list.at(-1).forward:list[0].reverse
   if(!source)continue
   links.set(source,j);count++
 }
 graph.repaired=count
}
export function connectedOutgoing(v,e){
 const graph=v.graph
 const source=e.basis??e
 const j=graph?.branchLinks?.get(source)
 if(j===undefined)return e.end.next
 if(source.exits)return source.exits
 const g=v.sg.ways[table[j+1]],index=table[j+2]
 const row=graph.spans.get(g)?.find(r=>r.forward.last>=index&&r.forward.first<index)
 if(!row||g.flags&3)return e.end.next
 const edges=[]
 for(const target of [row.forward,row.reverse]){
   if(!target)continue
   const a=g.pts,start=e.end,step=target.step,first=step>0?index-2:index
   const dx=a[first+step]-start.x,dz=a[first+step+1]-start.z
   if(hypot(dx,dz)<.12)continue
   let length=hypot(dx,dz)
   for(let i=first+step;i!==target.last;i+=step){
     length+=hypot(a[i+step]-a[i],a[i+step+1]-a[i+1])
   }
   edges.push({...target,start,first,length,basis:target,entry:true})
 }
 return source.exits=edges
}
