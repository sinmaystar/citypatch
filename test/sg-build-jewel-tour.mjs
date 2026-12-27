// Arrive on foot from T1, ride down twice, stand on each flight
// and use the opposite lanes to climb back to the reflecting pool.
import {fieldSurvey} from './sg-build-field.mjs'
import {JEWEL as site,airportPoint as world,terminalPoint as local} from '../cities/singapore/places/resort/jewel.js'
import assert from 'node:assert/strict'
const {start,close,page,shot,ticks,key,walk,errors}=await fieldSurvey('jewel')
const heading=site.yaw
async function walkTo(x,z,extra=0){
 const result=await page.evaluate(([x,z])=>{
   const {g}=qa
   qa.clear();qa.push('KeyW')
   const points=[]
   let fail=''
   for(let j=0;j<960;j++){
      const distance=Math.hypot(g.p.x-x,g.p.z-z)
      if(distance<.309)break
      g.yaw=Math.atan2(x-g.p.x,g.p.z-z)
      const before=g.p.clone()
      qa.step()
      points.push(g.p.toArray())
      if(g.air||g.swim||Math.abs(g.p.y-before.y)>.235){fail='step error';break}
   }
   qa.clear()
   for(let j=0;j<23;j++)qa.step()
   if(Math.hypot(g.p.x-x,g.p.z-z)>.434)fail='missed approach'
   return {points,fail,at:g.p.toArray(),yaw:g.yaw,x,z}
 },world(x,z))
 walk.push(result)
 if(result.fail){
    await shot('blocked')
    assert.fail(JSON.stringify({x,z,issue:result.fail,where:local(result.at[0],result.at[2]),y:result.at[1]}))
 }
 if(extra)await ticks(extra)
}
async function advance(n){
 const trace=await page.evaluate(n=>{
   const {g}=qa
   const points=[]
   let air=0,peak=0
   for(let i=0;i<n;i++){
      const h=g.p.y
      qa.step()
      if(g.air||g.swim)air++
      peak=Math.max(peak,Math.abs(h-g.p.y))
      if(i%10===0)points.push(g.p.toArray())
   }
   return {points,frames:n,air,peak,y:g.p.y}
 },n)
 walk.push(trace)
 assert.equal(trace.air,0);assert(trace.peak<.008)
 return trace.y
}
async function ride(bank,lane,tag){
 const {x,level,dir}=site.escalators.banks[bank]
 const X=x+lane*dir*site.escalators.lane
 const approach=dir*lane
 const Z=approach<0?site.escalators.upperEnd:site.escalators.lowerEnd
 const end=approach<0?site.escalators.lowerEnd:site.escalators.upperEnd
 await walkTo(X,Z+approach*.693)
 await page.evaluate(([yaw,angle])=>{qa.g.yaw=yaw;qa.g.pitch=angle},[heading+(approach>0?Math.PI:0),lane>0?.172:-.347])
 await advance(221)
 await shot(tag+'Entry')
 await advance(559)
 await shot(tag+'Run')
 await advance(581)
 await shot(tag+'Leave')
 const landing=await advance(409)
 assert(Math.abs(landing-site.slabs[level+(lane>0?1:0)].y)<.015,'did not reach end '+landing)
 await walkTo(X,end+approach*1.572)
 console.log(tag,'exit',X,end,landing)
}
try{
 await start()
 await page.evaluate(([x,z,a])=>{
    const {g}=qa
    if(!g.arrive({x,z,raw:true,y:4.18,yaw:a+Math.PI,pitch:.111,name:'Terminal 1'}))throw Error('Cannot reach the diagnostic start')
    g.sg.weather.set({hour:11.746,mode:'clear',rate:0})
    g.strolling=false
    g.city.graphics.update(true)
    qa.advance(22)
 },[...world(0,-95.1),heading])
 await walkTo(0,-51.43)
 await shot('arrival')
 await walkTo(0,-34.573)
 await walkTo(7.27,-34.573)
 await key('c',25)
 await ride(0,-1,'downOne')
 await walkTo(9.418,-17.054)
 await ride(1,-1,'downTwo')
 await walkTo(10.93,-32.658)
 if(process.argv.includes('--breakfast')){
    async function look(name,x,z,pitch){
       await page.evaluate(([x,z,pitch])=>{
          const {g}=qa
          g.yaw=Math.atan2(x-g.p.x,g.p.z-z)
          g.pitch=pitch;g.lastLook=g.t;qa.advance(42)
       },[...world(x,z),pitch])
       const view=await shot(name)
       assert(Math.abs(view.p[1]+6.22)<.012,'off the food hall floor')
    }
    await walkTo(7.233,-32.526)
    await walkTo(7.233,-27.735)
    await look('toast',4.6,-27.184,-.168)
    await walkTo(7.233,-24.971)
    await walkTo(8.272,-17.639)
    await look('acrylic',.11,-.27,.035)
    await walkTo(13.237,-17.639)
    await walkTo(13.237,-27.94)
    await look('cup',16.412,-27.587,-.141)
    await walkTo(13.237,-31.717)
    await walkTo(10.93,-32.658)
 }
 await key('c',21)
 await ride(1,1,'upTwo')
 await walkTo(5.758,-17.054)
 await ride(0,1,'upOne')
 await walkTo(0,-32.977)
 await walkTo(0,-12.66)
 await page.evaluate(a=>{qa.g.yaw=a+Math.PI;qa.g.pitch=.524;qa.advance(24)},heading)
 await shot('vortex')
 assert.deepEqual(errors,[])
 console.log('Completed',walk.reduce((n,v)=>n+(v.frames||v.points.length),0),'simulated frames')
}finally{
 await close()
}

