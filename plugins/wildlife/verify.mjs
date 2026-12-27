import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const words={
  en:{study:'Study hoofprints',mark:'Fresh hoofprints',photo:'wildlife photo',field:'tracks 1 / 3',after:'photos 1 / 3'},
  'zh-CN':{study:'辨认蹄迹',mark:'新鲜蹄迹',photo:'野生影像',field:'辨迹 1 / 3',after:'影像 1 / 3'},
  'zh-TW':{study:'辨認蹄跡',mark:'新鮮蹄跡',photo:'野生影像',field:'辨跡 1 / 3',after:'影像 1 / 3'}
}
const bind=code=>'#deck [data-bind="'+code+'"]'

async function track(ui){
  const {p,mobile,locale,press,click,show,hide,snap,action,report}=ui
  const copy=words[locale],use=(key,code)=>mobile?click(bind(code)):press(key)
  await enter(ui)
  await goTo(ui,'bukit-timah')
  await state(p,copy.study)
  await snap('at-the-hoofprints')
  await use('e','KeyE')
  await state(p,copy.mark)
  assert.equal((await saved(p,'singapore','wildlife')).trail,1)
  await snap('identified-track')
  await use('c','KeyC')
  await show('#walk.in-activity')
  await snap('wildlife-viewfinder')
  await use('j','Mouse0')
  await state(p,copy.photo)
  await snap('wildlife-photograph')
  await use('c','KeyC')
  await show('#walk:not(.in-activity) nav')
  if(mobile)await hide(bind('Mouse0'))
  const first=await saved(p,'singapore','wildlife')
  assert(first.photo>0&&first.best>0)
  const album=await saved(p,'singapore','photography')
  const print=Object.keys(album.prints??{}).find(key=>/^wild[0-2]$/.test(key))
  assert(print,'Wildlife print missing from the photo book')
  await goTo(ui,'start')
  await snap('out-of-habitat')
  await action('reload city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  const summary=await p.locator('#saved').innerText()
  assert(summary.includes(copy.field)&&summary.includes(copy.after),summary)
  report.effects.record=await saved(p,'singapore','wildlife')
  assert.deepEqual(report.effects.record,first)
  await snap('field-notes-restored')
  await click('#atlas nav [data-menu="book"]')
  const restored='#book .cityPrints a[data-size="original"]'
  await show(restored)
  const card=p.locator(restored)
  assert.equal(await card.locator('img').getAttribute('src'),album.prints[print].src)
  await card.scrollIntoViewIfNeeded()
  await snap('wildlife-print-restored')
}

export default {needsPlugins:['photography'],city:'singapore',entries:{
  english:{locale:'en',drive:track},
  simplified:{drive:track},
  traditional:{locale:'zh-TW',mobile:true,drive:track}
}}
