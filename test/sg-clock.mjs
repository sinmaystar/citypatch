import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {solar,hhmm} from '../cities/singapore/render/solar.js'
import {saveKey} from '../src/engine/progress.js'
const folder='test/output/sg-sun/panel'+(process.argv[2]||'')+'/'
mkdirSync(folder,{recursive:true})
const browser=await launch()
const report={mode:'simulation',errors:[],issues:[],cases:[],solar:[]}
for(let i=0;i<=1440;i++){
 const now=i/60
 const sky=solar(now)
 assert.ok(Math.abs(sky.length()-1)<1e-11)
 if(i%60===0)report.solar.push([hhmm(now),sky.toArray()])
}
assert.ok(solar(13.05).y>.9)
assert.ok(solar(7.1).x>.86)
assert.ok(solar(18.95).x<-.86)
assert.equal(hhmm(25.25),'01:15')
assert.equal(hhmm(-.5),'23:30')
try{
 for(const [id,width,height] of [['regular',1440,900],['wide',830,390],['phone',390,844]]){
   const mobile=id!=='regular'
   const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
   const select=selector=>mobile?p.locator(selector).tap():p.locator(selector).click()
   p.on('pageerror',e=>report.errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))report.errors.push(e.text().slice(0,490))})
   await p.goto(gameURL())
   const start=async()=>{
     await p.waitForSelector('#city:enabled',{timeout:93000})
     await p.evaluate(()=>qa.manual())
     await select('#city')
   }
   await start()
   const read=()=>p.evaluate(()=>{
     const {g,playing}=qa
     const a=document.getElementById('weatherbox')
     const b=a?.getBoundingClientRect()
     const controls=a&&[...a.querySelectorAll('button,input,select')].filter(el=>el.getClientRects().length)
     const fits=r=>r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
     const weather=g.map.weather,gl=g.renderer.getContext()
     const hud=getComputedStyle(document.getElementById('hud'))
     return {hour:weather.local,pace:weather.rate,climate:weather.mode,time:g.t,
       playing,dialog:!!a?.open,atlas:document.getElementById('atlas').open,
       label:a?.querySelector('#now').textContent,pressed:a?.querySelector('[data-sky][aria-pressed="true"]')?.dataset.sky,
       hiddenHUD:hud.display==='none'||hud.visibility==='hidden',gl:gl.getError(),lost:gl.isContextLost(),
       hiddenMap:!document.getElementById('map').getClientRects().length,
       hiddenTouch:!document.getElementById('touch').getClientRects().length,
       fit:!!b&&fits(b)&&a.scrollWidth<=a.clientWidth+2&&controls.every(el=>fits(el.getBoundingClientRect()))}
   })
   const openWeather=async()=>{
     if(!mobile)await p.keyboard.press('n')
     else{
       await select('#map')
       await select('#atlas [data-menu="weatherbox"]')
     }
   }
   const row={id,width,height,mobile}
   report.cases.push(row)
   await openWeather()
   const before=await read()
   row.before=before
   await p.screenshot({path:folder+id+'-opened.png'})
   assert.ok(!before.playing&&before.dialog&&!before.atlas&&before.fit,JSON.stringify(before))
   if(!before.hiddenHUD)report.issues.push(id+' weather preview leaves the gameplay HUD visible')
   if(!before.hiddenMap||!before.hiddenTouch)report.issues.push(id+' weather preview leaves street controls visible')
   await p.locator('#sundial').press('End')
   await select('[data-sky="clear"]')
   await p.locator('#pace').selectOption('120')
   const edited=await read()
   assert.equal(edited.pace,120)
   assert.equal(edited.label,'23:59')
   assert.equal(edited.pressed,'clear')
   assert.equal(edited.time,before.time)
   await p.screenshot({path:folder+id+'-night.png'})
   await select('#accept')
   await p.evaluate(()=>qa.advance(135))
   const overnight=await read()
   assert.equal(overnight.hour,'00:03')
   assert.ok(overnight.playing&&!overnight.dialog)
   await openWeather()
   await p.locator('#sundial').press('Home')
   await select('[data-sky="damp"]')
   await p.locator('#pace').selectOption('0')
   await select('#revert')
   const undo=await read()
   assert.equal(undo.label,overnight.hour)
   assert.equal(undo.pressed,overnight.climate)
   assert.equal(undo.pace,overnight.pace)
   await p.locator('#sundial').press('End')
   await p.locator('#sundial').press('ArrowLeft')
   await select('[data-sky="squall"]')
   await p.locator('#pace').selectOption('0')
   await p.screenshot({path:folder+id+'-rain.png'})
   await select('#accept')
   await p.evaluate(()=>qa.advance(20))
   await p.screenshot({path:folder+id+'-play.png'})
   const after=await read()
   assert.ok(!after.dialog&&after.playing&&!after.hiddenHUD,JSON.stringify(after))
   assert.ok(!after.hiddenMap&&after.hiddenTouch===!mobile,JSON.stringify(after))
   assert.equal(after.hour,'23:58')
   assert.equal(after.climate,'squall')
   if(!mobile){
     await openWeather()
     await p.locator('#sundial').focus()
     await p.keyboard.press('Escape')
     assert.ok((await read()).playing)
     await p.keyboard.press('h')
     await p.evaluate(()=>qa.render())
     await openWeather()
     await p.keyboard.press('Escape')
     const hidden=await read()
     assert.ok(hidden.playing&&hidden.hiddenHUD&&hidden.hiddenMap,'Resume should preserve the player’s hidden HUD')
     await p.keyboard.press('h')
     await p.evaluate(()=>qa.render())
   }
   await select('#map')
   assert.ok((await read()).atlas)
   await p.screenshot({path:folder+id+'-map.png'})
   await select('#atlas [data-menu="weatherbox"]')
   assert.ok((await read()).dialog&&!(await read()).atlas)
   await select('[data-sky="damp"]')
   await select('#accept')
   const clean=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey('singapore','climate'))
   assert.equal(clean.mode,'damp')
   assert.equal(clean.rate,0)
   assert.ok(Math.abs(clean.hour-(23+58/60))<1e-6)
   await p.reload()
   await start()
   await openWeather()
   const reloaded=await read()
   assert.equal(reloaded.label,'23:58')
   assert.equal(reloaded.pressed,'damp')
   assert.equal(reloaded.pace,0)
   assert.equal(reloaded.gl,0)
   assert.ok(!reloaded.lost)
   await p.screenshot({path:folder+id+'-reloaded.png'})
   Object.assign(row,{edited,overnight,undo,after,clean,reloaded})
   console.log(id,before.fit,edited.hour,overnight.hour,after.hour,reloaded.pressed,reloaded.gl)
   await p.close()
 }
 assert.deepEqual(report.errors,[])
 assert.deepEqual(report.issues,[])
}finally{
 writeFileSync(folder+'results.json',JSON.stringify(report,null,2))
 await browser.close()
 if(report.errors.length)console.error(report.errors)
}
