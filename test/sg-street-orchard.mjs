import {Singapore} from '../cities/singapore/map/data.js'
import {street,local} from '../cities/singapore/places/orchard/orchard-kit.js'
import {installPlatforms} from '../cities/singapore/streets/layout.js'
import {orchardPlan} from '../cities/singapore/places/orchard/orchard-plan.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
installPlatforms(sg)
const q=orchardPlan(sg)
assert.equal(orchardPlan(sg),q)
const ids=[127664,127665,127669,127673,127681,127682,127693,127694,127695,127702,127703,127708]
for(const i of ids){
  const f=sg.buildings[i]
  assert(f.flags&1,'Duplicate facade '+i)
  assert([f.h,f.bot,sg.base(f)].every(Number.isFinite))
}
const counts={}
for(const id of ['main','shell','trim','panes']){
  const b=q[id]
  assert(b.p.every(Number.isFinite))
  assert(b.coords.every(Number.isFinite))
  assert.equal(b.p.length,b.coords.length)
  assert.equal(b.p.length,b.c.length)
  assert(b.ix.every(i=>i>=0&&i<b.p.length/3))
  counts[id]=b.ix.length/3
}
const mismatches=new Map()
let total=0,distance=0,worst=0
const routes=[
 [[-79,-13.943],[-2.15,-13.943]],
 [[17.734,-12.626],[59.443,-11.931],[84.551,-10.961],[119.994,-10.413]],
 [[-16.52,16.135],[13.026,16.147],[72.871,19.248]],
 [[81.518,19.484],[149.32,21.241]],
 [[-10.216,29.067],[66.355,32.866]],
 [[82.036,29.984],[149.813,31.663]]
]
for(const [index,leg] of routes.entries()){
 let prev
 for(let i=1;i<leg.length;i++){
    const [a,b]=leg[i-1],[c,d]=leg[i],length=Math.hypot(c-a,d-b),n=Math.ceil(length/.077)
    distance+=length
    for(let j=0;j<=n;j++)for(const lane of [-.484,0,.484]){
       const u=a+(c-a)*j/n,v=b+(d-b)*j/n+lane
       const [x,z]=street(u,v),[U,V]=local(x,z)
       assert(Math.hypot(u-U,v-V)<.00001)
       const p={x,z},floor=sg.land(x,z)+.138
       const y=sg.ground(x,z,floor+.364)
       const push=sg.push(p,floor,.359,1.811,.363)
       const soffit=sg.soffit(x,z,floor)??1e5
       const tree=sg.landscape.find(([a,b,k])=>Math.hypot(x-a,z-b)<(k===3?.558:.93))
       if(push||soffit<floor+2||Math.abs(floor-y)>.062||tree){
         const key=[index,push?'push':'',tree?'tree':'',Math.abs(floor-y)>.062?'rise':''].join('-')
         if(!mismatches.has(key))mismatches.set(key,{u,v,floor,y,soffit,tree})
       }
       if(lane===0){
          if(prev!==undefined)worst=Math.max(worst,Math.abs(prev-y))
          prev=y
       }
       total++
    }
 }
}
console.log({counts,footprints:ids.length,labels:q.signs.length,trees:sg.landscape.length,beds:q.beds.length,lights:q.lamps.length,distance,total,worst,errors:[...mismatches.values()]})
assert(!mismatches.size&&worst<.107)

