import {settings,removalSet} from '../../tools/plugins/registry.mjs'
import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {swimInput} from './verify.mjs'

const city=process.argv[2]??'singapore'
assert(['singapore','hong-kong','xian'].includes(city),'Choose singapore, hong-kong or xian')
const basin=city==='singapore'

await verifyDisabled({
 city,disabled:removalSet(settings('cities/'+city),['swimming']),
 expected:[...(basin?['cities/singapore/activities/swim/pool-ripples.js']:[]),
   'plugins/swimming/index.js','plugins/swimming/stroke.js',
   'plugins/swimming/art/foot.js','plugins/swimming/art/hand.js'],
 removed:/swim-stroke|compression rash guard|raffles-length|aoti-length|uniform vec4 impulses|池计时/,
 async drive(ui){
   const {p,snap,report}=ui
   if(ui.mobile)await ui.click('#map')
   else await ui.press('m')
   await ui.show('#atlas')
   assert.equal(await p.locator('[data-destination="plugin-swimming:raffles-length"]').count(),0)
   assert.equal(await p.locator('[data-destination="plugin-swimming:aoti-length"]').count(),0)
   await ui.click('#back')
   await ui.hide('#atlas')
   if(city==='xian')await goTo(ui,'bahe-bank')
   if(basin)await goTo(ui,'skypark-infinity-pool')
   await snap('passive-shore')
   await swimInput(ui,false,async()=>{
     const message=readCatalog('src/engine/locales')[ui.locale]['status.shore']
     await state(p,message,45000)
     report.effects.shore=message
     await snap('blocked-at-shore')
     await p.waitForTimeout(1100)
     await snap('still-on-bank')
   })
   const text=await p.locator('#play-status').innerText()
   assert.doesNotMatch(text,/游泳 ·|米计时|个人最佳/)
   await swimInput(ui,false,()=>p.waitForTimeout(basin?3500:8500),-1)
   await snap('passive-return')
   assert.deepEqual(await saved(p,city,'swimming'),{})
   report.effects.disabledStatus=text
 }
})
