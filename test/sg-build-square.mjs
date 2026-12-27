// NS Square occupies a right-of-way next to the F1 circuit. The original
// OSM-level basement access crosses the northern edge of the construction
// site. Verify it does not block either direction along Raffles Avenue.
import * as T from 'three'
import {strict as assert} from 'node:assert'
import {sg,city} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {jibs} from '../cities/singapore/art/sg-resort/square.js'
const root=new T.Group(),tick=buildIcons(root,sg)
const p=new T.Vector3(-2594,5,-1461)
const obstacles=[]
let count=0
for(const f of sg.ways)if(f.name==='Raffles Avenue'&&f.left<-2430&&f.right>-2705&&f.bottom>-1640&&f.top<-1560){
  const a=f.pts
  for(let i=2;i<a.length;i+=2){
    const dx=a[i]-a[i-2],dz=a[i+1]-a[i-1],d=Math.hypot(dx,dz)
    for(let j=0;j<d;j+=.26)for(const t of [-5,-2,2,5]){
      const x=a[i-2]+dx*j/d+t*dz/d,z=a[i-1]+dz*j/d-t*dx/d
      const y=sg.roadY(f,x,z)
      const m={x,z}
      count++
      if(sg.push(m,y,1.12,1.81,.71)||sg.ground(x,z,y+.75)>y+.19)obstacles.push({x,z,t,y,m})
    }
  }
}
console.log('Raffles Avenue | traffic samples',count,'collisions',obstacles.length)
if(obstacles.length)console.log(obstacles[0],obstacles.at(-1))
assert.equal(obstacles.length,0)
assert.ok(city.find(f=>f.name==='NS Square')?.resortIcon)
for(const [id,x,y,z,angle,reach] of jibs){
 const obj=root.getObjectByName(id),wire=root.getObjectByName(id+' cable')
 const hook=root.getObjectByName(id+' hook')
 assert.ok(obj&&hook&&wire)
 let last=null
 for(let j=0;j<=1200;j++){
   tick(p,j*.1)
   const pos=hook.localToWorld(new T.Vector3())
   const end=wire.localToWorld(new T.Vector3(0,-1,0))
   assert.ok(pos.distanceTo(end)<.001)
   if(last)assert.ok(pos.distanceTo(last)<.186)
   last=pos
 }
 console.log(id,'continuous hoist and slew passed')
}
