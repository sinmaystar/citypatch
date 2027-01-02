import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import table from '../art/sg-street-markings/pivots.json' with {type:'json'}
import {inflate} from '../../../src/engine/archive.js'
import {closest} from '../map/data.js'
import {motorPace} from '../../../src/engine/survey/streets.js'

let costs
const {min,max,hypot,sqrt,floor}=Math
const {size,rows,unit}=table
const missing=65535
export async function readyDistances(){
 if(table.source&&!costs){
   const lane=new Uint16Array(await inflate(table.source))
   if(lane.length!==size*rows)throw Error('Wrong number of pivot distances')
   costs=interleave(lane)
 }
}
// Keep both directed distances together for cross-island A* searches.
function interleave(lane){
 const result=new Uint16Array(size*rows)
 for(let j=0;j<rows;j++)
   for(let i=0;i<size;i++)result[i*rows+j]=lane[j*size+i]
 return result
}
export function travelTable(graph){
 if(graph.signature!==table.signature||graph.joints.size!==size||graph.sg.ways.length!==table.count)return null
 if(!costs){
    const a=Uint8Array.fromBase64?Uint8Array.fromBase64(table.bytes):decode(atob(table.bytes))
    const buf=gunzipSync(a)
    const lane=new Uint16Array(buf.buffer,buf.byteOffset,buf.byteLength/2)
    for(let j=0;j<rows;j++){
       let x=0
       for(let i=j*size;i<(j+1)*size;i++)lane[i]=(x+=lane[i])
    }
    costs=interleave(lane)
 }
 return costs
}
function decode(s){
 const a=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)
 return a
}

// A route on the surface should not begin in a tunnel, or end on a
// disconnected service loop. The two fields for *one* pivot suffice to
// test accessibility to/from the main component before searching.
export function roadside(graph,p,origin,alternative=0){
 const data=travelTable(graph)
 if(!data)return [graph.nearest(p)].filter(Boolean)
 const sg=graph.sg,found=[],seen=new Set(),{x,z}=p
 const radius=alternative?1190:210
 for(let i=floor((x-radius)/64);i<=floor((x+radius)/64);i++)
 for(let j=floor((z-radius)/64);j<=floor((z+radius)/64);j++){
   const list=sg.lines.get(i+j*4096)
   if(!list)continue
   for(const f of list){
     if(f.type>19||f.flags&2||seen.has(f))continue
     seen.add(f)
     const item=closest(f,x,z,radius*radius)
     if(!item)continue
     const pair=graph.spans.get(f)?.find(row=>row.forward.last>=item.i)
     if(!pair)continue
     function live(e){return e&&data[(origin?e.end:e.start).index*rows+(origin?1:0)]!==missing}
     if(!live(pair.forward)&&!live(pair.reverse))continue
     const gap=sqrt(item.d2)
     // Prefer a public ground-level street to a viaduct above the
     // player. When actually driving, retain the level of the deck.
     const level=sg.roadY(f,item.x,item.z)
     const height=origin&&Number.isFinite(p.y)?min(15,Math.abs(level-p.y)):f.flags&1?4:0
     const penalty=(f.type===16&&gap>f.h*.5?21:0)+1.7*height
     found.push({...item,...pair,cost:gap+penalty})
   }
 }
 found.sort((a,b)=>a.cost-b.cost)
 return found.slice(0,alternative||1)
}

// Directed triangle inequalities. The goal may lie inside an edge, so
// subtract the cost from that sample to its exit, for either approach.
// Subtract one quantisation unit for the two independently rounded
// distances. The bound must stay admissible on short connector roads.
export function lowerBound(graph,goals){
 const data=travelTable(graph)
 const limits=[]
 if(data){
    for(const edge of goals){
       const a=(edge.basis??edge),i=a.end.index*rows
       const tail=(a.length-edge.length)/motorPace(a)
       limits.push({d:data.slice(i,i+rows),offset:edge.bias-tail-unit})
    }
 }
 return p=>{
   let best=Infinity
   const n=p.index*rows
   if(data)for(let i=0;i<limits.length;i++){
      const {d,offset}=limits[i]
      let h=0
      for(let j=0;j<rows;j+=2){
         if(d[j]!==missing)h=max(h,d[j]-data[n+j])
         if(data[n+j+1]!==missing)h=max(h,data[n+j+1]-d[j+1])
      }
      best=min(best,h*unit+offset)
   }
   if(best>0&&best!==Infinity)return best
   let straight=Infinity
   for(const e of goals)straight=min(straight,hypot(p.x-e.finish.x,p.z-e.finish.z)+e.bias)
   return straight
 }
}

