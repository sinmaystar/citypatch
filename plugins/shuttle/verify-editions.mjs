import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'

await verifyDisabled({
  city:'xian',disabled:['shuttle'],
  expected:['cities/xian/layers/guideway.js','plugins/shuttle/cabin.js','plugins/shuttle/ride.js'],
  removed:/shuttle-coves|Missing street exit|SkyShuttle picture saved|已保存云巴沿途照片/,
  async drive(ui){
    const {p,mobile,click,press,show,hide,snap}=ui
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.equal(await p.locator('[data-destination^="plugin-shuttle:"]').count(),0)
    await click('[data-stop="bell"]')
    if(await p.locator('#atlas #travel').isVisible())await click('#travel')
    await hide('#atlas')
    await show('#walk:not(.in-activity)')
    await snap('ordinary-street')
  }
})
