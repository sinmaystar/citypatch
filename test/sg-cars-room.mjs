import {driverOutfit} from '../plugins/driving/rig/driver.js'
// Swept vertex contact on the moving steering side of the cabin.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeActor} from '../src/models/actors/actors.js'
import {garage,driverRig} from '../src/models/vehicles/fleet/cars.js'
const V=(...a)=>new T.Vector3(...a)
const {sin,cos,sqrt,max,min,abs}=Math
const n=x=>Math.round(x*1000)
const arg=process.argv.slice(2),strict=arg.includes('--strict'),trace=arg.includes('--trace')
const ids=arg.filter(x=>!x.startsWith('--'))
const hero=makeActor(),car=new T.Group(),seat=new T.Group()
car.add(seat);seat.add(hero)
const p=V(),e=V(),a=V()
const results=[]
for(const q of garage)if(!ids.length||ids.includes(q.id)){
   const pose=driverRig(seat,q),hand=hero.userData.paddles[1]
   const [x,y,z]=q.pull,axis=V(...q.pullAxis)
   const centre=V(x,y,z)
   const record={id:q.id,depth:-1,panel:-1,rail:-1}
   let arm=[]
   for(let i=0;i<=14;i++){
      const turn=(i-7)/7
      pose(-.862*turn,turn,16,0,false,1/30)
      hero.userData.pose({rider:driverOutfit(seat.userData.rider),dt:1/30,t:10.88+i/30,casual:true})
      car.updateMatrixWorld(true)
      const mesh=hero.getObjectByName('City • shaded walkwear')
      const {position,skinIndex,skinWeight}=mesh.geometry.attributes
      mesh.skeleton.update()
      if(!arm.length)for(let i=0;i<position.count;i++){
        const a=skinIndex.getX(i),b=skinIndex.getY(i)
        if([10,11,15,17,19,21].includes(a)||[10,11,15,17,19,21].includes(b))arm.push(i)
      }
      e.setFromMatrixPosition(hand.matrixWorld).sub(centre)
      let depth=-1,where=-1,rail=-1,panel=-1
      for(const j of arm){
         mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld).sub(centre)
         const u=p.dot(axis),v=p.y*axis.z-p.z*axis.y
         const r=abs(u),k=T.MathUtils.smoothstep(r,.068,.159)
         const d=.0154+.006*T.MathUtils.smoothstep(r,.068,.111)
         if(r<.142&&p.x-(q.width*.5-x-.103)*k+d>depth&&abs(v)<=d){
            depth=p.x-(q.width*.5-x-.103)*k+sqrt(d*d-v*v);where=u;a.copy(p)
         }
         if(p.y<-.086&&p.y>-.197&&abs(p.z)<.3)rail=max(rail,p.x-(q.width*.5-.221-centre.x))
         if(p.y<.129&&p.z<.345&&p.z>-.34)panel=max(panel,p.x-(q.width*.5-.14-centre.x))
      }
      if(depth>record.depth)Object.assign(record,{depth,where,pt:a.toArray().map(n),time:i})
      record.panel=max(record.panel,panel);record.rail=max(record.rail,rail)
      if(trace)console.log(q.id,i,n(depth),n(where),a.toArray().map(n).join(','),e.toArray().map(n).join(','),n(rail),n(panel))
   }
   const {depth,where,pt,time,panel,rail}=record
   results.push({id:q.id,pull:n(depth),where:n(where),sample:time,point:pt.join(','),rail:n(rail),panel:n(panel)})
}
console.table(results)
if(strict)for(const q of results)assert.ok(q.pull<=-4&&q.panel<0&&q.rail<0,JSON.stringify(q))

