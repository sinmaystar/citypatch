import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {hold} from '../../tools/verification/hold.mjs'
import {saveKey} from '../../src/engine/progress.js'

function interact(ui){
 return ui.mobile?ui.click('[data-bind="KeyE"]'):ui.press('e')
}

async function missile(ui,wait){
 const {p,action,mobile}=ui
 if(!mobile){
   await action('hold K to track and fire',()=>p.keyboard.down('k'))
   try{await wait()}
   finally{await action('release K',()=>p.keyboard.up('k'))}
   return
 }
 const button='[data-bind="Mouse2"]'
 const r=await p.locator(button).boundingBox()
 assert(r,'Missile control is visible')
 const cdp=await p.context().newCDPSession(p)
 const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 await action('hold missile control',()=>touch('touchStart',[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]),button)
 try{await wait()}
 finally{
   await action('release missile control',()=>touch('touchEnd',[]))
   await cdp.detach()
 }
}

async function walkAway(ui){
 const {p,mobile,action}=ui
 const boarding=p.locator('#action:visible, #deck button:visible').filter({hasText:'驾驶'})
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

async function sortie(ui,{destination,aircraft,launch=false}){
 const {p,report,show,hide,click,snap,press,action}=ui
 const key=saveKey(report.city,'flight')
 const other=saveKey(report.city==='hong-kong'?'singapore':'hong-kong','flight')
 const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)||'{}'),key)
 if(launch){
   await click('[data-launch="sortie"]')
   await hide('#title')
 }else{
   await enter(ui)
   await goTo(ui,destination,'atlas')
   await state(p,'驾驶 '+aircraft)
   await snap('approach')
   await interact(ui)
 }
 await state(p,aircraft+' · 待命')
 assert.equal((await read()).kills??0,0)
 await p.waitForFunction(()=>!document.querySelector('#play-status').textContent.includes('正在登机'))
 await snap('parked')
 if(ui.mobile)await click('[data-bind="KeyC"]')
 else await press('c')
 await state(p,'机舱视角')
 // The status changes before the .274 second camera transition settles.
 await p.waitForTimeout(500)
 await snap('cockpit')
 await walkTo(ui,aircraft+' · 飞行')
 await snap('airborne')
 await missile(ui,()=>p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)||'{}').kills>=1,key,{timeout:23000}))
 const saved=await read()
 assert.equal(saved.kills,1)
 assert.equal(await p.evaluate(key=>localStorage.getItem(key),other),null)
 report.effects.flight=saved
 await snap('first-kill')
 await interact(ui)
 await state(p,aircraft+' · 自动返航')
 await snap('returning')
 await state(p,aircraft+' · 待命',31000)
 await interact(ui)
 await state(p,'地图可返回市区')
 await show('#walk:not(.engaged):not(.in-activity)')
 await walkAway(ui)
 // The pedestrian controls return before the over-the-sill animation ends.
 await p.waitForTimeout(950)
 await snap('dismounted')
 await action('reload after the flight',()=>p.reload({waitUntil:'domcontentloaded'}))
 await show('#city:enabled')
 await enter(ui)
 assert.deepEqual(await read(),saved)
 await snap('restored')
}

const carrier={destination:'plugin-flight-flight-deck',aircraft:'红隼 07'}
const kaitak={destination:'plugin-flight-kai-tak-flight',aircraft:'红隼 12'}
export default {editions:[{city:'singapore'},{city:'hong-kong'}],entries:{
 carrier:{city:'singapore',drive:ui=>sortie(ui,carrier)},
 title:{city:'singapore',drive:ui=>sortie(ui,{...carrier,launch:true})},
 preview:{city:'hong-kong',drive:ui=>sortie(ui,kaitak)},
 touch:{city:'hong-kong',mobile:true,viewport:{width:845,height:390},drive:ui=>sortie(ui,kaitak)}
}}
