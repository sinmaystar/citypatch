import * as T from 'three'
import {makeAnimal,strideRate} from '../plugins/wildlife/model.js'
import {deer,boar} from '../plugins/wildlife/bodies.js'
import assert from 'node:assert/strict'

const {min,max,abs,hypot}=Math
const v=(...p)=>new T.Vector3(...p)
const heights=[0,.123,-.128]
const summary=[]
for(const style of [0,1,2]){
 const pig=style===2,model=makeAnimal(style),rig=(pig?boar:deer).rig
 const feet=[]
 for(let i=0;i<4;i++){
    const [x,y,z]=rig.legs[i>>1][3]
    feet.push({heel:v(x*(i%2?1:-1),.002,z-.021),toe:v(x*(i%2?1:-1),.002,z-.052),joint:model.root.skeleton.bones[i*4+9]})
 }
 const a={p:v(),style,pig,scale:style===1?.903:1,phase:.12,speed:0,yaw:0,alert:.157,grazing:0,look:.02,moment:.32}
 const dt=1/60
 for(const gradient of heights){
   const sg={land(x,z){return -z*gradient+.032*x},surface(x,z){return this.land(x,z)}}
   for(const speed of [0,pig?.78:1.013,pig?5.36:7.28]){
      const sample={style,gradient,speed,steps:0,under:0,slip:0,jump:0,nose:Infinity,eyeStep:0,angle:0}
      const eye=v(),pt=v(),tip=v()
      const sk=model.root.skeleton.bones
      const prev=sk.map(()=>new T.Quaternion())
      const rot=new T.Quaternion()
      Object.assign(a,{speed,phase:.12})
      a.p.set(0,0,0)
      for(let i=0;i<241;i++){
        a.phase=(a.phase+strideRate(a)*dt)%1
        a.grazing=speed===0?Math.sin(i*Math.PI/240)**2:0
        a.p.z-=a.speed*dt
        a.p.y=sg.land(a.p.x,a.p.z)
        model.pose(a,i*dt,sg)
        for(let j=0;j<sk.length;j++){
           rot.setFromRotationMatrix(sk[j].matrix)
           if(i>20)sample.angle=max(sample.angle,rot.angleTo(prev[j]))
           prev[j].copy(rot)
        }
        tip.copy(model.nose).multiplyScalar(a.scale).add(a.p)
        sample.nose=min(sample.nose,tip.y-sg.land(tip.x,tip.z))
        if(i)sample.eyeStep=max(sample.eyeStep,eye.distanceTo(model.eye))
        eye.copy(model.eye)
        for(const foot of feet){
           const transform=m=>m.applyMatrix4(foot.joint.matrix).multiplyScalar(a.scale).add(a.p)
           transform(pt.copy(foot.heel));transform(tip.copy(foot.toe))
           const h=pt.y-sg.land(pt.x,pt.z),t=tip.y-sg.land(tip.x,tip.z)
           sample.under=min(h,t,sample.under)
           if(i>20&&foot.prev){
             const d=foot.prev.distanceTo(pt)
             sample.jump=max(sample.jump,d)
             if(h<.009&&h>-.009&&foot.touch){
                sample.steps++;sample.slip=max(sample.slip,d)
             }
           }
           foot.touch=h<.009&&h>-.009
           ;(foot.prev??=v()).copy(pt)
        }
      }
      for(const [k,value] of Object.entries(sample))sample[k]=+value.toFixed(5)
      summary.push(sample)
   }
 }
}
console.table(summary)
for(const s of summary){
 assert.ok(s.steps>48)
 assert.ok(s.under>-.015)
 assert.ok(s.slip<.024)
 assert.ok(s.jump<.487)
 assert.ok(s.angle<.52)
}
