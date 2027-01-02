import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {waitForWorld} from '../../tools/verification/browser.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {hold} from '../../tools/verification/hold.mjs'
import {paintedDuration} from '../../tools/verification/pacing.mjs'
import {saveKey} from '../../src/engine/progress.js'

function interact(ui){
 return ui.mobile?ui.click('[data-bind="KeyE"]'):ui.press('e')
}

async function walkAway(ui,board){
 const {p,mobile,action}=ui
 const boarding=p.locator('#action:visible, #deck button:visible').filter({hasText:board})
 const clear=()=>boarding.waitFor({state:'hidden'})
 // The exit faces the aircraft so players can board it again.
 if(!mobile)return hold(ui,['s'],'KeyS',clear)
 const r=await p.locator('#stick').boundingBox()
 assert(r,'Movement stick is visible')
 const cdp=await p.context().newCDPSession(p)
 const x=r.x+r.width/2,y=r.y+r.height/2
 const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 try{
   await action('hold left stick backward',async()=>{
     await touch('touchStart',[{x,y,id:1}])
     await touch('touchMove',[{x,y:y+r.height*.32,id:1}])
   },'#stick')
   await clear()
 }finally{
   await action('release stick',()=>touch('touchEnd',[]))
   await cdp.detach()
 }
}

function checkPanel(root,frame){
 const {data,width,height}=PNG.sync.read(readFileSync(join(root,frame.name+'.png')))
 // A level camera at Kai Tak used to paint distant water over the console.
 let dark=0,count=0
 for(let y=Math.floor(.81*height);y<.91*height;y+=2){
   for(let x=Math.floor(.36*width);x<.64*width;x+=2){
     const i=4*(x+y*width)
     if(data[i]+data[i+1]+data[i+2]<300)dark++
     count++
   }
 }
 assert(dark>count*.25,'Cockpit instrument panel visible below the windshield')
}

const words={
 'zh-CN':{board:'驾驶',park:'待命',boarding:'正在登机',free:'自由飞行',fly:'飞行',patrol:'空域巡防',
  cockpit:'机舱视角',home:'自动返航',exit:'地图可返回市区',toggle:'巡防',stop:'休战',missile:'导弹',
  external:'外部视角',impact:'落点视角'},
 'zh-TW':{board:'駕駛',park:'待命',boarding:'正在登機',free:'自由飛行',fly:'飛行',patrol:'空域巡防',
  cockpit:'機艙視角',home:'自動返航',exit:'地圖可返回市區',toggle:'巡防',stop:'休戰',missile:'飛彈',field:'已停放',landing:'垂直降落',
  external:'外部視角',impact:'落點視角'},
 en:{board:'Fly',park:'Standby',boarding:'Boarding',free:'Free flight',fly:'Flying',patrol:'Air patrol',
  cockpit:'Cockpit view',home:'Auto return',exit:'opens map to return',field:'Aircraft parked',landing:'Vertical landing'}
}

