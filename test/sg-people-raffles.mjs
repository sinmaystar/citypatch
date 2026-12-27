/* global restore, sceneCast, tap */
// node test/sg-hunt-play.mjs Lobby 1360 lobby
// Includes actual visits and tea seat actions, and a separate lens for
// inspecting seated actors and the objects in their hands.
import assert from 'node:assert/strict'
import settings from '../cities/singapore/plugins/tea.json' with {type:'json'}
import {writeFileSync} from 'node:fs'
import {hotelPoint,hotelAxis} from '../cities/singapore/places/heritage/raffles-plan.js'
export async function lobby(page,shot,out,mode){
 const enter=async(u,b,hour=14.476)=>{
    return await page.evaluate(({x,z,yaw,hour})=>{
      const {g,hud}=qa
      qa.clear()
      g.arrive({x,z,y:2.568,yaw,pitch:-.128,raw:true})
      g.sg.weather.set({hour,mode:'clear',rate:0})
      g.city.graphics.update(true);qa.advance(22);hud.hidden=true
      window.sceneCast=g.city.people.hotel.guests
      window.tap=k=>{qa.push(k);qa.step();qa.stop(k);qa.step()}
      window.restore=()=>{g.camera.near=.096;g.camera.fov=60;g.camera.updateProjectionMatrix()}
      return [g.p.toArray(),g.near()?.text,sceneCast.length]
    },{...hotelPoint(u,b),yaw:-hotelAxis,hour})
 }
 async function view(id,e,t,fov=37){
    const to=([u,b,h])=>{const {x,z}=hotelPoint(u,b);return [x,2+h,z]}
    await page.evaluate(({eye,target,fov})=>{
       const {g}=qa,c=g.camera
       c.near=.041;c.fov=fov;c.position.fromArray(eye);c.lookAt(...target)
       c.updateProjectionMatrix();c.updateMatrixWorld();g.hero.visible=false
    },{eye:to(e),target:to(t),fov})
    await shot(id)
 }
 async function close(index,eye,target,id,n=0,fov=39){
   await page.evaluate(({index,eye,target,n,fov})=>{
      const {g}=qa
      if(n){restore();qa.advance(n)}
      const w=sceneCast[index],c=g.camera
      const pos=([x,y,z])=>[w.x+x*Math.cos(w.yaw)-z*Math.sin(w.yaw),w.y+y,w.z+x*Math.sin(w.yaw)+z*Math.cos(w.yaw)]
      c.position.fromArray(pos(eye));c.lookAt(...pos(target));c.near=.036;c.fov=fov
      c.updateProjectionMatrix();c.updateMatrixWorld()
      g.hero.visible=false
   },{index,eye,target,n,fov})
   await shot(id)
 }
 const contacts=async()=>await page.evaluate(seats=>{
   const {g}=qa,sg=g.sg
   const result=[]
   for(const [i,w] of sceneCast.entries()){
     const q={i,x:w.x,y:w.y,z:w.z,style:w.style,role:w.role,chair:w.table,t0:(g.t+w.cue*1.182)%10.19}
     if(!w.table){
       q.min=Infinity;q.ground=0;q.blocked=[]
       const {route:v}=w
       const n=v?Math.ceil(v.len/.086):0
       for(let j=0;j<=n;j++){
          const d=n?j/n*v.len:0
          const x=n?v.x+Math.sin(v.angle)*d:w.x,z=n?v.z-Math.cos(v.angle)*d:w.z
          const p={x,z}
          for(const {table} of seats)q.min=Math.min(q.min,Math.hypot(table.x-x,table.z-z))
          if(sg.push(p,w.y,.332,1.88,.392))q.blocked.push([+x.toFixed(3),+z.toFixed(3),+Math.hypot(x-p.x,z-p.z).toFixed(3)])
          q.ground=Math.max(q.ground,Math.abs(sg.ground(x,z,w.y+.182)-w.y))
       }
     }
     result.push(q)
   }
   return result
 },settings.config.seats)
 console.log('players',await enter(2.423,-12.959))
 const checks=await contacts()
 console.log('clearances',checks.filter(x=>!x.chair).map(x=>[x.i,x.blocked.length,x.min.toFixed(2),x.ground.toFixed(3)]))
 const menu=[]
 const report=()=>writeFileSync(out+'/places.json',JSON.stringify({checks,menu},null,2))
 report()
 for(const w of checks){
    if(w.chair)assert.ok(w.chair[2]||![1,2].includes(w.chair[1]),'occupied interaction')
    else{
       assert.ok(!w.blocked.length,'obstruction for '+w.i)
       assert.ok(w.ground<.011,'floating visitor '+w.i)
       assert.ok(w.min>4,'route crosses player service')
    }
 }
 if(mode==='lobbyMotion'){
    for(const [j,n,eye,target,id] of [[0,88,[1.126,1.446,-.562],[0,1.065,-.154],'sip'],[16,81,[-.714,1.424,-1.83],[0,1.114,-.224],'serve']]){
       if(id==='serve')await page.evaluate(()=>qa.advance(84))
       if(id==='sip')await page.evaluate(()=>{const {g}=qa;const dt=(g.t+sceneCast[0].cue*1.182)%10.19;qa.advance(Math.floor(60*((10.19+1.003-dt)%10.19)))})
       for(let i=0;i<n;i++)await close(j,eye,target,id+String(i).padStart(3,'0'),id==='sip'?3:2)
    }
    return
 }
 await shot('arrival')
 for(const [id,e,t,f] of [
    ['register',[2.582,-5.68,2.248],[.118,-8.98,1.857],37],
    ['lobby',[1.953,-6.123,2.082],[.732,-19.314,2.727],51],
    ['west',[-6.574,-22.699,2.031],[-10.883,-16.579,1.792],52],
    ['east',[6.731,-24.551,2.014],[9.46,-10.418,1.943],48],
    ['chairs',[6.351,-15.746,2.141],[7.69,-13.782,1.542],43],
    ['talk',[10.641,-13.633,1.728],[7.706,-13.88,1.636],34],
    ['tea',[10.721,-10.234,1.794],[12.716,-9.33,1.471],52],
    ['porter',[1.384,2.982,2.003],[3.197,.09,1.477],36],
    ['arrivalPath',[0,8.181,1.976],[.19,-5.81,2.566],49],
    ['garden',[3.189,4.614,1.898],[9.11,17.818,1.446],43]
 ])await view(id,e,t,f)
 await close(14,[.113,1.617,-1.29],[0,1.543,0],'porterFace',0,36)
 await close(15,[-.536,1.621,-1.551],[0,1.328,-.038],'host',0,38)
 await close(16,[.667,1.493,-1.579],[0,1.236,-.102],'server',0,41)
 await close(16,[.749,1.382,-.984],[0,1.09,-.392],'tray',0,31)
 for(let i=0;i<14;i++)await close(i,[1.329,1.442,-.661],[0,.879,-.124],'seat'+i,0,54)
 for(let i=0;i<4;i++){
   const side=i<2?-1:1
   const [before,prompt]=await enter(side*2.429,i%2?-17.498:-12.956)
   if(!prompt?.includes('斟茶'))throw Error('not offered tea '+i+' '+prompt)
   const selected=await page.evaluate(()=>{
     restore();tap('KeyE');qa.advance(17)
     return qa.g.plugins.states.tea.seat
   })
   assert.equal(selected,i)
   await shot('service'+i)
   const score=await page.evaluate(()=>{
     qa.push('KeyJ')
     for(let i=0;i<241;i++){
        const {volume,falling}=qa.g.plugins.states.tea
        if(volume+falling>=.803)break
        qa.step()
     }
     qa.stop('KeyJ');qa.advance(83)
     tap('Space');qa.advance(156)
     return qa.g.plugins.states.tea.score
   })
   assert.ok(score>=92)
   const after=await page.evaluate(()=>{tap('KeyE');qa.advance(3);return qa.g.p.toArray()})
   const offset=Math.hypot(...after.map((u,k)=>u-before[k]))
   menu.push({i,selected,score,offset})
   report()
   assert.ok(offset<.1)
 }
 console.log(menu)
 await enter(2.036,-11.778,22.764)
 await view('late',[2.512,-6.178,2.368],[-2.432,-22.961,3.018],48)
 const night=await page.evaluate(()=>qa.g.city.people.hotel.visible.filter(w=>w.occupancy>.52).length)
 console.log('late',night)
 assert(night<=6)
 report()
}
