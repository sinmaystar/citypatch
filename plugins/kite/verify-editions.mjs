import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['kite'],
  expected:[
    'plugins/kite/model.js',
    'cities/singapore/places/barrage/barrage-kites.js',
    'cities/singapore/places/barrage/kite-pose.js'
  ],
  removed:/Marina Barrage • kite reels|Marina Green Roof • delta sail|plugin-kite:green-roof/,
  async drive(ui){
    const {p,mobile,press,click,show,hide,snap,report}=ui
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.equal(await p.locator('[data-destination="plugin-kite:green-roof"],[data-stop="plugin-kite:green-roof"]').count(),0)
    await click('#back')
    await hide('#atlas')
    await goTo(ui,'marina-barrage-green-roof')
    await state(p,'已抵达 · 滨海堤坝屋顶草坪')
    await snap('public-green-roof')
    const controls=await p.locator('#action:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch(controls.join(' '),/接过线轮|交还风筝|线长|跟随/)
    assert.equal(await p.locator('#walk.in-activity').count(),0)
    report.effects.publicLandmark='marina-barrage-green-roof'
  }
})
