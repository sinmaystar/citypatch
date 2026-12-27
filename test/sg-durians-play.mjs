// Real QA controls rather than isolated route probes. Alternate fixed
// positions are only used for visibility shots after completing a walk.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function duriansPlay(page,shot,out,mode){
 const hideHUD=async hidden=>{
   if(await page.locator('#hud').evaluate(canvas=>canvas.hidden)===hidden)return
   await page.keyboard.press('h')
   await page.evaluate(()=>qa.render())
 }
 const start=async(x,z,yaw=0,pitch=.032,suppress=true)=>{
   await hideHUD(suppress)
   return page.evaluate(([x,z,yaw,pitch])=>{
     x-=2921;z-=1610
     const {g,hud}=qa
     qa.clear()
     if(!g.arrive({x,z,yaw,pitch,raw:true}))throw Error('Cannot reach the Esplanade viewpoint')
     g.city.graphics.update(true)
     qa.advance(2)
     g.city.people.redraw()
     hud.until=0
     const here=()=>[g.p.x+2921,g.p.y-2,g.p.z+1610]
     const record=()=>{
       qa.step()
       const {p,camera,vel}=g
       const s=g.sg.ground(p.x,p.z,p.y+.465)-2
       const px=camera.position
       window.durRecorder.list.push([...here(),s,px.x+2921,px.y-2,px.z+1610,vel.x,vel.z,g.air?1:0])
     }
     window.durRecorder={list:[],press:(yaw,sprint=false)=>{
       qa.clear()
       g.yaw=yaw
       qa.push('KeyW')
       if(sprint)qa.push('ShiftLeft')
       g.strolling=false
     },next:count=>{
       for(let j=0;j<count;j++)record()
       return here().map(n=>+n.toFixed(4))
     },walk:(axis,target)=>{
       const index=axis==='x'?0:2,origin=here(),start=g.t
       const distance=Math.abs(target-origin[index]),direction=Math.sign(target-origin[index])
       const remaining=()=>direction*(target-here()[index])
       const limit=Math.ceil(60*(2+distance/2.2))
       let best=distance,stalled=0,owner=null,inputConflict=false
       for(let j=0;j<limit&&remaining()>.04;j++){
         record()
         owner??=g.plugins.id??null
         if(!qa.input.keys.has('KeyW'))inputConflict=true
         const left=remaining()
         if(left<best-.01){best=left;stalled=0}
         else if(++stalled>=90)break
       }
       const end=here(),elapsed=g.t-start
       return {origin,end,axis,target,elapsed,net:elapsed?Math.abs(end[index]-origin[index])/elapsed:0,
         remaining:remaining(),stalled,owner,inputConflict}
     }}
     return window.durRecorder.next(2)
   },[x,z,yaw,pitch])
 }
 const go=(yaw,sprint=false)=>page.evaluate(args=>window.durRecorder.press(...args),[yaw,sprint])
 const next=n=>page.evaluate(n=>window.durRecorder.next(n),n)
 const legs=[]
 const walkTo=async(name,axis,target,full)=>{
   const leg=await page.evaluate(([axis,target])=>window.durRecorder.walk(axis,target),[axis,target])
   legs.push({name,...leg})
   writeFileSync(out+'/legs.json',JSON.stringify(legs,null,2))
   console.log(name,leg)
   if(full||leg.remaining>.04)await shot(name)
   assert.ok(leg.remaining<=.04&&leg.stalled<90&&!leg.inputConflict&&!leg.owner,name+' did not reach '+axis+'='+target)
   return leg.end
 }
 const save=async key=>{
   const f=await page.evaluate(()=>window.durRecorder.list)
   writeFileSync(out+'/'+key+'.json',JSON.stringify(f))
   let walk=0,pop=0,step=0,fly=0,top=0,at
   const dist=(a,b,k)=>Math.hypot(a[k]-b[k],a[k+1]-b[k+1],a[k+2]-b[k+2])
   for(let i=1;i<f.length;i++){
      const a=f[i-1],b=f[i]
      walk+=dist(a,b,0);step=Math.max(step,Math.abs(a[1]-b[1]))
      const jump=dist(a,b,4)
      if(jump>pop){pop=jump;at={i,a:a.slice(0,3)}}
      fly=Math.max(fly,b[1]-b[3]);top=Math.max(top,b[1])
   }
   console.log(key,f.length,'steps',JSON.stringify({walk,step,pop,at,fly,top}).replace(/(\.\d{3})\d+/g,'$1'))
   return {f,walk,step,pop,fly,top}
 }
 if(mode==='duriansRoute'||mode==='duriansQuick'){
   const full=mode!=='duriansQuick'
   console.log('start',await start(29.028,45.61,0,-.121,!full))
   if(full)await shot('arrival')
   await hideHUD(true)
   await go(0)
   let p
   for(const [name,z] of [['court',28.1],['hall',12.1],['arch',6.7],['first',.46],['half',-7],['final',-18.82],['roof',-45.5]]){
     p=await walkTo(name,'z',z,full)
   }
   assert(p[1]>13&&p[2]<-41,'stopped before the top landing '+p)
   await page.evaluate(()=>{qa.clear();qa.g.yaw=Math.PI;qa.g.pitch=-.219;qa.advance(36)})
   if(full)await shot('reverse')
   await go(Math.PI)
   for(const [name,z] of [['entry',-39],['view',-27],['steps',-7],['court2',17],['return',42]]){
     p=await walkTo(name,'z',z,full)
   }
   const path=await save('stairs')
   assert(p[2]>39&&p[1]<.2)
   assert(path.top<13.16)
   console.log('stage',await start(28.56,36.94,Math.PI,-.132))
   await go(Math.PI)
   for(const [name,z] of [['climb',47],['aisle',59],['pit',75]]){
     await walkTo(name,'z',z,full)
   }
   await page.evaluate(()=>{qa.clear();qa.advance(19)})
   await go(-Math.PI*.5);await walkTo('west-aisle','x',16.51,false)
   await page.evaluate(()=>{qa.clear();qa.advance(19)})
   await go(Math.PI);await walkTo('apron','z',83,full)
   await page.evaluate(()=>{qa.clear();qa.advance(19)})
   await go(Math.PI*.5);p=await walkTo('stage-deck','x',28.56,false)
   await page.evaluate(()=>{qa.clear();qa.g.yaw=0;qa.advance(30)})
   if(full)await shot('theatre')
   console.log('deck',p)
   await save('stage')
   assert(p[1]>.914&&p[2]>81)
 }
 if(mode==='duriansMovie'||mode==='duriansDoors'){
   const garden=mode==='duriansMovie',target=garden?-42:-12
   console.log('entry',await start(29.028,garden?-2.733:4.771,0,-.175))
   await go(0)
   if(garden){
      const up=await walkTo('second-landing','z',-26.1,false)
      assert(up[1]>8.1,'did not climb to the second landing '+up)
      await page.evaluate(()=>{window.durRecorder.list.length=0})
   }
   let p
   for(let i=0;i<140;i++){
     p=await next(2)
     await shot('walk'+String(i).padStart(3,'0'))
     if(p[2]<=target)break
   }
   const summary=await save('motion')
   assert(p[2]<=target&&summary.walk>16,'the camera did not reach the end of the path '+p)
   if(garden)assert(summary.top>13,'the camera did not reach the garden')
 }
 if(mode==='duriansShow'||mode==='duriansStage'||mode==='duriansStreet'||mode==='duriansTour'||mode==='duriansWater'||mode==='duriansGate'){
   const camera=async(x,y,z,yaw,pitch,hide=true,fov=58)=>{
     await hideHUD(hide)
     return page.evaluate(([x,y,z,yaw,pitch,hide,fov])=>{
       qa.clear()
       const {g}=qa
       if(!qa.go(x-2921,y+2,z-1610,yaw,pitch))throw Error('Cannot reach the Esplanade viewpoint')
       qa.advance(6)
       g.city.graphics.update(true)
       if(hide!==g.plugins.states.photography.active){
         qa.push('KeyC');qa.advance(1);qa.stop('KeyC')
       }
       if(hide){g.camera.fov=fov;g.camera.updateProjectionMatrix()}
       g.city.people.redraw()
       return {p:g.p.toArray(),camera:g.camera.position.toArray(),near:g.near()?.text,
         who:g.city.people.venues.length,setting:g.plugins.states.spectacles.cue}
     },[x,y,z,yaw,pitch,hide,fov])
   }
   const press=(code,n=1)=>page.evaluate(([key,n])=>{
      qa.clear()
      if(key)qa.push(key)
      qa.advance(n)
      qa.clear()
   },[code,n])
   if(mode==='duriansWater'||mode==='duriansGate'){
     await start(-105.33,-48.613,2.061,.083,true)
     await page.evaluate(()=>qa.g.sg.weather.set({hour:19.511,mode:'clear',rate:0}))
     if(mode==='duriansWater'){
       await camera(-101.421,.109,-52.161,1.792,-.063,true,48)
       await next(45)
       await page.evaluate(()=>{window.durRecorder.list.length=0})
       for(let j=0;j<92;j++){
          await next(2)
          await shot('spray'+String(j).padStart(3,'0'))
       }
       await save('spray')
     }else {
       for(const [id,x,z,a,p,f] of [['front',-108.67,-49.711,1.984,.193,65],
         ['sign',-96.12,-43.631,2.048,.113,62],['garden',-113.034,-43.141,1.661,.083,51],
         ['water',-102.123,-53.64,1.877,.047,52],['pond',-98.407,-69.231,-.15,.115,54],
         ['skylight',-105.27,-86.229,2.468,.064,58]]){
          await camera(x,.109,z,a,p,true,f)
          await shot(id)
       }
     }
     return
   }
   if(mode==='duriansStreet'||mode==='duriansTour'){
     await start(30.625,26.62,0,-.125,true)
     const G=.125,collection=mode==='duriansStreet'?[
       ['clear',11.58,[['court',30.551,.12,24.862,-.025,.157,63],['west',24.679,.12,17.579,-1.331,.011,61],['wait',20.458,.12,17.69,-1.066,.023,61],
        ['kopi',17.423,G,13.712,-1.608,-.09,55],['coffee',15.024,G,13.139,-1.854,-.082,56],['bar',42.354,G,15.573,1.439,-.048,61],
        ['drink',44.028,G,15.935,1.194,-.056,57],['tables',26.661,.12,11.533,-2.636,-.09,61],
        ['lobby',31.242,G,2.831,.042,.149,62],['inside',18.892,G,-8.371,1.623,.179,58],
        ['kiosk',-47.556,G,-28.913,-2.257,.009,57],['exhibit',-16.811,G,-11.741,1.596,.093,62]]],
       ['clear',20.47,[['evening',29.426,.12,23.193,.019,.121,62],['alfresco',26.079,.12,17.971,-1.037,.018,52],['night',17.411,G,14.187,-1.55,-.069,57],['sign',36.562,.12,15.666,1.43,.125,58],['tacos',42.663,G,15.373,1.412,-.092,54]]]
     ]:[
       ['clear',13.859,[['entry',-99.612,.127,-44.866,1.892,.173,59],['front',-84,.12,-41.458,1.983,.093,49],
           ['annexe',83.572,.099,63.651,.193,.162,57],['shore',-33.344,.078,64.143,1.189,.066,56],
           ['skyline',-24.194,13.085,54.974,-2.886,.131,58],['tour',-5.187,13.085,18.232,-2.132,.123,54],
           ['tents',116.921,.132,23.136,.019,.015,55],['east',112.19,.099,62.384,1.046,.271,53],
           ['bistro',-21.221,.078,63.316,-.45,.012,59],['studio',81.965,.099,57.466,.219,.111,50]]],
       ['clear',19.853,[['tents20',116.725,.132,28.832,.136,.053,61],['dining20',118.189,.132,17.037,-1.86,-.035,64],
           ['east20',109.128,.099,67.552,.891,.198,52],['lobby20',124.638,.142,51.981,1.465,.157,52],
           ['studio20',86.545,.099,63.582,-.113,.111,47],['bistro20',-17.443,.078,63.756,-1.078,.039,62]]]
     ]
     for(const [mode,hour,shots] of collection){
        await page.evaluate(([mode,hour])=>qa.g.sg.weather.set({hour,mode,rate:0}),[mode,hour])
        for(const [name,x,y,z,yaw,pitch,fov] of shots){
           const u=await camera(x,y,z,yaw,pitch,true,fov)
           console.log(name,u.who,u.p)
           await shot(name)
        }
     }
     return
   }
   await start(29.028,45.61,Math.PI,.076,false)
   await page.evaluate(()=>qa.g.sg.weather.set({hour:20.04,mode:'clear',rate:0}))
   const intro=await camera(32.94,2.965,58.101,-2.959,-.053,false)
   console.log(intro)
   await shot('intro')
   assert.match(intro.near??'',/调光台/)
   await press('KeyE');await press(null,48)
   assert.equal(await page.evaluate(()=>qa.g.plugins.states.spectacles.cue),1)
   await shot('tide')
   await press('KeyC',17)
   await shot('before')
   await press('KeyJ')
   const print=await page.evaluate(()=>{
      const {g}=qa
      const id='esplanade-stage'
      const photo=g.plugins.states.photography
      const {landmarks}=g.plugins.query('photography.record')
      return {intro:photo.subject,caption:photo.caption,score:landmarks[id]?.score,src:landmarks[id]?.src}
   })
   const {src,...meta}=print
   console.log('Photo',meta)
   if(src)writeFileSync(out+'/print.jpg',Buffer.from(src.split(',')[1],'base64'))
   await press('KeyC')
   await press('KeyE')
   await press(null,49)
   assert.equal(await page.evaluate(()=>qa.g.plugins.states.spectacles.cue),2)
   await shot('sunset')
   await press('KeyE')
   await press(null,51)
   assert.equal(await page.evaluate(()=>qa.g.plugins.states.spectacles.cue),3)
   await shot('lavender')
   if(mode==='duriansStage'){
     await camera(27.715,.112,75.164,Math.PI-.11,.125,true,36)
     await next(45)
     await page.evaluate(()=>{window.durRecorder.list.length=0})
     for(let i=0;i<92;i++){
       await next(2)
       await shot('stage'+String(i).padStart(3,'0'))
     }
   }else{
     for(const [id,x,y,z,a,p,f] of [['pit',28.562,.112,70.43,Math.PI,.109,53],
       ['singer',27.412,.112,77.071,2.911,.127,21],['desk',32.726,2.965,57.721,-2.998,-.279,65],
       ['rows',37.61,1.782,64.376,-2.695,.007,48],['music',28.621,.939,84.777,.073,.021,72],
       ['side',35.473,.112,75.73,-2.399,.183,53]]){
       await camera(x,y,z,a,p,true,f)
       await shot(id)
     }
   }
   await camera(32.94,2.965,58.101,-2.959,-.053,false)
   await press('KeyE');await press(null,53)
   assert.equal(await page.evaluate(()=>qa.g.plugins.states.spectacles.cue),0)
   assert(print.score>25)
 }
}
