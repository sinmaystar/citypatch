/* global _route */
import {service} from '../cities/singapore/layers/pagoda-workshop.js'
import {M} from '../cities/singapore/places/heritage/market-plan.js'
import {writeFileSync as write,mkdirSync} from 'node:fs'
const {abs,max,min,cos,sin,PI,hypot}=Math
const check=(ok,reason)=>{if(!ok)throw Error(reason)}
export async function marketTrial(p,dir,mode,name,count){
 const mobile=mode.includes('Phone')
 const walking=mode.includes('Walk')
 if(walking)return walkTrial(p,dir,mode,name,count)
 const night=/night/i.test(name)
 const id=(name.match(/gift|bar|press|seat/i)?.[0]||'seat').toLowerCase()
 const site=service.find(s=>s.id===id)
 const [x,y,z]=M(site.x,site.id==='seat'?-.032:.004,site.z)
 await p.evaluate(({x,y,z,yaw,night})=>{
    const {g}=qa
    qa.clear()
    qa.hud.hidden=false
    g.arrive({x,y,z,yaw,pitch:-.143,raw:true,casual:true})
    g.sg.weather.set({hour:night?20.467:14.621,rate:0,mode:'clear'})
    g.sg.weather.update(g.t,g.p)
    g.city.graphics.update(true)
    g.save.firstPerson=false;g.casual=true
    for(let i=0;i<26;i++)qa.step()
    g.city.graphics.update(true)
    qa.render()
 },{x,y,z,yaw:site.yaw+M.angle,night})

 const at=await p.evaluate(()=>qa.g.p.toArray())
 const steps=[],log=[]
 const key=async bind=>{
    if(mobile)await p.tap('[data-bind="'+bind+'"]',{timeout:3500})
    else await p.evaluate(k=>qa.input.taps.add(k),bind)
 }
 const shot=async(label,n=1)=>{
    const state=await p.evaluate(({n,mobile,label})=>{
       qa.advance(n)
       const {g}=qa,v=g.plugins.states['print-shop']
       const {width,height}=g.renderer.domElement
       let image
       if(label&&!mobile){
          const canvas=document.createElement('canvas')
          canvas.width=width;canvas.height=height
          const c=canvas.getContext('2d')
          c.drawImage(g.renderer.domElement,0,0)
          c.drawImage(qa.hud.canvas,0,0,width,height)
          image=canvas.toDataURL('image/png').split(',')[1]
       }
       return {
          touch:g.touch,image,at:g.p.toArray(),dir:g.yaw,prompt:g.near()?.text,t:g.t,
          id:v?.id,index:v?.index,stage:v?.stage,tea:v?.tea,choice:v?.choice,band:v?.band,
          volume:v?.volume,album:v?.album,score:v?.score,prize:v?.prize,save:g.plugins.records['print-shop'],
          camera:g.camera.position.toArray(),visible:g.hero.visible,doors:g.sg.pagodaHouse.doors.map(d=>d.open),
          calls:g.renderer.info.render.calls,tri:g.renderer.info.render.triangles,
          gl:g.renderer.getContext().getError(),coins:g.save.coins
       }
    },{n,mobile,label})
    const {image,...entry}=state
    const tag=String(steps.length).padStart(2,'0')
    if(label){
       const file=dir+name+'-'+tag+'-'+label+'.png'
       if(mobile)await p.screenshot({path:file})
       else write(file,Buffer.from(image,'base64'))
       steps.push(label)
    }
    check(state.gl===0,'GL error '+state.gl)
    log.push({label,tag,...entry})
    return state
 }
 const act=async(k,label,n)=>{await key(k);return shot(label,n)}
 const a=await shot('arrival')
 console.log([id,a.prompt,a.at,a.touch])
 check(a.prompt?.includes('花间茶集'),'No interaction '+JSON.stringify(a))
 check(!!a.touch===mobile,'Touch state')
 let q=await act('KeyE','start',53)
 check(q.id===id,'Wrong service '+JSON.stringify(q))
 if(id==='seat'){
    q=await act('KeyF','change',26)
    q=await act('Space','taste',41)
    check(q.stage==='sip','Could not taste tea')
    await shot('sip',28)
    q=await shot('rest',74)
    check(q.stage==='linger','Could not settle after tasting')
    await p.evaluate(()=>{
       const {g}=qa
       qa.look(-Math.PI/2+.53738-g.yaw,g.pitch+.639)
    })
    await shot('album',54)
 }else{
    if(/right|alt|flip/i.test(name))q=await act('KeyF','variant',16)
    if(/flip/i.test(name))q=await act('KeyF','last',14)
    const idx=q.index
    if(id==='gift'){
       q=await act('Space','order',31)
       const items=[[0,2,1],[1,0,2],[2,1,0]][idx]
       for(const [i,item] of items.entries()){
          const slot=i===2?'band':'choice'
          let n=0
          while(item!==q[slot]&&n++<3)q=await act('KeyF','choose'+i+n,11)
          check(q[slot]===item,'Choice '+i)
          if(i<2){
             q=await act('Space','place'+i,18)
             q=await shot('fill'+i,19)
          }else{
             q=await act('Space','fold',16)
             q=await shot('tie',31)
             q=await shot('done',65)
          }
       }
    }else if(id==='press'){
       q=await act('Space','x',17)
       const ticksX=Math.round(30*PI/(2.467+.213*idx)),ticksZ=Math.round(30*PI/(2.024+.163*idx))
       await shot('alignX',ticksX-16)
       q=await act('Space','z',11)
       await shot('alignZ',ticksZ-10)
       q=await act('Space','before',13)
       await shot('contact',17)
       await shot('release',22)
       q=await shot('done',51)
    }else if(id==='bar'){
       q=await act('Space','tea',34)
       const heat=[.54,.62,.42][idx]
       await shot('ready',Math.round(heat*60/.324)-34)
       q=await act('Space','settling',13)
       q=await shot('ratio',19)
       check(q.stage==='second','First pour did not settle')
       const tea=q.volume
       await act('Space','fill',31)
       await shot('blend',Math.max(0,Math.round((.914-tea)*60/.268)-31))
       q=await act('Space','stop',15)
       await shot('lid',17)
       await shot('pull',41)
       q=await shot('done',43)
    }
    check(q.stage==='done'&&q.score>=92,'Score '+JSON.stringify(q))
    const tryAgain=await act('Space','repeat',18)
    check(tryAgain.stage==='pick'&&tryAgain.index===(idx+1)%3,'Restart')
    await act('Space',null,19)
    q=await act('KeyR','reset',18)
    check(q.stage==='pick'&&!q.volume&&!q.tea.some(i=>i!==-1),'Reset')
 }
 const exit=await act('KeyE','exit',9)
 check(!exit.id&&exit.visible&&hypot(...at.map((v,i)=>v-exit.at[i]))<.21,'Restore '+JSON.stringify(exit))
 console.log(name,JSON.stringify([steps.length,exit.save,exit.gl,exit.coins]))
 return {name,log,gl:exit.gl}
}

