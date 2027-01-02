import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Matrix4,PerspectiveCamera,Scene,Vector3} from 'three'
import {Singapore} from '../../cities/singapore/map/data.js'
import {cityPeople} from '../../cities/singapore/people/people.js'
import {pedestrianReactions} from '../../cities/singapore/people/people-damage.js'
import {singaporeSurface} from '../../cities/singapore/surface.js'
import {damageWorld} from '../../src/engine/damage.js'
import {Space} from '../../src/engine/space.js'

const survey=gunzipSync(readFileSync(new URL('../../cities/singapore/survey.bin.gz',import.meta.url)))
const sg=new Singapore(survey)
const dt=1/60

function merlion(){
 const sounds=[],particles=[]
 const space=new Space(singaporeSurface(sg))
 const g={p:new Vector3(-3073.71,2.074,-1300.4),t:0,save:{quality:true},scene:new Scene(),space,
   camera:new PerspectiveCamera(62,1.6,.09,900),audio:{play:(kind,p)=>sounds.push({kind,p})},
   fx:{particle:p=>particles.push(p.clone())},damage:damageWorld((...ray)=>space.trace(...ray))}
 g.camera.position.copy(g.p).add(new Vector3(0,1.7,0))
 g.camera.lookAt(-3066,3,-1302);g.camera.updateMatrixWorld(true)
 const people=cityPeople(g,sg)
 people(0)
 const visitor=people.venues.find(p=>p.activity==='camera'&&p.x>-3067&&p.z>-1301)
 assert(visitor,'a Merlion visitor is present during free roam')
 const step=seconds=>{
   for(let i=0;i<Math.round(seconds/dt);i++){
      g.t+=dt;g.damage.step(dt);people(dt)
   }
 }
 const body=(x,z)=>sg.bystanders.flat().find(p=>(p.wound||p.dead)&&!p.responding&&Math.hypot(p.x-x,p.z-z)<.001)
 const aim=(p,height,side=0,distance=2.4)=>{
   const heading=new Vector3(Math.sin(p.yaw),0,-Math.cos(p.yaw))
   const origin=new Vector3(p.x+side*Math.cos(p.yaw),p.y+p.height*height,p.z+side*Math.sin(p.yaw)).addScaledVector(heading,distance)
   const direction=heading.negate()
   return g.damage.trace(origin,direction,space.trace(origin,direction,distance+.19))
 }
 return {g,sg,space,people,visitor,body,aim,step,sounds,particles}
}

{
 const {g,sg,people,visitor,body,aim,step,sounds,particles}=merlion()
 assert(people.crowd.some(p=>aim(p,1.66)?.part==='head'),'street walkers share the venue hit path')
 const {x,z}=visitor
 const shot=aim(visitor,1.29)
 assert.equal(shot?.part,'torso')
 assert.deepEqual(shot.hit({kind:'bullet',damage:31,force:3.8}),{killed:false,effect:'wounded'})
 assert.equal(shot.hit({kind:'bullet',damage:31,force:3.8}),false)
 const injured=body(x,z)
 assert(injured?.wound,'a localized mark is attached to the hit visitor')
 assert.equal(injured.wound.part,'torso')
 assert(sounds.some(cue=>cue.kind==='hit')&&particles.length>0)
 const others=sg.bystanders.at(-1).filter(p=>p!==injured)
 const origins=others.map(p=>[p,p.x,p.z])
 step(.25)
 assert(Math.hypot(injured.x-x,injured.z-z)>.1,'impact displaces the victim before fleeing')
 step(1.5)
 assert(origins.some(([p,x,z])=>Math.hypot(p.x-x,p.z-z)>1.5),'a nearby witness runs away')
 assert(others.some(p=>p.speed>2.4),'a witness breaks into a run')
 assert(others.every(p=>p.y>=sg.water(p.x,p.z)),'the escape does not enter the bay')
}

