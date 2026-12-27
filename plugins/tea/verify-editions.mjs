import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {forward,goTo} from '../../tools/verification/places.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['tea'],
  expected:['plugins/tea/index.js','plugins/tea/teaware.js'],
  removed:/White dot shows the final volume|入座斟茶/,
  async drive(ui){
    const {p,mobile,press,snap,show}=ui
    await goTo(ui,'raffles-grand-lobby')
    await forward(ui,()=>p.waitForTimeout(1750))
    const status=p.locator('#play-status')
    assert.doesNotMatch(await status.textContent(),/入座斟茶|离席/)
    if(!mobile)await press('e')
    await show('#walk:not(.in-activity)')
    assert.equal(await p.locator('#deck [data-bind="Mouse0"]:visible').count(),0)
    assert.doesNotMatch(await status.textContent(),/入座斟茶|离席/)
    await snap('raffles-lobby-without-tea')
  }
})
