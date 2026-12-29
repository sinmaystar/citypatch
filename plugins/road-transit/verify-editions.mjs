import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {saved} from '../../tools/verification/progress.mjs'

await verifyDisabled({
  city:'xian',disabled:['road-transit'],
  expected:['plugins/road-transit/index.js','plugins/road-transit/models/coach.js','cities/xian/layers/urban-roads.js'],
  removed:/urban-fleet[.]gz|city-bus-glazing|plugin-road-transit:/,
  async drive(ui){
    if(ui.mobile)await ui.click('#map')
    else await ui.press('m')
    await ui.show('#atlas')
    assert.equal(await ui.p.locator('[data-destination^="plugin-road-transit:"]').count(),0)
    await ui.snap('without-buses')
    await ui.click('#back')
    await ui.hide('#atlas')
    await ui.snap('street')
    assert.deepEqual(await saved(ui.p,'xian','road-transit'),{})
  }
})