{
 const {g,visitor,body,aim,step,sounds}=merlion()
 const {x,z}=visitor
 const leg=aim(visitor,.47,-.092)
 assert.equal(leg?.part,'left-leg')
 assert.deepEqual(leg.hit({kind:'melee',damage:33,force:10}),{killed:false,effect:'wounded'})
 const injured=body(x,z)
 step(.8)
 assert(injured.response.fall>.85&&sounds.some(cue=>cue.kind==='land'),'a hard melee hit produces a grounded knockdown')
 step(1.8)
 assert(injured.response.fall<.3,'a surviving victim gets up')
 assert.equal(injured.dead,false)
 const next=aim(injured,1.66)
 assert.equal(next?.part,'head')
 assert.deepEqual(next.hit({kind:'rifle',damage:72,force:7}),{killed:true,effect:'fatal'})
 step(.9)
 assert(injured.dead&&injured.response.fall===1)
 assert.equal(aim(injured,1.66),undefined,'the corpse no longer intercepts a standing head shot')
 g.camera.position.set(injured.x+2.2,injured.y+1.8,injured.z-3)
 g.camera.lookAt(injured.x,injured.y+.3,injured.z);g.camera.updateMatrixWorld(true)
 step(dt)
 const matrix=new Matrix4()
 let resting=false
 for(const model of g.scene.children){
   if(!model.name.startsWith('Foot traffic')||!model.visible)continue
   for(let i=0;i<model.count;i++){
      model.getMatrixAt(i,matrix)
      const m=matrix.elements
      if(Math.hypot(m[12]+model.position.x-injured.x,m[14]+model.position.z-injured.z)>.004)continue
      resting=Math.abs(m[5])<.28&&m[13]>=injured.y&&m[13]<injured.y+.5
   }
 }
 assert(resting,'the instanced body leans flat and still clears the ground')
}

{
 const {g,visitor,aim,step,body}=merlion()
 const {x,y,z}=visitor
 const point=new Vector3(x,y+.86,z-.85)
 g.damage.blast({kind:'frag',position:point,radius:4.2,damage:62,force:15})
 const injured=body(x,z)
 assert(injured?.wound,'off-center grenade blast reaches a nearby person')
 step(.85)
 assert(injured.z>z+.35,'the blast moves the victim radially away')
 assert.equal(injured.dead,false)
 assert(aim(injured,.24),'a living downed person still has low hit boxes')
}

{
 const {g,visitor,space,body}=merlion()
 const {x,y,z}=visitor
 space.block(x,z-1.3,1.85,.16,y-.15,y+2.4)
 g.damage.blast({kind:'frag',position:new Vector3(x,y+.76,z-2.95),radius:4.4,damage:140,force:14})
 assert.equal(body(x,z),undefined,'an intervening wall blocks the same grenade exposure')
}

{
 const {g,space,visitor,step,body}=merlion()
 const {x,y,z}=visitor
 const position=new Vector3(x,y,z+1.65),spec={width:1.65,length:4,height:1.44}
 space.vehicles.push({p:position,yaw:0,spec})
 g.damage.ram({position,yaw:0,...spec,speed:22},dt)
 const struck=body(x,z)
 assert(struck?.dead,'a moving car uses the same hit and health path')
 step(.86)
 assert(struck.z<z-.35&&struck.response.fall===1,'the victim carries the vehicle impulse through the fall')
}

{
 const {g,people,visitor,aim}=merlion()
 g.plugins={id:'flight',bodies:()=>[],query:()=>undefined}
 g.p.y+=110
 people(0)
 const straightDown=new Vector3(0,-1,0)
 const contact=g.damage.trace(new Vector3(visitor.x,g.p.y,visitor.z),straightDown,155)
 assert.equal(contact?.part,'head','an aircraft directly overhead can still target the waterfront')
 assert.deepEqual(contact.hit({kind:'cannon',damage:120,force:8}),{killed:true,effect:'fatal'})
 people.dispose()
 assert.equal(aim(visitor,1.66),undefined,'the city can unregister the crowd owner')
}

{
 const {g,visitor,body,step}=merlion()
 const {x,y,z}=visitor
 const yaw=visitor.yaw+Math.PI/4
 const forward=new Vector3(Math.sin(yaw),0,-Math.cos(yaw))
 g.damage.blast({kind:'frag',position:new Vector3(x,y+.8,z).addScaledVector(forward,-1),radius:4.2,damage:53,force:15})
 const fallen=body(x,z)
 step(.92)
 assert.equal(fallen.response.fall,1)
 const head=new Vector3().copy(fallen).addScaledVector(forward,1.45*fallen.height)
 head.y+=1.4
 const contact=g.damage.trace(head,new Vector3(0,-1,0),1.4)
 assert.equal(contact?.part,'head','a diagonal fall places the exposed head beyond the torso')
 const matrix=new Matrix4()
 let tilt
 for(const model of g.scene.children){
   if(!model.name.startsWith('Foot traffic')||!model.visible)continue
   for(let i=0;i<model.count;i++){
     model.getMatrixAt(i,matrix)
     const m=matrix.elements
     if(Math.hypot(m[12]+model.position.x-fallen.x,m[14]+model.position.z-fallen.z)>.004)continue
     tilt=new Vector3(m[4],m[5],m[6]).normalize().dot(forward)
   }
 }
 assert.ok(tilt>.99,'the rendered spine follows the diagonal impulse without a second rotation')
}

