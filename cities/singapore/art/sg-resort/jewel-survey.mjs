// Project Jewel and the public terminal connectors into one metre grid.
// The pool, not the mid-point of the ellipse, is local (0,0).
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../../map/data.js'
import earcut from 'three/src/extras/lib/earcut.js'
const sg=new Singapore(gunzipSync(readFileSync(new URL('../../survey.bin.gz',import.meta.url))))
const X=11986.86,Z=-9412.20,yaw=.40362
const {cos,sin,PI,abs,hypot}=Math
const c=cos(yaw),s=sin(yaw),mm=x=>Math.round(1000*x)/1000
const p=(x,z)=>[mm((x-X)*c+(z-Z)*s),mm(-(x-X)*s+(z-Z)*c)]
const ring=f=>Array.from({length:f.pts.length/2},(_,i)=>p(f.pts[2*i],f.pts[2*i+1]))
const floor=[-6.22,-1.02,4.18,10.1,15.98,21.24,27.18]
const voids=[[5.28,5.28],[6.74,6.74],[7.24,7.24],[28.2,20],[42.12,27.47],[56.04,35.7],[69.96,43.264]]
const edges=[[38,38,0],[38,38,0],[95.92,72.635,-12.36],[100.316,75.482,-12.36],
 [102.73,76.97,-12.36],[102.904,77.05,-12.36],[100.13,75.06,-12.36]]
