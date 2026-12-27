import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {saved} from '../../tools/verification/progress.mjs'

await verifyDisabled({
  city:process.argv[2]??'singapore',disabled:['climate'],
  expected:['plugins/climate/index.js','plugins/climate/locales/en.json'],
  removed:/weatherbox|sundial|clock-timeline|Time and weather/,
  async drive({p,mobile,snap,press,show,click,report}){
    await show('#walk')
    if(!mobile)await press('n')
    await show('#walk')
    assert.equal(await p.locator('#weatherbox,style[data-plugin="climate"]').count(),0)
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.equal(await p.locator('[data-menu="weatherbox"]').count(),0)
    await snap('no-climate-menu')
    assert.deepEqual(await saved(p,report.city,'climate'),{})
  }
})