for(const rising of [false,true])for(const fatal of [false,true]){
 test(`a ${fatal?'fatal':'light'} second hit while ${rising?'getting up':'falling'}`,()=>{
   const {g,visitor,body,step,aim}=merlion()
   const {x,y,z}=visitor
   g.damage.blast({kind:'frag',position:new Vector3(x,y+.86,z-.85),radius:4.2,damage:52,force:15})
   const p=body(x,z)
   step(rising?(fatal?1.9:2.12):.62)
   const tilt=p.response.fall
   assert(tilt>0&&tilt<1)
   const hit=g.damage.trace(new Vector3(p.x,p.y+2,p.z+.3),new Vector3(0,-1,0),2.2)
   assert.equal(hit?.part,'legs')
   assert.equal(hit.hit({kind:'bullet',damage:fatal?160:22}).killed,fatal)
   if(fatal){
     step(1)
     assert.equal(p.response.fall,1,'a fatal hit leaves the body flat')
     assert.equal(aim(p,1.66),undefined)
     return
   }
   step(.2)
   assert(rising?p.response.fall<tilt:p.response.fall>tilt,'the knockdown continues after a light hit')
   assert(p.speed<.1,'the visitor stays on the ground until upright')
   step(3.3)
   assert.equal(p.response.fall,0,'the visitor stands before fleeing')
   assert(p.speed>2)
   assert.equal(aim(p,1.66)?.part,'head')
   g.damage.ram({position:new Vector3().copy(p),yaw:0,width:1.65,length:4,height:1.44,speed:22},dt)
   assert(p.dead,'a running visitor is vulnerable to vehicles again')
 })
}

for(const [speed,hz,rhythm] of [[0,60,0],[.5,60,0],[.5,20,4]]){
 test(`pedestrians flee around ${speed?'slow traffic':'a stationary taxi or wreck'} and return at ${hz} Hz`,()=>{
   const interval=1/hz
   const surface=()=>2
   const space=new Space({ground:surface,surface,water:()=>0,bounds:{west:-40,east:40,north:-40,south:40}})
   const damage=damageWorld((...ray)=>space.trace(...ray))
   const yaw=speed?Math.PI/4:0,rx=Math.cos(yaw),rz=Math.sin(yaw)
   const car={position:new Vector3(0,2,0),yaw,width:1.85,length:4.995,height:2.102,speed}
   const actor={x:-3*rx,y:2,z:-3*rz,yaw:yaw+Math.PI/2,rhythm,phase:0,height:1,width:1,palette:[]}
   const g={space,damage,p:new Vector3(-5*rx,2,-5*rz),t:0,plugins:{bodies:()=>[car]}}
   const people=pedestrianReactions(g,space.map,[[actor]],()=>{})
   damage.alert({kind:'bullet',position:g.p,radius:12})
   const [walker]=people.visible
   const direction=new Vector3(rz,0,-rx)
   let gap=Infinity,furthest=-Infinity
   for(let i=0;i<15*hz&&people.visible.length;i++){
     g.t+=interval
     car.position.addScaledVector(direction,speed*interval)
     damage.step(interval);people.update(interval)
     const dx=walker.x-car.position.x,dz=walker.z-car.position.z
     const across=dx*rx+dz*rz,along=dx*rz-dz*rx
     gap=Math.min(gap,Math.max(Math.abs(across)-car.width*.5,Math.abs(along)-car.length*.5))
     furthest=Math.max(furthest,across)
   }
   assert(gap>.2,`the walker clears the vehicle on both trips, closest gap was ${gap}`)
   assert(furthest>car.width*.5,'the walker makes it past the vehicle')
   assert.equal(people.visible.length,0,'the walker returns to the original route')
   people.dispose()
 })
}