async function flight(ui,{destination,name,launch=false,patrol=false,field=false,climb=false,payload=false}){
 const {p,report,show,hide,click,snap,press,action,mobile,locale}=ui
 const text=words[locale],aircraft=name[locale]
 const key=saveKey(report.city,'flight')
 const other=saveKey(report.city==='hong-kong'?'singapore':'hong-kong','flight')
 const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)||'{}'),key)
 const command=k=>mobile?click('[data-bind="Key'+k+'"]'):press(k.toLowerCase())
 const mode=(phase,label)=>aircraft+' · '+phase+' · '+label
 const parked=mode(text.park,text.free)
 const free=mode(text.fly,text.free)
 const checkFree=async()=>{
   if(mobile)assert.equal(await p.locator('[data-bind="KeyX"]').innerText(),text.toggle)
   for(const code of ['Mouse0','Mouse2','KeyQ','KeyG'])await hide('[data-bind="'+code+'"]')
   assert.doesNotMatch(await p.locator('#keys').textContent(),/missile|flare|gun|机炮|機炮|导弹|飛彈|干扰|干擾/i)
 }
 if(launch){
   assert.equal(await p.locator('[data-launch="sortie"]').innerText(),text.free)
   await click('[data-launch="sortie"]')
   await hide('#title')
 }else{
   await enter(ui)
   await goTo(ui,destination,'atlas')
   await state(p,text.board+' '+aircraft)
   await snap('approach')
   await interact(ui)
 }
 await state(p,parked)
 await p.waitForFunction(label=>!document.querySelector('#play-status').textContent.includes(label),text.boarding)
 await checkFree()
 await snap('parked')
 if(patrol){
   await command('C')
   await state(p,text.cockpit)
   // Cockpit view animates eyeTravel over 0.274 s; wait for the transition to settle.
   await paintedDuration(p,450)
   checkPanel(ui.root,await snap('cockpit'))
 }
 await walkTo(ui,free)
 await checkFree()
 assert.equal((await read()).kills??0,0)
 await snap('free-flight')
 if(climb){
   await hold(ui,['Shift','Space'],'Space',()=>state(p,/km\/h · [4-9]\d{2} m/,45000))
   await snap('above-city')
   await press('m')
   await show('#atlas')
   await snap('flight-map')
   await click('[data-destination="'+destination+'"]')
   await show('#atlas .choice strong[title="South Cape Carrier"]')
   await click('#atlas #route')
   await hide('#atlas')
   await state(p,/Flying · Free flight .* · South Cape Carrier/)
   await snap('waypoint')
 }
 if(patrol||payload){
   await command('X')
   await state(p,mode(text.fly,text.patrol))
   if(mobile){
     assert.equal(await p.locator('[data-bind="KeyX"]').innerText(),text.stop)
     await show('[data-bind="Mouse2"]')
     await show('[data-bind="Mouse0"]')
     await show('[data-bind="KeyQ"]')
   }
   if(patrol){
     await hold(ui,['k'],'Mouse2',()=>p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)||'{}').kills>=1,key,{timeout:90000}))
     await snap('first-kill')
   }
   if(payload){
     if(patrol)await command('C')
     await state(p,text.external)
     if(mobile)await show('[data-bind="KeyG"]')
     await hold(ui,['g'],'KeyG',async()=>{
       await state(p,text.impact)
       await snap('impact')
     })
     await state(p,text.external)
     await snap('resumed')
   }
   await command('X')
   await state(p,free)
   await checkFree()
   await snap('ceasefire')
 }
 const saved=await read()
 assert.equal(saved.kills??0,patrol?1:0)
 assert.equal(await p.evaluate(key=>localStorage.getItem(key),other),null)
 report.effects.flight=saved
 if(field){
   await command('L')
   await state(p,mode(text.landing,text.free))
   await snap('landing')
 }else{
   await interact(ui)
   await state(p,mode(text.home,text.free))
   await snap('returning')
 }
 await state(p,parked,60000)
 await snap('landed')
 await interact(ui)
 await state(p,field?text.field:text.exit)
 await show('#walk:not(.engaged):not(.in-activity)')
 if(field){
   await state(p,text.board+' '+aircraft)
   await snap('parked-on-site')
   await interact(ui)
   await state(p,parked)
   await p.waitForFunction(label=>!document.querySelector('#play-status').textContent.includes(label),text.boarding)
   await checkFree()
   if(!mobile){
     await walkTo(ui,free)
     await checkFree()
     await snap('field-takeoff')
     await interact(ui)
     await state(p,mode(text.home,text.free))
     await state(p,parked,60000)
   }
   await interact(ui)
   await show('#walk:not(.engaged):not(.in-activity)')
 }
 await walkAway(ui,text.board)
 await snap('dismounted')
 await action('reload after the flight',()=>p.reload({waitUntil:'domcontentloaded'}))
 await waitForWorld(p,report.city)
 await enter(ui)
 assert.deepEqual(await read(),saved)
 await snap('restored')
 if(report.entry==='carrier'&&ui.run.build.routes['hong-kong']){
   await press('m')
   await click('#atlas [data-cities]')
   await click('#cities [data-city-id="hong-kong"]')
   await p.locator('meta[name="citypatch-city"][content="hong-kong"]').waitFor({state:'attached'})
   await waitForWorld(p,'hong-kong')
   await enter(ui)
   await press('m')
   await show('#atlas')
   assert.equal(await p.evaluate(key=>localStorage.getItem(key),other),null)
   assert.deepEqual(await read(),saved)
   await snap('other-city')
 }
}

const carrier={destination:'plugin-flight-flight-deck',name:{'zh-CN':'红隼 07','zh-TW':'紅隼 07',en:'Kestrel 07'}}
const kaitak={destination:'plugin-flight-kai-tak-flight',name:{'zh-CN':'红隼 12','zh-TW':'紅隼 12',en:'Kestrel 12'}}
const touch={mobile:true,viewport:{width:845,height:390}}
export default {editions:[{city:'singapore'},{city:'hong-kong'}],entries:{
 preview:{city:'hong-kong',locale:'en',drive:ui=>flight(ui,{...kaitak,field:true})},
 touch:{city:'hong-kong',...touch,drive:ui=>flight(ui,{...kaitak,patrol:true})},
 carrier:{city:'singapore',drive:ui=>flight(ui,{...carrier,patrol:true,payload:true})},
 title:{city:'singapore',locale:'en',drive:ui=>flight(ui,{...carrier,launch:true,climb:true})},
 'runway-touch':{city:'hong-kong',locale:'zh-TW',...touch,drive:ui=>flight(ui,{...kaitak,launch:true,field:true})},
 'deck-touch':{city:'singapore',locale:'zh-TW',...touch,drive:ui=>flight(ui,{...carrier,launch:true,payload:true})}
}}
