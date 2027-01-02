import assert from 'node:assert/strict'
import {hold} from '../../tools/verification/hold.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'

const words={
  en:{boost:'Boost',wing:'Glide',run:'Sprint',thrust:'Boosting',air:'Starwing open',land:'Back on the ground'},
  'zh-CN':{boost:'喷射',wing:'星翼',run:'加速',thrust:'正在喷射',air:'星翼已展开',land:'已落地'},
  'zh-TW':{boost:'噴射',wing:'星翼',run:'加速',thrust:'正在噴射',air:'星翼已展開',land:'已落地'}
}
const bind=code=>'#deck [data-bind="'+code+'"]'
async function fly(ui){
  const {p,locale,mobile,snap,show,report}=ui
  const copy=words[locale],text=code=>p.locator(bind(code)).innerText()
  await enter(ui)
  // The stage faces the lake. A longer glide can end in swimming
  // mode, which has no walking camera or sprint control.
  await goTo(ui,'botanic-gardens')
  if(mobile){
    assert.equal(await text('Space'),copy.boost)
    assert.equal(await text('ShiftLeft'),copy.run)
  }
  const camera=bind('KeyC')+':visible'
  const hasCamera=mobile&&await p.locator(camera).count()>0
  await snap('before-launch')
  await hold(ui,['Space'],'Space',async()=>{
    await state(p,copy.thrust)
    if(mobile)assert.equal(await p.locator(camera).count(),0)
    else await ui.press('c')
    await state(p,copy.thrust)
    await show('#walk:not(.in-activity) nav')
    await snap('boosting')
    await snap('climb')
  })
  if(mobile)assert.equal(await text('ShiftLeft'),copy.wing)
  await hold(ui,['Shift'],'ShiftLeft',async()=>{
    await state(p,copy.air)
    report.effects.glide=await p.locator('#play-status').textContent()
    await snap('wing-open')
  })
  await state(p,copy.land)
  await show('#walk:not(.in-activity) nav')
  if(mobile){
    if(hasCamera)await show(camera)
    await show('#stick')
    assert.equal(await text('ShiftLeft'),copy.run)
  }
  await snap('back-on-foot')
}

export default {
  editions:[{city:'singapore'}],
  city:'singapore',entries:{
  english:{locale:'en',drive:fly},
  simplified:{drive:fly},
  traditional:{locale:'zh-TW',mobile:true,drive:fly}
}}
