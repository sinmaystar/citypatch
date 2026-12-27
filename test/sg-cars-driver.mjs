import {driverOutfit} from '../plugins/driving/rig/driver.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeActor} from '../src/models/actors/actors.js'
import {garage,driverRig} from '../src/models/vehicles/fleet/cars.js'
const hero=makeActor(),hand=hero.userData.paddles.slice(0,2),boots=hero.userData.paddles.slice(2)
const v=new T.Vector3(),w=new T.Vector3(),eye=new T.Vector3()
for(const q of garage){
  const car=new T.Group(),seat=new T.Group()
  car.add(seat);seat.add(hero)
  const pose=driverRig(seat,q),g=seat.userData.rider.contacts
  let reach=0,error=0,rim=0,ankle=0,clearance=10,knee=10,inside=10
  for(let i=0;i<180;i++){
     const dt=1/60,t=i*dt,turn=Math.sin(t*5),ang=-.856*turn
     pose(ang,turn,20,16*Math.cos(t*4),i>94&&i<120,dt)
     hero.userData.pose({rider:driverOutfit(seat.userData.rider),dt,t,casual:true})
     car.updateMatrixWorld(true)
     for(let j=0;j<2;j++){
        reach=Math.max(reach,hand[j].scale.y)
        v.set(0,-.319,0).applyMatrix4(hand[j].matrixWorld)
        w.copy(g.hands[j]).applyMatrix4(seat.matrixWorld)
        error=Math.max(error,w.distanceTo(v))
        rim=Math.max(rim,Math.abs(v.distanceTo(w.fromArray(q.wheel))-q.wheelRadius))
        v.setFromMatrixPosition(boots[j].matrixWorld);w.copy(g.feet[j]).applyMatrix4(seat.matrixWorld)
        ankle=Math.max(ankle,v.distanceTo(w))
        w.setFromMatrixPosition(boots[j].parent.matrixWorld)
        knee=Math.min(knee,w.y-v.y,w.y-v.setFromMatrixPosition(boots[j].parent.parent.matrixWorld).y)
        inside=Math.min(inside,q.width/2-Math.abs(w.x)-.072)
     }
     if(i%25===0)hero.traverseVisible(o=>{
        if(!o.isMesh)return
        if(o.isSkinnedMesh)o.skeleton.update()
        const p=o.geometry.attributes.position
        for(let j=0;j<p.count;j+=8){
          v.fromBufferAttribute(p,j)
          if(o.isSkinnedMesh)o.applyBoneTransform(j,v)
          v.applyMatrix4(o.matrixWorld)
          clearance=Math.min(clearance,q.height-v.y)
        }
     })
  }
  console.log(q.id,'forearm',reach.toFixed(3),'palm',error.toFixed(5),'rim',rim.toFixed(5),'foot',ankle.toFixed(5),'clearance',clearance.toFixed(3),'knee',knee.toFixed(3),'inside',inside.toFixed(3))
  assert.ok(reach<1.078&&error<.001&&rim<.001&&ankle<.001&&clearance>.001&&knee>.008&&inside>.203,q.id)
}
