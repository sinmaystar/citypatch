import {gameURL} from './game-url.mjs'
// Check both the water and the floors directly below it. No position writes
// between arrival, swimming the length, getting out and the return trip.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pools} from '../cities/singapore/activities/swim/pool-sites.js'
const [tag='lengths',width='1248',names='Raffles,SkyPark',count='9']=process.argv.slice(2)
const dir='test/output/diving/sg-swim-'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch(),page=await browser.newPage({viewport:{width:+width,height:Math.round(width*9/16)}})
const errors=[],summary=[]
page.on('pageerror',e=>errors.push(e.stack?.slice(0,600)))
page.on('console',m=>{if((m.type()==='error'||/GL_INVALID/.test(m.text()))&&!/favicon/.test(m.text()))errors.push(m.text().slice(0,1600))})
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:92000})
 await page.evaluate(()=>qa.manual());await page.click('#city');await page.keyboard.press('h')
 for(const q of pools)if(names.split(',').includes(q.id)){
 const hotel=q.id==='Raffles'
 const p=(x,b)=>q.point(x,b+(hotel?0:q.edge(x)))
 const entry=hotel?{x:-3067.213,y:2.568,z:-2192.881}:p(-4,12.021)
 const path=hotel?[[p(-5.164,10.044),0],[p(-5.16,9.404),0],[p(-2.963,9.417),1],[p(0,9.451),1],[p(0,8.951),1,'start'],[p(0,1),1,'stroke'],[p(0,-9.46),1,'finish'],[p(0,-13.241),0],[p(0,-9.191),1],[p(0,9.374),1],[p(2.5,8.731),1],[p(5.164,9.477),0],[p(5.164,15.247),0,'return']]:
 [[p(-4,7.511),1],[p(-4,1.061),1,'edge'],[p(-4,5.391),1],[p(-32.5,5.391),1],[p(-63.5,5.391),1],[p(-94.751,5.391),1,'start'],
 ...[-85,-61,-32,-10,0,24,44].map(u=>[p(u,5.391),1,u===0?'stroke':'']),
 [p(55.073,5.391),1,'finish'],[p(44,5.391),1],[p(44,11.745),0,'out']]
 const {photos,crossings,...r}=await page.evaluate(({site,hotel,yaw,entry,path,count})=>{
   const {g,push,stop,step,advance,render}=qa,photos={},trace=[],issues=[]
   let tick=0,pop=0,jump
   const fmt=p=>p.toArray().map(n=>+n.toFixed(3))
   const crossings=[]
   function capture(key){
     if(key.startsWith('stroke')){
       const {material:{uniforms:u},position}=g.scene.getObjectByName(site+' • surface')
       const points=['left-forearm','right-forearm','left-foot','right-foot'].map((name,i)=>{
         const offset=g.p.clone().set(0,i<2?-.391:-.058,i<2?0:-.186)
         const point=g.hero.userData.anchor(name,offset)
         return Math.round((point.y-position.y)*1000)
       })
       const live=u.impulses.value.map((v,i)=>[u.sgTime.value-v.z,v.w,u.drift.value[i].z]).filter(v=>v[0]>=0&&v[0]<1.93)
       crossings.push({time:g.t,points,live})
     }
     render();photos[key]=g.renderer.domElement.toDataURL('image/jpeg',.961).split(',')[1]}
   function tap(k){push(k);step();stop(k);step()}
   qa.clear()
   qa.go(entry.x,entry.y,entry.z,yaw,-.176)
   g.sg.weather.set({hour:13.1,rate:0,mode:'clear'});advance(35)
   capture('arrival')
   if(hotel){tap('KeyE');advance(160);if(Math.abs(g.p.y-14.062)>.051)issues.push('lift up')}
   capture('deck')
   let seq=0
   for(const [t,wet,id] of path){
     let idle=0,d=1e4
     if(id==='stroke'||g.plugins.states.swimming.active)push('ShiftLeft')
     for(let i=0;i<2500;i++){
       const {x,z}=g.p,cam=g.camera.position.clone()
       const toward=Math.atan2(t.x-x,z-t.z)
       const a=Math.atan2(Math.sin(toward-g.yaw),Math.cos(toward-g.yaw))
       qa.look(Math.sign(a)*Math.min(.042,Math.abs(a)),0)
       if(Math.abs(a)>.392)stop('KeyW');else push('KeyW')
       step();tick++
       const pull=cam.distanceTo(g.camera.position)
       if(pull>pop){pop=pull;jump={tick,foot:fmt(g.p),from:fmt(cam),to:fmt(g.camera.position)}}
       const dist=Math.hypot(g.p.x-t.x,g.p.z-t.z)
       if(dist<(g.swim?.273:.228))break
       if(id==='stroke'&&i>=48&&seq<count)capture('stroke'+String(seq++).padStart(3,'0'))
       idle=dist<d-.003?0:idle+1;d=dist
       if(idle>104||i===2499){
         const {x,y,z}=g.p
         const hits=g.sg.walls.get(Math.floor(x/64)+4096*Math.floor(z/64)).filter(f=>x>=f.left-.51&&x<=f.right+.51&&z>=f.top-.51&&z<=f.bottom+.51&&g.sg.base(f)+f.bot<y+1.8&&g.sg.base(f)+f.h>y+.41)
         issues.push(['blocked',t,hits.slice(0,7).map(f=>[f.name,f.bot,f.h,(f.left+f.right)*.5,(f.bottom+f.top)*.5])])
         break
       }
     }
     stop('KeyW');stop('ShiftLeft')
     advance(28)
     trace.push([id,...fmt(g.p),g.swim,g.near()?.text,g.plugins.states.swimming.remaining])
     capture(id||'mark'+trace.length)
     if(g.swim!==!!wet)issues.push('swim @'+trace.length)
     if(id==='start'){
       tap('KeyZ')
       if(g.plugins.states.diving.active)issues.push('marine mode')
       tap('KeyE')
       if(!g.plugins.states.swimming.active)issues.push('start')
     }
     if(id==='finish'&&!g.plugins.records.swimming.best[site])issues.push('finish')
     if(issues.length)break
   }
   if(hotel){tap('KeyE');advance(160);if(Math.abs(g.p.y-2.568)>.061)issues.push('lift down')}
   g.sg.weather.set({hour:20.661,rate:0,mode:'clear'});advance(21);capture('night')
   const code=g.renderer.getContext().getError()
   if(code)issues.push('GL '+code)
   if(pop>.63)issues.push('camera')
   return {site,photos,crossings,trace,issues,tick,pop,jump,record:g.plugins.records.swimming.best[site]}
 },{hotel,site:q.id,yaw:-q.rotationY,entry,path,count:+count})
 summary.push(r);writeFileSync(dir+q.id+'-displacements.json',JSON.stringify(crossings));console.log(JSON.stringify(r))
 for(const [n,data] of Object.entries(photos))writeFileSync(dir+q.id+'-'+n+'.jpg',Buffer.from(data,'base64'))
 }
}finally{
 await browser.close();writeFileSync(dir+'report.json',JSON.stringify({summary,errors},null,2))
}
assert.deepEqual(errors,[])
assert.ok(summary.length)
for(const s of summary)assert.deepEqual(s.issues,[])
