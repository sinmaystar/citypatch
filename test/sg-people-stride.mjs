// Transition regression. Covers accelerate, stop, wall contact,
// crouch-to-run, hard turn, pivot and a sudden kerb-height drop.
import {makeActor} from '../src/models/actors/actors.js'
import * as T from 'three'
import assert from 'node:assert/strict'
const hero=makeActor(),hips=hero.children[0].children[0],boots=hero.userData.paddles.slice(2)
const p=new T.Vector3(),F=[.0717677,-.2218397],stats=[]
const dec=a=>Math.round(1000*a)/1000
for(const hz of [24,30,60,120]){
 for(const test of ['start','crouch','sprint','brake','pivot','wall','step']){
    const dt=1/hz
    const floorAt=(x,z)=>test==='step'?(z< -7.45?-.18:0):0
    const prev=[null,null]
    hero.position.set(0,0,0);hero.rotation.y=0
    let speed=0,yaw=0,crouch=0,old=.918
    let minH=1,dh=0,when=0,peak=0,slipTime=0,minSole=1
    const frames=[],slip=[]
    for(let i=0;i<hz*4;i++){
       const t=i/hz
       const low=t<1.31&&test==='crouch'
       const desired=t<.69||t>2.471||test==='pivot'?0:low?2.15:test==='sprint'||test==='brake'?9.1:5.65
       const blocked=test==='wall'&&t>1.86
       speed=T.MathUtils.damp(speed,desired,18,dt)
       crouch=T.MathUtils.damp(crouch,+low,14,dt)
       if(t>=1.43&&t<2.367&&test==='pivot')yaw+=3.7*dt
       hero.rotation.y=-yaw
       if(!blocked)hero.position.z-=speed*dt
       hero.position.y=floorAt(0,hero.position.z)
       hero.userData.pose({dt,t,speed,moveX:0,moveZ:-speed,crouch,floorAt,weapon:0})
       hero.updateMatrixWorld(true)
       const h=hips.position.y
       if(t>.53&&crouch<.1){
          minH=Math.min(minH,h)
          const v=Math.abs(h-old)*hz
          if(v>dh){dh=v;when=t}
       }
       old=h
       let sample=[dec(t),dec(h),dec(speed)]
       for(const [j,boot] of boots.entries()){
          let sole
          for(const q of F){
             p.set(0,-.1195,q);p.applyMatrix4(boot.matrixWorld)
             const r=p.y-floorAt(p.x,p.z)
             if(!sole||r<sole.r-.00001)sole={q,r,x:p.x,z:p.z}
          }
          minSole=Math.min(minSole,sole.r)
          let d=0
          if(t>.53&&prev[j]?.q===sole.q&&Math.abs(prev[j].r)<.002&&Math.abs(sole.r)<.002){
            d=Math.hypot(sole.x-prev[j].x,sole.z-prev[j].z)*1000*hz/60
            if(d>peak){peak=d;slipTime=t}
            slip.push(d)
          }
          sample.push(dec(sole.r),dec(sole.z-hero.position.z),dec(d))
          prev[j]=sole
       }
       frames.push(sample)
    }
    slip.sort((a,b)=>a-b)
    if(process.argv[2]===test&&hz===60)console.table(frames.slice(Math.floor(when*60-8),Math.floor(when*60+8)))
    stats.push({hz,test,minH:dec(minH),dh:dec(dh),time:dec(when),sink:dec(-minSole),p95:dec(slip[Math.floor(.95*slip.length)]),peak:dec(peak),slipTime:dec(slipTime)})
    assert(minH>.738,test+' overextended the stance leg at '+hz+' Hz')
    assert(dh<5.4,test+' hip discontinuity at '+hz+' Hz')
    assert(peak<.018,test+' support foot skated at '+hz+' Hz')
    assert(slip.length>hz,test+' insufficient contact samples')
 }
}
console.table(stats.filter(v=>process.argv[2]==="all"||v.hz===60))
