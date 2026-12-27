import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'

await verifyDisabled({
  city:process.argv[2]??'hong-kong',
  disabled:['flight'],
  removed:/Flight • regulator|Flight • mask hose|Flight • Blender station|Kestrel 07/,
  expected:['plugins/flight/models/falcon-station.js','plugins/flight/mounted-pose.js','plugins/flight/rig.js'],
  async drive(ui){
    const {p,mobile,report}=ui
    assert.equal(await p.locator('[data-launch="sortie"]').count(),0)
    await ui.snap('street')
    if(mobile)await ui.click('#map')
    else await ui.press('m')
    await ui.show('#atlas')
    assert.equal(await p.locator('[data-destination^="plugin-flight-"]').count(),0)
    const controls=await p.locator('#action:visible, #keys:visible, #deck button:visible, #play-status').allTextContents()
    assert.doesNotMatch(controls.join(' '),/正在登机|正在登機|机舱视角|機艙視角|VTOL接驳|VTOL接駁/)
    assert.deepEqual(report.requests.filter(({pathname})=>/flight-(?:dispatch|turbine|bolt)/.test(pathname)),[])
    await ui.snap('atlas-without-flight')
  }
})
