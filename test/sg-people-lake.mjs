// Urban reservoir • actual game controls, no changes to the hook, catch,
// species, random seed or save. Captures both the water and the wrist.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
export async function casting(page,shot,out){
 const step=(n,...keys)=>page.evaluate(({n,keys})=>{
   qa.clear();for(const key of keys)qa.push(key)
   qa.advance(n);qa.clear()
 },{n,keys})
 const frames=[]
 const scene=async label=>{
   const data=await page.evaluate(()=>{
     const {g}=qa,p=g.p,f=g.plugins.states.fishing
     return {p:p.toArray(),swim:g.swim,water:g.sg.water(p.x,p.z),t:g.t,
      f,saved:Object.values(g.plugins.records.fishing.species).reduce((a,{count})=>a+count,0)}
   })
   frames.push({label,...data});console.log(label,JSON.stringify(data))
   await shot(label)
 }
 await page.evaluate(()=>{
   const {g,hud}=qa
   g.arrive({x:-5618,z:-7339,yaw:-.47,pitch:-.241,raw:true})
   g.city.graphics.update(true);qa.advance(10)
   hud.hidden=false
 })
 await step(1,'Digit5')
 await scene('bank')
 assert.ok(frames.at(-1).f.armed)
 await step(1,'KeyJ')
 await scene('cast')
 assert.equal(frames.at(-1).f.stage,'wait')
 assert.equal(frames.at(-1).f.habitat,'fresh')
 for(const [n,label] of [[6,'launch'],[6,'line'],[11,'float'],[35,'submerged'],[12,'bait']]){
   await step(n);await scene(label)
 }
 await page.evaluate(()=>{
    for(let i=0;i<1500&&qa.g.plugins.states.fishing.stage==='wait';i++)qa.step()
 })
 await scene('bite')
 assert.equal(frames.at(-1).f.stage,'bite')
 await step(12,'KeyJ')
 await scene('hook')
 assert.equal(frames.at(-1).f.stage,'reel')
 let ran=false
 for(let j=0;j<180;j++){
    const f=await page.evaluate(()=>{
      const f=qa.g.plugins.states.fishing;return f.stage==='reel'&&[f.tension,f.warning]
    })
    if(!f)break
    const keys=[]
    if(f[0]<.567)keys.push('KeyJ')
    if(f[1]&&f[0]>.22)keys.push('KeyK')
    await step(6,...keys)
    if(f[1]&&!ran){await scene('run');ran=true}
    if(j===17)await scene('reel')
 }
 await scene('emerge')
 for(const [n,k] of [[10,'lift'],[9,'slack'],[27,'land'],[34,'hold']]){
    await step(n);await scene(k)
 }
 await page.evaluate(()=>{
    for(let i=0;i<420&&qa.g.plugins.states.fishing.stage==='landing';i++)qa.step()
 })
 await scene('return')
 writeFileSync(out+'/lake.json',JSON.stringify(frames))
 assert.equal(frames.at(-1).saved-frames[0].saved,1)
 assert.equal(frames.at(-1).f.stage,'idle')
}
