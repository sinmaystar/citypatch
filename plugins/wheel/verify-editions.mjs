import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'

import {ride} from './verify.mjs'
import {readCatalog} from '../../tools/locales.mjs'

const copy=readCatalog('src/engine/locales')
await verifyDisabled({
  alone:Object.keys(copy).map((locale,i)=>({
    locale,mobile:i!==0,drive:ui=>ride(ui,{empty:copy[locale]['guide.empty']})
  })),
  city:'singapore',
  disabled:['wheel'],
  expected:[
    'plugins/wheel/index.js',
    'cities/singapore/places/resort/flyer-ride.js',
    'cities/singapore/art/sg-resort/flyer-ride.js',
    'sg-sites:model-flyer-ride.gz'
  ],
  removed:/Singapore Flyer • occupied capsule|Cabin \/ brushed hoops|Left gate \/ portal/,
  async drive(ui){
    const {p,mobile,press,click,show,hide,snap,report}=ui
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.equal(await p.locator('[data-destination="boarding"],[data-stop="boarding"]').count(),0)
    await click('#back')
    await hide('#atlas')
    await goTo(ui,'singapore-flyer')
    await state(p,'已抵达 · 摩天观景轮')
    await snap('rotating-exterior')
    assert(report.requests.some(({pathname})=>/\/model-flyer-[A-Z0-9]+\.gz$/i.test(pathname)),
      'The passive Flyer packet should still load')
    const controls=await p.locator('#action:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch(controls.join(' '),/搭乘新加坡摩天轮|返回摩天轮入口|登上观景舱/)
    assert.equal(await p.locator('#walk.in-activity').count(),0)
    report.effects.publicLandmark='singapore-flyer'
  }
})
