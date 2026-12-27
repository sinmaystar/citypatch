// Passenger approach clearance and raised decks at MRT street entrances.
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Singapore} from '../cities/singapore/map/data.js'
import {installRails} from '../cities/singapore/transit/rail-data.js'
const {cos,sin,hypot,abs}=Math
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const rails=installRails(sg),entries=[],blocked=[],overlap=[]
for(const q of rails.codes.values())for(const a of q.gates){
   if(!a.deck||q.inner)continue
   const id=q.code+a.ref,f=cos(a.yaw),s=sin(a.yaw)
   const face=q.code==='CG2'?4.617:0
   const point=(u,v)=>[a.x+u*f+(face+v)*s,a.z+u*s-(face+v)*f]
   const [x,z]=point(0,1.479)
   const sides=[[f,s],[s,-f]]
   for(const b of entries){
      const dx=b.x-x,dz=b.z-z
      if(dx*dx+dz*dz>30)continue
      const spread=(a,r)=>a[0]*r[0]+a[1]*r[1]
      const half=(axes,r)=>1.8945*abs(spread(axes[0],r))+1.749*abs(spread(axes[1],r))
      if(![...sides,...b.sides].some(r=>abs(dx*r[0]+dz*r[1])>=half(sides,r)+half(b.sides,r)))overlap.push([id,b.id])
   }
   entries.push({id,x,z,sides})
   let first=0
   for(let v=-.5;v>=-4;v-=.5)for(const u of [0,.581,-.581]){
      const [x,z]=point(u,v)
      if(sg.inside(x,z)&&!first)first=v
   }
   if(first)blocked.push([id,first])
   for(const v of [-.04,.37,1.61,3])for(const u of [0,.581,-.581]){
      const [X,Z]=point(u,v)
      const y=sg.ground(X,Z,a.y+.357)
      assert.ok(y>=a.y+.0875,id+' sinking into threshold')
      assert.ok(sg.gateY(X,Z,a.y+.36)!=null)
   }
}
assert.equal(overlap.length,0,'overlapping entrance decks')
assert.ok(entries.length>=285)
assert.ok(blocked.length<=34)
console.log({entries:entries.length,blocked:blocked.length,overlap:overlap.length},blocked.slice(0,12),overlap.slice(0,8))

