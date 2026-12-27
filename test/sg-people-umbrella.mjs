import * as T from 'three'
import {umbrellaGeometry} from '../cities/singapore/people/people-canopy-art.js'
import {pose,swatches} from '../cities/singapore/people/people-pose.js'
import assert from 'node:assert/strict'
const {abs,min,max,hypot}=Math
const g=umbrellaGeometry(32),p=g.attributes.position,s=g.attributes.shut
const path=[[],[]],v=new T.Vector3(),normal=new T.Vector3(),corner=new T.Vector3()
for(let i=0;i<p.count;i++)for(const [j,a] of [[0,p],[1,s]]){
 const q=new T.Vector3().fromBufferAttribute(a,i)
 q.y-=.884
 path[j].push(q)
}
const row=new Float32Array(260),head=new T.Matrix4(),hand=new T.Matrix4(),arm=new T.Matrix4()
const soft=T.MathUtils.smoothstep
const low={}
let total=0,worst
function record(k,v,d){
 if(!low[k]||low[k].value>v)low[k]={value:v,...d}
}
for(const style of [0,1,3,4]){
  const w={style,palette:swatches(style,()=>.53),x:0,y:0,z:0,yaw:0,height:1,width:1,rhythm:1.253,
     panic:0,attention:0,check:0,glance:0,slopeX:0,slopeZ:0,visible:true,detail:true}
  for(const [x,z] of [[0,0],[.237,0],[-.284,0],[0,-.214],[0,.168],[-.171,.159],[.162,.15],[-.284,.168],[-.284,-.204],[.236,-.204]])for(const shift of [0,.862]){
    w.parasol={carry:true,x,z,shift}
    w.rhythm=x*5.13+shift*3.17
    w.speed=shift>.4?1.593:0
    w.check=style===1||style===4?.644:0
    for(let k=0;k<=60;k++){
       const t=k/60,u=w.parasol
       w.phase=t
       u.hand=soft(t,0,.366)
       u.open=soft(t,.246,.928)
       pose(row,0,w,t)
       const d={style,x,z,shift,life:+t.toFixed(3),open:+u.open.toFixed(3)}
       head.fromArray(row,16).invert()
       hand.fromArray(row,13*16)
       arm.fromArray(row,11*16)
       const wrist=corner.set(0,-.233,0).applyMatrix4(arm)
       const end=normal.set(.015,-.017,.067).applyMatrix4(hand)
       record('grip',-wrist.distanceTo(end),d)
       const scale=soft(t,.024,.217)*(.97+.059*shift)
       if(scale<.03)continue
       hand.premultiply(head)
       total++
       function check(a,k){
          a.multiplyScalar(scale).applyMatrix4(hand)
          const q=hypot(a.x/.098,(a.y-.012)/.14,(a.z-.003)/.119)-1
          record(k,q*.098,d)
       }
       for(let m=-4;m<=57;m++)check(v.set(0,m/62,0),'shaft')
       for(let j=0;j<p.count;j++){
          const a=path[0][j],b=path[1][j]
          v.lerpVectors(b,a,u.open)
          if(hypot(a.x,a.z)>.116)v.setLength(b.length()*(1-u.open)+a.length()*u.open)
          v.y+=.884
          check(v,'cloth')
       }
    }
  }
}
console.log(total,low)
assert.ok(Object.values(low).every(q=>Number.isFinite(q.value)))
if(process.argv.includes('--strict')){
  assert.ok(low.shaft.value>.032)
  assert.ok(low.cloth.value>.021)
  assert.ok(low.grip.value>-.008)
}

const {rainGear}=await import('../cities/singapore/people/people-canopy.js')
const wrist=new T.Vector3(),prev=new T.Vector3(),delta=new T.Vector3()
let lifts=0,drops=0,longest=0,overall=0,bad=null
for(const hz of [24,60,120]){
 for(const style of [0,1,3,4]){
  for(let seed=0;seed<14;seed++){
    const dt=1/hz,g={p:{x:0,z:0},t:0},sg={weather:{rain:0},soffit:()=>null}
    const gear=rainGear(g,sg)
    const w={style,palette:swatches(style,()=>.531),x:0,y:0,z:0,yaw:0,height:1,width:1,rhythm:seed*.437,
       panic:0,attention:0,check:style===1||style===4?.89:0,glance:0,slopeX:0,slopeZ:0,visible:true,detail:true,
       speed:seed%3?1.67:0,identity:1,path:{},occupancy:1}
    let open=false
    for(let i=0;i<3*hz;i++){
       g.t=i/hz
       sg.weather.rain=g.t>.321&&g.t<2.014?1:0
       gear.update([w],dt)
       w.phase=(g.t+seed/14)%1
       pose(row,0,w,g.t)
       wrist.set(0,-.233,0).applyMatrix4(arm.fromArray(row,11*16))
       const step=delta.subVectors(wrist,prev).length()
       if(open!==!!w.parasol?.carry){
         if(open)drops++;else lifts++
         if(step>longest){longest=step;bad={hz,style,seed,i}}
       }
       if(i>0)overall=max(overall,step*hz)
       open=!!w.parasol?.carry
       prev.copy(wrist)
    }
    sg.weather.rain=1
    for(let i=0;i<hz;i++)gear.update([w],dt)
    assert.ok(w.parasol.carry)
    w.visible=false
    gear.update([w],dt)
    assert.equal(w.parasol.carry,false)
    assert.equal(w.parasol.life,0)
    sg.weather.rain=0;w.visible=true
    gear.update([w],dt)
    assert.equal(gear.active,false)
    assert.equal(gear.users.length,0)
  }
 }
}
console.log('Moving grip', {lifts,drops,longest,bad,overall})
if(process.argv.includes('--strict')){
 assert.equal(lifts,168)
 assert.equal(drops,168)
 assert.ok(longest<.065)
 assert.ok(overall<7.9)
}

