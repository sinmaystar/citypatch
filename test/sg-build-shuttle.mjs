// Enter from a public gate with E, walk end to end, sit and regain
// the guided view, then disembark. Direction and light are independent.
import {fieldSurvey} from './sg-build-field.mjs'
import {transfer,onSite,apmInfo,carriage} from './support/airport-diagnostic.js'
import {sampleFrames,reportFrames} from './sg-build-photometer.mjs'
import assert from 'node:assert/strict'
const {start,close,shot,ticks,key,page,errors,walk}=await fieldSurvey('shuttle')
const from=process.argv.includes('--t2')?1:0
const fast=process.argv.includes('--fast')
const date=process.argv.includes('--night')?20.37:14.74
const gate=i=>onSite(transfer[i].x,10.1,transfer[i].z)
const alone=process.argv.includes('--frames')
const leave=process.argv.includes('--exit')
async function look(name,a=0,b=-.124,n=3){
 const ride=await page.evaluate(()=>qa.g.plugins.states.skytrain)
 assert.ok(ride,'Skytrain should remain active while framing the cabin')
 const turn=carriage(ride.distance+ride.sign*apmInfo.spacing).a
 const state=await page.evaluate(([yaw,pitch,count])=>{
    const {g}=qa
    g.yaw=yaw
    g.pitch=pitch;g.lastLook=g.t
    qa.advance(count)
    const r=g.plugins.states.skytrain
    if(!r)throw Error('Skytrain exited while framing the cabin')
    return {from:r.from,position:[r.seatX,r.seatZ],stage:r.stage,elapsed:r.elapsed,d:r.distance,t:r.clock-r.offset}
 },[.40362+turn+a,b,n])
 walk.push({name,...state})
 return shot(name)
}
try{
 await start()
 await page.evaluate(({gate,hour,sign})=>{
    const {g}=qa
    if(!g.arrive({...gate,raw:true,yaw:.40362+sign*Math.PI*.5,pitch:.028,name:'Skytrain'}))throw Error('Cannot reach the diagnostic start')
    g.sg.weather.set({hour,mode:'clear',rate:0})
    g.city.graphics.update(true)
    qa.clear();qa.advance(39)
 },{gate:gate(from),hour:date,sign:transfer[from].sign})
 const first=await shot('Gate')
 assert.ok(first.near?.includes('机场轻轨'))
 await key('e',16);await shot('Opening')
 await ticks(6);await shot('Lift')
 await ticks(67);await shot('Car')
 const a=from?-1:1
 await look('Platform',a*2.142,-.129)
 if(alone){
    await ticks(18)
    for(let j=0;j<13;j++){
       await ticks(3)
       await shot('Screen'+String(j).padStart(2,'0'))
    }
    await ticks(4)
 }else await ticks(51)
 await shot('Closing')
 await ticks(66)
 await shot('Latched')
 await look('Rail',a*1.012,-.152)
 await look('Seats',a*1.623,-.231)
 await look('Rear',-a*1.473,-.191)
 await key('f',71)
 await page.keyboard.down('KeyW');await ticks(151);await page.keyboard.up('KeyW')
 await shot('Forward')
 await key('Space',167);await shot('Chair')
 await look('Across',Math.PI+a*.057,-.132)
 await look('Guide',Math.PI+a*.04,-.361,67)
 await ticks(137);await shot('GuideLater')
 await key('f',142);await shot('Lounge')
 if(fast){await key('q',16);await key('q',16);await key('ArrowRight',53)}
 const pass=await page.evaluate(({center,spacing})=>{
    const {g}=qa
    let peak=0,yaw=0,closest=11
    for(let i=0;i<5000;i++){
       if(g.plugins.id!=='skytrain')throw Error('Train lost')
       const r=g.plugins.current.state
       closest=Math.abs(r.distance+r.sign*spacing-center)
       if(closest<1.81)break
       const p=g.p.clone(),q=g.camera.quaternion.clone()
       qa.step()
       peak=Math.max(peak,p.distanceTo(g.p));yaw=Math.max(yaw,q.angleTo(g.camera.quaternion))
    }
    return {peak,yaw,closest}
 },apmInfo)
 console.log({pass})
 assert.ok(pass.closest<1.82&&pass.yaw<.136)
 await shot('Window')
 await key('j',7);await shot('Photo')
 const photo=await page.evaluate(()=>{
    const {plugins}=qa.g
    return {score:plugins.query('photography.record',{summary:true}).landmarks.vortex?.score,
      saved:plugins.records.skytrain.photographed}
 })
 assert.ok(photo.score>0&&photo.saved,'Missing Skytrain window photograph')
 walk.push({name:'Photo',...photo})
 if(leave)await key('e',54)
 else{
    await page.evaluate(({start,end})=>{
       const {g}=qa
       for(let i=0;i<6000;i++){
          if(g.plugins.id!=='skytrain')throw Error('Train lost before approaching the destination')
          const w=g.plugins.current.state
          if(Math.min(Math.abs(w.distance-start),Math.abs(w.distance-end))<6.831&&w.progress>.84)break
          qa.step()
       }
    },apmInfo)
    await look('Ready',a*Math.PI/2,-.141)
    await page.keyboard.down('KeyW');await ticks(91);await page.keyboard.up('KeyW')
    await page.evaluate(duration=>{
       for(let i=0;i<380;i++){
          const {plugins}=qa.g
          if(plugins.id!=='skytrain')throw Error('Train lost before opening the doors')
          const ride=plugins.current.state
          if(ride.clock-ride.offset-duration>.144)break
          qa.step()
       }
    },apmInfo.duration)
    await look('Arriving',Math.PI,-.168)
    if(alone){
       const sequence=[]
       // Every simulation frame, with a full resolution still at
       // each stage of the plug-door movement and after latching.
       for(let j=0;j<12;j++){
         sequence.push(...await sampleFrames(page,7,j===0))
         await shot('Leaf'+String(j).padStart(2,'0'))
         if(j===5)await shot('GatesPart')
       }
       await ticks(1)
       assert.equal(sequence.length,84)
       assert.ok(sequence[0].serviceTime>=apmInfo.duration)
       assert.ok(sequence.at(-1).serviceTime<apmInfo.duration+1.917)
       const opening={phase:'opening',sequence}
       walk.push(opening)
       opening.metrics=reportFrames(sequence)
    }else{
       await ticks(42)
       await shot('GatesPart')
       await ticks(43)
    }
    await shot('Open')
    await ticks(62)
 }
 await ticks(58)
 const end=await shot('Exit')
 assert.ok(gate(1-from).distanceTo({x:end.p[0],y:end.p[1],z:end.p[2]})<.35)
 assert.deepEqual(errors,[])
}finally{await close()}
