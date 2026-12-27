// Ascend and descend each terminal stair. Travel at both edges as well
// as through the centre and verify tread height and landing transitions.
import {fieldSurvey} from './sg-build-field.mjs'
import {JEWEL as site,airportPoint as world,terminalPoint as local} from '../cities/singapore/places/resort/jewel.js'
import assert from 'node:assert/strict'
const {start,close,page,shot,walk,errors}=await fieldSurvey('stairs')
const stairs=site.forecourt.steps.concat(site.staircases.map(([a,x,z,lo,hi,n,w])=>[a,z,x,z,n,w,lo,hi]))
const side=[0,-.51,.51]
async function heading(X,Z,x,z,y){
   const a=Math.atan2(x-X,Z-z)
   return page.evaluate(([X,Z,y,yaw])=>{
       const {g}=qa
       if(!g.arrive({x:X,z:Z,y,raw:true,yaw,pitch:.021,name:'Terminal'}))throw Error('Cannot reach the diagnostic start')
       g.sg.weather.set({hour:12.32,mode:'clear',rate:0})
       g.strolling=false
       g.city.graphics.update(true)
       qa.clear();qa.advance(25)
       return g.p.toArray()
   },[X,Z,y,a])
}
async function transit(x,z,y,fast){
 const route=await page.evaluate(([x,z,y,fast])=>{
   const {g}=qa
   qa.clear();qa.push('KeyW')
   if(fast)qa.push('ShiftLeft')
   const points=[],errors=[]
   const length=()=>Math.hypot(g.p.x-x,g.p.z-z)
   let air=0,peak=0
   for(let i=0;i<990&&length()>.207;i++){
      const old=g.p.clone()
      g.yaw=Math.atan2(x-g.p.x,g.p.z-z)
      qa.step()
      points.push(g.p.toArray())
      if(g.air||g.swim){air++;if(errors.length<2)errors.push(g.p.toArray())}
      peak=Math.max(peak,Math.abs(g.p.y-old.y))
   }
   qa.clear()
   qa.advance(30)
   return {x,z,y,points,errors,peak,air,distance:length(),actual:g.p.toArray()}
 },[x,z,y,fast])
 walk.push(route)
 const fail=route.air||route.peak>.214||route.distance>.45||Math.abs(y-route.actual[1])>.216
 if(fail){
    await shot('blocked'+walk.length)
    const [,h]=route.actual
    console.error({...route,points:route.points.length,local:local(route.actual[0],route.actual[2]),h})
 }
 return +!!fail
}
try{
 await start()
 let failures=0
 for(const [j,[a,b,x,z,n,w,lo,hi]] of stairs.entries()){
   const length=Math.hypot(x-a,z-b),dx=(x-a)/length,dz=(z-b)/length
   for(const f of side){
      const lx=-dz*w/2*f,lz=dx*w/2*f
      const reach=j>=site.forecourt.steps.length?.737:n<15?.76:1.109
      const lower=world(a+lx-dx*reach,b+lz-dz*reach)
      const upper=world(x+lx+dx*reach,z+lz+dz*reach)
      const init=await heading(...lower,...upper,lo)
      if(!f)await shot('entry'+j)
      assert(Math.abs(lo-init[1])<.246,JSON.stringify(init))
      failures+=await transit(...upper,hi,f>0)
      if(!f){
         await page.evaluate(()=>{const {g}=qa;g.yaw+=Math.PI;g.pitch=-.47;qa.advance(32)})
         await shot('landing'+j)
      }
      failures+=await transit(...lower,lo,f<0)
   }
 }
 console.log({frames:walk.reduce((s,a)=>s+a.points.length,0),peak:Math.max(...walk.map(v=>v.peak)),air:walk.reduce((s,a)=>s+a.air,0),runs:walk.length,errors,failures})
 assert.deepEqual(errors,[])
 assert.equal(failures,0)
}finally{await close()}
