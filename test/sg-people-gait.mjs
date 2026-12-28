// Track heel and forefoot against the actual motion of the player and a
// scaled commuter. Ignore time airborne and the switch between contacts.
// This catches foot skating that is impossible to spot in a static pose.
import assert from 'node:assert/strict'
import * as T from 'three'
import {onFoot} from '../src/client/on-foot.js'
import {makeActor} from '../src/models/actors/actors.js'
import {poseWalker} from '../src/models/actors/walker.js'
import {gait} from '../src/models/actors/rig-gait.js'
import {pose,swatches} from '../cities/singapore/people/people-pose.js'
import {wellLevel} from '../cities/singapore/places/heritage/little-india.js'
const {sin,cos,max,min,hypot}=Math
const hero=makeActor(),boots=hero.userData.paddles.slice(2)
const p=new T.Vector3(),body=new T.Object3D(),row=new Float32Array(260)
const scratch=new T.Matrix4(),person={
 style:0,palette:swatches(0,()=>.625),panic:0,attention:0,check:0,glance:0,
 rhythm:.52,phase:0,height:.943,width:.915,slopeX:0,slopeZ:0,visible:true
}
const cases=[
 ['stroll',.94],['walk',1.45],['jog',2.35],['run',3.55],['fast',5.65],['sprint',9.1],
 ['back',2.14,0,0,-1],['side',3.55,0,0,0],['creep',1.45,1],['low',2.15,1],
 ['up',1.45,0,.125],['down',3.55,0,-.135],['curve',1.45,0,0,1,1.02],
 ['fast-turn',5.65,0,0,1,2.21],['water',2.15,0,0,1,0,true]
]
const fixed=n=>Math.round(n*1000)/1000
const table=[]
for(const actor of ['pilot','casual','crowd'])for(const hz of [30,60,120])for(const [name,speed,crouch=0,slope=0,forward=1,turn=0,water=false] of cases){
 const pilot=actor!=='crowd'
 if(!pilot&&(crouch||forward!==1||water||speed>3.6))continue
 const role=pilot?hero:body,dt=1/hz
 role.position.set(7,0,0)
 const floorAt=(x,z)=>water&&x<7?-8:-z*slope
 const rx=forward?0:1,rz=-forward
 const patches=pilot?[.0717677,-.2218397]:[.065,-.187]
 const old=[null,null],slips=[]
 let depth=0,hipLow=10,hipHigh=0,accel=0,lastH=0,lastD=0,maxD=0,ground=0
 const samples=hz*5
 for(let i=0;i<samples+hz*2;i++){
    const t=i*dt,yaw=t*turn
    role.rotation.y=-yaw
    const x=role.position.x+=dt*speed*(cos(yaw)*rx-sin(yaw)*rz)
    const z=role.position.z+=dt*speed*(sin(yaw)*rx+cos(yaw)*rz)
    const y=role.position.y=floorAt(x,z)
    if(pilot)hero.userData.pose({dt,t,speed,moveX:speed*rx,moveZ:speed*rz,crouch,floorAt,casual:actor==='casual',weapon:0})
    else{
      const w=person
      Object.assign(w,{speed,x,y,z,yaw,slopeZ:-slope})
      w.locked=true
      w.cadence=gait(w.gait??={},speed,0,.5*(w.width+w.height),true).hz
      w.phase=(w.phase+w.cadence*dt)%1
      pose(row,0,w,t)
      body.scale.set(w.width,w.height,.5*(w.height+w.width))
    }
    role.updateMatrixWorld(true)
    const h=pilot?hero.children[0].children[0].position.y:row[13]
    const dh=h-lastH
    if(i>=hz*2){
      hipLow=min(hipLow,h);hipHigh=max(hipHigh,h)
      accel=max(accel,Math.abs(dh-lastD)*hz*hz);maxD=max(maxD,Math.abs(dh)*hz)
    }
    lastD=dh;lastH=h
    for(let j=0;j<2;j++){
      const m=pilot?boots[j].matrixWorld:scratch.fromArray(row,(6+j)*16).premultiply(body.matrixWorld)
      let current=null
      for(const q of patches){
         p.set(0,pilot?-.1195:-.089,q).applyMatrix4(m)
         const gap=p.y-(water?0:floorAt(p.x,p.z))
         if(i>=hz*2)depth=max(depth,-gap)
         if(gap<.002&&(!current||gap<current.gap-1e-5)){
            current={q,x:p.x,z:p.z,gap}
         }
      }
      if(i>=hz*2&&current){
         ground++
         if(old[j]?.q===current.q)slips.push(hypot(old[j].x-current.x,old[j].z-current.z)*1000*hz/60)
      }
      old[j]=current
    }
 }
 slips.sort((a,b)=>a-b)
 const quant=u=>fixed(slips[Math.floor(u*(slips.length-1))]||0)
 const r={actor,hz,name,stand:fixed(ground/(samples*2)),rise:fixed(hipHigh-hipLow),maxDy:fixed(maxD),acc:fixed(accel),sink:fixed(depth*1000),p50:quant(.5),p95:quant(.95),peak:quant(1)}
 table.push(r)
 assert(Number.isFinite(hipHigh)&&r.maxDy<2.18)
 assert(r.sink<.2,actor+' sole penetrated on '+name)
 assert(r.stand>.125&&r.stand<.75,'unsupported stride duration')
 assert(r.p95<.11,actor+' slipped on '+name+' at '+hz+' Hz')
}
console.table(table.filter(s=>s.hz===60))

