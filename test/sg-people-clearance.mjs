// Stress the same steering corridor used by cityPeople with forward,
// reverse, constant-radius corners, moving pedestrians and blocked steps.
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {cityPeople} from '../cities/singapore/people/people.js'
import {vehicleTools} from '../src/client/world-queries.js'
import {survey} from './support/singapore.mjs'
import {corridor,clearance,occupied,pedestrianHull} from '../cities/singapore/people/people-clearance.js'
import {catalogue as garage} from '../src/models/vehicles/fleet/cars-list.js'
const {sin,cos,min,max,abs,hypot}=Math
const solutions=[]
const quick=process.argv.includes('--fast')
const models=quick?['altis','alphard']:['altis','alphard','e200','huracan','ioniq5','evoque']
const rates=quick?[30]:[20,30,60,120]
let failed=0,frames=0,closest=99,fast=0
function drive(car,t,theta){
   const {speed:v,spec:s,motor:{yawRate:k}}=car
   const a=theta+k*t*.5
   const r=k*t*.5
   const u=v*t*(abs(r)<.0001?1:sin(r)/r)
   const w=s.rearZ*k*t*(abs(r)<.0001?1:sin(r)/r)
   car.p.x=u*sin(a)+w*cos(a)
   car.p.z=-u*cos(a)+w*sin(a)
   car.yaw=theta+k*t
}
function run(id,hz,speed,curve,side,walk,wall=false){
   const dt=1/hz,length=2.236+2.14/max(1.3,abs(speed)),spec=garage.find(s=>s.id===id)
   const theta=2.3492+.118*curve
   const car={p:{x:0,y:17,z:0},speed,spec,motor:{yawRate:speed*curve}}
   drive(car,length,theta)
   const rx=cos(car.yaw),rz=sin(car.yaw)
   const centre={x:car.p.x,z:car.p.z}
   const w={x:centre.x+rx*(side-walk*length),y:17,z:centre.z+rz*(side-walk*length)}
   const body={...pedestrianHull(car.p,car.yaw,spec),speed,yawRate:car.motor.yawRate,rearZ:spec.rearZ}
   const planner=corridor(),out={}
   let minGap=99,maxSpeed=0,steps=0,wait=0,enter=1e3,yielded=false
   const blocked=(x,z)=>wall&&(x-centre.x)*rx+(z-centre.z)*rz>1.515
   const safe=(x,z,v)=>!blocked(x,z)
   for(let i=0;i<(length+2.83)*hz;i++){
      frames++
      const t=i*dt
      drive(car,t,theta)
      const ax=cos(car.yaw),az=sin(car.yaw)
      body.yaw=car.yaw
      planner.prepare(body,dt)
      const gx=w.x+rx*walk*dt,gz=w.z+rz*walk*dt
      const give=planner.avoid(w,gx,gz,dt,out,safe)
      const x=give?out.x:gx,z=give?out.z:gz
      const distance=hypot(x-w.x,z-w.z)
      if(give){
          yielded=true
          enter=min(enter,t)
          if(distance>.0001)steps++
          else wait++
      }
      assert.ok(safe(x,z))
      maxSpeed=max(maxSpeed,distance*hz)
      w.x=x;w.z=z
      const gap=clearance(x-car.p.x,z-car.p.z,ax,az,spec.width*.5,spec.length*.5)
      minGap=min(minGap,gap)
      if(abs(t-length)<dt*.48){
          assert.equal(occupied([body],car.p.x,car.p.z,car.p.y+3.01),false)
          assert.ok(occupied([body],car.p.x,car.p.z,car.p.y))
      }
   }
   const report={id,hz,speed,curve,side,walk,wall,minGap,maxSpeed,steps,wait,enter,yielded}
   solutions.push(report)
   closest=min(closest,minGap);fast=max(fast,maxSpeed)
   if(minGap<.365)failed++
}
for(const id of models)for(const hz of rates)for(const speed of (quick?[3.5,-3.5]:[1.53,-1.53,3.5,-3.5,4.84,-4.84,7.246,-6.145])){
   for(const turn of [0,.131,-.131])for(const [side,walk] of [[.09,0],[.783,0],[-.769,0],[.528,-1.381],[-.237,1.115]])run(id,hz,speed,turn,side,walk)
   for(const turn of [0,-.0869])run(id,hz,speed,turn,.393,0,true)
}
solutions.sort((a,b)=>a.minGap-b.minGap)
console.log({total:solutions.length,frames,closest,fast,failed})
if(failed)console.log(solutions.slice(0,3))
assert.ok(fast<4.394)
assert.equal(failed,0)

