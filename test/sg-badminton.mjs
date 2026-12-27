// Node-side causality and motion checks. The command stream is a simple
// keyboard policy, it has no access to either player's position setter.
import * as T from 'three'
import assert from 'node:assert/strict'
import {flight,inCourt,descend,sample} from '../plugins/badminton/flight.js'
import {singles,finished,serveSide} from '../plugins/badminton/match.js'
import {racketPlayer} from '../plugins/badminton/motion.js'
import {courtPlayer,sportPalm} from '../src/models/actors/rig-racket.js'
import {shotPalm} from '../src/models/actors/rig-court-kit.js'
const V=(...v)=>new T.Vector3(...v)
const {abs,hypot,max,min}=Math
const q={net:{halfWidth:3.05,top:x=>1.524+.026*min(1,(x/3.05)**2)}}
for(const a of [-1,1]){
  for(const i of [0,1,2,3,4,5]){
     const j=serveSide(i)
     assert.equal(j,i%2?-1:1)
     assert.ok(inCourt(-a*j*2.59,-a*6.7,a,true,j>0))
     assert.ok(inCourt(0,-a*1.98,a,true,j>0))
     assert.ok(!inCourt(a*j*.115,-a*4,a,true,j>0))
     assert.ok(!inCourt(0,-a*1.82,a,true,j>0))
  }
  for(const [x,z,ok] of [[2.59,6.69,true],[-2.59,.01,true],[2.607,.2,false],[0,6.72,false],[0,-1,false]])assert.equal(inCourt(x,-a*z,a),ok)
}
for(const [a,b,c] of [[4,0,false],[5,4,false],[5,3,true],[6,4,true],[8,7,false],[9,8,true]])assert.equal(finished(a,b),c)
let minHeight=999,maxPeak=0,rangeError=0,trajectories=0
for(const [type,y,z,depth] of [['long',.911,2.88,6.04],['short',.911,2.88,2.254],['clear',2.252,5,5.42],
   ['drop',2.334,4.872,1.38],['smash',2.284,4.872,4.12],['drive',1.245,3.413,4.21],['net',.722,1.118,.806]]){
 for(const s of [-1,1])for(const x of [-.857,.136,1.618]){
   const f=flight(V(.98,y,s*z),V(x,.013,-s*depth),type,.94,q.net)
   trajectories++
   assert.ok(f.net&&!f.net.fault&&!f.net.tape)
   assert.ok(f.duration>.257&&f.duration<3.75)
   assert.ok(abs(f.end.y-.013)<.0004)
   rangeError=max(rangeError,hypot(f.end.x-x,f.end.z+s*depth))
   let energy=Infinity
   for(let i=0;i<=160;i++){
      const vel=V(),p=sample(f,i*f.duration/160,V(),vel)
      const E=.5*vel.lengthSq()+9.81*p.y
      assert.ok(E<=energy+.026)
      energy=E;minHeight=min(minHeight,p.y);maxPeak=max(maxPeak,p.y)
   }
   const t=descend(f,.478)
   assert.ok(t>=f.cross&&t<f.duration)
 }
}
const clipped=flight(V(.31,2.314,5),V(-1,.013,-4.5),'smash',.379,q.net)
const hit=flight(V(.31,2.314,5),V(-1,.013,-4.5),'smash',.227,q.net)
assert.ok(clipped.net.tape&&!clipped.net.fault)
assert.ok(hit.net.fault&&hit.duration<clipped.duration)
console.log('flight',{trajectories,minHeight,maxPeak,rangeError})
function coverage(hz,short=false,timing=.245,reverse=0){
 const group=new T.Group(),records=[],jumps=[],faults=[],counts={}
 const hs=1/hz
 let previous=null,peak=0,released=false,bounce=0,elbows=0,hinge=0,feet=0,stride=0,down=0
 const m=singles(q,(kind,s)=>{
    if(kind==='strike'){
       const {player:p,shot:a,flight:f}=s
       assert.ok(f.net)
       records.push([p.side,a.kind,a.error,f.net.fault])
       counts[a.kind]=(counts[a.kind]||0)+1
       if(a.serve){
          assert.ok(a.point.y+.078<1.15)
          assert.ok(inCourt(f.end.x,f.end.z,p.side,true,p.score%2===0))
       }
    }
    if(kind==='point')faults.push(s.reason)
 },(p,s)=>{
    const d=p.rig.draw(v,1/240);s.error=d
    return d<=.057
 })
 const v=m.state
 for(const p of v.participants)p.rig=racketPlayer(group,p)
 for(let k=0;k<hz*131&&v.phase!=='final';k++){
   const {home:h,away:a}=v,mark=h.mark
   const start=v.phase==='ready'&&!v.wait&&v.age>.228
   const hit=v.phase==='rally'&&v.receiver===h&&mark&&!v.armed&&mark.time+v.struck<v.time+timing
   const key=hit?(reverse?'smash':a.z< -4?'drop':'smash'):start?(short?'drop':'clear'):null
   m.update(hs,{x:hit?(a.x>.04?-1:1):0,forward:0,stroke:key})
   for(const p of v.participants)p.rig.draw(v,hs)
   const actor=h.rig.actor
   actor.root.updateMatrixWorld(true)
   const body=actor.pelvis.position.clone()
   const aPos=actor.arms.map(a=>a.elbow.getWorldPosition(V()))
   const knees=actor.legs.map(a=>a.shin.getWorldPosition(V()))
   const legs=actor.legs.map(a=>a.boot.getWorldPosition(V()))
   const shooting=h.rig.bat.position.clone()
   if(previous){
      const L=h.rig.spot.distanceTo(previous.spot)
      if(process.argv.includes('--trace')){
         const e=e=>+e.toFixed(3),vec=p=>p.toArray().map(e).join(',')
         const El=max(...aPos.map((q,i)=>q.distanceTo(previous.aPos[i]))),Ft=max(...legs.map((q,i)=>q.distanceTo(previous.legs[i])))
         const near=Math.abs(k-(+process.argv.at(-1)||0))<=5
         if(near||El>.21||Ft>.184||L>.42){
            const a=actor.arms[1]
            console.log(k,v.phase,h.swing?.kind,h.swing?e(v.time-h.swing.hit):'-',e(L),e(El),e(Ft),vec(shooting),vec(aPos[1]),vec(a.hint),e(a.twist),e(h.vx),e(h.vz),vec(legs[1]))
         }
      }
      peak=max(peak,L)
      if(L>13.06*hs)jumps.push({i:k,d:+L.toFixed(3),phase:v.phase,type:h.swing?.kind,rel:h.swing?+(v.time-h.swing.hit).toFixed(3):null})
      bounce=max(bounce,abs(previous.body.y-body.y))
      for(let i=0;i<2;i++){
         const a=actor.arms[i],l=actor.legs[i]
         elbows=max(elbows,aPos[i].distanceTo(previous.aPos[i]))
         hinge=max(hinge,knees[i].distanceTo(previous.knees[i]))
         feet=max(feet,legs[i].distanceTo(previous.legs[i]))
         if(legs[i].y<.122&&previous.legs[i].y<.122){
             stride+=legs[i].distanceTo(previous.legs[i])
             down++
         }
         const gap=legs[i].distanceTo(l.foot.clone().add(actor.root.position))
         assert.ok(gap<.0012,'foot target gap '+gap)
         assert.ok(Number.isFinite(aPos[i].length()))
         assert.ok(a.shoulder.scale.y<=1.145)
      }
   }
   previous={spot:h.rig.spot.clone(),body,aPos,knees,legs}
 }
 const maxError=max(...records.map(r=>r[2]))
 assert.equal(v.phase,'final')
 assert.equal(v.rallies,v.home.score+v.away.score)
 assert.ok(finished(v.home.score,v.away.score)||finished(v.away.score,v.home.score))
 assert.ok(maxError<=.057)
 console.log({hz,short,timing,score:[v.home.score,v.away.score],counts,longest:v.longest,
    strikes:records.length,faults,maxError,peak,bounce,elbows,hinge,feet,skid:stride/down,
    jumps:jumps.sort((a,b)=>b.d-a.d).slice(0,3)})
}
coverage(60)
if(!process.argv.includes('--fast')){
  coverage(30,true)
  coverage(120)
  coverage(60,false,1,1)
}


