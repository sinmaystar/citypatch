// Compare the rendered Coleman Bridge triangles against the simulation's
// four tyre heights. A centreline-only grade audit misses the skew crossing.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {Singapore} from '../cities/singapore/map/data.js'
import {attachCivic} from '../cities/singapore/streets/civic.js'
import {Paving} from '../cities/singapore/streets/paving.js'
import {spanTile} from '../cities/singapore/streets/span.js'
import {locate} from '../plugins/traffic/path.js'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import {models as commercial} from '../cities/singapore/driving/street-props.js'

const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
attachCivic(sg)
const B=sg.riverWalk.spans.find(q=>q.id==='Coleman')
const ways=B.ways.filter(f=>f.type!==20)
assert.equal(ways.length,4)
const id=[...sg.riverWalk.blocks].find(([,list])=>list.includes(B))[0]
// In this tile Elgin also has sidewalks. Keep only Coleman's paths
// in our separate paving stream so every sample has one reference grade.
const scene={riverWalk:{blocks:new Map([[id,[B]]])}}
const {abs,max,min,round}=Math
const samples=[
 [-3755.034345160415,-1656.123048426616],[-3756.1938207458165,-1657.0347728185554],
 [-3753.260345835082,-1658.3791127860072],[-3754.419821420483,-1659.2908371779467]
]
function triangles(p,ix){
 const a=[]
 for(let j=0;j<ix.length;j+=3)a.push([ix[j],ix[j+1],ix[j+2]].map(i=>[p[3*i],p[3*i+1],p[3*i+2]]))
 return a
}
function projected(list,x,z){
 let y=-Infinity
 for(const [[a,b,c],[d,e,f],[g,h,i]] of list){
   if(x<min(a,d,g)||x>max(a,d,g)||z<min(c,f,i)||z>max(c,f,i))continue
   const det=(d-a)*(i-c)-(g-a)*(f-c)
   if(abs(det)<1e-10)continue
   const u=((x-a)*(i-c)-(z-c)*(g-a))/det,w=((z-c)*(d-a)-(x-a)*(f-c))/det
   if(min(u,w,1-u-w)<-1e-6)continue
   y=max(y,b+u*(e-b)+w*(h-b))
 }
 return y
}
const errorAt=([x,y,z])=>y-B.road(x,z)
function audit(list,bias,stats){
 for(const [a,b,c] of list){
   for(let i=0;i<=5;i++)for(let j=0;j<=5-i;j++){
      const u=i/5,v=j/5
      const q=a.map((s,k)=>s+(b[k]-s)*u+(c[k]-s)*v)
      const error=abs(errorAt(q)-bias)
      stats.samples++;stats.maxChord=max(stats.maxChord,error)
      if(!(error<.0021))assert.fail(JSON.stringify({q,a,b,c,error,bias}))
   }
 }
}
// Drive each model across the north and south grade breaks. Use the same
// four spring offsets and smoothed body pose as running traffic, and
// measure relative to the visible triangles rather than the spline.
function crossings(mesh){
 const cells=new Map()
 const cell=(x,z)=>Math.floor(B.along(x,z)/2)
 for(const tri of mesh){
   const bounds=tri.map(([x,,z])=>cell(x,z))
   for(let i=min(...bounds);i<=max(...bounds);i++){
     if(!cells.has(i))cells.set(i,[])
     cells.get(i).push(tri)
   }
 }
 const models=[...commercial,...garage]
 for(const north of [false,true]){
   const u=north?7.18:-9.71,t=north?B.hi:B.lo
   const line=t+B.skew*u,sign=north?-1:1
   const e={f:ways.find(f=>f.name===(north?'New Bridge Road':'Eu Tong Sen Street'))}
   const path=[-40,40].map(s=>{
     const [x,,z]=B.p(u,line+sign*s)
     return {s,x,z,out:e}
   })
   const yaw=Math.atan2(sign*B.uz,sign*B.ux)
   let count=0,worst=0,probes=0
   for(const model of models){
     const v={model,kind:model.kind,width:model.width,length:model.length,
       speed:9.4,arc:-10,path,p:new T.Vector3(),cursor:0,spin:0,steer:0,yaw,pitch:0,roll:0}
     locate(sg,v,0)
     for(let i=0;i<127;i++){
       v.arc+=v.speed/60
       locate(sg,v,1/60)
       for(const s of [-1,1])for(const j of [0,1]){
         const dx=s*model.track*.5,dz=j?model.rearZ:model.frontZ
         const x=v.p.x+dx*v.rx-dz*v.fx,z=v.p.z+dx*v.rz-dz*v.fz
         const contact=projected(cells.get(cell(x,z))||[],x,z)
         if(!Number.isFinite(contact))continue // beyond the bridge way
         const h=v.springs[(s<0?0:2)+j]
         const y=v.p.y+Math.cos(v.pitch)*(h*Math.cos(v.roll)+Math.sin(v.roll)*dx)-dz*Math.sin(v.pitch)
         worst=max(worst,abs(y-contact))
         count++
         if(abs(B.along(x,z)-B.skew*B.across(x,z)-t)<.23)probes++
       }
     }
   }
   console.log({north,models:models.length,count,probes,worstMM:round(worst*10000)/10})
   assert.ok(count>models.length*300&&probes>=models.length*4&&worst<.005)
 }
}
for(const lod of [0,1,2]){
 const deck=new Paving(),root=new T.Group()
 spanTile(root,scene,{id},lod,deck,{label(){}})
 const slab=root.children[0].geometry
 const base=triangles(slab.attributes.position.array,slab.index.array).filter(t=>t.every(p=>abs(errorAt(p)+.075)<.0001))
 assert.ok(base.length)
 const stats={lod,samples:0,maxChord:0}
 audit(base,-.075,stats)
 audit(triangles(Float32Array.from(deck.p),deck.ix),.119,stats)
 const asphalt=[]
 for(const f of ways){
    const road=new Paving()
    road.way(sg,f,lod)
    const list=triangles(Float32Array.from(road.p),road.ix)
    assert.ok(list.length)
    assert.ok(road.uv.every(Number.isFinite)&&road.marks.every(Number.isFinite))
    assert.equal(road.uv.length*3,road.p.length*4)
    assert.equal(road.marks.length*3,road.p.length*2)
    audit(list,road.bias,stats)
    asphalt.push(...list)
 }
 // Regression shot at the Old Hill Street Police Station. The MPV's
 // left rear tyre sank 152 mm even though the physics height was right.
 const errors=samples.map(([x,z])=>{
   const road=projected(asphalt,x,z),sub=projected(base,x,z)
   assert.ok(road-sub>.071&&road-sub<.089)
   return road-B.road(x,z)
 })
 assert.ok(errors.every(e=>abs(e)<.007))
 if(lod===2)crossings(asphalt)
 console.log({lod,samples:stats.samples,maxChordMM:round(stats.maxChord*1e4)/10,tyreDeckMM:errors.map(x=>round(x*1e4)/10)})
}
