// Compare both wrapped hands to the actual bike bar axes, not just the
// position of the grip targets. Runs through full lock and braking.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeActor} from '../src/models/actors/actors.js'
import {makeCycle} from '../src/models/vehicles/garage-cycles.js'
import {cycleRider} from '../plugins/cycling/rig.js'
const hero=makeActor(),p=new T.Vector3(),axis=new T.Vector3(),back=new T.Matrix4()
const cycle=makeCycle(false),anchor=cycle.userData.seat,rider=cycleRider(anchor,false),{contacts:targets}=rider
anchor.add(hero)
let worst=0,contacts=Infinity,peak=0,leverNear=Infinity,leverError=0,leverReach=0
for(let i=0;i<105;i++){
  const dt=1/30,t=i*dt,speed=Math.max(0,Math.min(t*14,12,14*(3-t)))
  const turn=Math.min(1,Math.max(-1,Math.sin(t*4.71)*1.3)),brake=t>2.25
  cycle.userData.pose({speed,turn,dt,driver:true,brake})
  hero.userData.pose({rider,dt,t,casual:true})
  cycle.updateMatrixWorld(true)
  const mesh=hero.getObjectByName('City • shaded walkwear')
  mesh.skeleton.update()
  const {position,skinIndex,skinWeight,finish}=mesh.geometry.attributes
  back.copy(anchor.matrixWorld).invert()
  const count=[0,0]
  let closest=Infinity
  const touch=[0,0],dist=[Infinity,Infinity]
  for(let j=0;j<position.count;j++){
     const primary=skinIndex.getX(j),secondary=skinIndex.getY(j)
     const side=(primary>=16?primary:secondary)-16
     if(side<0||side>1||primary<16&&skinWeight.getY(j)<.8||finish.getX(j)!==7)continue
     mesh.applyBoneTransform(j,p.fromBufferAttribute(position,j)).applyMatrix4(mesh.matrixWorld)
     p.applyMatrix4(back).sub(targets.hands[side]);axis.copy(targets.axes[side])
     const u=p.dot(axis),d=p.addScaledVector(axis,-u).length()
     if(u>-.04&&u<-.003){
        const depth=(side===1?1:-1)*(p.x*axis.z-p.z*axis.x)
        const y=p.y+.00318,mc=.0939*targets.squeeze
        const dz=depth-.05656+(.117+u)*Math.tan(mc)
        const r=Math.hypot(y,dz)
        if(r<.00741)touch[side]++
        dist[side]=Math.min(dist[side],r)
     }
     closest=Math.min(closest,d)
     if(d<.0182)count[side]++
  }
  if((i===0||i===9||i===72)&&process.argv.includes('--inspect')){
     const wrist=mesh.skeleton.bones[17]
     const parent=new T.Matrix4().multiplyMatrices(back,wrist.matrixWorld)
     const pos=(x,y,z)=>p.set(x*.001,y*.001,z*.001).applyMatrix4(parent)
       .sub(targets.hands[1]).multiplyScalar(1000).toArray().map(x=>+x.toFixed(3))
     console.log(i,pos(0,0,0),pos(1,0,0),pos(0,1,0),pos(0,0,1),closest,count)
  }
  leverNear=Math.min(leverNear,...touch)
  leverError=Math.max(leverError,.00555-Math.min(...dist))
  leverReach=Math.max(leverReach,Math.max(...dist)-.00555)
  peak=Math.max(peak,closest)
  contacts=Math.min(contacts,...count)
  worst=Math.max(worst,.0162-closest)
}
console.log({peak,contacts,overlap:worst,leverNear,leverError,leverReach})
assert.ok(contacts>120&&worst<.0006)
assert.ok(leverNear>=36&&leverError<.00155&&leverReach<.00055)
