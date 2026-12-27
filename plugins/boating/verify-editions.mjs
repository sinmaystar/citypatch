import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'

const words=readCatalog('plugins/boating/locales')
const berths=p=>p.locator('[data-destination^="boat-"],[data-stop^="boat-"]').evaluateAll(nodes=>
  [...new Set(nodes.map(n=>n.dataset.stop||n.dataset.destination).filter(id=>/^boat-\d+$/.test(id)))])

async function board(ui){
  const {p,mobile,press,click,show,hide,snap,locale,report}=ui
  const text=words[locale]
  await enter(ui)
  const interact=()=>mobile?click('[data-bind="KeyE"]'):press('e')
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  const ids=await berths(p)
  assert.deepEqual(ids,['boat-3'])
  report.effects.berths=ids
  await click('#back')
  await hide('#atlas')
  await goTo(ui,'boat-3','quay')
  await state(p,text.drive)
  await p.evaluate(async()=>{
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
  })
  await snap('on-bank')
  await interact()
  await state(p,text.exit)
  await state(p,/(?:^|\s)0 km\/h/)
  await snap('at-helm')
  await interact()
  await state(p,text.drive)
  await p.waitForTimeout(950)
  await state(p,text.drive)
  await snap('on-bank-again')
  assert.doesNotMatch(await p.locator('#play-status').innerText(),/km\/h/)
}

await verifyDisabled({
  city:'singapore',disabled:['boating'],
  expected:['plugins/boating/index.js','plugins/boating/wake.js','plugins/boating/models/hull-mesh.js'],
  removed:/R E E F    1 8|请靠近空旷的岸边再下船/,
  async drive({p,click,press,show,snap,mobile}){
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
    assert.deepEqual(await berths(p),[])
    assert.equal(await p.locator('[data-stop="boat-quay"],[data-destination="boat-quay"]').count(),1)
    await snap('no-boat-berths')
    await click('#back')
    assert.equal(await p.locator('[data-summon="Digit0"]').count(),0)
  },
  alone:[{locale:'en',drive:board},{locale:'zh-TW',mobile:true,drive:board}]
})
