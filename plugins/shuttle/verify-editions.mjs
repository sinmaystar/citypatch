import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

await verifyDisabled({
  city:'xian',disabled:['shuttle'],
  expected:['cities/xian/layers/guideway.js','plugins/shuttle/cabin.js','plugins/shuttle/ride.js'],
  removed:/shuttle-coves|Missing street exit|SkyShuttle picture saved|已保存云巴沿途照片/,
  async drive(ui){
    const {p,mobile,click,press,fill,show,hide,snap}=ui
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    const search='#places input[type="search"]'
    await fill(search,'时代广场')
    assert.equal(await p.locator('[data-destination^="plugin-shuttle:"]').count(),0)
    // Return to the normal boarding point through the public coordinate search.
    await fill(search,'34.16837739, 108.86249333')
    const pin='#places .atlas-entry'
    assert.equal(await p.locator(pin).count(),1)
    assert.match(await p.locator(pin).innerText(),/34\.16837739, 108\.86249333/)
    await click(pin)
    if(await p.locator('#atlas #travel').isVisible())await click('#travel')
    await hide('#atlas')
    await state(p,'已抵达',60000)
    await show('#walk:not(.in-activity)')
    const visible=await p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch(visible.join(' '),/进站 · 云巴|云巴沿途|快进至/)
    assert.deepEqual(await saved(p,'xian','shuttle'),{})
    await snap('ordinary-street')
  }
})
