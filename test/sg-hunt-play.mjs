// Manual simulation on the same QA site as all other street surveys.
// node test/sg-hunt-play.mjs run-name 1280 hunt|people|all
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync as write} from 'node:fs'
import {captureURL} from './support/capture.mjs'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {saveKey} from '../src/engine/progress.js'
import {travelToSite} from './sports/diving.mjs'

const [tag='preview',W='1280',mode='hunt']=process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const width=+W,height=Math.round(width*9/16)
const out='test/output/sg-hunt/'+tag
mkdirSync(out,{recursive:true})
const url=await captureURL()
const browser=await launch()
const page=await browser.newPage({viewport:{width,height},...(mode==='badmintonPhone'?{hasTouch:true,isMobile:true}:{})})
const errors=[],shots=[]
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&m.text().includes('GL_')){errors.push(m.text().slice(0,1200));if(errors.length<6)console.log(errors.at(-1))}})
page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack.slice(0,830))})
async function shot(name){
 const {data,...s}=await page.evaluate(()=>{
   const {g,hud,render}=qa
   render()
   const src=g.renderer.domElement,c=document.createElement('canvas')
   c.width=src.width;c.height=src.height
   const ctx=c.getContext('2d')
   ctx.drawImage(src,0,0)
   if(!hud.hidden)ctx.drawImage(document.getElementById('hud'),0,0,src.width,src.height)
   const {wildlife,photography,combat}=g.plugins?.states??{}
   const project=position=>g.camera.position.clone().copy(position).project(g.camera).toArray()
   const animals=(wildlife?.animals??[]).filter(a=>a.active).map(a=>[a.name,a.position.x,a.position.y,a.position.z,
      a.distance,a.yaw,a.alert,a.grazing,a.speed,a.tagged,a.recorded,project(a.focus)])
   return {data:c.toDataURL('image/jpeg',.971).split(',')[1],w:c.width,h:c.height,gl:g.renderer.getContext().getError(),
      calls:g.renderer.info.render.calls,tri:g.renderer.info.render.triangles,p:g.p.toArray(),cam:g.camera.position.toArray(),
      yaw:g.yaw,pitch:g.pitch,scope:combat?.scope,photo:photography?.active,caption:photography?.caption,
      near:g.near()?.text,activity:g.plugins.id,animals,save:g.plugins.records.wildlife}
 })
 shots.push({name,...s})
 console.log(name,s.gl,s.near??'',s.caption??'',JSON.stringify(s.save??{}))
 write(out+'/'+name+'.jpg',Buffer.from(data,'base64'))
}
const keys=async(n,...keys)=>page.evaluate(({n,keys})=>{
 qa.clear();for(const k of keys)qa.push(k)
 qa.advance(n)
},{n,keys})
const visit=async(x,z,yaw,pitch,clear=false)=>{
 await page.evaluate(([x,z,yaw,pitch,clear])=>{
   const {g}=qa
   qa.clear()
   const {x:a,z:b}=clear&&window.streetTest?g.city.safe(x,z):{x,z}
   qa.go(a,undefined,b,yaw,pitch)
 },[x,z,yaw,pitch,clear])
 if(await page.evaluate(()=>qa.hud.hidden)!==clear)await page.keyboard.press('h')
 await page.evaluate(()=>qa.render())
}
try{
 await page.goto(url)
 await page.waitForSelector('#city:enabled',{timeout:90000})
 await page.evaluate(()=>qa.manual())
 await page.click('#city')
 if(mode.startsWith('sidewalk')){
    const {streetReel}=await import('./sg-people-sidewalk.mjs')
    await streetReel(page,shot,out,mode)
 }
 if(mode.startsWith('lawn')){
    const {lawn}=await import('./sg-people-lawn-play.mjs')
    await lawn(page,shot,out,mode)
 }
 if(mode.startsWith('basket')){
    const {basket}=await import('./sg-people-basket.mjs')
    await basket(page,shot,out,mode)
 }
 if(mode.startsWith('inn')){
    const {inn}=await import('./sg-people-inn-play.mjs')
    await inn(page,shot,out,mode)
 }
 if(mode.startsWith('pedestrianValet')){
    const {valet}=await import('./sg-people-valet.mjs')
    await valet(page,shot,out,mode)
 }
 if(mode.startsWith('badminton')){
    const {badminton}=await import('./sg-badminton-play.mjs')
    await badminton(page,shot,out,mode)
 }
 if(mode.startsWith('rainWalk')){
    const {rainWalk}=await import('./sg-people-rain.mjs')
    await rainWalk(page,shot,out,mode)
 }
 if(mode.startsWith('signalFlow')){
    const {signalFlow}=await import('./sg-people-junction.mjs')
    await signalFlow(page,shot,out,mode)
 }
 if(mode.startsWith('tribute')){
    const {tribute}=await import('./sg-people-tribute.mjs')
    await tribute(page,shot,out,mode)
 }
 if(mode.startsWith('plaza')){
    const {plaza}=await import('./sg-people-plaza.mjs')
    await plaza(page,shot,out,mode)
 }
 if(mode.startsWith('books')){
    const {books}=await import('./sg-people-books.mjs')
    await books(page,shot,out,mode)
 }
 if(mode.startsWith('library')){
    const {library}=await import('./sg-people-library.mjs')
    await library(page,shot,out,mode)
 }
 if(mode.startsWith('avenue')){
    const {avenue}=await import('./sg-people-avenue.mjs')
    await avenue(page,shot,out,mode)
 }
 if(mode.startsWith('lobby')){
    const {lobby}=await import('./sg-people-raffles.mjs')
    await lobby(page,shot,out,mode)
 }
 if(mode==='lake'){
    const {casting}=await import('./sg-people-lake.mjs')
    await casting(page,shot,out)
 }
 if(mode==='dress'||mode==='dressMotion'){
   const {dress}=await import('./sg-people-dress.mjs')
   await dress(page,shot,mode==='dressMotion')
 }
 if(mode==='footing'){
   const {footing}=await import('./sg-people-footing.mjs')
   await footing(page,shot,out)
 }
 if(mode.startsWith('durians')){
    const {duriansPlay}=await import('./sg-durians-play.mjs')
    await duriansPlay(page,shot,out,mode)
 }
 if(mode.startsWith('social')){
    const {social}=await import('./sg-people-social.mjs')
    await social(page,shot,out,mode)
 }
 if(mode.startsWith('sight')){
    const {sights}=await import('./sg-people-sights.mjs')
    await sights(page,shot,out,mode)
 }
 if(mode==='fieldRun'){
   const {fieldRun}=await import('./sg-people-field.mjs')
   await fieldRun(page,shot,out)
 }
 if(mode==='runner'){
    await visit(-3074,-1295,1.84,.053,true)
    await keys(25)
    await shot('bay')
    console.log(await page.evaluate(()=>{
      const {g}=qa
      const near=g.city.people.crowd.filter(w=>w.style===2&&w.speed>1.284)
         .sort((a,b)=>Math.hypot(a.x-g.p.x,a.z-g.p.z)-Math.hypot(b.x-g.p.x,b.z-g.p.z))
      window.runner=near[0]
      return near.map(w=>[w.x,w.y,w.z,w.speed])
    }))
    for(let i=0;i<70;i++){
       await page.evaluate(()=>{
         const {g}=qa;qa.step()
         const w=window.runner
         if(!w)throw new Error('No jogger')
         const c=g.camera
         const s=Math.sin(w.yaw),a=Math.cos(w.yaw)
         const side=(g.p.x-w.x)*a+(g.p.z-w.z)*s>0?1:-1
         c.position.set(w.x+a*side*3.645,w.y+1.038,w.z+s*side*3.645)
         c.lookAt(w.x,w.y+.891,w.z);c.near=.13;c.fov=32;c.updateProjectionMatrix()
         c.updateMatrixWorld(true)
       })
       await shot('runner'+String(i).padStart(3,'0'))
    }
 }
 if(mode==='riverSeats'){
   for(const [id,x,z,a,p,y] of [['dining',-3627,-1430,.972,.019,2.065],['west',-4060,-1619,2.768,-.113,2.078],['east',-4056,-1616,-1.679,-.103,2.082],['river',-4051,-1611,-1.539,.028,2.081],['close',-3628,-1406,.187,-.155,2.081]]){
     await visit(x,z,a,p,true)
     await keys(8)
     console.log(id,await page.evaluate(()=>qa.g.sg.visitors?.length))
     await page.evaluate(([x,y,z,a,p])=>qa.go(x,y,z,a,p),[x,y,z,a,p])
     await shot(id)
     const close=await page.evaluate(()=>{
       const {g}=qa, a=g.sg.visitors
       if(!a.length)return
       const p=a[0],q=a.find(x=>x!==p&&Math.hypot(x.x-p.x,x.z-p.z)<2)
       if(!q)return
       const x=(p.x+q.x)*.5,z=(p.z+q.z)*.5
       const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
       const side=(g.p.x-x)*c+(g.p.z-z)*s>0?1:-1
       g.camera.position.set(x+side*2.41*c,p.y+1.184,z+side*2.41*s)
       g.camera.fov=42;g.camera.updateProjectionMatrix()
       g.camera.lookAt(x,p.y+.836,z)
       return true
     })
     if(close)await shot(id+'-pair')
   }
 }
 if(mode==='cityRun'||mode==='cityMotion'||mode==='cityDetail'){
   const {cityRun}=await import('./sg-people-city-run.mjs')
   await cityRun(page,shot,out,mode==='cityMotion',mode==='cityDetail')
 }
 if(mode==='instant'){
   const {instantPeople}=await import('./sg-people-reset.mjs')
   await instantPeople(page,shot,out)
 }
 if(mode==='cockpitMotion'){
   const {viewSwitch}=await import('./sg-people-sortie.mjs')
   await viewSwitch(page,shot,out)
 }
 if(mode.startsWith('cross')){
   const {boardings}=await import('./sg-people-boarding.mjs')
   await boardings(page,shot,out,mode)
 }
 if(mode==='jets'||mode==='jet'){
   const {sorties}=await import('./sg-people-sortie.mjs')
   await sorties(page,shot,out,mode==='jet')
 }
 if(mode.startsWith('streetTurn')){
    const {streetTurn}=await import('./sg-people-turn.mjs')
    await streetTurn(page,shot,out,mode)
 }
 if(mode==='streetPlay'){
   await page.evaluate(()=>{window.streetTest=true})
   const survey=[]
   for(const [id,x,z,yaw] of [['orchard',-5936,-3491,1.93],['clarke',-4104,-1603,1.39],['mbfc',-3005,-599,-1.44],['pagoda',-4193.05,-929.6,2.094]]){
      await visit(x,z,yaw,-.023,true)
      await keys(19)
      await shot(id+'-start')
      for(const [i,[n,...ctrl]] of [[21,'KeyZ','KeyW'],[37,'KeyW'],[33,'KeyW','ShiftLeft'],[19]].entries()){
         if(i===0)await keys(1,'Digit4')
         if(i===1)await keys(1,'KeyE')
         const sample=await page.evaluate(({n,ctrl})=>{
            const {g}=qa
            const boots=g.hero.userData.paddles.slice(2),arr=[],vec=g.p.clone()
            if(ctrl.includes('KeyZ')&&g.plugins.id!=='combat')throw Error('Crouch requires the combat stance')
            if(!ctrl.includes('KeyZ')&&g.plugins.id)throw Error('Walking study requires free movement')
            qa.clear();for(const key of ctrl)qa.push(key)
            for(let k=0;k<n;k++){
               qa.step()
               g.hero.updateMatrixWorld(true)
               const feet=boots.map(boot=>{
                  let patch=null
                  for(const z of [.0717677,-.2218397]){
                     vec.set(0,-.1195,z).applyMatrix4(boot.matrixWorld)
                     const y=g.space.ground(vec.x,vec.z,g.p.y+.34)
                     if(!patch||vec.y-y<patch.h-.00001)patch={z,x:vec.x,w:vec.z,h:vec.y-y}
                  }
                  return patch
               })
               arr.push({feet,x:g.p.x,y:g.p.y,z:g.p.z,speed:g.vel.length(),air:g.air})
            }
            return arr
         },{n,ctrl})
         survey.push({id,i,sample})
         await shot(id+'-'+['low','run','sprint','rest'][i])
      }
      await page.evaluate(()=>qa.clear())
      for(const [name,style,d,h] of [['office',0,2.52,1.252],['tourist',1,2.04,1.331],['runner',2,3.67,.917]]){
        const ok=await page.evaluate(([style,d,h])=>{
           const {g}=qa
           const a=g.city.people.crowd.filter(w=>w.style===style&&w.speed>.33&&Math.hypot(w.x-g.p.x,w.z-g.p.z)<50)
           a.sort((w,q)=>Math.hypot(w.x-g.p.x,w.z-g.p.z)-Math.hypot(q.x-g.p.x,q.z-g.p.z))
           for(const p of a){
              const a=p.yaw+.312
              const x=p.x+Math.sin(a)*d,z=p.z-Math.cos(a)*d
              if(g.sg.inside(x,z))continue
              g.camera.fov=34;g.camera.near=.079;g.camera.updateProjectionMatrix()
              g.camera.position.set(x,p.y+h+.121,z)
              g.camera.lookAt(p.x,p.y+h,p.z);g.camera.updateMatrixWorld(true)
              g.city.people.redraw()
              return true
           }
           return false
        },[style,d,h])
        if(ok)await shot(id+'-'+name)
      }
   }
   write(out+'/street-steps.json',JSON.stringify(survey))
   const slip=[]
   for(const {sample} of survey)for(let i=1;i<sample.length;i++)for(let j=0;j<2;j++){
      const p=sample[i],q=sample[i-1],a=p.feet[j],b=q.feet[j]
      if(p.air||q.air||Math.abs(a.h)>.002||Math.abs(b.h)>.002||a.z!==b.z||p.speed<.45)continue
      slip.push(Math.hypot(a.x-b.x,a.w-b.w)*1000)
   }
   slip.sort((a,b)=>a-b)
   console.log('Street stance',slip.length,slip[Math.floor(.5*slip.length)],slip[Math.floor(.95*slip.length)],slip.at(-1))
   assert.ok(slip.length>48)
   assert.ok(slip[Math.floor(.95*slip.length)]<.2,'foot contact movement P95')
 }
 if(mode==='cityBench'){
   const stats=[]
   for(const [name,x,z,yaw,pitch] of [['pagoda',-4193.05,-929.6,2.094,.026],['quay',-3074,-1295,1.84,.027]]){
     await visit(x,z,yaw,pitch,true)
     await keys(23)
     const timing=await page.evaluate(()=>{
       const {g}=qa,gl=g.renderer.getContext(),pixel=new Uint8Array(4)
       const frames=[]
       for(let i=0;i<48;i++){
          const start=performance.now()
          qa.step()
          const tick=performance.now()
          qa.render()
          const sent=performance.now()
          gl.finish()
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const done=performance.now()
          const crowd=g.scene.children.filter(m=>m.name.startsWith('Foot traffic')&&m.visible)
          const triangles=crowd.reduce((count,m)=>count+m.geometry.index.count*m.count/3,0)
          const count=crowd.reduce((count,m)=>count+m.count,0)
          if(i>=12)frames.push([tick-start,sent-start,done-start,triangles,count,g.renderer.info.render.triangles,g.renderer.info.render.calls])
       }
       frames.sort((a,b)=>a[2]-b[2])
       const at=q=>frames[Math.floor(q*(frames.length-1))].map(v=>Math.round(v*100)/100)
       const m=at(.5),extension=gl.getExtension('WEBGL_debug_renderer_info')
       return {gpu:extension?gl.getParameter(extension.UNMASKED_RENDERER_WEBGL):null,
          w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,frames:frames.length,p25:at(.25),median:m,p75:at(.75),p90:at(.9),hz:Math.round(1000/m[2])}
     })
     stats.push({name,...timing});console.log(name,timing);await shot(name)
   }
   write(out+'/timings.json',JSON.stringify(stats,null,2))
 }
 if(mode==='ferry'){
   await visit(-3052,-1267,1.631,-.14,true)
   await keys(12)
   const camera=async(x,y,z,tx,ty,tz,fov)=>page.evaluate(([x,y,z,tx,ty,tz,fov])=>{
     const {g}=qa
     const {vessels}=g.plugins.states.transit
     const v=vessels.find(v=>v.kind==='bumboat')
     if(!v)throw Error('No bumboat in the harbour observation')
     const {position:p,yaw}=v,c=Math.cos(yaw),s=Math.sin(yaw)
     const local=(x,y,z)=>g.p.clone().set(p.x+c*x-s*z,p.y+y,p.z+s*x+c*z)
     g.camera.position.copy(local(x,y,z));g.camera.lookAt(local(tx,ty,tz));g.camera.fov=fov
     g.camera.updateProjectionMatrix()
     g.camera.updateMatrixWorld(true)
     g.city.people.redraw()
     const crew=g.sg.voyagers.filter(w=>Math.hypot(w.x-p.x,w.z-p.z)<8).length
     return {kind:v.kind,position:p,yaw,crew}
   },[x,y,z,tx,ty,tz,fov])
   for(const [name,...view] of [
     ['ferry',7.25,3.07,-8.77,0,1.27,0,46],
     ['captain',2.99,1.82,-3.921,.9,1.432,-3.195,34],
     ['port',-3.539,1.681,-2.86,-1.232,1.269,-1.65,36],
     ['guests',3.199,1.577,-.853,.879,1.261,-.283,39],
     ['aboard',0,1.885,1.047,-.061,1.385,-1.109,56],
     ['view',.113,1.798,-2.337,.954,1.375,-3.182,62],
     ['stern',-.212,2.491,9.645,-.221,1.383,2.741,47]
   ]){
     const frame=await camera(...view)
     console.log(name,frame)
     assert.ok(frame.crew>=7,'Bumboat crew and guests are rendered')
     await shot(name)
   }
 }
 if(mode==='motors'){
   const waitDriverOffer=async boat=>{
     if(await page.evaluate(()=>qa.g.near()?.text.startsWith('驾驶')))return
     await keys(1,boat?'Digit0':'Digit8')
     await page.evaluate(()=>{
       const {g,input}=qa
       for(let frame=0;frame<200&&!g.near()?.text.startsWith('驾驶');frame++){
         const target=g.waypoint
         if(!target)break
         const yaw=Math.atan2(target.x-g.p.x,g.p.z-target.z)
         input.dx=Math.atan2(Math.sin(yaw-g.yaw),Math.cos(yaw-g.yaw))/(.0037*g.save.sensitivity)
         qa.push('KeyW');qa.step()
       }
       qa.clear();qa.render()
     })
   }
   for(const [kind,site] of [['car','ride-2'],['boat','boat-11']]){
     const boat=kind==='boat'
     await travelToSite(page,site)
     await keys(12)
     await waitDriverOffer(boat)
     await shot(kind+'-find')
     await keys(1,'KeyE')
     const plugin=boat?'boating':'driving'
     assert.equal(await page.evaluate(()=>qa.g.plugins.id),plugin,'enter '+kind)
     const follow=async()=>page.evaluate(()=>{
        const {g}=qa,{id,states}=g.plugins
        const cab=g.mount?.seat.parent
        return {p:g.p.toArray(),v:states[id]?.speed,yaw:states[id]?.yaw??g.face,
           lean:cab?.rotation.z,pitch:cab?.rotation.x,heave:cab?.position.y,stage:states.fishing.stage}
     })
     await keys(23)
     await shot(kind+'-seat')
     const samples=[]
     for(const [i,[count,...controls]] of [
        [35,'KeyW'],[42,'KeyW','ShiftLeft'],[19,'KeyW','KeyD'],[27,'KeyW','KeyA'],[7,'Space'],[51,'Space']
      ].entries()){
        await keys(count,...controls)
        samples.push(await follow())
        await shot(kind+'-'+['push','race','turn','recover','brake','stop'][i])
     }
     console.log(kind,JSON.stringify(samples))
     assert.equal(samples.at(-1).v,0)
     if(boat){
       await keys(28,'KeyJ')
       await shot('boat-cast')
       assert.ok(await page.evaluate(()=>qa.g.plugins.id==='fishing'))
       await keys(20)
       await shot('boat-line')
       await keys(1,'KeyE')
       await keys(4)
       assert.ok(await page.evaluate(()=>qa.g.plugins.id==='boating'))
     }
     await keys(1,'KeyE')
     await keys(20)
     assert.ok(await page.evaluate(()=>!qa.g.plugins.id))
     await shot(kind+'-exit')
     await waitDriverOffer(boat)
     await keys(1,'KeyE')
     assert.equal(await page.evaluate(()=>qa.g.plugins.id),plugin,'re-enter '+kind)
     await keys(24,'KeyS')
     if(!boat&&(await follow()).v>=0){
       await shot(kind+'-reverse-blocked')
       // A following vehicle may close the gap during the exit. Repeat
       // on a fresh kerb approach to preserve the signed-motion check.
       await travelToSite(page,site)
       await waitDriverOffer(boat)
       await keys(1,'KeyE')
       assert.equal(await page.evaluate(()=>qa.g.plugins.id),plugin)
       await keys(24,'KeyS')
     }
     await shot(kind+'-reverse')
     assert.ok((await follow()).v<0,'Reverse must move the '+kind+' backwards')
   }
 }
 if(mode==='market'){
    const c=Math.cos(.52328),s=Math.sin(.52328)
    const view=(id,u,v,x,z,pitch=0)=>[id,-4218+c*u-s*v,-945+s*u+c*v,.52328+Math.atan2(x-u,v-z),pitch,2.121]
    for(const [id,x,z,yaw,pitch,y] of [
       ['chinatown',-4193,-930,2.08,.082],['streetC',-4193.05,-929.6,2.094,.026,2.121],
       ['stall',-4181,-924,-.65,.102,2.14],['dine',-4199,-930.1,3.04,.006,2.129],
       view('food',24.39,4.219,21.15,7.351,-.134),
       view('buyer',29,.326,31.195,-1.71,-.097),view('fruit',36.81,.551,36.89,-3.28,-.163),
       view('host',22.166,2.966,22.28,5.063,-.15),view('tables',24.687,7.866,19.817,6.931,-.198),
       view('hat',26.415,-.576,24.773,-1.462,-.077),
       view('counter',49.91,-.336,47.56,1.681,-.11),
       view('porcelain',22.81,.307,20.572,-1.667,-.129)
    ]){
       await visit(x,z,yaw,pitch,true)
       await page.evaluate(([x,z,yaw,pitch,y])=>{
         const {g}=qa
         qa.go(x,y??g.p.y,z,yaw,pitch)
         qa.render()
       },[x,z,yaw,pitch,y])
       await shot(id)
    }
    const [,hx,hz,ha,hp]=view('cash',49.91,-.336,47.56,-1.67,-.09)
    await visit(hx,hz,ha,hp)
    await keys(1)
    await shot('order')
    const offer=await page.evaluate(()=>qa.g.near()?.text)
    assert.match(offer,/摊主/,'A market vendor is within reach')
    await keys(1,'KeyE')
    assert.match(await page.evaluate(()=>qa.g.notice),/摊/,'The vendor answers through the encounter plugin')
    await shot('vendor')
    // Exact healing and payment are exercised under the isolated market fixture.
    const meal=spawnSync(process.execPath,['test/sg-people-market.mjs'],{encoding:'utf8'})
    write(out+'/meal.txt',meal.stdout+meal.stderr)
    assert.equal(meal.status,0,meal.stderr)
    await page.evaluate(()=>{
       const {g}=qa
       const m=g.city.people.market
       return m.map(w=>[w.role,w.style,w.u,w.v,w.x,w.z,g.city.sg.inside(w.x,w.z)?.name])
    }).then(a=>write(out+'/poses.json',JSON.stringify(a,null,1)))
 }
 if(mode==='duel'){
    const {duel}=await import('./sports/duel.mjs')
    await duel(browser,out,width,height)
 }
 if(['hunt','all'].includes(mode)){
   await visit(-11967,-8759,.27,.056)
   await keys(1)
   await shot('landing')
   await keys(1,'KeyE');await shot('track')
   assert.equal(await page.evaluate(()=>qa.g.plugins.records.wildlife.trail),1)
   await keys(22,'KeyC');await shot('lens')
   await keys(24,'KeyK');await shot('zoom')
   await keys(1,'KeyK','KeyJ');await shot('shutter')
   await keys(15,'KeyK');await shot('captured')
   assert.ok(await page.evaluate(key=>{
      const {records,states}=qa.g.plugins
      const album=JSON.parse(localStorage.getItem(key))
      return records.wildlife.photo===1&&states.wildlife.animals[0].recorded&&!!album?.prints?.wild0?.src
   },saveKey('singapore','photography')))
   await keys(10,'KeyC')
   await keys(22,'Digit2','KeyZ')
   await shot('crouch')
   await keys(63,'KeyZ','KeyK')
   await shot('scope')
   // Re-frame the rendered torso through the scoped look input after crouching.
   const sight=await page.evaluate(()=>{
     const {g,input}=qa
     const {camera,plugins}=g
     const yaw=p=>Math.atan2(p.x,-p.z),pitch=p=>Math.atan2(p.y,Math.hypot(p.x,p.z))
     const xyz=({x,y,z})=>({x,y,z})
     const heading=()=>camera.getWorldDirection(g.p.clone())
     qa.push('ShiftLeft')
     for(let i=0;i<21;i++){
       const animal=plugins.states.wildlife.animals[0]
       const aim=g.p.clone().copy(animal.focus).sub(camera.position)
       const headingNow=heading(),turn=yaw(aim)-yaw(headingNow)
       const scale=.00265*.245*g.save.sensitivity
       input.dx=Math.atan2(Math.sin(turn),Math.cos(turn))/scale
       input.dy=(pitch(headingNow)-pitch(aim))/scale
       qa.step()
     }
     return plugins.query('targets.trace',{origin:xyz(camera.position),direction:xyz(heading()),range:94})
   })
   assert.match(sight?.id,/^wildlife:/)
   await shot('breath')
   await keys(1,'KeyZ','KeyK','ShiftLeft','KeyJ')
   await shot('tag')
   assert.ok(await page.evaluate(()=>qa.g.plugins.records.wildlife.tag===1&&qa.g.plugins.states.wildlife.animals[0].tagged))
   await keys(30);await shot('flee')
   await keys(96);await shot('follow')
   await visit(-3074,-1295,2.04,.016)
   await visit(-11967,-8759,.27,-.933,true)
   await keys(1,'KeyC')
   await shot('print')
   for(const [i,view] of [[0,'stag'],[1,'boar'],[2,'doe']]){
     await page.evaluate(i=>{
       const {g}=qa,a=g.plugins.states.wildlife.animals[i]
       if(!a.active)return
       const f=g.camera.position.clone().copy(a.focus),d=i===0?5.23:i===1?2.77:3.19
       const viewYaw=i===0?.27:a.yaw+Math.PI/2+(i===1?.36:.56)
       const x=a.position.x-Math.sin(viewYaw)*d,z=a.position.z+Math.cos(viewYaw)*d
       const h=g.sg.surface(x,z)
       qa.go(x,h,z,Math.atan2(f.x-x,z-f.z),0)
       g.camera.position.set(x,h+1.32,z)
       g.camera.fov=i===1?34:i===0?35:43;g.camera.updateProjectionMatrix()
       f.y+=i===0?.285:0
       g.camera.lookAt(f);g.camera.updateMatrixWorld(true)
       g.sky(g.t,g.camera,g.p)
     },i)
     await shot(view)
   }
 }
 if(['people','all'].includes(mode)){
    for(const [id,x,z,yaw,pitch] of [
       ['bedok',6703.3,-3347.3,2.81,-.083],['promenade',-3074,-1295,1.84,.027],
       ['orchard',-5889,-3207,1.97,.08],['chinatown',-4220,-941,-2.61,.013]]){
       await visit(x,z,yaw,pitch,true)
       await keys(45)
       await shot(id)
       if(id==='bedok'){
          const anglers=await page.evaluate(()=>qa.g.city.people.crowd.filter(p=>p.style===6).map(p=>[p.x,p.y,p.z,p.yaw]))
          console.log('anglers',anglers)
          for(const [i,[x,y,z,yaw]] of anglers.entries()){
             await page.evaluate(([x,y,z,a])=>{
                qa.go(x+Math.sin(a+.97)*3.7,y,z-Math.cos(a+.97)*3.7,a+.97+Math.PI,-.125)
             },[x,y,z,yaw])
             await shot('angler'+i)
          }
       }
    }
    for(const [kind,key,plugin] of [['moto','Digit6','cycling'],['bike','Digit7','cycling'],['tank','Digit9','tank']]){
       await visit(-3074,-1295,1.84,.02)
       await keys(1,key)
       await keys(1,'KeyE')
       await keys(38,'KeyW')
       const state=await page.evaluate(id=>({owner:qa.g.plugins.id,vehicle:qa.g.plugins.states[id]}),plugin)
       assert.equal(state.owner,plugin)
       if(plugin==='cycling')assert.equal(state.vehicle.kind,kind)
       await shot(kind)
    }
 }
 assert.equal(errors.length,0)
 assert.ok(shots.every(s=>!s.gl))
}finally{
 write(out+'/log.json',JSON.stringify({mode,shots,errors},null,2))
 await browser.close()
}
