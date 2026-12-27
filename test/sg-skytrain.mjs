/* global distanceToWater, info, step */
import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {transfer,onSite,apmInfo} from './support/airport-diagnostic.js'
const [tag='trial',width=1304,modes='t3,t2,phone,port',frames=0]=process.argv.slice(2)
const root='test/output/sg-skytrain/'+tag+'/'
mkdirSync(root,{recursive:true})
const browser=await launch(),errors=[],runs=[]
try{
 for(const mode of modes.split(',')){
   const from=['t2','port','night','fast'].includes(mode)?1:0
   const touch=['phone','port','tablet'].includes(mode)
   const size=touch?mode==='tablet'?[1112,834]:mode==='port'?[390,844]:[844,390]:[+width,Math.round(+width*9/16)]
   const p=await browser.newPage({hasTouch:touch,viewport:{width:size[0],height:size[1]}})
   p.setDefaultTimeout(15000)
   p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,580))})
   p.on('pageerror',e=>errors.push(e.stack?.slice(0,610)||e.message))
   await p.goto(gameURL(),{timeout:90000})
   await p.waitForSelector('#city:enabled',{timeout:90000})
   await p.evaluate(()=>qa.manual());await p.click('#city')
   const q=transfer[from],start=onSite(q.x,q.y,q.z),end=transfer[1-from],finish=onSite(end.x,end.y,end.z)
   const run={mode,shots:{}}
   runs.push(run)
   function inspect(){return p.evaluate(()=>info())}
   async function snap(name){
      const state=await inspect()
      run.shots[name]=state
      await p.screenshot({path:root+mode+'-'+name+'.jpg',quality:95,type:'jpeg'})
      return state
   }
   const frame=async(n=1)=>p.evaluate(n=>{step(n);qa.render()},n)
   const press=async(key,n=1)=>{
     if(touch&&key!=='ArrowRight'&&key!=='ArrowLeft'){
       const el=p.locator('#touch button[data-bind="'+(key==='KeyJ'?'Mouse0':key)+'"]')
       await el.tap({timeout:3400})
     }else await p.keyboard.press(key)
     await frame(n)
   }
   const until=async(size,max=8000)=>p.evaluate(([m,n])=>{
      for(let i=0;i<n&&qa.g.plugins.id==='skytrain'&&distanceToWater()>m;i++)step(1)
      qa.render()
   },[size,max])
   await p.evaluate(({from,start,apmInfo,mode})=>{
      const {g}=qa
      g.arrive({...start,yaw:.40362+(from?1:-1)*Math.PI*.5,pitch:.04,raw:true,casual:true})
      g.sg.weather.set({mode:'clear',hour:['night','port'].includes(mode)?20.235:14.764,rate:0})
      g.city.graphics.update(true)
      qa.advance(36);qa.clear();qa.hud.hidden=false;qa.hud.until=0
      const stats={frames:0,inside:0,rot:0,motion:0,walk:0,front:0,seat:0}
      const cur=()=>g.plugins.states.skytrain
      const dist=()=>cur()?Math.abs(cur().distance+cur().sign*apmInfo.spacing-apmInfo.center):Infinity
      window.info=()=>({
         now:g.t,trip:g.plugins.id==='skytrain',stage:cur()?.stage,seat:cur()?.seat===true,
         gl:g.renderer.getContext().getError(),position:g.p.toArray(),camera:g.camera.position.toArray(),
         near:g.near()?.text,current:cur()?.clock,rate:cur()?.rate,progress:cur()?.progress,
         distance:dist(),guide:cur()?.guide,shootable:cur()?.shootable,text:g.plugins.current?.status?.(),
         photo:g.plugins.records.skytrain.photographed,score:g.plugins.records.photography.landmarks?.vortex?.score,
         prizes:g.save.coins,frame:g.plugins.query('camera.frame',{profile:'skytrain'}),
         calls:g.renderer.info.render.calls,stats
      })
      window.step=n=>{
         for(let i=0;i<n;i++){
            const eye=g.camera.position.clone(),turn=g.camera.quaternion.clone()
            const r=cur()
            const hide=!r||r.skip||r.stage==='exit'||r.fade>.64
            qa.step()
            stats.frames++
            const now=cur()
            if(!now||hide||now.skip||now.fade>.64)continue
            const jump=g.camera.position.distanceTo(eye)
            stats.motion=Math.max(stats.motion,jump)
            const angle=turn.angleTo(g.camera.quaternion)
            if(angle>stats.rot){
               stats.rot=angle;stats.turn={clock:r.clock,elapsed:r.elapsed,guide:r.guide,seat:r.seat,stage:r.stage,fade:r.fade,
                 afterStage:now.stage,afterFade:now.fade,before:turn.toArray(),after:g.camera.quaternion.toArray()}
            }
            if(now.stage==='service'&&r.stage==='service'){
               stats.inside++
               stats.walk=Math.max(stats.walk,Math.hypot(now.seatX-r.seatX,now.seatZ-r.seatZ))
               stats.front=Math.max(stats.front,Math.abs(now.seatX))
               stats.seat=Math.max(stats.seat,now.how)
            }
         }
      }
      window.distanceToWater=dist
   },{from,start,apmInfo,mode})
   const origin=await snap('platform')
   console.log(mode,origin.near,origin.position)
   assert.ok(origin.near?.includes('机场轻轨'))
   await press('KeyE',22);await snap('entry')
   await frame(71);await snap('service')
   if(mode==='t3'){
      const glass=await p.evaluate(()=>qa.g.scene.getObjectByName('Carbody / aluminium and door assemblies').material.userData.coachMap.image.toDataURL())
      writeFileSync(root+'T2.png',Buffer.from(glass.split(',')[1],'base64'))
   }
   if(mode==='t3'||mode==='t2'){
      await p.keyboard.down('ArrowUp');await frame(20);await p.keyboard.up('ArrowUp');await snap('ceiling')
      await p.keyboard.down('ArrowDown');await frame(20);await p.keyboard.up('ArrowDown')
      await p.keyboard.down('KeyW');await frame(166);await p.keyboard.up('KeyW')
      await snap('driver')
      await press('Space',147)
      const seated=await snap('chair')
      assert.ok(seated.seat&&seated.stats.seat>.98&&seated.stats.front>3.98,'Player never reached the driver-end seat')
      await press('KeyF',126);await snap('return')
   }else if(touch){
      await press('Space',178);await snap('chair')
      await press('KeyF',195)
   }
   if(!['t2','t3'].includes(mode)){
     await press('KeyQ',57);await press('KeyQ',63)
     if(mode==='fast'){await press('ArrowRight',48);await snap('skipped')}
   }
   for(const d of [197,62,36,29,16]){
     await until(d);await snap('m'+d)
   }
   await p.evaluate(()=>{for(let i=0;i<28;i++){qa.look(Math.PI/28,0);step(1)}qa.render()})
   await press('KeyJ');const reverse=await snap('wrong')
   assert.equal(reverse.photo,true)
   assert.equal(reverse.score,undefined)
   await press('KeyF',63)
   await until(2.15)
   await snap('window')
   if(+frames&&mode===modes.split(',')[0]){
      await press('KeyC')
      for(let i=0;i<+frames;i++){
         await frame(1)
         await p.screenshot({path:root+mode+'-f'+String(i).padStart(3,'0')+'.jpg',type:'jpeg',quality:93})
      }
      await press('KeyC')
   }
   await press('KeyJ');await frame(9)
   const photo=await snap('photo')
   if(!photo.photo)throw Error('Missing Skytrain print')
   console.log(mode,photo.text,photo.frame,photo.distance,photo.stats)
   await frame(79);await snap('outlook')
   if(touch||mode==='fast')await press('KeyE',69)
   else await p.evaluate(()=>{for(let i=0;qa.g.plugins.id==='skytrain'&&i<8500;i++)step(1);qa.render()})
   await frame(86);const exit=await snap('arrive')
   const [x,y,z]=exit.position
   assert.ok(!exit.trip&&Math.hypot(finish.x-x,finish.y-y,finish.z-z)<.26)
   assert.equal(exit.gl,0)
   assert.ok(exit.stats.rot<.134,'camera slew '+exit.stats.rot)
   if(mode==='t3'||mode==='t2')assert.ok(exit.stats.motion<.326,'frame jump '+exit.stats.motion)
   assert.ok(exit.stats.walk<.055)
   if(photo.score===undefined)errors.push(mode+' vortex not recorded')
   await p.reload();await p.waitForSelector('#city:enabled',{timeout:99000})
   const saved=await p.evaluate(()=>({window:qa.g.plugins.records.skytrain.photographed,score:qa.g.plugins.records.photography.landmarks?.vortex?.score}))
   assert.deepEqual(saved,{window:true,score:photo.score})
   await p.close()
 }
 assert.deepEqual(errors,[])
}finally{
 await browser.close()
 if(errors.length)console.error(errors.slice(0,5))
 writeFileSync(root+'report.json',JSON.stringify({runs,errors},null,2))
}
