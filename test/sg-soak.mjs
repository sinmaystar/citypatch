import {gameURL} from './game-url.mjs'
// Repeated cold launches. Travel before the previous tile queue has drained,
// cross 256 m joins from both directions, approach the dome in flight and
// return to the park. Check tile ownership and readback, and record resources.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const [tag='soak',count='4',laps='3',size='1168']=process.argv.slice(2)
const [width,height]=size.includes('x')?size.split('x').map(Number):[+size,Math.round(+size*9/16)]
assert([+count,+laps,width,height].every(n=>Number.isInteger(n)&&n>0),'Expected positive round, lap and viewport sizes')
const dir='test/output/sg-perf/'+tag+'/'
mkdirSync(dir,{recursive:true})
const total=[]
for(let round=0;round<+count;round++){
 const browser=await launch()
 const rec={round,mode:'simulation',browser:browser.version(),width,height,errors:[],laps:[]}
 total.push(rec)
 const p=await browser.newPage({viewport:{width,height},hasTouch:size.includes('x'),isMobile:size.includes('x')})
 p.on('pageerror',e=>rec.errors.push(e.message.slice(0,250)))
 p.on('crash',()=>rec.errors.push('tab crashed'))
 p.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))rec.errors.push(m.text().slice(0,330))})
 try{
   const t=performance.now()
   await p.goto(gameURL(),{timeout:90000,waitUntil:'domcontentloaded'})
   await p.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:90000})
   assert(!await p.isVisible('#error'),await p.textContent('#error'))
   rec.load=Math.round(performance.now()-t)
   await p.screenshot({path:dir+'menu'+round+'.jpg',type:'jpeg',quality:96})
   await p.evaluate(()=>qa.manual())
   const action=['city','enter','sortie'][round%3]
   const enter=performance.now()
   if(action==='enter')await p.keyboard.press('Enter')
   else{
     const button=p.locator(action==='city'?'#city':'[data-launch="sortie"]')
     if(size.includes('x'))await button.tap()
     else await button.click()
   }
   await p.waitForSelector('#title',{state:'hidden'})
   rec.enter=Math.round(performance.now()-enter)
   rec.entry=await p.evaluate(()=>{
     qa.advance(3)
     const {g,playing}=qa,gl=g.renderer.getContext()
     return {playing,plugin:g.plugins.id??null,position:g.p.toArray(),software:g.software,
       buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],gl:gl.getError(),lost:gl.isContextLost()}
   })
   assert(rec.entry.playing&&rec.entry.gl===0&&!rec.entry.lost)
   assert.equal(rec.entry.plugin,action==='sortie'?'flight':null)
   await p.screenshot({path:dir+action+round+'.jpg',type:'jpeg',quality:91})
   if(action==='city')await p.keyboard.press('h')
   if(action==='city')for(let lap=0;lap<+laps;lap++){
     const info=await p.evaluate(()=>{
       const {g}=qa,city=g.city.graphics
       const gl=g.renderer.getContext()
       const errors=[],px=new Uint8Array(4)
       const expect=(a,b)=>{if(!a&&errors.length<7)errors.push(b)}
       let count=0,peak=0,partial=0,skipped=0
       const joins=new Set()
       function frame(x,y,z,settle=false){
         count++
         g.p.set(x,y,z)
         g.yaw=.48+count*.013
         qa.step();qa.render()
         if(city.queue.at(-1)?.root)partial++
         peak=Math.max(peak,city.queue.length)
         const tileId=Math.floor(x/256)+4096*Math.floor(z/256)
         joins.add(tileId)
         if(count%11===0||settle){
           const block=g.map.blocks.get(tileId)
           if(block&&(block.ways.length||block.buildings.length)&&y<370)expect(city.tiles.has(tileId),'missing block '+tileId)
           const ground='ground'+(Math.floor(x/512)+4096*Math.floor(z/512))
           expect(city.tiles.has(ground),'missing ground '+ground)
           for(const [,part] of city.tiles){
             if(!part.root.children.length)continue
             expect(part.root.parent===city.root,'unattached active tile')
           }
           for(const job of city.queue)expect(!job.root?.parent,'partial tile became visible')
           if(settle)expect(city.tiles.size>0&&!city.queue.length&&!city.districts.pending.size,'arrival did not commit its tile plan')
           gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
           expect(gl.getError()===0&&!gl.isContextLost(),'WebGL readback')
         }
       }
       const route=[[-3074,2.08,-1295],[-3862,8,-330],[-4182,8,-920],[11296,68,-9448],[11986.86,4.18,-9386.67],[-11967,155,-8759],[-3074,2.08,-1295]]
       for(const [x,y,z] of route){
         expect(qa.go(x,y,z,.49,-.145),'travel refused at '+x+','+z)
         frame(x,y,z,true)
         const d=x===11296?28:8
         if(x===11986.86)continue
         for(let i=0;i<27;i++){
            const dist=(i<14?i:27-i)*d
            frame(x+dist,y,z-dist*.59)
         }
         if(city.queue.length)skipped++
       }
       city.update(true);qa.render()
       expect(city.queue.length===0,'busy after force')
       expect(!city.districts.pending.size,'uncommitted batch')
       const {jobs,wanted}=city.plan(g.p)
       expect(!jobs.length,'tile state is incomplete')
       expect(wanted.size===city.tiles.size,'obsolete blocks')
       const roots=new Set(Array.from(city.tiles.values()).map(v=>v.root))
       for(const region of city.districts.regions.values()){
         for(const b of region.objects)expect(roots.has(b.parent),'orphaned district')
       }
       const r=g.renderer.info
       return {errors,count,route,joins:joins.size,peak,partial,skipped,tiles:city.tiles.size,tri:r.render.triangles,
         heap:Math.round(performance.memory.usedJSHeapSize/1048576),geos:r.memory.geometries,tex:r.memory.textures}
     })
     rec.laps.push(info)
     rec.errors.push(...info.errors)
     assert(info.count>160&&info.joins>7&&info.tri>0,'soak route did not produce its expected frames')
     console.log('lap',lap,info)
   }
   if(rec.laps.length)await p.screenshot({path:dir+'return'+round+'.jpg',type:'jpeg',quality:91})
 }catch(e){rec.errors.push(e.message.slice(0,280))}
 finally{
   await browser.close()
   console.log(round,'ms',rec.load,rec.enter,'errors',rec.errors.slice(0,4))
   writeFileSync(dir+'log.json',JSON.stringify(total,null,1))
 }
}
assert(total.every(m=>!m.errors.length))
