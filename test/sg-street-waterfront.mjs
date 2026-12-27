// Repeatable physical checks against the shipping map, independent of GPU.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {EventDispatcher} from 'three'
import {Singapore} from '../cities/singapore/map/data.js'
import {shopLots} from '../cities/singapore/world/lots.js'
import {attachQuays} from '../cities/singapore/streets/quays.js'
import {layer as riverside} from '../cities/singapore/layers/river-tables.js'
import {riverUpdate} from '../cities/singapore/streets/river.js'
import {playingField,pitches} from '../cities/singapore/streets/layout.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
shopLots(sg)
attachQuays(sg)
const {abs,hypot,ceil,sin,cos}=Math
const totals={bridgePaths:0,underpasses:0,island:0,market:0,chairs:0}
const issues=[]
const fail=(label,x,y,z)=>issues.push([label,+x.toFixed(2),+y.toFixed(2),+z.toFixed(2)])
assert.equal(sg.riverWalk.spans.length,5)
assert.equal(sg.riverWalk.spans.reduce((sum,s)=>sum+s.ways.length,0),26)
for(const b of sg.riverWalk.spans)for(const side of [-1,1]){
   const u=(b.curb+b.w)*.5*side,N=ceil((b.end-b.start)*5)
   let last
   for(let j=0;j<=N;j++){
      const [x,d,z]=b.p(u,b.start+(b.end-b.start)*j/N)
      const y=sg.plazaY(x,z)
      if(y==null||abs(y-d-(b.curb?.119:0))>.001)fail(b.id+' grade',x,d,z)
      if(abs(y-last)>.129||sg.push({x,z},y,.383,1.694,.27))fail(b.id+' walking',x,y,z)
      if(sg.land(x,z)<.3&&y>=2.218){
         if(sg.plazaY(x,z,.6)!=null)fail(b.id+' water',x,y,z)
         totals.underpasses++
      }
      last=y;totals.bridgePaths++
   }
}
function follow(path,field,name,radius){
 let last
 for(let j=2;j<path.length;j+=2){
   const x0=path[j-2],z0=path[j-1],dx=path[j]-x0,dz=path[j+1]-z0,N=ceil(hypot(dx,dz)*5)
   for(let k=0;k<=N;k++){
      const x=x0+dx*k/N,z=z0+dz*k/N
      const y=sg.surface(x,z,6)
      if(y<1||sg.push({x,z},y,radius,1.69,.295))fail(name+' passage',x,y,z)
      if(abs(y-last)>.244)fail(name+' step',x,y,z)
      last=y
      totals[field]++
   }
 }
}
const jetty=[[-2585.5,5691.55],[-2588.673,5687.57],[-2570,5671.327],[-2555.2,5662.47],
 [-2531.4,5657.56],[-2517,5660.5],[-2473.195,5678.4],[-2470.16,5682.33],
 [-2469.196,5685.801],[-2476.25,5704.625],[-2479.16,5712.397]]
follow(jetty.flat(),'island','Kusu',.361)
for(const p of pitches){
   const cx=p.filter((_,i)=>!(i%2)).reduce((a,b)=>a+b,0)*2/p.length
   const cz=p.filter((_,i)=>i%2).reduce((a,b)=>a+b,0)*2/p.length
   assert(playingField(cx,cz))
}
const d=sg.riverMarket
assert.equal(d.patios.length,18)
assert.equal(d.piers.length,17)
assert.equal(d.open.length,2)
assert.equal(d.tables.filter(t=>!t.venue).length,314)
for(const f of sg.ways)if(f.concourse||f.name==='North Boat Quay'&&f.x< -3780){
  follow(f.civicWalk||f.pts,'market',f.name,.44)
}
for(const t of d.tables)for(const m of [-1,1]){
 const x=t.x+m*cos(t.yaw)*.721,z=t.z+m*sin(t.yaw)*.721
 const y=sg.surface(x,z,3.281)
 if(y<1.931||y>2.41||sg.inside(x,z)?.h>1.22)fail('floating or blocked chair',x,y,z)
 totals.chairs++
}
const dispose=new EventDispatcher()
let calls=0
d.track(dispose,()=>{calls++})
const q=d.arrivals[21].table
const venue=riverside(sg),table=d.tables.indexOf(q)
assert.notEqual(table,-1)
venue.showFurnishing(table,false)
riverUpdate(sg,q,248)
assert.equal(calls,1)
assert.equal(sg.visitors.filter(a=>a.table).length,20)
assert(sg.visitors.filter(a=>a.role==='staff').length<=6)
assert(!sg.visitors.some(v=>v.table===q))
assert(!venue.occupied().includes(table))
venue.showFurnishing(table,true)
riverUpdate(sg,q,248.5)
assert(venue.occupied().includes(table))
dispose.dispatchEvent({type:'dispose'})
riverUpdate(sg,{x:5000,y:6,z:0},249)
assert.equal(calls,3)
assert.equal(d.views.size,0)
assert.equal(sg.visitors.length,0)
console.log(totals)
if(issues.length)console.error(issues.slice(0,20))
assert.equal(issues.length,0)

