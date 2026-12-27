import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const words={
  en:{offer:'Lay a white orchid',exit:'Leave the memorial wall',leave:'Leave',laid:'White orchid laid',reflect:'Reflect at the memorial wall'},
  'zh-CN':{offer:'献一枝白兰花',exit:'离开纪念墙',leave:'离开',laid:'已献上白兰花',reflect:'在纪念墙前静思'},
  'zh-TW':{offer:'獻一枝白蘭花',exit:'離開紀念牆',leave:'離開',laid:'已獻上白蘭花',reflect:'在紀念牆前靜思'}
}
const use='#deck [data-bind="KeyE"]'

async function visit(ui){
  const {p,locale,mobile,press,click,show,hide,snap,action,report}=ui
  const copy=words[locale]
  const interact=()=>mobile?click(use):press('e')
  async function approach(prompt){
    await goTo(ui,'kranji-war-memorial')
    await walkTo(ui,prompt)
    await state(p,prompt)
  }
  await enter(ui)
  await approach(copy.offer)
  await snap('memorial-approach')
  assert.deepEqual(await saved(p,'singapore','remembrance'),{})
  await interact()
  await show('#walk.in-activity')
  await state(p,copy.exit)
  if(mobile){
    assert.equal(await p.locator(use).innerText(),copy.leave)
    await hide('#stick')
  }
  await snap('offering')
  await state(p,copy.laid)
  assert.deepEqual(await saved(p,'singapore','remembrance'),{laid:true})
  await snap('orchid-laid')
  await interact()
  await show('#walk:not(.in-activity) nav')
  if(mobile)await show('#stick')
  await state(p,copy.reflect)
  await snap('standing')
  await action('reload at the city entrance',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await approach(copy.reflect)
  await interact()
  await state(p,copy.exit)
  await snap('orchid-on-revisit')
  await interact()
  await show('#walk:not(.in-activity) nav')
  report.effects.offering=await saved(p,'singapore','remembrance')
  assert.deepEqual(report.effects.offering,{laid:true})
}

export default {city:'singapore',entries:{
  english:{locale:'en',drive:visit},
  simplified:{drive:visit},
  traditional:{locale:'zh-TW',mobile:true,drive:visit}
}}
