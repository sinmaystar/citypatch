import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
export async function fieldRun(page,shot,out){
 const record=[]
 const step=async(name,n,...keys)=>{
   const row=await page.evaluate(({name,n,keys})=>{
      const {g}=qa
      qa.clear()
      for(const k of keys)qa.push(k)
      for(let i=0;i<n;i++){
         qa.step()
         if(name==='park'&&g.plugins.states.flight.mode==='park')break
         if(name==='walk'&&g.near()?.text.includes('红隼'))break
      }
      const p=g.p,flight=g.plugins.states.flight,v=flight.planes[2]
      return {name,p:p.toArray(),ride:g.plugins.id,v:[v.position.x,v.position.y,v.position.z],field:v.field,mode:v.mode,yaw:v.yaw,cam:g.camera.position.toArray(),near:g.near()?.text,
         skin:g.hero.getObjectByName('Explorer • portrait')?.visible,active:g.hero.getObjectByName('pilot-helmet')?.visible}
   },{name,n,keys})
   record.push(row)
   console.log(name,row.mode,row.near,row.field,row.ride,row.skin)
   await shot(name)
   return row
 }
 await page.evaluate(()=>{
   const {g}=qa
   qa.hud.hidden=true;qa.clear()
   g.arrive({x:-3074,z:-1295.05,yaw:1.84,pitch:-.13,raw:true})
   qa.advance(12)
 })
 const pad=await step('pad',212,'KeyY')
 assert.ok(pad.field&&pad.mode==='park')
 await page.evaluate(()=>{
   const {g}=qa,{position}=g.plugins.states.flight.planes[2]
   const a=Math.atan2(position.x-g.p.x,g.p.z-position.z)
   qa.look(Math.atan2(Math.sin(a-g.yaw),Math.cos(a-g.yaw)),0)
 })
 await step('walk',570,'KeyW')
 const lift=await step('mount',28,'KeyE')
 assert.equal(lift.ride,'flight')
 await step('seat',52)
 await step('liftoff',171,'KeyW')
 await step('climb',189,'KeyW','ShiftLeft','Space')
 let spot
 for(let i=0;i<10;i++){
   spot=await step('land'+i,1,'KeyL')
   if(spot.mode==='landing')break
   await step('search'+i,103,'KeyW')
 }
 assert.equal(spot.mode,'landing')
 assert.equal((await step('park',1451)).mode,'park')
 await step('open',3,'KeyE')
 await step('depart',22)
 await step('off',17)
 const end=await step('street',29)
 assert.ok(!end.ride&&end.field&&end.skin&&!end.active)
 const x=end.v[0]+5.64*Math.cos(end.yaw),z=end.v[2]+5.64*Math.sin(end.yaw)
 assert.ok(Math.hypot(end.p[0]-x,end.p[2]-z)<.32)
 assert.equal((await step('return',77,'KeyE')).ride,'flight')
 writeFileSync(out+'/field.json',JSON.stringify(record,null,2))
}
