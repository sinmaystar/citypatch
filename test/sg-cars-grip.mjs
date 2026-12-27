import {driverOutfit} from '../plugins/driving/rig/driver.js'
// Evaluate the actual skinned hand vertices against the rotating rim.
// The steering wheel is circular in the contact band for every model.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeActor} from '../src/models/actors/actors.js'
import {garage,driverRig} from '../src/models/vehicles/fleet/cars.js'
const hero=makeActor(),p=new T.Vector3(),origin=new T.Vector3()
for(const q of garage){
   const car=new T.Group(),seat=new T.Group()
   car.add(seat);seat.add(hero)
   const pose=driverRig(seat,q)
   let worst=0,contacts=Infinity,sideIdx,angleIdx
   const c=Math.cos(q.wheelTilt),s=Math.sin(q.wheelTilt)
   origin.fromArray(q.wheel)
   for(let i=0;i<=8;i++){
      const turn=(i-4)*.25,angle=-.867*turn,t=2+i/30
      pose(angle,turn,20,0,false,1/30)
      hero.userData.pose({rider:driverOutfit(seat.userData.rider),dt:1/30,t,casual:true})
      car.updateMatrixWorld(true)
      const mesh=hero.getObjectByName('City • shaded walkwear')
      mesh.skeleton.update()
      const {position,skinIndex,skinWeight,finish}=mesh.geometry.attributes
      const near=[0,0]
      for(let j=0;j<position.count;j++){
         const side=skinIndex.getY(j)-16
         if(side<0||side>1||(skinWeight.getY(j)<.8&&skinIndex.getX(j)<18)||finish.getX(j)!==7)continue
         p.fromBufferAttribute(position,j)
         mesh.applyBoneTransform(j,p)
         p.applyMatrix4(mesh.matrixWorld).sub(origin)
         const y=p.y*c-p.z*s,z=p.z*c+p.y*s
         const d=Math.hypot(Math.hypot(p.x,y)-q.wheelRadius,z)
         if(d<.01835)near[side]++
         if(.0162-d>worst){worst=.0162-d;sideIdx=side;angleIdx=i}
      }
      contacts=Math.min(contacts,...near)
   }
   console.log(q.id,'maximum overlap in mm',(worst*1000).toFixed(3),'hand',sideIdx,'sample',angleIdx,'minimum contact samples',contacts)
   assert.ok(contacts>287&&worst<.00166,q.id+' contact or joint reach')
}
