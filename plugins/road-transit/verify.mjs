import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const words={
  en:{board:'Board 611 to Dachaishi',moving:'Next stop, Bell Tower East',bell:'Stop requested at Bell Tower East',
    front:'Front seat',window:'Window seat',exit:'Arrive now',arrive:'Arrived at Bell Tower East',total:'1 bus ride'},
  'zh-CN':{board:'乘 611 路 · 开往大差市',moving:'下一站 钟楼东',bell:'已按铃 · 钟楼东下车',
    front:'前排',window:'靠窗',exit:'直达下车',arrive:'已到站 · 钟楼东',total:'公交 1 次'},
  'zh-TW':{board:'搭 611 路 · 開往大差市',moving:'下一站 鐘樓東',bell:'已按鈴 · 鐘樓東下車',
    front:'前排',window:'靠窗',exit:'直達下車',arrive:'已到站 · 鐘樓東',total:'公車 1 次'}
}
const deck=code=>'#deck [data-bind="'+code+'"]'

async function ride(ui){
  const {p,locale,mobile,snap,report}=ui
  const copy=words[locale]
  const control=(key,code)=>mobile?ui.click(deck(code)):ui.press(key)
  const record=()=>saved(p,'xian','road-transit')
  await enter(ui)
  const other=await saved(p,'xian','driving')
  await goTo(ui,'plugin-road-transit:bell-west-east','atlas')
  await state(p,copy.board)
  await snap('at-kerb')
  await control('e','KeyE')
  await state(p,copy.moving)
  await state(p,/· [1-9][0-9]* km\/h/,60000)
  await snap('through-windscreen')
  await control('Space','Space')
  await state(p,copy.window)
  if(mobile)await p.locator(deck('Space')).filter({hasText:copy.front}).waitFor()
  await snap('at-window')
  await control('f','KeyF')
  await state(p,copy.bell)
  if(mobile)assert.equal(await p.locator(deck('KeyE')).innerText(),copy.exit)
  report.effects.bell=await p.locator('#play-status').textContent()
  await snap('request')
  await control('e','KeyE')
  await state(p,copy.arrive)
  await snap('alighted')
  if(mobile)assert.equal(await p.locator(deck('KeyF')).isVisible(),false)
  const trip=await record()
  assert.equal(trip.rides,1)
  assert.equal(trip.from,'bell-west-east')
  assert.equal(trip.to,'bell-east-east')
  assert(trip.metres>500)
  report.effects.trip=trip
  if(mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#atlas')
  assert((await p.locator('#saved').innerText()).includes(copy.total))
  await ui.action('reload',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  if(mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#atlas')
  assert((await p.locator('#saved').innerText()).includes(copy.total))
  assert.deepEqual(await record(),trip)
  assert.deepEqual(await saved(p,'xian','driving'),other)
  await snap('trip-log')
}

export default {city:'xian',editions:[{city:'xian'}],entries:{
  'zh-cn-keyboard':{locale:'zh-CN',drive:ride},
  'zh-cn-touch':{locale:'zh-CN',mobile:true,viewport:{width:740,height:360},drive:ride},
  'zh-tw-touch':{locale:'zh-TW',mobile:true,viewport:{width:852,height:393},drive:ride},
  'en-touch':{locale:'en',mobile:true,viewport:{width:390,height:844},drive:ride}
}}
