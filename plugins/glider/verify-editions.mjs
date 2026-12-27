import assert from 'node:assert/strict'
import {hold} from '../../tools/verification/hold.mjs'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state} from '../../tools/verification/places.mjs'

await verifyDisabled({
  city:process.argv[2]??'singapore',
  disabled:['glider'],
  removed:/avatar-thrust|starlight-foil/,
  expected:['plugins/glider/rig/pose.js','plugins/glider/rig/wing.js','plugins/glider/propulsion.js'],
  async drive(ui){
    const {p}=ui
    await state(p,'鱼尾狮公园')
    await ui.snap('walking')
    await hold(ui,['Space'],'Space',async()=>{
      // The ordinary jump lasts longer than the .17 s boost threshold.
      const {controls,frames}=await p.evaluate(async()=>{
        const observed=new Set(),start=performance.now()
        let frames=0
        while(frames<28||performance.now()-start<600){
          frames++
          await new Promise(resolve=>globalThis.requestAnimationFrame(resolve))
          for(const el of globalThis.document.querySelectorAll('#action,#keys,#deck button,#play-status')){
            if(el.getClientRects().length)observed.add(el.innerText)
          }
        }
        return {controls:[...observed],frames}
      })
      assert.ok(controls.length)
      assert.doesNotMatch(controls.join(' '),/正在喷射|星翼已展开|喷射|噴射/)
      ui.report.effects.heldJumpFrames=frames
    })
    await ui.snap('ordinary-jump')
  }
})
