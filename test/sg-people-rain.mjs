/* global junction, way, wet */
// Exercise real-time showers in a signalised junction and check that
// people close their umbrellas under the actual shelter depth atlas.
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
export async function rainWalk(page,shot,out,mode){
  const frames=[],strict=mode.endsWith('Strict')
  await page.evaluate(()=>{
     const {g}=qa;qa.clear()
     g.t=29.673
     g.arrive({x:-5927.038,z:-3520.104,y:g.sg.land(-5927.038,-3520.104)+.129,yaw:3.41,pitch:-.11,raw:true})
     g.sg.weather.set({mode:'clear',hour:15.113,rate:0})
     g.city.graphics.update(true);qa.advance(8)
     qa.hud.hidden=true
     window.wet=g.city.people.canopy
     window.way=g.city.people.crowd.find(w=>w.path.f.signal?.f.name==='Orchard Road'&&w.path.f.stream>0)
     window.junction=way.path.f.signal
  })
  const inspect=async name=>{
     const rec=await page.evaluate(()=>{
       const {g}=qa
       return {time:g.t,rain:g.sg.weather.rain,visible:wet.mesh?.count||0,sampled:!wet.failed,
           entries:wet.users.map(w=>({id:w.identity,street:w.path.f.name,life:w.parasol.life,raised:w.parasol.open,
               dry:!!w.parasol.dry,probe:w.parasol.probed,h:w.height,p:[w.x,w.y,w.z],covered:w.parasol.room,
               normal:w.yaw,detail:w.detail,hand:w.parasol.hand,active:w.parasol.carry}))}
     })
     frames.push({name,...rec})
     console.log(name,rec.rain.toFixed(2),rec.visible,rec.entries.length,'covered',rec.entries.filter(w=>w.dry).length,'active',rec.entries.filter(w=>w.active).length)
     return rec
  }
  async function fixed(name,time,eye,at=[0,1,0],fov=45,local=false){
    await page.evaluate(({time,eye,at,fov,local})=>{
       const {g}=qa
       qa.advance(time)
       const p=local?way:junction
       const X=local?Math.cos(p.yaw):p.ux,Z=local?Math.sin(p.yaw):p.uz
       const map=([u,h,l])=>[p.x+X*u+(local?-1:1)*Z*l,p.y+h,p.z+Z*u+(local?1:-1)*X*l]
       const c=g.camera
       c.position.fromArray(map(eye));c.lookAt(...map(at));c.near=.051;c.fov=fov
       c.updateProjectionMatrix();c.updateMatrixWorld()
       g.hero.visible=false
    },{time,eye,at,fov,local})
    await shot(name);return await inspect(name)
  }
  const street=(name,t=0)=>fixed(name,t,[-12.4,1.753,-4.11],[-9.031,1.173,.19],42)
  const a=await street('dry')
  assert.equal(a.visible,0)
  await page.evaluate(()=>qa.g.sg.weather.set({mode:'squall'}))
  for(const k of [3,8,8,8,8,8,8,8])await street('open'+frames.length,k)
  await fixed('lookUp',3,[1.419,1.269,-2.188],[.033,1.36,-.098],44,true)
  await fixed('grip',0,[1.247,1.335,-.642],[.206,1.294,-.246],38,true)
  await fixed('crown',0,[1.382,2.516,-1.167],[.073,1.82,-.108],48,true)
  for(const i of [48,44,39,24,36,37,31,72]){
      await fixed('mid'+frames.length,i,[-.601,1.649,-6.248],[.18,1.001,.279],45)
  }
  await fixed('kerb',90,[10.964,1.532,-2.771],[6.419,1.146,.14],48)
  const b=await fixed('end',94,[12.96,1.573,-2.541],[8.79,1.12,.097],44)
  if(strict){assert.ok(b.visible>0);assert.ok(b.entries.some(w=>w.probe>0)&&b.sampled)}
  await page.evaluate(()=>qa.g.sg.weather.set({mode:'clear'}))
  for(let k=0;k<6;k++)await fixed('close'+k,9,[1.476,1.626,-3.331],[.003,1.14,-.046],45,true)
  const c=await fixed('clear',30,[1.538,1.47,-3.693],[.003,1.011,-.051],42,true)
  assert.equal(c.visible,0)
  write(out+'/canopy.json',JSON.stringify(frames))
  if(mode.includes('Cover')){
     const stages=await page.evaluate(async()=>{
       const {g}=qa
       g.arrive({x:-2958.63,z:-2076.289,y:2.124,yaw:.56,pitch:-.12,raw:true})
       g.sg.weather.set({mode:'squall',hour:16.294})
       g.city.graphics.update(true);qa.advance(15)
       const who=way
       who.parasol.life=1;who.parasol.open=1;who.parasol.hand=1;who.parasol.dry=false;who.parasol.decision=0
       who.x=-2958.59;who.z=-2076.32;who.y=2.123;who.yaw=.559
       g.city.people.crowd.length=0;g.city.people.crowd.push(who)
       const record=[]
       for(let i=0;i<13;i++){
          for(let j=0;j<13;j++){g.t+=1/60;wet.update([who],1/60)}
          g.city.people.redraw()
          qa.render()
          const u=who.parasol
          for(let n=0;n<50&&g.t-u.probed>.21&&!wet.failed;n++)await new Promise(r=>setTimeout(r,8))
          record.push({t:g.t,probe:u.probed,ready:!wet.failed,dry:u.dry,life:u.life,open:u.open,roof:u.room})
       }
       return record
     })
     write(out+'/cover.json',JSON.stringify(stages))
     await shot('shelter');console.log('roof',stages.at(-1))
     if(strict)assert.ok(stages.at(-1).dry&&!stages.at(-1).life)
  }
}
