import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {play} from './verify.mjs'

const city=process.argv[2]
const removed=/Cargo Shuffle|码头移箱|碼頭移箱|Perfect load!/
await verifyDisabled({
  city,disabled:['cargo'],removed,
  expected:['index','cabinet','panel','yard','plinth'].map(file=>'plugins/cargo/'+file+'.js'),
  async drive({p,show,hide,click,press,mobile,snap}){
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.equal(await p.locator('[data-destination="plugin-cargo:crane"]').count(),0)
    assert.doesNotMatch(await p.locator('#atlas').innerText(),removed)
    await snap('no-crane-on-map')
    await click('#resume')
    await hide('#atlas')
    if(!mobile){
      // J is local to the crane while it owns focus. On the street a
      // different installed activity may legitimately respond to it.
      await press('j')
      await snap('street-shortcut')
      assert.doesNotMatch(await p.locator('#play-status').textContent(),removed)
      if(await p.locator('#walk.engaged').isVisible()){
        await show('#action')
        await press('e')
      }
    }
    await show('#walk:not(.in-activity)')
    assert.doesNotMatch(await p.locator('#play-status').textContent(),removed)
    assert.deepEqual(await saved(p,city,'cargo'),{})
    await snap('walking')
  },
  alone:[{mobile:true,locale:'en',drive:play}]
})
