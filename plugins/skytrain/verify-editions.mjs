import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {state} from '../../tools/verification/places.mjs'
import {climate} from './verify-climate.mjs'

await verifyDisabled({
  city:'singapore',
  disabled:['skytrain'],
  expected:['plugins/skytrain/railway.js','plugins/skytrain/fleet.js','plugins/skytrain/doors.js','plugins/skytrain/crystal.js',
    'plugins/skytrain/guidebooks.js','plugins/skytrain/audio.js','cities/singapore/layers/skytrain.js'],
  removed:/reflectionCenters|railDepth|Carbody \/ aluminium and door assemblies|Cabins \/ curved windows|CarProps \/ spinner carry-on|Skytrain \/ folded terminal guidebooks|C H A N G I {5}S K Y T R A I N/,
  async drive(ui){
    const {p,mobile,press,click,show,hide,fill,snap}=ui
    async function travel(query,id){
      if(mobile)await click('#map')
      else await press('m')
      await show('#streetQuery')
      assert.equal(await p.locator('[data-destination="terminal-3"],[data-stop="terminal-3"]').count(),0)
      await fill('#streetQuery',query)
      await click('[data-stop="'+id+'"]')
      await click('#travel')
      await hide('#atlas')
    }
    await travel('樟宜机场三号航站楼','changi-airport-terminal-3')
    await state(p,'已抵达 · 樟宜机场三号航站楼')
    if(!mobile)await press('e')
    await show('#walk:not(.in-activity)')
    const text=await p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch(text.join(' '),/搭乘机场轻轨|直达|樟宜轻轨车窗/)
    await snap('ordinary-terminal-3')
    await climate(ui,false)
    await travel('雨漩涡水幕','jewel-rain-vortex')
    await state(p,'已抵达 · 雨漩涡水幕')
    await snap('day-rain-vortex')
    await climate(ui,true)
    await show('#walk:not(.in-activity)')
    await snap('rainy-night-rain-vortex')
    await travel('星耀樟宜天悬桥','jewel-canopy-bridge')
    await state(p,'已抵达 · 星耀樟宜天悬桥')
    await snap('night-canopy-and-guideway')
  }
})
