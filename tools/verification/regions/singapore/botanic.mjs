import assert from 'node:assert/strict'
import {enter} from '../../enter.mjs'
import {recordApproach} from '../../motion.mjs'
import {goTo,state} from '../../places.mjs'

async function weather(ui,hour){
  await ui.press('n')
  await ui.show('#weatherbox')
  const preset='[data-hour="'+hour+'"]'
  await ui.click(preset)
  assert.equal(await ui.p.locator(preset).getAttribute('aria-pressed'),'true')
  await ui.action('set fixed time',()=>ui.p.locator('#pace').selectOption('0'),'#pace')
  await ui.click('[data-sky="clear"]')
  await ui.click('#accept')
  await ui.hide('#weatherbox')
  await ui.p.waitForTimeout(900)
}

async function hold(ui,key,drive){
  await ui.action('hold '+key,()=>ui.p.keyboard.down(key))
  try{await drive()}
  finally{await ui.action('release '+key,()=>ui.p.keyboard.up(key))}
}

async function walk(ui){
  await enter(ui)
  await goTo(ui,'symphony-stage')
  await ui.press('v')
  await ui.p.locator('#view[aria-pressed="true"]').waitFor({state:'attached'})
  await weather(ui,13.066)
  await ui.snap('clear-lake')
  await weather(ui,20.01667)
  await ui.snap('night-lake')
  await weather(ui,13.066)
  await recordApproach(ui,()=>hold(ui,'w',()=>ui.p.waitForTimeout(3100)))
  await ui.snap('waded-to-stage')
  await goTo(ui,'symphony-stage')
  await hold(ui,'d',()=>ui.p.waitForTimeout(1850))
  await ui.snap('walked-along-lawn')
  await goTo(ui,'swan-lake')
  await ui.snap('swan-lake')
}

async function fly(ui){
  await enter(ui)
  await goTo(ui,'symphony-stage')
  await weather(ui,13.066)
  await ui.snap('lake-before-boost')
  await recordApproach(ui,async()=>{
    await hold(ui,'Space',async()=>{
      await state(ui.p,'正在喷射')
      await ui.p.waitForTimeout(1480)
    })
    await hold(ui,'Shift',async()=>{
      await state(ui.p,'星翼已展开')
      await hold(ui,'ArrowDown',()=>ui.p.waitForTimeout(365))
      await ui.snap('aerial-roof-and-lawn')
      await ui.p.waitForTimeout(470)
    })
  })
  await state(ui.p,'已落地')
  await ui.snap('back-on-foot')
}

export default {needsPlugins:['climate'],entries:{
  lake:{drive:walk},
  air:{drive:fly,needsPlugins:['glider']}
}}
