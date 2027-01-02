// Local walk from the kerb or an MRT exit to a mapped visitor path.
// Never assume that two lines crossing on the map meet. Join on the OSM
// endpoints and the shared intermediate nodes retained by foot.py.
import data from '../art/sg-street-markings/foot.json' with {type:'json'}
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {inflate} from '../../../src/engine/archive.js'
import {closest} from '../map/data.js'
import {t} from '../travel/messages.js'

const {hypot,min,max,floor,sqrt}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
let bytes,junctions
export async function readyFootpaths(){
 if(data.source&&!bytes)bytes=new Uint8Array(await inflate(data.source))
}
function prepare(sg){
 if(sg.footLinks)return true
 if(sg.ways?.length!==data.count)return false
 if(!junctions){
    bytes??=gunzipSync(Uint8Array.fromBase64?Uint8Array.fromBase64(data.bytes):Uint8Array.from(atob(data.bytes),x=>x.charCodeAt(0)))
    junctions=new Int32Array(data.count)
    const raw=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
    for(let i=data.count;i<bytes.length;){
      junctions[raw.getUint32(i,true)]=i+4
      i+=6+8*raw.getUint16(i+4,true)
    }
 }
 sg.footLinks=new WeakMap()
 for(let i=0;i<sg.ways.length;i++)if(bytes[i])sg.footLinks.set(sg.ways[i],i)
 return true
}
function area(sg,a,b){
 const margin=min(346,max(130,.47*gap(a,b)))
 const ways=new Set()
 for(let i=floor((min(a.x,b.x)-margin)/64);i<=floor((max(a.x,b.x)+margin)/64);i++)
 for(let j=floor((min(a.z,b.z)-margin)/64);j<=floor((max(a.z,b.z)+margin)/64);j++){
   const list=sg.lines.get(i+j*4096)
   if(list)for(const f of list)if(!(f.flags&2)&&sg.footLinks.has(f))ways.add(f)
 }
 return ways
}
const effort=[0,1,1.05,1.42,1.17,1.83]
const pathKeys=['','path.walkway','path.crossing','path.steps','path.trail','path.serviceRoad']
function network(sg,origin,goal,edge){
 const shared=new Map(),start={...origin,cost:0,links:[]},finish={...goal,cost:Infinity}
 function vertex(x,z,join){
   const k=x*8+z*8388608
   if(join&&shared.has(k))return shared.get(k)
   const v={x,z,links:[],cost:Infinity}
   if(join)shared.set(k,v)
   return v
 }
 const raw=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
 for(const f of area(sg,origin,goal)){
    const id=sg.footLinks.get(f),a=f.pts,kind=bytes[id]
    if(a.length<4)continue
    let offset=junctions[id]
    const extra=[]
    let x=a[0],z=a[1]
    if(offset){
      const n=raw.getUint16(offset,true);offset+=2
      for(let j=0;j<n;j++,offset+=8){
        x+=raw.getInt32(offset,true)/8
        z+=raw.getInt32(offset+4,true)/8
        const q=closest(f,x,z,.36**2)
        if(q)extra.push({x,z,join:true,t:q.t,i:q.i})
      }
    }
    // Let long spans (particularly piers) be approached halfway along.
    // These temporary samples never turn a geometric crossing into a node.
    for(const side of [start,finish]){
      const r=side===start?edge?.entry??44:edge?.exit??39
      if(f.left>side.x+r||f.right<side.x-r||f.top>side.z+r||f.bottom<side.z-r)continue
      const q=closest(f,side.x,side.z,r*r)
      if(q)extra.push({...q,side})
    }
    extra.sort((a,b)=>a.i-b.i||a.t-b.t||Number(!!b.join)-Number(!!a.join))
    let last=vertex(a[0],a[1],true),n=0
    const extend=v=>{
      const cost=gap(last,v)*effort[kind]
      if(last!==v){
        v.links.push({v:last,cost,f,kind})
        last.links.push({v,cost,f,kind})
      }
      last=v
    }
    for(let i=2;i<a.length;i+=2){
      for(;n<extra.length&&extra[n].i===i;n++){
         const q=extra[n]
         const v=vertex(q.x,q.z,q.join)
         extend(v)
         if(q.side){
           const cost=sqrt(q.d2)*7.8
           if(q.side===start)start.links.push({v,cost,kind:0})
           else v.links.push({v:finish,cost,kind:0})
         }
      }
      extend(vertex(a[i],a[i+1],i===a.length-2))
    }
 }
 return {start,finish}
}
export function walkTo(sg,a,b,edge){
 const d=gap(a,b)
 if(d<8||d>1550||!prepare(sg))return null
 const {start,finish}=network(sg,a,b,edge)
 const open=[{v:start,score:0}]
 while(open.length){
   const {v}=open[0],tail=open.pop()
   if(open.length){
     let i=0
     for(;;){
       let j=i*2+1
       if(j>=open.length)break
       if(j+1<open.length&&open[j+1].score<open[j].score)j++
       if(open[j].score>=tail.score)break
       open[i]=open[j];i=j
     }
     open[i]=tail
   }
   if(v===finish)break
   if(v.done)continue
   v.done=true
   for(const link of v.links){
      const q=link.v,cost=v.cost+link.cost
      if(cost>=q.cost||cost>3.8*d+614)continue
      q.cost=cost;q.prev=v;q.link=link
      let j=open.length
      const score=cost+gap(q,b)
      while(j){
        const p=(j-1)>>1
        if(open[p].score<=score)break
        open[j]=open[p];j=p
      }
      open[j]={score,v:q}
   }
 }
 if(!finish.prev)return null
 const trace=[]
 for(let v=finish;v;v=v.prev)trace.push(v)
 const pts=[],distance=[],names=[],segments=[],kinds=[]
 let length=0,surveyed=0
 for(const v of trace.reverse()){
   const dx=v.prev?gap(v.prev,v):0
   if(v.prev&&dx<.005)continue
   const e=v.link
   length+=dx
   if(e?.kind)surveyed+=dx
   pts.push(v.x,v.z);distance.push(length)
   const name=e?.f?.name,key=pathKeys[e?.kind??0]
   names.push(name||(key?t(key):''));segments.push(name||key);kinds.push(e?.kind??0)
 }
 if(surveyed<.48*d||length>2.6*d+160)return null
 return {foot:true,pts,distance,names,segments,kinds,length,surveyed}
}

