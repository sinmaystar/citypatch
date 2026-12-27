import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {state,goTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

async function reload(ui){
  await ui.action('reload district',()=>ui.p.reload({waitUntil:'domcontentloaded'}))
  await ui.show('#city:enabled')
  await enter(ui)
}

async function ledger(p){
  const {coins=0}=await saved(p,'quayside')
  return {coins,trail:await saved(p,'quayside','trail')}
}

async function trail(ui){
  const {p,click,report,snap}=ui
  await enter(ui)
  const stamps=['promenade','orchard','boats']
  for(const [i,name] of stamps.entries()){
    await goTo(ui,'stop-'+name)
    await state(p,'盖章 · ')
    await snap(name)
    await click('[data-bind="KeyE"]')
    await state(p,'印记 '+(i+1)+' / 3')
    await snap('stamped-'+name)
  }
  const result=await ledger(p)
  assert.deepEqual(result.trail,Object.fromEntries(stamps.map(id=>[id,true])))
  assert.equal(result.coins,70)
  await reload(ui)
  await state(p,'印记 3 / 3')
  await click('#map')
  assert.equal(await p.locator('#places .complete').count(),3)
  assert.match(await p.locator('#saved').innerText(),/70 金币/)
  await snap('saved')
  await click('[data-stop="stop-boats"]')
  await state(p,'港口茶亭')
  await click('[data-bind="KeyE"]')
  await snap('revisit')
  report.effects.revisited=await ledger(p)
  assert.deepEqual(report.effects.revisited,result)
}

export default {
  city:'quayside',
  entries:{touch:{mobile:true,drive:trail}}
}

export async function checkCity(ui,{city,map,menu}){
  const stops=map.stops.map(stop=>menu.find(row=>row.id==='stop-'+stop.id))
  for(const stop of stops)assert(stop.label.startsWith('待盖章'))
  if(!stops.length)return
  const first=stops[0]
  await goTo(ui,first.id)
  await state(ui.p,'盖章 · '+first.name)
  await ui.press('e')
  await state(ui.p,'印记 1 / '+stops.length)
  await ui.snap('mark')
  return async()=>{
    await ui.show('[data-stop="'+first.id+'"].complete')
    assert.equal((await saved(ui.p,city,'trail'))[map.stops[0].id],true)
  }
}
