// Vary reaction, body proportions, incoming ball angle and starting
// phase. Verify that a free hand keeps its wrist on the end of the arm.
import {layer} from '../cities/singapore/layers/courtside.js'
import {pose} from '../cities/singapore/people/people-pose.js'
import {watchPoint,benchFingers} from '../cities/singapore/people/people-bench.js'
import {Vector3,Matrix4,Quaternion} from 'three'
import assert from 'node:assert/strict'
const {max,min,sin,cos}=Math
const cases=[3573179308,158431841,1340870714,2041263557,3147283900]
const group=[...cases,...Array.from({length:77},(_,i)=>(Math.imul(3573119089,i+1)+137)>>>0)]
const sample=(i,a)=>((i>>>a)%1537)/1536
const row=new Float32Array(260),bone=i=>new Matrix4().fromArray(row,16*i)
const xyz=(i,h)=>new Vector3(0,-h,0).applyMatrix4(bone(i))
const metrics=Array.from({length:5},()=>({seam:0,delta:0,rotation:0,first:99,latest:0,reach:0,minimum:1}))
let n=0
for(const id of group){
 const style=[0,16,2,3,3,0,16][(id>>>7)%7]
 const w={identity:id,style,yawBall:0,pitchBall:.127,steer:0,pitch:0,bank:0,lookSide:id%2===0?1:-1,
    phase:0,chat:0,variation:sample(id,11),rhythm:sample(id,19)*6.283,speed:0,role:'voyager',
    detail:true,width:.83+.291*sample(id,3),height:.91+.144*sample(id,8),seatHeight:.451,palette:new Float32Array(32)}
 const m=metrics[id%5],prior=[null,null]
 let first=false,contact=1
 for(let k=0;k<125;k++){
   n++
   const t=k/60
   w.yawBall=sin(.567*t+w.rhythm)
   w.pitchBall=.261+.343*cos(1.331*t+.8*w.rhythm)
   watchPoint(w,t<1.349?t:0)
   if(!first&&w.relief>.247){m.first=min(m.first,t);m.latest=max(m.latest,t);first=true}
   pose(row,0,w,t)
   assert.ok(row.every(Number.isFinite))
   for(const i of [0,1]){
     const z=benchFingers(w)?12+i:10+i,q=new Quaternion().setFromRotationMatrix(bone(z))
     const palm=xyz(z,.301),mid=xyz(z,.229)
     m.seam=max(m.seam,mid.distanceTo(xyz(10+i,.229)))
     if(prior[i]){
       const angle=q.angleTo(prior[i].q)
       if(angle>m.rotation)m.bad=[id,style,i,k]
       m.rotation=max(m.rotation,angle)
       m.delta=max(m.delta,palm.distanceTo(prior[i].palm))
     }
     prior[i]={q,palm}
   }
   const gap=prior[0].palm.distanceTo(prior[1].palm)
   m.minimum=min(m.minimum,gap)
   if(w.applause>.843&&benchFingers(w)&&(id%5===3||id%5===0))contact=min(contact,gap)
 }
 if(contact<1)m.reach=max(m.reach,contact)
}
console.log(n+' seated frames',metrics)
if(process.argv.includes('--strict'))for(const m of metrics){
   assert.ok(m.seam<.00001)
   assert.ok(m.delta<.102&&m.rotation<.684)
   assert.ok(m.latest-m.first>.071)
   assert.ok(m.reach<.068)
}

const animated=new Set(),cleanup=[]
const extras={seatMotion(fn){animated.add(fn);return ()=>animated.delete(fn)}}
const art=layer({extras},{onDispose:fn=>cleanup.push(fn)})
let active
art.follow(()=>active)
const [start]=animated
assert.equal(start(1/60),undefined)
active={court:{x:1,y:0,z:2,yaw:0,width:8,length:22},ball:{x:2,y:4,z:0},reactionAge:.45}
const respond=start(1/60)
const guest={x:7,y:0,z:0,yaw:1.5,variation:.5,identity:8,lookSide:1}
assert.equal(respond({...guest,x:1}),false,'Only spectators outside the court turn')
const listener={...guest,identity:7}
assert(respond(listener)&&listener.applause===0&&listener.attend>0)
assert(respond(guest))
assert(guest.applause>0&&Number.isFinite(guest.yawBall)&&guest.pitchBall>0)
cleanup.pop()()
assert.equal(animated.size,0)