const curve=(x,z,d=0,n=144,flat=false)=>Array.from({length:n},(_,i)=>{
 const a=(i+.5)*PI*2/n
 const u=x*cos(a),v=z*sin(a)
 return [mm(flat&&abs(v)<2.738?Math.sign(u)*x:u),mm(v+d)]
})
const rect=(x,z,u,v)=>[[x,z],[x,v],[u,v],[u,z]]
function slab(name,y,d,bounds,holes=[]){
 const rings=[bounds,...holes]
 const nodes=rings.flat(),points=nodes.flat()
 let n=bounds.length
 const triangles=earcut(points,holes.map(h=>{let k=n;n+=h.length;return k}))
 if(triangles.length!==3*(nodes.length+holes.length*2-2))throw Error(name+' '+triangles.length+' '+nodes.length)
 return {name,y,d,bounds,holes,triangles}
}
const levels=['B2','B1','L1','L2','L3','L4','L5']
// Two neighbouring reversible banks. Their public clearances are
// reconstructed within our floor rings. Each rise is exactly 5.2 m.
const escalators={
 step:.356,count:35,speed:.5,angle:30,transition:1.20,
 lane:.756,breadth:1.597,lowerEnd:-31.086,upperEnd:-18.626,
 banks:[{x:6.514,level:1,dir:-1},{x:10.174,level:0,dir:1}]
}
const slabs=levels.map((name,i)=>{
 const [x,z]=voids[i]
 const voidLoop=curve(x,z,0,i<3?72:144,i>2)
 if(i>2)for(const p of voidLoop){
   // A full-height gateway garden continues north under the bridge
   // towards T1. Keep the south throat open to the ticketing atrium.
   const north=p[1]<0
   const width=north?15.821+(i-3)*1.92:8.874+(i-3)*1.14
   let k=Math.max(0,Math.min(1,(width-abs(p[0]))/(width*.55)))
   k=k*k*(3-2*k)
   const extent=north?-61.71-(i-3)*2.765:34.052+(i-3)*5.394
   p[1]=mm(p[1]+(extent-p[1])*k)
 }
 const holes=[voidLoop]
 if(i===2)holes.push(rect(6.92,26.483,19.16,30.023))
 if(i===1)holes.push(rect(6.92,21.963,19.16,25.503))
 for(const {x,level} of escalators.banks){
   if(i!==level+1)continue
   const b=escalators.breadth
   holes.push(rect(mm(x-b),escalators.lowerEnd,mm(x+b),escalators.upperEnd))
 }
 return slab(name,floor[i],.431,curve(...edges[i]),holes)
})
const staircases=[]
for(let i=2;i<6;i++)for(const q of [-1,1]){
 const end=q*voids[i+1][0]
 staircases.push([end-q*12.24,end,0,floor[i],floor[i+1],34,4.377,i])
}
staircases.push([6.92,19.16,28.253,floor[1],floor[2],31,3.412,1],[19.16,6.92,23.733,floor[0],floor[1],31,3.412,0])
slabs.push(slab('Canopy',27.18,.58,rect(-25.612,-42.237,25.612,-38.591)))
slabs.push(slab('T1 arrivals',4.18,.29,rect(-9.2,-135.1,9.2,-84.7)))
const sites={}
for(const b of sg.buildings){
 const name=b.name.match(/^Changi Airport Terminal (\d)$/)?.[1]||({['Jewel Changi Airport']:'Jewel',['Changi Control Tower']:'Tower'})[b.name]
 if(name||abs(b.x-12087)<4&&abs(b.z+9742)<4)sites[name||'T1wing']=ring(b)
}
const links={}
for(const f of sg.ways){
 if(!(f.flags&1)||![20,22].includes(f.type)||f.left>12200||f.right<11700||f.top> -9110||f.bottom< -9520)continue
 const path=ring(f)
 let [u,v]=path[0],[U,V]=path.at(-1)
 for(const [k,x,z] of [['T2',96.6,31.3],['T3',-101.9,33.7],['east',101.6,-14.1],['west',-101.5,-14.1]]){
   if(hypot(u-x,v-z)<.51)links[k]=path
   else if(hypot(U-x,V-z)<.51)links[k]=path.slice().reverse()
 }
}
if(Object.keys(links).length!==4||!sites.T1wing)throw Error('Terminal outline changed')
// Bridges rise from level two in each public concourse. Preserve both
// actual centre lines. Intermediate points smooth the turning platforms.
for(const k of ['T2','T3']){
 const side=k==='T2'?1:-1,a=links[k][0]
 links[k].unshift([side*80.146,mm(a[1]-(Math.abs(a[0])-80.146)*.66)])
}
// Both runtime collision and modelling use these same openings in the
// mapped terminal solids. The footprints are not expanded into traffic.
const terminals=[]
for(const id of [1,2,3,4]){
 const input=sites[id===1?'T1wing':id],pts=input.slice()
 const at=([x,z])=>input.findIndex(([a,b])=>hypot(x-a,z-b)<.426)
 const carve=(start,end,insert)=>{
   const i=at(start),j=at(end)
   if(i===-1||j<i)throw Error('Airport terminal plan changed '+id+' '+start+' '+end)
   pts.splice(i+1,j-i-1,...insert)
 }
 // Apply notches in descending vertex order so the OSM indices remain
 // stable throughout the survey.
 if(id===1)carve([-125.2,-132.4],[101.6,-132.2],
   [[-62.1,-132.371],[-62.1,-179.36],[62.1,-179.36],[62.1,-132.267]])
 else if(id===2){
   carve([154.8,239],[82.1,379.4],[[142.23,238.96],[142.23,369.19],[82.23,369.19]])
   carve([184.4,278.1],[153.9,278],[[175.2,278],[175.2,337.2],[158.4,337.2],[158.4,278]])
 }else if(id===3){
   carve([-150.1,256.7],[-177.1,245.1],
     [[-160.144,256.77],[-160.144,294.31],[-175.61,294.31],[-175.61,245.1]])
   carve([-86.4,379.8],[-149.9,292.7],[[-86.518,369.19],[-149.43,369.19],[-149.43,292.644]])
   // The OSM envelope follows the overhanging roof. Recess the glazed
   // entrance wall behind Departure Drive, under the measured canopy.
   for(const q of pts)if(q[0]>-55&&q[0]<-52&&q[1]>386&&q[1]<695)q[0]=-72.449
 }
 terminals.push({id,pts,n:input.length,base:id<3?4:3.55,height:[0,18.62,24.66,25,25][id]})
}
const roadbeds=[]
for(const [id,t,facility] of [[98072,1,'upper'],[106640,2,'upper'],[110935,2,'upper'],
       [106635,3,'upper'],[110916,3,'upper'],[146421,4,'upper'],[146431,4,'lower']]){
 const f=sg.ways[id],path=ring(f)
 if(t!==4&&!f.name.startsWith('T'+t+' Departure'))throw Error('Terminal road changed '+id)
 roadbeds.push({id,t,facility,path,width:mm(f.h)})
}
// Context roads only appear in the standalone Blender file. The game
// renderer gets these from the same OSM snapshot at street-tile scale.
const surroundings=[]
for(const [id,f] of sg.ways.entries()){
 if(f.type>19||f.type<12||(f.flags&3)||f.left>12340||f.right<10987||f.bottom< -9680||f.top> -6640)continue
 const pts=ring(f)
 if(!pts.some(([x,z])=>z>-158&&z<924&&Math.abs(x)<138||z>2310&&z<2694&&x>85&&x<258))continue
 const path=pts.map(([x,z],i)=>[x,z,mm(sg.roadY(f,f.pts[2*i],f.pts[2*i+1]))])
 surroundings.push({id,path,width:mm(f.h)})
}
const data={X,Z,yaw,sites,edges,voids,slabs,staircases,escalators,links,terminals,roadbeds,surroundings}
writeFileSync(new URL('jewel-survey.json',import.meta.url),JSON.stringify(data)+'\n')
console.log('Jewel levels',slabs.map(q=>q.name),'links',Object.keys(links),'sites',Object.keys(sites))

