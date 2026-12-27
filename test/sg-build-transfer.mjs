// T1 arrivals to the waterfall and back on foot. Ride the moving
// walkways on both sides, then turn into the oncoming passenger flow.
import {fieldSurvey} from './sg-build-field.mjs'
import {terminalLinks,axis,station,measured} from '../cities/singapore/places/resort/link.js'
import {sampleFrames,reportFrames} from './sg-build-photometer.mjs'
import assert from 'node:assert/strict'
const {start,close,shot,page,errors,walk,ticks}=await fieldSurvey('transfer')
const night=process.argv.includes('--night')
const clock=night?20.33:13.12
const frames=process.argv.includes('--frames')
async function visit(p,q,y,look=-.12){
 const [x,z]=station(...p),[u,v]=station(...q)
 await page.evaluate(({x,z,u,v,y,hour,look})=>{
    const {g}=qa,yaw=Math.atan2(u-x,z-v)
    if(!g.arrive({x,z,y,raw:true,yaw,pitch:look,name:'Changi'}))throw Error('Cannot reach the diagnostic start')
    g.sg.weather.set({hour,mode:'clear',rate:0})
    g.city.graphics.update(true)
    g.yaw=yaw;g.pitch=look;g.lastLook=g.t
    qa.clear();qa.advance(35)
 },{x,z,u,v,y,hour:clock,look})
}
async function aim(p,angle,eye=false){
 const [x,z]=station(...p)
 await page.evaluate(({x,z,angle,eye})=>{
   const {g}=qa
   qa.clear();g.yaw=Math.atan2(x-g.p.x,g.p.z-z);g.pitch=angle;g.lastLook=g.t
   g.save.firstPerson=eye;qa.advance(26)
 },{x,z,angle,eye})
}
let steps=0,maxStep=0
async function go(a,b){
 const [x,z]=station(a,b)
 const result=await page.evaluate(({x,z})=>{
    const {g}=qa
    qa.clear();g.save.firstPerson=false;g.strolling=false
    g.pitch=-.091;g.lastLook=g.t;qa.push('KeyW')
    let off=0,step=0,i=0
    const target=()=>Math.hypot(x-g.p.x,z-g.p.z)
    let last=target(),positions=[]
    for(i=0;i<2351&&target()>.108;i++){
       const p=g.p.clone()
       g.yaw=Math.atan2(x-g.p.x,g.p.z-z);qa.step()
       if(g.swim||g.air||Math.abs(g.p.y-4.18)>.094)off++
       step=Math.max(step,p.distanceTo(g.p))
       if(i%20===0)positions.push(g.p.toArray())
       if(i%58===57){
          if(target()>last-.042)break
          last=target()
       }
    }
    qa.clear();qa.advance(33)
    return {x,z,cur:g.p.toArray(),step,off,i,range:target(),positions}
 },{x,z})
 walk.push(result)
 if(result.off||result.range>.417||result.step>.177){
    await shot('Blocked')
    const [x,y,z]=result.cur
    assert.fail(JSON.stringify({...result,local:measured(x,z),positions:result.positions.length}))
 }
 steps+=result.i;maxStep=Math.max(maxStep,result.step)
}
async function trace(phase,n){
 if(!frames)return ticks(n)
 const seq=[]
 const chunk=Math.floor(n/4)
 for(let j=0;j<4;j++){
    seq.push(...await sampleFrames(page,j===3?n-3*chunk:chunk,!j))
    await shot(phase+j)
 }
 const trace={phase,sequence:seq}
 walk.push(trace)
 trace.metrics=reportFrames(seq)
}
try{
 await start()
 await visit([0,-165.47],[0,-40],4.18,-.027)
 await shot('Start')
 await go(0,-142.3);await shot('Lobby')
 await go(0,-125.7);await shot('Vestibule')
 await go(0,-108.61);await aim([0,-37],.018);await shot('Underpass')
 await go(0,-60.6);await aim([0,0],.128);await shot('Trees')
 await go(0,-36.267);await aim([0,0],.314);await shot('Garden')
 await go(0,-13.126);await aim([0,0],.417);await shot('Basin')
 await go(0,-36.267)
 for(const side of [-1,1]){
    await go(side*19.304,-36.267)
    await aim([side*19.29,-15.4],-.016,true);await shot(side<0?'Roastery':'Colonnade')
    await go(side*19.304,-22.305)
    await aim([side*22.36,-24.13],-.018);await shot(side<0?'Tea':'Perfumery')
    await go(side*14.318,-22.305);await go(side*14.318,-36.267)
    await go(0,-36.267)
 }
 await go(0,-68);await go(0,-103.9);await shot('Back')
 await go(0,-163.3);await shot('Desk')
 console.log({steps,maxStep})
 for(const {terminal,spans} of terminalLinks){
    const path=spans.slice().sort((a,b)=>b.length-a.length)[0]
    const {a,b}=path.banks.at(-1)
    const start=b-2.75
    await visit(path.point(start,axis),path.point(start-23,axis),10.1)
    const prefix='T'+terminal
    await shot(prefix+'Stand')
    await trace(prefix+'Held',51)
    const here=await shot(prefix+'Ride')
    const [x,z]=measured(here.p[0],here.p[2]),u=x-path.x,v=z-path.z
    const fraction=start-u*path.u-v*path.v
    assert(fraction>.755&&fraction<1.281,'walkway displacement '+fraction)
    await aim(path.point(start+46,axis),-.084)
    await page.keyboard.down('KeyW')
    await trace(prefix+'Against',34)
    await page.keyboard.up('KeyW')
    await ticks(18);await shot(prefix+'Turn')
    await aim(path.point(a,axis),-.094)
    await page.keyboard.down('KeyW');await page.keyboard.down('ShiftLeft')
    await trace(prefix+'Passing',63)
    await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')
    await ticks(15);await shot(prefix+'Ahead')
    const exit=await page.evaluate(()=>{
      let i=0,high=0,lost=0;const {g}=qa
      qa.clear();qa.push('KeyW');qa.push('ShiftLeft')
      let mounted=false,ride=0
      for(;i<680;i++){
         const origin=g.p.clone()
         qa.step()
         const moving=g.t===g.support?.ridingTime
         if(moving)mounted=true
         if(moving)ride++
         if(g.air||g.swim||Math.abs(g.p.y-10.1)>.026)lost++
         high=Math.max(high,g.p.distanceTo(origin))
         if(!moving&&mounted)break
      }
      qa.clear();qa.advance(28)
      return {i,high,lost,ride}
    })
    console.log(terminal,{fraction,exit})
    assert(!exit.lost&&exit.i<680&&exit.ride>90&&exit.high<.198)
    await shot(prefix+'End')
 }
 assert.deepEqual(errors,[])
}finally{await close()}
