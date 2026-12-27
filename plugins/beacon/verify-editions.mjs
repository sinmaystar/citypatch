import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {play} from './verify.mjs'

const city=process.argv[2]
const removed=/Harbour lights|港湾引灯|港灣引燈|Light every buoy/
await verifyDisabled({
  city,disabled:['beacon'],removed,
  expected:['index','chart','lantern','rules'].map(name=>'plugins/beacon/'+name+'.js'),
  async drive({mobile,press,click,p,show,hide,snap,report}){
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.equal(await p.locator('#atlas [data-plugin="beacon"]').count(),0)
    assert.doesNotMatch(await p.locator('#atlas').innerText(),removed)
    await snap('no-beacon-in-atlas')
    await click('#resume')
    await hide('#atlas')
    if(!mobile){
      // The street can assign J to another installed activity. Capture its
      // actual response before exiting, including when the key is unused.
      await press('j')
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const status=await p.locator('#play-status').textContent()
      const engaged=await p.locator('#walk.engaged').isVisible()
      report.effects.streetShortcut={status,engaged}
      assert.doesNotMatch(status,removed)
      assert.equal(await p.locator('[data-plugin="beacon"]:visible').count(),0)
      await snap('street-shortcut')
      if(engaged){
        await show('#action')
        await press('e')
      }
    }
    await show('#walk:not(.in-activity):not(.engaged)')
    assert.doesNotMatch(await p.locator('#play-status').textContent(),removed)
    assert.deepEqual(await saved(p,city,'beacon'),{})
    await snap('walking-without-beacon')
  },
  alone:[{mobile:true,locale:'en',drive:play}]
})
