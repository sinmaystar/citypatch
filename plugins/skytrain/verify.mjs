import assert from 'node:assert/strict'
import {saveKey} from '../../src/engine/progress.js'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {paintedDuration} from '../../tools/verification/pacing.mjs'
import {climate} from './verify-climate.mjs'

const text={
  en:{board:'Take the Skytrain to T',title:'Changi Airport Skytrain',towards:'To T2',
    waterfall:'Rain Vortex',keyPhoto:'J Photo',touchPhoto:'Tap Photo',print:'Skytrain window',skip:'Skip'},
  'zh-CN':{board:'搭乘机场轻轨前往 T',title:'樟宜机场轻轨',towards:'前往 T2',
    waterfall:'雨漩涡',keyPhoto:'J 拍照',touchPhoto:'点按拍照',print:'樟宜轻轨车窗',skip:'直达'},
  'zh-TW':{board:'搭乘機場輕軌前往 T',title:'樟宜機場輕軌',towards:'前往 T2',
    waterfall:'雨漩渦',keyPhoto:'J 拍照',touchPhoto:'點按拍照',print:'樟宜輕軌車窗',skip:'直達'}
}

const deck=code=>'#deck [data-bind="'+code+'"]'

async function cross(ui){
  const {p,mobile,locale,click,press,show,hide,snap,report,action}=ui
  const copy=text[locale]
  const control=(key,code)=>mobile?click(deck(code)):press(key)
  const stored=()=>saved(p,'singapore','skytrain')
  await enter(ui)
  await goTo(ui,'terminal-3','atlas')
  await state(p,copy.board+'2')
  await snap('terminal-3')
  assert.deepEqual(await stored(),{})
  await control('e','KeyE')
  await show('#walk.in-activity')
  await state(p,copy.title+' · '+copy.towards)
  // Slow displays need the full cruise speed before Forest Valley.
  // The train still slows at the waterfall for the photo.
  const fast=report.identity.software
  await control('q','KeyQ')
  if(fast){
    // Identical taps in one update count once. Wait two 60 Hz ticks.
    await paintedDuration(p,35)
    await control('q','KeyQ')
  }
  await control('f','KeyF')
  await snap('moving')
  await state(p,copy.waterfall+' · '+(mobile?copy.touchPhoto:copy.keyPhoto),90000)
  await control('j','Mouse0')
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)??'{}').window?.src,saveKey('singapore','skytrain'))
  const photo=(await stored()).window.src
  assert.match(photo,/^data:image\/jpeg;base64,/)
  const score=(await saved(p,'singapore','photography')).landmarks?.vortex?.score
  assert(score>0,'The framed Rain Vortex must receive a landmark score')
  await snap('vortex-photo')
  if(!fast){
    const location=await p.locator('#play-status').textContent()
    if(location?.startsWith(copy.title+' · '+copy.waterfall+' · '))await control('q','KeyQ')
  }
  await state(p,copy.board+'3',90000)
  await show('#walk:not(.in-activity)')
  if(mobile)await hide(deck('KeyQ'))
  await snap('terminal-2')
  const distance=(await saved(p,'singapore','journal')).distances?.skytrain
  assert(distance>=40)
  await control('e','KeyE')
  await show('#walk.in-activity')
  if(mobile)assert.equal(await p.locator(deck('KeyE')).innerText(),copy.skip)
  await control('e','KeyE')
  await show('#walk:not(.in-activity)')
  await state(p,copy.board+'2')
  await snap('reverse-arrival')
  await action('reload after the round trip',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  if(mobile){
    await click('#map')
    await click('#atlas nav [data-menu="book"]')
  }else await press('i')
  const print=p.locator('.reference-body a[download]').filter({has:p.getByRole('img',{name:copy.print,exact:true})})
  await print.waitFor()
  assert.equal(await print.locator('img').getAttribute('src'),photo)
  assert.deepEqual(await saved(p,'hong-kong','skytrain'),{})
  report.effects.ride={terminals:[3,2,3],recordedMetres:distance,score,print:copy.print}
  await snap('reopened-photo')
}

async function rideInWeather(ui){
  const {p,mobile,locale,click,press,show,snap}=ui
  const copy=text[locale]
  const control=(key,code)=>mobile?click(deck(code)):press(key)
  await enter(ui)
  await goTo(ui,'terminal-3')
  await state(p,copy.board+'2')
  await climate(ui,false)
  await control('e','KeyE')
  await show('#walk.in-activity')
  await state(p,copy.title+' · '+copy.towards)
  await control('q','KeyQ')
  await state(p,copy.title+' · Jewel Changi Airport',90000)
  await snap('day-cabin')
  await climate(ui,true)
  await show('#walk.in-activity')
  await snap('rainy-night-cabin')
  await control('e','KeyE')
  await state(p,copy.board+'3')
  await show('#walk:not(.in-activity)')
  await snap('rainy-night-terminal')
}

export default {editions:[{city:'singapore',needsPlugins:['climate']}],needsPlugins:['photography','journal'],city:'singapore',entries:{
  'en-keyboard':{locale:'en',drive:cross},
  'zh-cn-keyboard':{locale:'zh-CN',drive:cross},
  'zh-tw-keyboard':{locale:'zh-TW',drive:cross},
  'en-touch':{locale:'en',mobile:true,drive:cross},
  'zh-cn-touch':{locale:'zh-CN',mobile:true,drive:cross},
  'zh-tw-touch':{locale:'zh-TW',mobile:true,drive:cross},
  'climate-keyboard':{locale:'en',needsPlugins:['climate'],drive:rideInWeather},
  'climate-touch':{locale:'en',mobile:true,needsPlugins:['climate'],drive:rideInWeather}
}}
