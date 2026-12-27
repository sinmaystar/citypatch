import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const text={
  en:{up:'Take Lift 7 to The Pod',down:'Take the lift back to the ground floor',
    travelling:'Lift to The Pod gallery',top:'The Pod gallery · Floor 16',ground:'National Library · Floor 1'},
  'zh-CN':{up:'乘 7 号电梯前往 The Pod',down:'乘电梯返回图书馆底层',
    travelling:'电梯前往 The Pod 展厅',top:'The Pod 展厅 · 16 层',ground:'国家图书馆 · 1 层'},
  'zh-TW':{up:'搭 7 號電梯前往 The Pod',down:'搭電梯返回圖書館底層',
    travelling:'電梯前往 The Pod 展廳',top:'The Pod 展廳 · 16 樓',ground:'國家圖書館 · 1 樓'}
}

async function library(ui){
  const {p,mobile,locale,click,press,show,snap,report,action}=ui
  const copy=text[locale]
  const interact=()=>mobile?click('#deck [data-bind="KeyE"]'):press('e')
  await enter(ui)
  await goTo(ui,'national-library-building','atlas')
  await state(p,copy.up)
  await snap('lift-7')
  await interact()
  await p.locator('#walk.in-activity[hidden]').waitFor({state:'attached'})
  await state(p,copy.travelling)
  await action('watch the lift floor indicator',()=>p.waitForTimeout(480))
  await snap('ascending',{check:false})
  await state(p,copy.top)
  await show('#walk:not(.in-activity)')
  await state(p,copy.down)
  await snap('gallery')
  await interact()
  await p.locator('#walk.in-activity[hidden]').waitFor({state:'attached'})
  await state(p,copy.ground)
  await show('#walk:not(.in-activity)')
  await state(p,copy.up)
  await snap('ground-floor')
  assert.deepEqual(await saved(p,'singapore','lifts'),{})
  await action('reload after returning to the ground floor',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  await show('#walk:not(.in-activity)')
  assert(!(await p.locator('#play-status').innerText()).includes(copy.up))
  assert.deepEqual(await saved(p,'singapore','lifts'),{})
  await goTo(ui,'national-library-building')
  await state(p,copy.up)
  report.effects.library={floors:[1,16,1],temporaryTripReset:true}
  await snap('lift-ready-again')
}

export default {city:'singapore',editions:[{city:'singapore'}],entries:{
  'en-keyboard':{locale:'en',drive:library},
  'zh-cn-keyboard':{locale:'zh-CN',drive:library},
  'zh-tw-keyboard':{locale:'zh-TW',drive:library},
  'en-touch':{locale:'en',mobile:true,drive:library},
  'zh-cn-touch':{locale:'zh-CN',mobile:true,drive:library},
  'zh-tw-touch':{locale:'zh-TW',mobile:true,drive:library}
}}
