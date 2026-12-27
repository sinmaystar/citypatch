import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['rail'],
  expected:['plugins/rail/wayfinding.js','plugins/rail/rolling.js','cities/singapore/layers/rail.js'],
  removed:/MRT platform departure boards|rail\.config\.branches|Train due in/,
  async drive(ui){
    const {p,mobile,press,click,show,hide,fill,snap,action}=ui
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.equal(await p.locator('[data-atlas-layer="rail"]').count(),0)
    await fill('#streetQuery','EW14')
    assert.equal(await p.locator('[data-stop="rail-ew14"]').count(),0)
    await snap('no-train-route')
    // The public atlas accepts surveyed latitude and longitude. This
    // position is on the approach to Raffles Place gate L.
    await fill('#streetQuery','1.28441442, 103.85126732')
    await click('#results button:first-child')
    await click('#travel')
    await hide('#atlas')
    await state(p,'已抵达')
    const verifyStreet=async()=>{
      const visible=await p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
      assert.doesNotMatch(visible.join(' '),/进站|換乘|换乘|候车|列车|短交路/)
      assert.deepEqual(await saved(p,'singapore','rail'),{})
      assert.equal(await p.locator('#walk.in-activity').count(),0)
    }
    await verifyStreet()
    await snap('public-station-entrance')
    if(mobile){
      const world=await p.locator('#world').boundingBox()
      await action('tap the street view',()=>p.touchscreen.tap(world.x+world.width*.55,world.y+world.height*.48),'#world')
    }else await press('e')
    await verifyStreet()
    await snap('no-station-interaction')
  }
})