// The gallery landing breaks the cadence before the second flight. Use
// the same overhead cutoff as the playable walker's ground query.
for(const hz of [30,60,120])for(const pace of [1.53,2.59,3.49]){
 const walker=makeActor(),dt=1/hz
 walker.position.y=5.55
 const floorAt=(x,z)=>wellLevel(-15.715-z,-1,walker.position.y+.34)??5.55
 const feet=walker.userData.paddles.slice(2)
 for(let i=0;-walker.position.z<8.64;i++){
    const speed=i<hz/2?0:pace
    walker.position.z-=speed*dt
    walker.position.y=floorAt(0,walker.position.z)
    walker.userData.pose({dt,t:i*dt,speed,casual:true,floorAt})
    walker.updateMatrixWorld(true)
    for(const foot of feet)for(const x of [-.04,.04])for(const z of [.071768,-.22184]){
       p.set(x,-.1195,z).applyMatrix4(foot.matrixWorld)
       assert(p.y>=floorAt(p.x,p.z)-.002,`gallery stair at ${hz} Hz and ${pace} m/s, tick ${i}`)
    }
 }
 assert.equal(walker.position.y,9.55)
}

// Acceleration changes which stride reaches the landing. The tread under
// the toe can exceed the height limit while the midsole still needs support.
for(const hz of [30,60,120])for(const startZ of [0,-.05]){
 const dt=1/hz,input={keys:new Set(),taps:new Set()}
 const space={
    map:{water:()=>-100,stairs:()=>true},
    ground:(x,z,limit)=>wellLevel(-15.715-z,-1+x,limit)??.849,
    move(p,x,z){p.x+=x;p.z+=z}
 }
 const g={hero:makeActor(),t:0,p:new T.Vector3(0,5.55,startZ),vel:new T.Vector3(),
    pitch:0,yaw:0,face:0,casual:true,strolling:true,space,
    plugins:{movement:()=>({}),contact:(_,s)=>s,emit(){}}}
 const feet=g.hero.userData.paddles.slice(2)
 const shell=g.hero.getObjectByName('City • shaded walkwear')
 const skin=shell.geometry.attributes.skinIndex
 const shoes=feet.map(f=>{
    const bone=shell.skeleton.bones.indexOf(f)
    const indices=[]
    for(let i=0;i<skin.count;i++)if(skin.getX(i)===bone)indices.push(i)
    assert(indices.length)
    return {indices,prev:null,last:null}
 })
 for(let i=-hz/2;i<6*hz&&-g.p.z<8.64;i++){
    if(i===0)input.keys.add('KeyW')
    g.t+=dt
    onFoot(g,dt,input)
    poseWalker(g,dt)
    g.hero.updateMatrixWorld(true)
    for(const [j,foot] of feet.entries()){
       p.set(0,-.1195,-.075).applyMatrix4(foot.matrixWorld)
       const gap=p.y-space.ground(p.x,p.z,g.p.y+.34)
       assert(gap>=-.002,`gallery midsole at ${hz} Hz, tick ${i}, gap ${fixed(gap)} m`)
       // At the top of the landing a raised toe can see a third
       // tread for just one tick. Check both the arc and the toe cap.
       if(g.p.z< -4.65&&g.p.z> -5.55){
          const shoe=shoes[j],y=foot.getWorldPosition(p).y
          if(shoe.prev!=null)
             assert(shoe.last-Math.max(shoe.prev,y)<.1,`ankle popped up at ${hz} Hz, tick ${i-1}`)
          shoe.prev=shoe.last;shoe.last=y
          // Include the third riser even when it is just above the
          // controller's ground query. The toe still has to clear it.
          for(const k of shoe.indices){
             shell.getVertexPosition(k,p).applyMatrix4(shell.matrixWorld)
             assert(p.y>=space.ground(p.x,p.z,g.p.y+.51)-.002,`gallery shoe from ${startZ} at ${hz} Hz, tick ${i}`)
          }
       }
    }
 }
 assert.equal(g.p.y,9.55)
}
