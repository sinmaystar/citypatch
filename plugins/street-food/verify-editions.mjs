import assert from 'node:assert/strict'
import {settings,removalSet} from '../../tools/plugins/registry.mjs'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {goTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {readCatalog} from '../../tools/locales.mjs'

const city=process.argv[2]??'xian'
assert.equal(city,'xian')
await verifyDisabled({
  city,disabled:removalSet(settings('cities/'+city),['street-food']),
  expected:['index.js','menu.js','serving.js','dishes.js'].map(file=>'plugins/street-food/'+file),
  removed:/试吃盖章|本摊已盖章|One free sample at this stall|plugin-street-food:/,
  async drive(ui){
    const {p,report,snap}=ui
    if(ui.mobile)await ui.click('#map')
    else await ui.press('m')
    await ui.show('#atlas')
    assert.equal(await p.locator('[data-destination^="plugin-street-food:"]').count(),0)
    await snap('atlas-without-food-stops')
    await ui.click('#back')
    await ui.hide('#atlas')
    await goTo(ui,'wall')
    await ui.show('#walk:not(.in-activity)')
    await snap('walking-without-food-menu')
    const copy=readCatalog('plugins/street-food/locales')[ui.locale]
    const status=await p.locator('#play-status').innerText()
    assert.ok(!status.includes(copy.first)&&!status.includes(copy.stamped))
    for(const label of [copy.sample,copy.buy,copy.serve]){
      assert.equal(await p.locator('#deck [data-bind]:visible').filter({hasText:label}).count(),0)
    }
    assert.deepEqual(await saved(p,city,'street-food'),{})
    report.effects.atWall=status
  }
})
