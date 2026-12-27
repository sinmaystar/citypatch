import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state,goTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['overlook'],
  expected:['plugins/overlook/index.js','cities/singapore/layers/seated-views.js'],
  removed:/坐下看风景|Sit and enjoy the view|Jewel Forest Valley Benches|从座位上起身/,
  async drive(ui){
    const {p,mobile,press,click,fill,show,snap}=ui
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    await fill('#streetQuery','森林谷座席')
    assert.equal(await p.locator('[data-destination="plugin-overlook:forest-benches"]').count(),0)
    assert.equal(await p.locator('[data-stop="plugin-overlook:forest-benches"]').count(),0)
    await snap('map-without-seating-plugin')
    await click('#back')
    await goTo(ui,'henderson-waves')
    await state(p,'亨德森波浪桥')
    assert.doesNotMatch(await p.locator('#play-status').textContent(),/坐下看风景|从座位上起身/)
    if(mobile){
      await show('#stick')
      assert.doesNotMatch((await p.locator('#deck button').allTextContents()).join(' '),/换景|起身/)
    }
    else await press('e')
    assert.doesNotMatch(await p.locator('#play-status').textContent(),/坐下看风景|从座位上起身/)
    await snap('bridge-without-seating-controls')
    await goTo(ui,'jewel-rain-vortex')
    await state(p,'雨漩涡水幕')
    await snap('jewel-public-gallery-still-open')
    assert.deepEqual(await saved(p,'singapore','overlook'),{})
  }
})
