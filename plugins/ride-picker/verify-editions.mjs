import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'

await verifyDisabled({
  city:process.argv[2]??'hong-kong',
  disabled:['ride-picker'],
  removed:/#dispatch \.summon|Close vehicle panel|收起呼叫面板/,
  expected:['plugins/ride-picker/index.js'],
  async drive({p,mobile,show,snap,press,click}){
    await show('#walk')
    assert.equal(await p.locator('#deck [data-bind="menu-dispatch"]').count(),0)
    if(mobile){
      const car='#deck [data-bind="Digit8"]'
      await show(car)
      await click(car)
      await p.waitForFunction(()=>/点互动驾驶|點互動駕駛|Tap Interact to drive/.test(globalThis.document.querySelector('#play-status').textContent))
      await snap('direct-request')
      await click('#map')
    }
    else await press('m')
    await show('#atlas [data-menu="motors"]')
    assert.equal(await p.locator('[data-menu="dispatch"],#dispatch').count(),0)
    await snap('map-without-chooser')
    await click('#atlas [data-menu="motors"]')
    await show('#motRoom')
    await snap('independent-garage')
  }
})
