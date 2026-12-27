import assert from 'node:assert/strict'
import {enter} from '../../enter.mjs'
import {recordApproach} from '../../motion.mjs'
import {goTo,state} from '../../places.mjs'

async function weather(ui,mode){
  await ui.press('n')
  await ui.show('#weatherbox')
  await ui.click('[data-hour="13.066"]')
  await ui.action('set fixed time',()=>ui.p.locator('#pace').selectOption('0'),'#pace')
  await ui.click('[data-sky="'+mode+'"]')
  assert.equal(await ui.p.locator('[data-sky="'+mode+'"]').getAttribute('aria-pressed'),'true')
  await ui.click('#accept')
  await ui.hide('#weatherbox')
  await ui.p.waitForTimeout(850)
}

async function hold(ui,key,action){
  await ui.action('hold '+key,()=>ui.p.keyboard.down(key))
  try{await action()}
  finally{await ui.action('release '+key,()=>ui.p.keyboard.up(key))}
}

async function start(ui,destination){
  await enter(ui)
  await goTo(ui,destination)
  await ui.press('v')
  await ui.p.locator('#view[aria-pressed="true"]').waitFor({state:'attached'})
  await weather(ui,'clear')
}

async function park(ui){
  await start(ui,'botanic-gardens')
  await ui.snap('botanic-clear')
  await weather(ui,'cloud')
  await ui.snap('botanic-overcast')
  await recordApproach(ui,()=>hold(ui,'w',()=>ui.p.waitForTimeout(3600)))
  await ui.snap('botanic-walked')
  await goTo(ui,'swan-lake')
  await ui.snap('lake-overcast')
}

async function street(ui){
  await start(ui,'orchard-road')
  await ui.snap('orchard-clear-on-foot')
  await weather(ui,'cloud')
  await ui.snap('orchard-overcast-on-foot')
  await weather(ui,'clear')
  await ui.press('7')
  await state(ui.p,'驾驶自行车')
  await ui.press('e')
  await state(ui.p,/下车.*0 km\/h/)
  await ui.p.waitForTimeout(450)
  await ui.snap('orchard-saddle')
  await recordApproach(ui,()=>hold(ui,'w',async()=>{
    await state(ui.p,/下车.*(?:[89]|[1-9][0-9]+) km\/h/)
    await ui.p.waitForTimeout(5300)
  }))
  await hold(ui,'Space',()=>state(ui.p,/下车.*0 km\/h/))
  await ui.snap('orchard-ride-stopped')
  await ui.press('e')
  await state(ui.p,'骑自行车')
  await ui.show('#walk')
  await ui.snap('orchard-dismounted')
}

export default {needsPlugins:['climate'],entries:{
  park:{drive:park},
  street:{drive:street,needsPlugins:['cycling']}
}}