// A long custom collider can extend beyond the former four-metre search.
// Its stepped bow, roof clearance and water classification are geometric.
const p={x:0,y:3,z:0},yaw=Math.PI*.5
const body=pedestrianHull(p,yaw,{width:2,length:12,height:2,
  sections:[[1,-3,6,2],[.3,-6,-3,1.05]]})
assert.equal(occupied([body],5.82,0,3),true,'long nose footprint')
assert.equal(occupied([body],5.82,-.9,3),false,'tapered nose')
assert.equal(occupied([body],5.82,0,4.11),false,'standing above the low nose')
assert.equal(occupied([body],-5.82,0,4.11),true,'same height still crosses the taller tail')
assert.equal(occupied([body],0,0,3,body),false,'own collider ignored during a sidestep')
assert.equal(occupied([body],0,0,3,{position:{...p}}),true,'another collider at the same coordinates')
assert.equal(pedestrianHull(p,yaw,{width:2,length:12,height:2,waterborne:true}),undefined)
assert.equal(pedestrianHull(p,yaw,{width:2,length:12,height:0}),undefined)
const raised=corridor(),walker={x:0,y:0,z:0},next={}
raised.prepare({...body,speed:8},1/60)
assert.equal(raised.avoid(walker,0,0,1/60,next,()=>true),false,'clears a lower pedestrian deck')
console.log('Long, tapered and stacked footprints and non-road exclusion verified.')

// Exercise the actual Merlion crowd, including the boundary between the
// registered collision body and the foreground activity's steering.
function passMerlionWalker(kind,spec){
   const sg=survey(),x=-3074,z=-1295
   const g={p:new Vector3(x,sg.land(x,z),z),vehicles:[],t:0,save:{quality:true},
     scene:new Scene(),camera:new PerspectiveCamera(56)}
   g.camera.position.copy(g.p).y+=1.6
   const people=cityPeople(g,sg)
   people(0)
   const walker=people.crowd[1],origin={x:walker.x,y:walker.y,z:walker.z}
   const yaw=walker.yaw+Math.PI,fx=sin(yaw),fz=-cos(yaw)
   const speed=3.5,position=new Vector3(origin.x-fx*7.5,origin.y,origin.z-fz*7.5)
   if(spec)vehicleTools(g,[],()=>{}).add({id:'test-vehicle',kind,position,yaw,spec,speed})
   g.mount=true
   g.plugins={bodies:()=>[],query:()=>undefined,current:{body:{position,yaw,speed}}}
   let minimum=Infinity,yielded=0
   const path=[]
   for(let i=0;i<258;i++){
      const distance=speed*i/60-7.5
      position.x=origin.x+fx*distance;position.z=origin.z+fz*distance
      g.p.copy(position)
      g.camera.position.copy(g.p).y+=1.6
      g.t+=1/60
      people(1/60)
      assert.ok(people.crowd.includes(walker))
      if(walker.yielding)yielded++
      minimum=min(minimum,clearance(walker.x-position.x,walker.z-position.z,cos(yaw),sin(yaw),1,3))
      path.push([walker.x,walker.z])
   }
   return {minimum,yielded,path}
}
const roadShape={width:2,length:6,height:2.5}
const driving=passMerlionWalker('new-model',roadShape)
assert.ok(driving.yielded>0&&driving.minimum>.42)
assert.deepEqual(passMerlionWalker('boat',roadShape),driving,'model names cannot change road clearance')
const water=passMerlionWalker('new-model',{...roadShape,waterborne:true})
assert.ok(water.minimum<0&&water.yielded===0)
assert.deepEqual(passMerlionWalker('new-model'),water,'steering without a ground hull does not reserve a corridor')
console.log('Merlion mounted collision test', {roadGap:driving.minimum,yieldFrames:driving.yielded,waterYieldFrames:water.yielded})
