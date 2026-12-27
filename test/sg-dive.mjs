import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {frameSpecimen,travelToSite} from './sports/diving.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import settings from '../cities/singapore/plugins/diving.json' with {type:'json'}
const survey=settings.sites
const run=process.argv[2]||'all'
const out='test/output/diving/sg-dive-'+run,b=await launch()
mkdirSync(out,{recursive:true})
const page=await b.newPage({viewport:{width:1408,height:792}})
const errors=[],records=[]
page.setDefaultTimeout(8000)
page.on('console',e=>{if(e.type()==='error'||/INVALID_|Shader Error/.test(e.text()))errors.push(e.text().slice(0,900))})
page.on('pageerror',e=>{console.error(String(e.stack).slice(0,460));errors.push(String(e.stack))})
const snap=async(name,noImage=false)=>{
 const state=await page.evaluate(()=>{
  const {g,hud,playing}=qa
  if(playing)qa.render()
  const d=g.plugins.states.diving
  return {p:g.p.toArray().map(x=>+x.toFixed(2)),yaw:+g.yaw.toFixed(2),activity:g.plugins.id,active:d.active,
    near:g.near()?.text,site:d.site,range:d.range,lock:d.lock,photos:d.photos,
    recovered:g.plugins.records.diving.recovered,air:Math.round(d.air),
    msg:d.active?d.toast:g.t<hud.until?hud.note:undefined,gl:g.renderer.getContext().getError()}
 })
 console.log(name,JSON.stringify(state));records.push({name,...state})
 if(!noImage)await page.screenshot({path:out+'/'+name+'.png'})
 assert.equal(state.gl,0)
 if(errors.length)throw new Error(errors[0])
 return state
}
const tick=(n=1)=>page.evaluate(n=>qa.advance(n),n)
const press=async(k,n=1)=>{await page.keyboard.press(k);await tick(n)}
const hold=async(keys,n)=>{for(const k of keys)await page.keyboard.down(k);await tick(n);for(const k of keys)await page.keyboard.up(k)}
const travel=async(text)=>{
 await page.keyboard.press('m')
 await page.fill('#streetQuery',text)
 await page.locator('.browse button:enabled').first().click()
 await page.click('#travel')
 await page.locator('#atlas').waitFor({state:'hidden'})
 await tick(3)
}
const recover=async(id,prefix)=>{
 const swim=await page.evaluate(()=>{
   const {g}=qa,d=()=>g.plugins.states.diving
   qa.push('KeyW')
   for(let j=0;j<640;j++){
      const {mark:q}=d()
      if(!q)throw new Error('no underwater target')
      const y=Math.atan2(q.x-g.p.x,g.p.z-q.z),p=Math.atan2(q.y-g.p.y,Math.hypot(q.x-g.p.x,q.z-g.p.z))
      const clamp=n=>Math.max(-.105,Math.min(.105,n))
      qa.look(clamp(Math.atan2(Math.sin(y-g.yaw),Math.cos(y-g.yaw))),clamp(g.pitch-p))
      if(p< -1.1)qa.push('KeyZ')
      else qa.stop('KeyZ')
      qa.step()
      if(j%26===1)qa.render()
      if(d().range<1.73)break
   }
   qa.clear()
   return d().range
 })
 await tick(24)
 await snap(prefix+'-ward')
 assert.ok(swim<1.93)
 await hold(['e'],83)
 const s=await snap(prefix+'-read')
 assert.ok(s.recovered.includes(id))
 await hold(['Space'],Math.ceil((1.3-s.p[1])/2.4*60))
 const t=await snap(prefix+'-up')
 assert.ok(t.p[1]===0&&await page.evaluate(()=>qa.g.swim))
 assert.equal(t.active,false)
}
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:65000})
 await page.evaluate(()=>qa.manual())
 await page.click('#city')
 await travelToSite(page,'plugin-diving-bedok-shelf')
 await snap('bedok')
 await press('z',17);await snap('enter')
 await tick(53);const a=await snap('first')
 assert.ok(a.active)
 await press('q',31);await snap('ping')
 const frame=await page.evaluate(frameSpecimen)
 console.log('framing',frame)
 assert.ok(frame?.id>=0)
 await snap('frame')
 await press('j');await tick(14)
 assert.ok((await snap('photo')).photos.length)
 await page.keyboard.press('i')
 const original=page.locator('.waterPrints a[data-size="original"]').first()
 await original.scrollIntoViewIfNeeded()
 await page.screenshot({path:out+'/book.png'})
 const receipt=page.waitForEvent('download',{timeout:6500})
 await original.click()
 const print=await receipt.then(async d=>{await d.saveAs(out+'/print.jpg');return d.suggestedFilename()})
 console.log('print',print)
 await page.keyboard.press('Escape')
 await recover('bedok-shelf','logger')
 if(run!=='first')for(const q of survey.slice(1)){
  await travelToSite(page,'plugin-diving-'+q.id)
  await press('z',92);await press('q',32)
  assert.ok((await snap('dive'+q.id)).active)
  await recover(q.id,'s'+q.id)
 }
 await travelToSite(page,'plugin-diving-sisters-islands')
 await press('0',16)
 await page.evaluate(()=>{
   const {g}=qa,v=g.plugins.states.boating.arrival
   const yaw=Math.atan2(v.x-g.p.x,g.p.z-v.z)
   qa.look(Math.atan2(Math.sin(yaw-g.yaw),Math.cos(yaw-g.yaw)),0)
 })
 await hold(['w'],37)
 await press('e',18)
 assert.equal((await snap('boat')).activity,'boating')
 await press('z',83)
 assert.ok((await snap('fromboat')).active)
 await hold(['z'],172)
 await snap('coral')
 await tick(6060)
 assert.ok(!(await snap('auto')).active)
 await press('z',86)
 await travel('Orchard Road')
 assert.ok(!(await snap('dry')).active)
 assert.deepEqual(errors,[])
 console.log('OK')
}finally{writeFileSync(out+'/report.json',JSON.stringify({records,errors},null,2));await b.close()}