// Game-specific visitor routes. Follow the model's actual planes and
// door openings. These are game waypoints, not a real wayfinding service.
function leg(points){
 let length=0,surveyed=0
 const pts=[],names=[],segments=[],distance=[],kinds=[]
 for(let i=0;i<points.length;i++){
   const p=points[i],n=points[i-1]
   const d=n?gap(n,p):0
   if(n&&d<.01)continue
   pts.push(p.x,p.z);distance.push(length+=d)
   names.push(p.label??(p.key?t(p.key):''));segments.push(p.key??p.label??'')
   kinds.push(p.link??1)
   if(p.link!==0)surveyed+=d
 }
 return {foot:true,pts,distance,names,segments,kinds,length,surveyed}
}
export function jewelAccess(graph,p,origin){
 if(p.x<11935||p.x>12088||p.z< -9548||p.z> -9351)return
 if(graph.sg.ways[110914]?.flags&2)return
 const c=Math.cos(.40362),s=Math.sin(.40362)
 const x=(p.x-11986.86)*c+(p.z+9412.2)*s,z=(p.z+9412.2)*c-(p.x-11986.86)*s
 const vortex=abs2(x,z-27.77)<3
 const atrium=abs2(x,z+115)<9
 if(!vortex&&!atrium)return
 const local=(u,v,key,link)=>({x:11986.86+u*c-v*s,z:-9412.2+u*s+v*c,key,link})
 const street=graph.nearest(local(-56.61,-119),15)
 if(street?.f!==graph.sg.ways[98072])return
 street.cost=0
 const through=[
  {x:street.x,z:street.z,key:'path.t1.departures'},
  local(-56.61,-126.9,'path.t1.westKerb'),local(-56.61,-129.364,'path.t1.doorOne'),
  local(-40,-129.364,origin?'path.t1.goUp':'path.t1.goDown',3),
  local(-34.4,-129.364,'path.t1.arrivalsDoor'),local(-34.4,-139.6,'path.t1.arrivals'),
  local(0,-139.6,'path.t1.arrivals'),local(0,-129.364,'path.jewel.link')
 ]
 if(vortex){
   through.push(local(0,-84,'path.jewel.link'),local(0,-23.5,'path.jewel.forest'))
   for(const [u,v] of [[-8.91,-10.23],[-12.48,-4.12],[-12.91,2.55],[-9.57,9.47],[-3.67,12.89],[0,15]]){
      through.push(local(u,v,'path.jewel.vortexWalk'))
   }
 }
 through.push({x:p.x,z:p.z,key:vortex?'path.jewel.vortex':'path.t1.terminal'})
 street.walk=leg(origin?through.reverse():through)
 return street
}
function abs2(x,z){return x*x+z*z}
export function hillside(sg,road,p,origin){
 if(abs2(p.x+11967,p.z+8759)>9)return
 // The tracked animal is off the trail. Use Jungle Fall Path only to
 // its last surveyed bend, and show a dotted bearing for the forest.
 const bend={x:-11909.625,z:-8837.125}
 const trail=walkTo(sg,road,bend)
 if(!trail)return
 const points=trail.names.map((label,i)=>({x:trail.pts[2*i],z:trail.pts[2*i+1],label,key:trail.segments[i],link:trail.kinds[i]}))
 points.push({x:p.x,z:p.z,key:'path.forestBearing',link:0})
 if(origin){
   points.reverse()
   for(let i=points.length-1;i>0;i--)points[i].link=points[i-1].link
 }
 return leg(points)
}
