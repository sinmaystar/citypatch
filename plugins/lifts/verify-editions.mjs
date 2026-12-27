import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['lifts'],
  expected:['plugins/lifts/conveyance.js','plugins/lifts/hud.js','cities/singapore/layers/lift-landings.js'],
  removed:/乘 7 号电梯前往 The Pod|Take Lift 7 to The Pod|乘电梯下楼|飯店三樓 · 搭電梯回大廳/,
  async drive(ui){
    const {p,mobile,press,show,snap}=ui
    await goTo(ui,'national-library-building')
    await state(p,'国家图书馆')
    if(!mobile)await press('e')
    await show('#walk:not(.in-activity)')
    const prompts=async()=>p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch((await prompts()).join(' '),/乘 7 号电梯|换层|乘电梯/)
    await snap('public-library')
    await goTo(ui,'jewel-rain-vortex')
    await state(p,'雨漩涡水幕')
    await show('#walk:not(.in-activity)')
    assert.doesNotMatch((await prompts()).join(' '),/换层|乘电梯/)
    await snap('public-waterfall')
    assert.deepEqual(await saved(p,'singapore','lifts'),{})
  }
})
