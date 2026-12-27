import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {saveKey} from '../../src/engine/progress.js'

const labels={en:['Request a vehicle','Request','Close vehicle panel'],
  'zh-CN':['呼叫载具','呼叫','收起呼叫面板'],'zh-TW':['呼叫載具','呼叫','收起呼叫面板']}

async function drive(ui){
  const {p,locale,mobile,click,show,hide,snap,press,report}=ui
  await enter(ui)
  const [title,verb,close]=labels[locale]
  const touch='[data-bind="menu-dispatch"]'
  if(mobile){
    assert.equal(await p.locator('#deck [data-bind="Digit8"]').count(),0)
    await click(touch)
  }
  else{
    await press('m')
    await click('#atlas [data-menu="dispatch"]')
  }
  await show('#dispatch')
  assert.equal(await p.locator('#dispatch h2').innerText(),title)
  const card=p.locator('#dispatch [data-summon="Digit8"]')
  const name=await card.getAttribute('aria-label')
  assert(name.startsWith(verb)&&name.includes(' · '))
  const image=await card.locator('img').evaluate(async image=>{
    await image.decode()
    const {left,right}=image.getBoundingClientRect()
    return {width:image.naturalWidth,fits:left>=0&&right<=innerWidth}
  })
  assert(image.width>100&&image.fits)
  await snap('deliveries')
  report.effects.request={title,name,image}
  await click('#dispatch [aria-label="'+close+'"]')
  await hide('#dispatch')
  if(mobile)await show(touch)
  await show('#walk:not(.in-activity)')
  const key=saveKey(report.city,'ride-picker')
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),null)
  await snap('walking')
}

export default {
  editions:[{city:'hong-kong',needsPlugins:['driving']}],
  needsPlugins:['driving'],
  entries:{
    english:{city:'singapore',locale:'en',drive},
    compact:{city:'hong-kong',mobile:true,viewport:{width:320,height:568},drive},
    traditional:{city:'hong-kong',mobile:true,locale:'zh-TW',drive}
  }
}
