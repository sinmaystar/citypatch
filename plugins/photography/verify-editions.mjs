import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['photography'],
  expected:['plugins/photography/meter.js','cities/singapore/layers/photo-art.js',
    'cities/singapore/people/portrait-art.json'],
  removed:/cityBook/,
  async drive(ui){
    const {p,mobile,press,click,show,hide,fill,snap}=ui
    const openMap=()=>mobile?click('#map'):press('m')
    await openMap()
    await show('#atlas')
    const album='#atlas nav [data-menu="book"]'
    if(await p.locator(album).isVisible()){
      await click(album)
      await show('#book')
      await hide('#book .cityBook')
      if(mobile)await click('#book [aria-label="关闭"]')
      else await press('Escape')
      await hide('#book')
      if(!await p.locator('#atlas').isVisible())await openMap()
    }
    assert.equal(await p.locator('[data-destination^="photo-"]').count(),0)
    await fill('#streetQuery','雨漩涡水幕')
    await click('[data-stop="jewel-rain-vortex"]')
    await click('#travel')
    await hide('#atlas')
    await state(p,'已抵达 · 雨漩涡水幕')
    if(!mobile)await press('c')
    await show('#walk:not(.in-activity):not(.engaged)')
    await hide('#deck [data-bind="KeyC"],#deck [data-bind="Mouse0"]')
    assert.deepEqual(await saved(p,'singapore','photography'),{})
    await snap('ordinary-rain-vortex')
  }
})
