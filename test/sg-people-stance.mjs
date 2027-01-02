// Compare the same joint directions as sg-people-reference.mjs. The
// source captures are not bundled or required at runtime.
import * as T from 'three'
import assert from 'node:assert/strict'
import {pose,swatches} from '../cities/singapore/people/people-pose.js'
import {gait} from '../src/models/actors/rig-gait.js'
const {atan2,min,max,hypot,abs,PI}=Math
const row=new Float32Array(260),q=new T.Matrix4(),v=new T.Vector3()
const angle=k=>{
   q.fromArray(row,k*16)
   v.set(0,-1,0).transformDirection(q)
   return atan2(-v.z,-v.y)*180/PI
}
const span=a=>[min(...a),max(...a)].map(num=>+num.toFixed(2))
const report=[]
for(const speed of [0,.94,1.47,2.36,2.83]){
 const style=speed>2?2:0
 const p={style,palette:swatches(style,()=>.53),x:0,y:0,z:0,yaw:0,height:1,width:1,rhythm:1.13,
    panic:0,attention:0,check:0,glance:0,slopeX:0,slopeZ:0,visible:true,detail:true,
    speed,locked:true}
 const g=gait({},speed,0,1,true)
 const arms=[],knees=[],hinge=[],elbows=[],bend=[],heights=[]
 let strides=0,opposed=0
 for(let i=0;i<320;i++){
    p.phase=(i%160)/160
    const t=i/(160*(g.hz||1))
    p.z=-speed*t
    pose(row,0,p,t)
    if(i<160)continue
    heights.push(row[13])
    arms.push(angle(8))
    elbows.push(angle(10));bend.push(angle(10)-angle(8))
    knees.push(angle(2));hinge.push(angle(2)-angle(4))
    const kneeLead=row[4*16+14]-row[5*16+14]
    const elbowLead=row[10*16+14]-row[11*16+14]
    if(Math.abs(kneeLead)>.17){
       strides++
       if(kneeLead*elbowLead<0)opposed++
    }
 }
 if(speed)assert.ok(strides&&opposed>.9*strides,`${speed} m/s, ${opposed} opposite arm swings in ${strides} samples`)
 report.push({speed,hip:span(heights),knee:span(knees),flex:span(hinge),swing:span(arms),bend:span(bend),
              phases:[0,40,80,120].map(k=>Math.round(arms[k])+'/'+Math.round(bend[k])).join(' ')})
}
console.table(report)
// Brake on either foot as the elbows move apart. They should stay on
// their respective sides of the swing through the next five frames.
for(const phase of [.1,.6]){
 const p={style:2,palette:swatches(2,()=>.53),x:0,y:0,z:0,yaw:0,height:1,width:1,rhythm:.46,
    panic:0,attention:0,check:0,glance:0,slopeX:0,slopeZ:0,detail:true,locked:true,
    phase,speed:2.86,gait:{}}
 const dt=1/60
 let lead
 for(let i=0;i<9;i++){
    if(i>=4)p.speed=T.MathUtils.damp(p.speed,0,9.7,dt)
    p.phase=(p.phase+gait(p.gait,p.speed,0,1,true).hz*dt)%1
    p.z-=p.speed*dt
    pose(row,0,p,(i+1)*dt)
    const gap=row[11*16+14]-row[10*16+14]
    if(i===3)lead=gap
    if(i>=4)assert.ok(gap*lead>0,`Elbows crossed while braking at phase ${phase}, frame ${i-3}`)
 }
}
if(process.argv.includes('--strict')){
 const [stand,walk,,jog]=report
 assert.ok(stand.flex[1]<13&&stand.flex[0]>1.5)
 assert.ok(walk.swing[0]<-9&&walk.swing[0]>-24&&walk.swing[1]>12&&walk.swing[1]<26)
 assert.ok(walk.bend[0]<11&&walk.bend[1]>19)
 assert.ok(jog.swing[0]<-41&&jog.swing[0]>-67&&jog.swing[1]<9)
 assert.ok(jog.bend[0]>59&&jog.bend[1]<111)
}
