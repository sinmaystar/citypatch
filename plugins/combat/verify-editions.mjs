import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state} from '../../tools/verification/places.mjs'

const city=process.argv[2]??'singapore'
await verifyDisabled({
  city,
  disabled:city==='singapore'?['combat','tank']:['combat'],
  removed:/strike-edge|guard-point|strikeEdge|guardPoint|Cutlass trail|charged-barrel|Moving magazine|(?:boss|brute|gunner)-(?:harness|mask|far)/,
  expected:['plugins/combat/rig/animation.js','plugins/combat/rig/contacts.js','plugins/combat/rig/knockdown.js'],
  async drive(ui){
    const {mobile}=ui
    await state(ui.p,city==='xian'?'钟楼环岛':'鱼尾狮公园')
    await ui.snap('walking')
    assert.equal(await ui.p.locator('#deck [data-bind="KeyB"]:visible').count(),0)
    if(!mobile)await ui.press('b')
    await ui.p.waitForFunction(()=>new Promise(resolve=>globalThis.requestAnimationFrame(()=>resolve(true))))
    const controls=await ui.p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch(controls.join(' '),/取出装备|收起装备|短鳍冲锋枪|游隼狙击枪|挥刀|弹反/)
    await ui.snap('gear-unavailable')
  }
})
