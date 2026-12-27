// Offline lower bounds for the in-game guidance line. Distances ignore
// turn costs and turn restrictions, so they can never make an allowed
// path look shorter than its own lower bound. OSM extract, same as bake.py.
import {sg} from '../../../../test/sg-data.mjs'
import {Streets} from '../../transit/roadnet.js'
import {installLaneSurvey} from '../../streets/survey.js'
import {installConnections,connectedOutgoing} from '../../streets/links.js'
import {gzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'
const {hypot,min,max,round}=Math
import {installUnderpass} from '../../streets/underpass.js'
installUnderpass(sg)
// Use the shortest available T1 variant as a lower bound for both the
// built airport and raw topology tests with the underpass still closed.
if(sg.ways[110914]?.name==='T1 Boulevard')sg.ways[110914].flags&=~2
installLaneSurvey(sg)
const graph=new Streets(sg)
installConnections(sg,graph)
const nodes=[...graph.joints.values()],size=nodes.length
const incoming=Array.from(nodes,()=>[]),outgoing=Array.from(nodes,()=>[])
const v={sg,graph}
const scale=[1,.91,.77,.60]
function link(s){
 const a=s.start.index,b=s.end.index,c=s.length/scale[s.f.type-16]
 outgoing[a].push(b,c)
 incoming[b].push(a,c)
}
for(const p of nodes)for(const s of p.next){
 link(s)
 if(graph.branchLinks.has(s))for(const q of connectedOutgoing(v,s))link(q)
}
function travel(a,edges){
 const cost=new Float64Array(size).fill(Infinity)
 const q=[]
 function push(i,c){
   cost[i]=c
   let j=q.length
   while(j){
     const k=(j-1)>>1
     if(q[k].c<=c)break
     q[j]=q[k]
     j=k
   }
   q[j]={i,c}
 }
 push(a,0)
 while(q.length){
   const {i,c}=q[0],end=q.pop()
   if(q.length){
     let j=0
     for(;;){
       let k=j*2+1
       if(k>=q.length)break
       if(k+1<q.length&&q[k+1].c<q[k].c)k++
       if(q[k].c>=end.c)break
       q[j]=q[k];j=k
     }
     q[j]=end
   }
   if(cost[i]<c)continue
   const spans=edges[i]
   for(let j=0;j<spans.length;j+=2){
     const b=spans[j],s=c+spans[j+1]
     if(s<cost[b])push(b,s)
   }
 }
 return cost
}
const c=graph.nearest({x:-5881,z:-3482}).forward.end.index
const from=travel(c,outgoing),to=travel(c,incoming)
const live=nodes.filter((_,i)=>Number.isFinite(from[i]+to[i]))
console.log('Core',live.length,'of',size,'enter',from.filter(Number.isFinite).length,'leave',to.filter(Number.isFinite).length)
const seeds=[[-27134,-5900],[-21984,-15926],[-10751,-20194],[1408,-15771],[12806,-9954],[7676,-4032],[-3196,-971],[-9458,490]]
const rows=seeds.length*2,unit=4
const words=new Uint16Array(rows*size)
let j=0
for(const [x,z] of seeds){
 let best=Infinity,src
 for(const p of live){
   const d=hypot(p.x-x,p.z-z)
   if(d<best){best=d;src=p}
 }
 console.log('Pivot',src.index,src.x,src.z,round(best))
 for(const edges of [outgoing,incoming]){
    const dist=travel(src.index,edges)
    let prev=0
    for(const p of nodes){
      const i=p.index,d=dist[i],r=Number.isFinite(d)?min(65534,round(d/unit)):65535
      words[j*size+i]=r-prev
      prev=r
    }
    j++
 }
}
const packed=gzipSync(new Uint8Array(words.buffer),{level:9})
console.log('Bytes',packed.length)
writeFileSync('cities/singapore/art/sg-street-markings/pivots.json',JSON.stringify({count:sg.ways.length,signature:graph.signature,size,rows,unit,bytes:packed.toString('base64')})+'\n')
