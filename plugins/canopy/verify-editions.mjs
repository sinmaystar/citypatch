import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state} from '../../tools/verification/places.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['canopy'],
  expected:['plugins/canopy/route.js','plugins/canopy/board.js'],
  removed:/01 {4}THE SEED|finger board 1|solve\.title/,
  async drive(ui){
    const {p,mobile,press,click,show,hide,fill,snap}=ui
    if(mobile)await click('#map')
    else await press('m')
    await show('#streetQuery')
    await fill('#streetQuery','星耀樟宜天悬桥')
    await click('[data-stop="jewel-canopy-bridge"]')
    await click('#travel')
    await hide('#atlas')
    await state(p,'已抵达 · 星耀樟宜天悬桥')
    const text=await p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch(text.join(' '),/开始计时|解开迷宫牌/)
    await snap('ordinary-canopy-bridge')
    if(mobile)await click('#map')
    else await press('m')
    await show('#streetQuery')
    await fill('#streetQuery','绿篱迷宫')
    assert.equal(await p.locator('[data-destination="plugin-canopy:maze"],[data-stop="plugin-canopy:maze"]').count(),0)
    await snap('no-maze-destination')
  }
})