// Drive the real look and walk/stroll inputs. No ghost movement or
// camera-position overrides during the 45 second test.
async function walkTrial(page,dir,mode,name,count){
 const mobile=mode.includes('Phone')
 const start=[-17.734,-3.894],night=name.includes('night')
 const path=[
   [-4.351,-4.173],[2.895,-3.904],[2.957,2.602,1],[2.689,5.019,1,27],
   [1.308,3.811,1],[-4.64,3.782],[-5.435,9.532],
   [3.513,9.611],[4.534,10.14,1,22],[-4.714,9.593],[-4.758,-3.856],
   [13.182,-4.183],[13.412,3.364],[15.891,5.647],[15.892,6.63,1],[15.834,8.264,1,27],
   [15.874,6.11,1],[13.672,3.684],[13.119,-3.946],[-6.157,-4.119]
 ]
 const through=name.toLowerCase().includes('inside')
 // At the first counter, follow the arrow on the first carrying pier.
 // This path visits all three service points from inside the same room,
 // without returning to either street or selecting an atlas destination.
 if(through)path.splice(4,path.length-4,
    [3.37,4.693,1],[4.527,4.718,1],[5.085,5.091,1],[5.126,6.059,1],[5.128,7.341,1],
    [4.702,9.14,1],[4.52,10.147,1,31],[6.172,10.221,1],[6.447,10.851,1],[7.156,11.116,1],
    [9.174,11.132,1],[10.724,10.978,1],[11.114,10.434,1],[11.176,7.914,1],
    [12.713,7.797,1],[15.337,7.763,1],[15.787,8.318,1,28],
    [15.893,6.232,1],[15.877,5.367,1],[13.375,3.381],[13.193,-3.879],[-5.316,-4.055])
 const [X,Y,Z]=M(0,0,0)
 await page.evaluate(({X,Y,Z,angle,start,path,mobile,night})=>{
   const c=Math.cos(angle),s=Math.sin(angle)
   const world=([u,v])=>[X+u*c-v*s,Z+u*s+v*c]
   const local=({x,z})=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
   const [x,z]=world(start)
   const {g}=qa;qa.clear();qa.hud.hidden=false
   g.arrive({x,y:Y,z,yaw:angle+Math.PI/2,pitch:-.092,raw:true})
   g.sg.weather.set({hour:night?20.488:13.29,rate:0,mode:'clear'})
   g.sg.weather.update(g.t,g.p)
   g.city.graphics.update(true)
   g.strolling=false;g.casual=true;g.save.firstPerson=false
   qa.advance(33)
   g.city.graphics.update(true)
   const canvas=document.createElement('canvas')
   canvas.width=mobile?392:innerWidth;canvas.height=mobile?852:innerHeight
   const ctx=canvas.getContext('2d',{alpha:false})
   window._route={path,mobile,start,local,world,c,s,ctx,canvas,angle,
      n:0,hold:0,wait:0,log:[],hits:[],length:0,maxMotion:0,maxCam:0,block:0,
      waiting:0,minFocus:20,near:new Set(),issues:[],frame:0,doors:[0,0,0,0],
      mins:[null,null,null,null],bestGap:20}
 },{X,Y,Z,angle:M.angle,start,path,mobile,night})
 if(count){
    mkdirSync(dir+name,{recursive:true})
    mkdirSync(dir+'threshold',{recursive:true})
 }
 const frames=2700
 const stride=count?Math.max(1,Math.round(60/count)):60
 let summary
 for(let offset=0;offset<frames;offset+=90){
   const {jpegs,...part}=await page.evaluate(({offset,count,stride})=>{
      const r=_route,{local,world,angle,ctx,canvas,path,mobile}=r
      const {g,input}=qa
      const jpegs=[]
      const {sin,cos,atan2,hypot,max,min,abs,PI}=Math
      const delta=(a,b)=>atan2(sin(a-b),cos(a-b))
      const clip=(x,a,b)=>max(a,min(b,x))
      for(let i=offset;i<offset+90;i++){
         const prev=g.p.clone(),cam=g.camera.position.clone()
         const [u,v]=local(g.p),target=path[r.n],slow=!!target?.[2]
         let pressing=false
         const [x,z]=target||[-4,3],dx=x-u,dz=z-v,d=hypot(dx,dz)
         const rotation=target?angle+atan2(dx,-dz):angle+2.11
         const yaw=delta(rotation,g.yaw)
         const aim=target?(r.n===12?-.184:-.092):.163
         const speed=hypot(g.vel.x,g.vel.z)
         const distance=slow?.119:.322
         let finish=false
         if(r.wait>0)r.wait--
         else if(target&&d<distance){
            finish=true
            r.n++;r.wait=target[3]||0;r.hits.push([i,r.n,u,v,d]);r.waiting=0
         }else if(target&&abs(yaw)<.48)pressing=true
         // Bound the angular delta before sending it to the shared look handler.
         if(!r.wait&&!finish)qa.look(clip(yaw*.169,-.079,.079),clip((g.pitch-aim)*.065,-.019,.019))
         if(slow!==Boolean(g.strolling))input.taps.add('KeyT')
         if(mobile)input.mz=pressing?1:0
         else if(pressing)input.keys.add('KeyW');else input.keys.delete('KeyW')
         qa.step()
         const step=g.p.distanceTo(prev),move=cam.distanceTo(g.camera.position)
         r.length+=step;r.maxMotion=max(r.maxMotion,step);r.maxCam=max(r.maxCam,move)
         const focus=g.p.distanceTo(g.camera.position);r.minFocus=min(r.minFocus,focus)
         if(pressing&&step<.0035)r.waiting++
         else r.waiting=0
         r.block=max(r.block,r.waiting)
         if(r.waiting===36||move>.82||step>.18||g.swim||g.plugins.current){
            const pos=[i,r.n,u,v,yaw,step,focus,move]
            if(r.issues.length<72)r.issues.push(pos)
         }
         const prompt=g.near()?.text
         if(prompt)r.near.add(prompt)
         const detail=count&&i>=1210&&i<1330
         if(i%stride===0||detail){
            qa.render()
            const q=g.sg.pagodaHouse
            q.doors.forEach((door,j)=>{
              const [a,,b]=door.at(door.c,0)
              const dist=hypot(a-u,b-v)
              if(!r.mins[j]||r.mins[j][0]>dist)r.mins[j]=[dist,door.open,i]
            })
            let gap=100
            for(const w of g.city.people.market)gap=min(gap,hypot(w.x-g.p.x,w.z-g.p.z))
            r.bestGap=min(r.bestGap,gap)
            r.log.push([i,r.n,+u.toFixed(3),+v.toFixed(3),g.p.y,+yaw.toFixed(3),+speed.toFixed(3),
               +focus.toFixed(3),+move.toFixed(4),+gap.toFixed(3),
               ...q.doors.map(d=>+d.open.toFixed(3)),g.renderer.info.render.calls,g.renderer.info.render.triangles])
            if(count){
               ctx.drawImage(g.renderer.domElement,0,0,canvas.width,canvas.height)
               ctx.drawImage(qa.hud.canvas,0,0,canvas.width,canvas.height)
               const data=canvas.toDataURL('image/jpeg',.917).split(',')[1]
               if(i%stride===0)jpegs.push([r.frame++,data])
               if(detail)jpegs.push([-1-(i-1210),data])
            }
         }
      }
      const gl=g.renderer.getContext().getError()
      return {jpegs,gl,n:r.n,frame:r.frame,at:local(g.p),elapsed:offset+90,
        ...(offset+90===2700?{...r,ctx:undefined,canvas:undefined,local:undefined,world:undefined,near:[...r.near]}:{})}
   },{offset,count,stride})
   for(const [idx,jpg] of jpegs)write(dir+(idx<0?'threshold':name)+'/frame'+String(idx<0?-idx-1:idx).padStart(4,'0')+'.jpg',Buffer.from(jpg,'base64'))
   if(part.gl)throw Error('GL '+part.gl)
   if(offset%450===0||offset===2610)console.log('walk',part.elapsed,part.n,part.at,part.frame)
   if(mobile&&count&&offset%450===0)await page.screenshot({path:dir+name+'-'+String(offset).padStart(4,'0')+'.png'})
   summary=part
 }
 const {log,...info}=summary
 console.log(JSON.stringify(info))
 check(summary.n===path.length&&summary.block<10&&summary.issues.length===0,'Could not traverse the cafe')
 check(summary.mins.slice(0,through?2:4).every(q=>q[1]>.987),'Door clearance')
 for(const s of service)if(!through||s.id!=='seat'){
    check(summary.near.some(q=>q.includes('花间茶集')&&q.includes(s.sign)),'Missing activity '+s.id)
 }
 return {name,stride,...summary}
}

