import {strict as assert} from 'node:assert'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync,readFileSync as read} from 'node:fs'
import {captureURL} from './support/capture.mjs'
import {advanceFish,filmFish,fishState} from './sg-fish-motion.mjs'
import {frameSpecimen,travelToSite} from './sports/diving.mjs'
const [size='1104',modes='bedok',...args]=process.argv.slice(2)
assert(modes.split(',').every(mode=>/^[a-zA-Z0-9_-]+$/.test(mode)),'Expected named fishing views')
const mobile=size.includes('x')
const [w,h]=mobile?size.split('x').map(Number):[+size,Math.round(+size*9/16)]
const out=process.env.SG_FISH||'test/output/sg-fish'
mkdirSync(out,{recursive:true})
const url=await captureURL()
const browser=await launch()
try{
 for(const mode of modes.split(','))await play(mode)
}finally{
 await browser.close()
}
async function play(mode){
const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile})
const errors=[],frames=[]
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,1600))}})
page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack.slice(0,1400))})
const go=(fn,value)=>page.evaluate(fn,value)
const check=()=>{assert(!errors.length,errors[0]?.slice(0,550))}
const snap=async name=>{
 if(args.length&&!args.includes(name))return
 const tag=mode+'-'+name
 const result=await go(()=>{
   qa.render()
   const g=qa.g,r=g.renderer,src=r.domElement,canvas=document.createElement('canvas')
   canvas.width=src.width;canvas.height=src.height
   const c=canvas.getContext('2d');c.drawImage(src,0,0)
   c.drawImage(qa.hud.canvas,0,0,src.width,src.height)
   const f=g.plugins.states.fishing
   return [canvas.toDataURL('image/png').split(',')[1],{gl:r.getContext().getError(),tick:g.t.toFixed(2),stage:f?.stage,kind:f?.species,tension:f?.tension?.toFixed(2),progress:f?.progress?.toFixed(2),loc:f?.area,tri:r.info.render.triangles,calls:r.info.render.calls}]
 })
 if(mobile)await page.screenshot({path:out+'/'+tag+'.png'})
 else writeFileSync(out+'/'+tag+'.png',Buffer.from(result[0],'base64'))
 frames.push({tag,...result[1]})
 console.log(tag,JSON.stringify(result[1]))
 assert(!result[1].gl);check()
}
const step=async(n,...keys)=>go(([n,keys])=>{qa.clear();for(const k of keys)qa.push(k);qa.advance(n);qa.clear()},[n,keys])
try{
 await page.goto(url,{timeout:110000})
 await page.waitForSelector('#city:enabled',{timeout:60000})
 await go(()=>qa.manual())
 await page.click('#city')
 if(mode==='swim'){
   await travelToSite(page,'plugin-diving-bedok-shelf')
   await step(17,'KeyZ')
   await step(53)
   await snap('below')
   await step(31,'KeyQ')
   const subject=await go(frameSpecimen)
   assert.ok(subject?.id>=0)
   await snap('frame')
   await step(1,'KeyJ');await step(13)
   assert.ok(await go(()=>qa.g.plugins.states.diving.photos.length))
   for(let j=0;j<10;j++){
     await step(31,'KeyW')
     await snap('drift'+j)
   }
   assert.ok(await go(()=>qa.g.plugins.states.diving.active))
   check()
 }else{
 await go(mode=>{
   let seed=449
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const hour=mode.includes('night')?22:mode.includes('dusk')?18.857:10.215
   qa.g.sg.weather.set({hour,rate:0,mode:'clear'},true)
 },mode)
 const site=mode.startsWith('bay')?'marina-reservoir':'bedok-jetty'
 await travelToSite(page,'plugin-fishing:'+site)
 await snap('approach')
 await step(1,'KeyJ')
 const cast=await go(fishState)
 assert.equal(cast?.stage,'wait','Cast failed')
 console.log('Cast',cast.depth,cast.area)
 if(mode==='motion'){
   await filmFish(go,out,mode);check()
 }else{
 await step(14);await snap('cast')
 await step(39);await snap('enter')
 await step(17);await snap('sink')
 await step(20);await snap('approaching')
 await step(1,'KeyJ');await step(11);await snap('jig')
 await step(16);await step(1,'KeyK');await step(47);await snap('minnow')
 assert.equal((await go(fishState)).lure,'浅潜米诺')
 await step(1,'KeyK');await step(81);await snap('iron')
 assert.equal((await go(fishState)).lure,'沉水铁板')
 await advanceFish(go,'feint',315)
 await snap('feint')
 await advanceFish(go,'bite',150)
 await snap('bite')
 await step(13,'KeyJ')
 assert.equal((await go(fishState)).stage,'reel')
 await snap('hook')
 await advanceFish(go,'rush',210)
 await snap('run')
 await advanceFish(go,'surface',1300)
 await snap('reel')
 await advanceFish(go,'landing',310)
 await snap('surface0');await step(8);await snap('surface')
 await step(24);await snap('land');await step(36);await snap('hold')
 await step(14);await snap('view')
 if(mobile){
   await page.tap('#touch [data-bind="Mouse0"]')
   await go(()=>qa.advance(1))
 }else await step(1,'KeyJ')
 await snap('save')
 await step(28);await snap('portrait')
 if(mobile){
   await page.tap('#touch [data-bind="Mouse2"]')
   await go(()=>qa.advance(1))
 }else await step(1,'KeyK')
 await step(44);await snap('dip')
 await step(17);await snap('dip2')
 await step(21);await snap('swim1')
 await step(26);await snap('swim2')
 await step(32);await snap('back')
 await step(38);await snap('record')
 assert.equal((await go(fishState)).stage,'idle')
 await step(1,'KeyJ');await step(70);await step(1,'KeyE')
 assert.equal((await go(fishState)).stage,'idle')
 console.log('Round trip and cancellation passed')
 await page.keyboard.press('i')
 const print='a.quay-print[data-size="original"]'
 await page.waitForSelector(print,{timeout:10000})
 await page.waitForFunction(s=>!!document.querySelector(s)?.onclick,print,{timeout:8500})
 const printed=page.waitForEvent('download',{timeout:12000})
 await page.click(print)
 const download=await printed
 await download.saveAs(out+'/'+mode+'-photo.jpg')
 const dims=await go(async selector=>{
    const root=document.querySelector(selector)
    return [root.textContent,qa.g.renderer.domElement.width,qa.g.renderer.domElement.height]
 },print)
 const saved=read(out+'/'+mode+'-photo.jpg')
 const checkSize=await go(async encoded=>{
    const blob=await (await fetch('data:image/jpeg;base64,'+encoded)).blob()
    const p=await createImageBitmap(blob);return [p.width,p.height]
 },saved.toString('base64'))
 assert.deepEqual(checkSize,dims.slice(1))
 console.log('Album',dims.join(' '))
 console.log('Downloaded',download.suggestedFilename())
 check()
 }
 }
}finally{
 writeFileSync(out+'/'+mode+'-report.json',JSON.stringify({mode,viewport:{width:w,height:h},mobile,frames,errors},null,2))
 await page.close()
}
}
