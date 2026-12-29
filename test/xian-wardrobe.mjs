import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {gait} from '../src/models/actors/rig-gait.js'
import {figure} from '../cities/xian/life/batch.js'
import {pose} from '../cities/xian/life/pose.js'

function actor(style,role,seed){
  const person={...figure(style,seed),role,x:0,y:411,z:0,yaw:0,speed:0,phase:0}
  const state={...person,step:{},feet:[{side:-1},{side:1}]}
  const rows=new Float32Array(224)
  const matrix=new Matrix4()
  const point=(bone,y=0,z=0)=>new Vector3(0,y,z).applyMatrix4(matrix.fromArray(rows,bone*16))
  function frame(t){
    pose(person,state,t,rows,0)
    assert.ok(rows.every(Number.isFinite))
    for(let i=0;i<2;i++){
      assert.ok(point(8+i,-.292).distanceTo(point(10+i))<.001,'Upper arm separated from forearm')
      assert.ok(point(2+i,-.418).distanceTo(point(4+i))<.001,'Gap at the knee')
      assert.ok(point(4+i,-.418).distanceTo(point(6+i))<.001,'Gap at the ankle')
    }
  }
  return {person,point,frame}
}

for(const [style,role,speed] of [[6,'neighbour',1.3],[16,'visitor',.95],[22,'runner',2.8]]){
  const {person,frame,point}=actor(style,role,73618)
  person.speed=speed
  const hz=gait({},speed,0,person.width,true).hz
  let previous,forward=0,back=0
  for(let i=0;i<240;i++){
    const t=i/60
    person.z=-speed*t
    person.phase=t*hz%1
    frame(t)
    assert.ok(Math.abs(point(11).x-point(0).x)<.25,'Elbow juts out during a step')
    const hand=point(11,-.302)
    if(previous)assert.ok(previous.distanceTo(hand)<.092,'Free hand jumped between frames')
    previous=hand
    if(hand.z<-.115&&point(6).z<0)forward++
    if(hand.z>.06&&point(6).z>0)back++
  }
  assert.ok(forward>20&&back>20,'Right arm did not follow the opposite leg')
}

for(const style of [0,1,3,4,6,16,17]){
  const {person,point,frame}=actor(style,'commuter',17298*style+114)
  person.grip=1
  frame(0)
  const grab=point(13).multiply(new Vector3(person.width,person.height,person.width))
  assert.ok(grab.distanceTo(new Vector3(.245,1.34,-.37))<.005,'Standing passenger missed the carriage pole')
  person.grip=0
  person.umbrella=true
  frame(1)
  assert.ok(point(13).distanceTo(new Vector3(.182,1.207,-.294))<.008,'Hand missed umbrella handle')
  person.umbrella=false
  person.role='seated'
  person.seatHeight=.455
  frame(2)
  assert.ok(Math.abs(point(0).y*person.height-.538)<.005,'Pelvis missed the seat')
  for(const foot of [6,7])assert.ok(Math.abs(point(foot,-.089).y)<.003,'Floating seated passenger')
}

const {person,point,frame}=actor(11,'shopper',3109)
let previous
for(let i=0;i<300;i++){
  person.ordering=i>30&&i<120
  if(i===120)person.chatUntil=3.8
  frame(i/60)
  const hand=point(11,-.302)
  if(previous)assert.ok(previous.distanceTo(hand)<.11,'Sudden hand movement during conversation')
  assert.ok(point(10,-.303).distanceTo(point(12))<.012,'Shopping bag lost its grip')
  previous=hand
}
console.log('Xi’an walking, running, pole and umbrella grips, seated passengers and market gestures')