// Keep the CC0 palm seam just outside a size-seven 120 mm-radius ball.
// A shooting wrist is measured from its contact centre, not the elbow.
const bask=courtPlayer({sport:'basketball'})
let grip=0,skin=0,pads=0,headroom=0,unlocked=0
for(const side of [-1,1]){
   const {position:p}=shotPalm(side).attributes
   for(let i=0;i<p.count;i++){
      const d=hypot(p.getX(i)+.145*side,p.getY(i)+.319,p.getZ(i))
      skin=max(skin,.12-d)
      if(d<.122)pads++
   }
}
for(let k=0;k<212;k++){
   const f=k/211,a=2*Math.PI*f,raise=.5-.5*Math.cos(a)
   const jump=.27*raise**3
   const ball=V(.093*raise,1.257+.842*raise+jump,-.457+.181*raise)
   const l=V(-.887,-.178-.177*raise,.256).normalize()
   const r=V(.886-.734*raise,-.235-.71*raise,.302).normalize()
   const right=r.clone().multiplyScalar(.145).add(ball),left=l.clone().multiplyScalar(.145).add(ball)
   const leftQ=sportPalm(-1,l.clone().negate(),V(-.124,.786,-.701))
   const rightQ=sportPalm(1,r.clone().negate(),V(0,raise,-1+.742*raise))
   bask.pose({left,right,leftQ,rightQ,crouch:.413*(1-raise),jump,pitch:-.094*(1-raise),dt:1/60,t:k/60})
   bask.root.updateMatrixWorld()
   const c=bask.head.getWorldPosition(V()).distanceTo(ball)
   headroom=max(headroom,c)
   for(let i=0;i<2;i++){
     const arm=bask.arms[i]
     const centre=arm.hand.getWorldPosition(V())
     const d=centre.distanceTo(i?right:left)
     if(d>.004)unlocked++
     grip=max(grip,d)
     assert.ok(Number.isFinite(centre.x)&&Number.isFinite(centre.y)&&Number.isFinite(centre.z))
   }
}
console.log('shooting',{grip,skin,pads,headroom,unlocked})
assert.ok(skin<.00086&&pads>=32,'basketball fingers should cup the surface')
assert.ok(grip<.013,'basketball must stay in contact through release')
