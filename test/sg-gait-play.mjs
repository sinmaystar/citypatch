import {gameURL} from './game-url.mjs'
// Execute the real input handlers, velocity integration and collision solver.
// There are no synthetic displacements after choosing a starting point.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='test',devices='desk,phone,port']=process.argv.slice(2)
const root='test/output/sg-gait/'+tag+'/'
mkdirSync(root,{recursive:true})
const report={errors:[],devices:[]},browser=await launch()
try{
 for(const name of devices.split(',')){
   const touch=name!=='desk'
   const [w,h]=!touch?[1536,864]:name==='phone'?[844,390]:[390,844]
   const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:touch})
   const cdp=await p.context().newCDPSession(p)
   p.on('pageerror',e=>report.errors.push(String(e)))
   p.on('console',e=>{if(e.type()==='error'&&!/favicon/.test(e.text()))report.errors.push(e.text().slice(0,400))})
   await p.goto(gameURL())
   await p.waitForSelector('#city:enabled',{timeout:92000})
   await p.evaluate(()=>qa.manual());await p.click('#city')
   await p.evaluate(()=>{
      const {g}=qa
      qa.clear()
      qa.go(-4193.05,2.094,-929.6,2.094,-.077)
      g.sg.weather.set({mode:'clear',hour:16.4,rate:0})
      qa.advance(13)
   })
   const rec={name,ticks:[]}
   report.devices.push(rec)
   const snap=label=>p.screenshot({path:root+name+'-'+label+'.jpg',quality:93})
   const play=async(label,n)=>{
       const segment=await p.evaluate(n=>{
          const s=[],{g,step,render,input}=qa
          let contact=0,cam=0
          for(let k=0;k<n;k++){
            const a=g.camera.position.clone(),v=g.p.clone()
            step()
            const delta=g.p.clone().sub(v)
            const turn=g.camera.position.distanceTo(a)
            cam=Math.max(cam,turn)
            const [x,y,z]=g.p.toArray()
            const hit=g.hero.userData.footfall?1:0
            contact+=hit
            s.push([x,y,z,Math.hypot(g.vel.x,g.vel.z),Math.hypot(delta.x,delta.z),turn,g.footwork?.force,hit,input.mx,input.mz])
            if(!(k%16))render()
          }
          render()
          return {contact,cam,gl:g.renderer.getContext().getError(),s}
       },n)
       rec.ticks.push({label,...segment})
       const {s,gl}=segment
       console.log(name,label,+(s.at(-1)[3]).toFixed(4),+s.reduce((a,b)=>a+b[4],0).toFixed(4),segment.contact,segment.cam.toFixed(3))
       await snap(label)
       assert.equal(gl,0);assert.ok(segment.cam<.67)
       return s
   }
   const point=async loc=>{
      const r=await loc.boundingBox({timeout:8000})
      assert.ok(r,'Visible touch control is required')
      return {x:r.x+r.width/2,y:r.y+r.height/2}
   }
   const apply=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   let joy
   if(touch){
     const stick=p.locator('#stick'),box=await stick.boundingBox({timeout:8000})
     joy={...await point(stick),id:0}
     await apply('touchStart',[joy])
     await apply('touchMove',[{...joy,y:joy.y-box.width*.33*.35}])
   }else{
     await p.keyboard.press('t')
     await p.keyboard.down('w')
   }
   const walk=await play('walk',98)
   assert.ok(walk.at(-1)[3]>1.379&&walk.at(-1)[3]<1.71)
   if(touch){
      joy.y-=41
      await apply('touchMove',[joy])
      const button=await point(p.locator('#touch [data-bind="ShiftLeft"]:visible'))
      await apply('touchStart',[joy,{...button,id:1}])
   }else await p.keyboard.down('Shift')
   const fast=await play('fast',61)
   const ninety=fast.findIndex(row=>row[3]>=9.1*.9)+1
   rec.time=ninety/60
   assert.ok(rec.time>.37&&rec.time<.518)
   if(touch)await apply('touchEnd')
   else {await p.keyboard.up('Shift');await p.keyboard.up('w')}
   const still=await play('still',48)
   rec.stop=still.reduce((a,b)=>a+b[4],0)
   assert.ok(rec.stop>.55&&rec.stop<.635)
   assert.ok(still.at(-1)[3]<.01)
   if(touch){
     joy.y+=41
     await apply('touchStart',[joy])
     await apply('touchMove',[{...joy,y:joy.y-40}])
   }else{
     await p.keyboard.press('t')
     await p.keyboard.down('w')
   }
   const run=await play('jog',64)
   assert.ok(Math.abs(run.at(-1)[3]-4.52)<.029)
   if(touch)await apply('touchEnd')
   else await p.keyboard.up('w')
   await play('release',37)
   await p.close()
 }
 assert.deepEqual(report.errors,[])
}finally{
 writeFileSync(root+'motion.json',JSON.stringify(report))
 await browser.close()
}

