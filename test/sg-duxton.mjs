import {gameURL} from './game-url.mjs'
// One street-level start per tower. Operate all four levels with E/R and
// check exit alignment, frame-to-frame motion and overhead visibility.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='pass',width='1104',names='1A,1B,1C,1D,1E,1F,1G']=process.argv.slice(2)
const dir='test/output/sg-duxton/'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch(),page=await browser.newPage({viewport:{width:+width,height:Math.round(width*9/16)}})
const errors=[],summary=[]
page.on('pageerror',e=>errors.push(e.stack?.slice(0,600)))
page.on('console',m=>{if((m.type()==='error'||/GL_INVALID|ERROR: 0:/.test(m.text()))&&!/favicon/.test(m.text()))errors.push(m.text().slice(0,600))})
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:92000})
 await page.evaluate(()=>qa.manual());await page.click('#city')
 for(const name of names.split(',')){
 const {photos,...r}=await page.evaluate(name=>{
   const {g,push,stop,step,advance,render}=qa,photos={},trace=[],issues=[]
   const tower=g.sg.pinnacle.towers.find(v=>v.name===name)
   const floor=level=>tower.landings.find(v=>v.level===level)
   const fmt=p=>p.toArray().map(n=>+n.toFixed(3))
   function capture(key){render();photos[key]=g.renderer.domElement.toDataURL('image/jpeg',.953).split(',')[1]}
   function tap(k){push(k);step();stop(k);step()}
   qa.clear();qa.hud.hidden=true
   g.arrive({...floor(1),raw:true,casual:true,pitch:-.137});g.strolling=false
   g.sg.weather.set({hour:name==='1F'?20.7:11.5,rate:0,mode:'clear'});g.city.graphics.update(true);advance(35)
   capture('arrival')
   for(const level of [50,26,3,1]){
     const q=floor(level)
     let n=0
     while(n<3&&!g.near()?.text?.includes(' '+level+' 层')){tap('KeyR');n++}
     const prompt=g.near()?.text
     if(n===3){issues.push([level,'prompt',prompt,fmt(g.p)]);break}
     tap('KeyE')
     if(!g.plugins.states.lifts.active){issues.push([level,'travel',prompt]);break}
     advance(34)
     if(level===50){qa.hud.hidden=false;capture('lift');qa.hud.hidden=true}
     advance(114)
     let peak=0
     for(let i=0;i<23;i++){
       const p=g.camera.position.clone()
       step()
       peak=Math.max(peak,p.distanceTo(g.camera.position))
     }
     const err=Math.hypot(g.p.x-q.x,g.p.z-q.z,g.p.y-q.y)
     const lens=g.camera.position.distanceTo(g.p)
     trace.push({prompt,level,n,err,lens,peak,landing:fmt(g.p),camera:fmt(g.camera.position)})
     if(err>.218||lens<.96||lens>7||peak>.43)issues.push(trace.at(-1))
     capture('L'+level)
     if(g.renderer.getContext().getError())issues.push('GL')
   }
   return {name,trace,issues,photos}
 },name)
 for(const [n,img] of Object.entries(photos))writeFileSync(dir+name+'-'+n+'.jpg',Buffer.from(img,'base64'))
 console.log(name,r.trace.length,JSON.stringify(r.issues).slice(0,560));summary.push(r)
 }
}finally{await browser.close();writeFileSync(dir+'report.json',JSON.stringify({summary,errors},null,2))}
assert.deepEqual(errors,[])
for(const r of summary)assert.deepEqual(r.issues,[])

