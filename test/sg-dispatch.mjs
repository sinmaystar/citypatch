import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='plate']=process.argv.slice(2)
const browser=await launch(),issues=[],trips=[],sizes=[]
const dir='test/output/sg-dispatch/'+tag+'/'
mkdirSync(dir,{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:393,height:852},hasTouch:true})
 p.on('console',e=>{if(e.type()==='error'&&!/favicon/.test(e.text()))issues.push(e.text().slice(-300))})
 p.on('pageerror',e=>issues.push(e.message))
 const tap=s=>p.locator(s).tap({timeout:5260})
 const snap=id=>p.screenshot({path:dir+id+'.jpg',type:'jpeg',quality:96})
 const btn='#deck [data-bind=menu-dispatch]'
 const reset=async spot=>p.evaluate(spot=>{
    const {g}=qa
    qa.clear();g.arrive({x:spot[0],z:spot[1],yaw:spot[2],pitch:-.16,casual:true,raw:true})
    qa.advance(17)
 },spot)
 await p.goto(gameURL())
 await p.waitForSelector('#city:enabled',{timeout:98300})
 await p.evaluate(()=>qa.manual())
 await tap('#city')
 await p.evaluate(()=>qa.advance(35))
 await snap('dock')
 await tap(btn)
 await p.evaluate(()=>Promise.all([...document.querySelectorAll('.summon img')].map(im=>im.decode())))
 for(const [w,h] of [[393,852],[360,740],[320,568],[641,320],[844,390],[768,1024],[1326,800]]){
   await p.setViewportSize({width:w,height:h})
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   const q=await p.evaluate(()=>{
     const grid=document.querySelector('#dispatch .summon')
     return {dx:grid.scrollWidth-grid.clientWidth,dy:grid.scrollHeight-grid.clientHeight,
       shown:[...grid.querySelectorAll('[data-summon], [data-menu=motors]')].filter(b=>{
         const r=b.getBoundingClientRect(),limits=grid.getBoundingClientRect()
         return r.bottom<=limits.bottom&&r.top>=limits.top&&r.width>0&&r.height>0
       }).length,
       bitmaps:[...grid.querySelectorAll('img')].map(im=>im.naturalWidth)}
   });console.log(w,h,q.dx,q.dy,q.shown)
   sizes.push({w,h,...q})
   assert.ok(q.dx<3&&q.bitmaps.length===6&&q.bitmaps.every(x=>x===528),JSON.stringify({w,h,...q}))
   await snap('chooser'+w)
 }
 await p.setViewportSize({width:393,height:852})
 await tap('.summon [data-menu=motors]');await p.waitForSelector('#motExit')
 await snap('warehouse')
 await tap('#motExit');await p.evaluate(()=>qa.advance(6))
 const place=[-3074,-1295,1.84]
 for(const [id,kind,site] of [['Digit6','moto',place],['Digit7','bike',place],['Digit8','car',place],['Digit9','tank',[-3310,-1738,.035]],['Digit0','boat',[-3055,-1299,1.57]],['KeyY','plane',[-3290,-1703,.54]]]){
   await reset(site)
   await tap(btn);await tap('[data-summon='+id+']')
   const q=await p.evaluate(kind=>{
     const {g}=qa;qa.advance(20)
     const title={moto:'摩托车',bike:'自行车',car:'Toyota Corolla Altis',tank:'坦克',boat:'快艇'}[kind]
     const v=g.vehicles.find(body=>{
       if(body.kind!==kind)return false
       if(kind==='car')return body.id==='delivery'
       if(kind==='boat')return body.id==='boat-dispatch'
       if(kind==='tank')return body.id==='tank-dispatch'
       return body.id===kind+'-dispatch'
     })
     const distance=v?Math.hypot(v.p.x-g.p.x,v.p.z-g.p.z):null
     if((kind==='moto'||kind==='bike')&&!(distance>=2&&distance<42.1))throw Error(kind+' delivered at '+distance)
     const arriving=g.plugins.states.flight.planes.find(plane=>plane.field&&plane.mode==='landing')
     return {a:v?.kind,id:v?.id,distance,ready:kind==='plane'?!!arriving:!!v&&g.message.startsWith(title+' 已到'),
       notice:g.message,gl:g.renderer.getContext().getError()}
   },kind)
   console.log(kind,q);trips.push({kind,site,...q});await snap(kind)
 }
 await p.keyboard.press('Shift+m')
 await p.waitForSelector('.journal',{timeout:3900})
 await snap('shiftM')
 assert.equal(issues.length,0)
 for(const q of sizes)assert(q.dy<=2&&q.shown===7,JSON.stringify(q))
 for(const q of trips)assert(q.ready&&!q.gl,JSON.stringify(q))
}finally{
 await browser.close()
 writeFileSync(dir+'report.json',JSON.stringify({trips,sizes,issues},null,2))
}

