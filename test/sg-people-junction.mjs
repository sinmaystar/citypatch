/* global streetCheck */
// Signalised pedestrian crossing QA. Capture at standing eye height and
// compare the moving crowd with the actual vehicles at every tick.
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
export async function signalFlow(page,shot,out,mode){
 const sites=[[ -5935.64,-3510.74,2.02,8.55,16,'Orchard'],[-3327.36,-2064.15,-2.50,8.55,0,'Bridge'],[-3479,-2144.5,-1.01,6.95,16,'Stamford']]
 const stats=[]
 for(const survey of sites){
   const record=await page.evaluate(([sx,sz,yaw,width,phase,name])=>{
      const {g,hud}=qa
      qa.clear()
      const ux=Math.cos(yaw),uz=Math.sin(yaw)
      const x=sx-ux*(width+3.62)+uz*3.682,z=sz-uz*(width+3.62)-ux*3.682
      g.t=32+14.83-phase
      g.arrive({x,z,y:g.sg.land(x,z)+.11,yaw:yaw+1.361,pitch:-.061,raw:true})
      g.sg.weather.set({hour:name==='Stamford'?19.485:11.165,mode:'clear',rate:0})
      g.city.graphics.update(true)
      hud.hidden=true
      const p=g.city.people
      const selected=p.crowd.filter(q=>q.path.f.signal)
      const active=selected.filter(w=>Math.hypot(w.path.f.signal.x-sx,w.path.f.signal.z-sz)<.31)
      const primary=active[0]?.path.f.signal||selected[0]?.path.f.signal
      window.streetCheck={selected,active,q:primary,prev:new Map(),frame:0,result:{
         bad:0,legs:0,late:0,touch:0,turns:0,post:0,collision:0,off:0,complete:0,waiting:0,right:0,
         total:0,mins:{car:20,pair:20,other:20,pole:20},samples:[],issues:[]}}
      return {name,primary:primary&&[primary.x,primary.z,primary.f.name,primary.phase],
          crowd:p.crowd.length,selected:selected.length,active:active.length,t:g.t,ground:g.p.toArray()}
   },survey)
   console.log(record)
   if(!record.primary)continue
   const {name}=record
   async function advance(n){
     return await page.evaluate(n=>{
        const {g}=qa
        const {selected,prev,result:r}=streetCheck
        const {abs,min,max,hypot,sign}=Math
        for(let j=0;j<n;j++){
           qa.step()
           streetCheck.frame++
           const cars=g.plugins.bodies(null,g.p.x,g.p.z,160).filter(a=>!['boat','plane'].includes(a.kind))
           for(const w of selected){
              if(w.occupancy<.3)continue
              const q=w.path.f.signal
              if(!q)continue
              const x=w.x-q.x,z=w.z-q.z,u=x*q.ux+z*q.uz,l=x*q.uz-z*q.ux
              const t=(g.t+q.phase)%32,old=prev.get(w)||{}
              const inside=abs(u)<q.width-.039
              function event(kind,more={}){
                 r[kind]++
                 if(r.issues.length<16)r.issues.push({i:streetCheck.frame,id:w.identity,kind,u,l,t,road:q.f.name,speed:w.speed,gate:w.signal?.allowed,...more})
              }
              r.total++
              if(inside&&!old.inside){
                 r.legs++;old.side=sign(u)
                 if(t<=16||t>=26.7)event('bad')
              }
              if(w.signal?.waiting)r.waiting++
              if(inside&&(t<16||t>30.42))event('late')
              if(!inside&&old.inside){
                 if(old.side===sign(u))event('turns')
                 else r.complete++
              }
              for(const a of cars){
                 const rx=Math.cos(a.yaw),rz=Math.sin(a.yaw)
                 if(abs(a.position.y-w.y)>1.57)continue
                 const dx=w.x-a.position.x,dz=w.z-a.position.z
                 if(abs(dx)>24||abs(dz)>24)continue
                 const s=abs(dx*rx+dz*rz)-a.width*.5,b=abs(dx*rz-dz*rx)-a.length*.5
                 const d=max(s,b)>0?hypot(max(0,s),max(0,b)):max(s,b)
                 r.mins.car=min(r.mins.car,d)
                 if(d<.222)event('collision',{car:a.kind,d})
              }
              for(const p of [q.primary,q.secondary]){
                 if(!p)continue
                 const d=hypot(w.x-p.x,w.z-p.z)
                 r.mins.pole=min(r.mins.pole,d)
                 if(d<.281)event('post')
              }
              for(const a of g.city.people.crowd){
                 if(a===w||a.occupancy<.23||abs(w.y-a.y)>.926)continue
                 const d=hypot(a.x-w.x,a.z-w.z)
                 if(a.path.f.signal)r.mins.pair=min(r.mins.pair,d)
                 r.mins.other=min(r.mins.other,d)
                 if(d<.377)event('touch',{other:a.identity,name:a.path.f.name,dyaw:a.yaw-w.yaw,along:(a.x-w.x)*q.ux+(a.z-w.z)*q.uz,lateral:(a.x-w.x)*q.uz-(a.z-w.z)*q.ux})
              }
              if(inside&&abs(l)>2.221)event('off')
              if(streetCheck.frame%16===0)r.samples.push([streetCheck.frame,w.identity,t,u,l,w.speed,!!w.signal?.waiting,w.y])
              prev.set(w,{inside,side:old.side})
           }
        }
     },n)
   }
   async function frame(view,u,l,from,lead,fov=57){
      await page.evaluate(([u,l,from,lead,fov])=>{
         const q=streetCheck.q
         const {g}=qa,c=g.camera
         const p=(u,l,h)=>{const x=q.x+u*q.ux+l*q.uz,z=q.z+u*q.uz-l*q.ux;return [x,g.sg.land(x,z)+h,z]}
         c.position.fromArray(p(u,l,from));c.lookAt(...p(...lead))
         c.fov=fov;c.near=.064;c.updateProjectionMatrix();c.updateMatrixWorld()
         g.hero.visible=false
      },[u,l,from,lead,fov])
      await shot(name+'-'+view)
   }
   const b=survey[3]
   await advance(11);await shot(name+'-approach')
   await frame('wait',-b-(name==='Stamford'?.09:2.5),name==='Stamford'?4.41:-3.41,1.68,[-b,.46,1.18],51)
   await advance(93)
   await frame('step',-b-(name==='Stamford'?.21:2.37),name==='Stamford'?3.618:-3.852,1.63,[-b,-.15,1.05],48)
   await advance(246)
   await frame('street',-b-.38,-1.871,1.658,[.21,.1,1.1],48)
   await frame('mid',-.61,-5.4,1.64,[-.16,.14,1.143],44)
   await advance(396)
   await frame('end',b+2.493,3.214,1.619,[b-.81,.2,1.206],48)
   await advance(612)
   await frame('cars',-b-1.389,1.271,1.665,[.4,-.812,1.13],53)
   await advance(1362)
   const r=await page.evaluate(()=>streetCheck.result)
   console.log(name,JSON.stringify({...r,samples:undefined,issues:r.issues.slice(0,1)}))
   stats.push({...record,...r})
 }
 write(out+'/signals.json',JSON.stringify(stats))
 if(mode.endsWith('Strict')){
   assert.equal(stats.length,sites.length)
   for(const r of stats){
      assert.ok(r.waiting>0&&r.complete>0)
      assert.ok(!r.collision&&!r.bad&&!r.off&&!r.touch&&!r.post&&!r.turns)
   }
 }
}
