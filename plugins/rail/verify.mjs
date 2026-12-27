import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const text={
  en:{call:'Next stop City Hall',due:/Train due in \d+ seconds?|Train at platform/,enter:'Enter station · EW14 Raffles Place',approach:/Wait · |Board · /,outbound:/Skip to /,
    next:/Get off · |Skip to /,landed:/Arrived at .* · Central exit or keep riding/,exit:'Station exit',
    moving:'Train moving',seated:'Seated',seat:'Sit',stand:'Stand',log:'1 train trip'},
  'zh-CN':{call:'下一站 政府大厦',due:/列车 \d+ 秒后到站|列车已到站/,enter:'进站 · EW14 莱佛士坊',approach:/候车 · |上车 · /,outbound:/到下一站 · /,
    next:/下车 · |到下一站 · /,landed:/已到 .* · 前往中央出口或继续搭乘/,exit:'出站',
    moving:'列车行驶中',seated:'就座',seat:'坐下',stand:'起身',log:'乘轨道列车 1 次'},
  'zh-TW':{call:'下一站 政府大廈',due:/列車 \d+ 秒後到站|列車已到站/,enter:'進站 · EW14 萊佛士坊',approach:/候車 · |上車 · /,outbound:/到下一站 · /,
    next:/下車 · |到下一站 · /,landed:/已到 .* · 前往中央出口或繼續搭乘/,exit:'出站',
    moving:'列車行駛中',seated:'就座',seat:'坐下',stand:'起身',log:'搭乘軌道列車 1 次'}
}

const deck=code=>'#deck [data-bind="'+code+'"]'

async function metro(ui){
  const {p,mobile,locale,click,press,show,hide,fill,snap,report,action}=ui
  const copy=text[locale]
  const control=(key,code)=>mobile?click(deck(code)):press(key)
  const stored=()=>saved(p,'singapore','rail')
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await click('[data-atlas-layer="rail"]')
  await fill('#streetQuery','EW14')
  await click('[data-stop="rail-ew14"]')
  await snap('atlas')
  await click('#travel')
  await hide('#atlas')
  await state(p,copy.enter)
  await snap('street-entrance')
  assert.deepEqual(await stored(),{})
  await control('e','KeyE')
  await show('#walk.in-activity')
  await state(p,copy.approach)
  await state(p,copy.call)
  await state(p,copy.due)
  assert.equal(await p.locator('#notice:visible').count(),0,'Double station announcement')
  await snap('platform')
  await control('e','KeyE')
  await state(p,copy.outbound,45000)
  if(mobile)assert.equal(await p.locator(deck('Space')).innerText(),copy.seat)
  await snap('carriage')
  await control('Space','Space')
  if(mobile)await show(deck('Space')+':text-is("'+copy.stand+'")')
  await state(p,copy.seated)
  await snap('seated')
  await control('Space','Space')
  if(mobile)await show(deck('Space')+':text-is("'+copy.seat+'")')
  await state(p,copy.moving,45000)
  await snap('in-motion')
  await state(p,copy.next)
  await control('e','KeyE')
  await state(p,copy.landed)
  await snap('alighted')
  const ride=await stored()
  assert.equal(ride.rides,1)
  assert(ride.metres>1)
  assert.equal(ride.lastStation,'EW13')
  await control('Space','Space')
  await show('#walk:not(.in-activity)')
  await state(p,copy.exit)
  await snap('street-exit')
  await action('reload after leaving the station',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  await show('#walk:not(.in-activity)')
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  assert((await p.locator('#saved').innerText()).includes(copy.log))
  assert.deepEqual(await stored(),ride)
  assert.deepEqual(await saved(p,'hong-kong','rail'),{})
  report.effects.ride=ride
  await snap('reopened-log')
}

async function circle(ui){
  const {p,press,click,fill,show,hide,snap,report}=ui
  await enter(ui)
  await press('m')
  await click('[data-atlas-layer="rail"]')
  await fill('#streetQuery','CC4')
  await click('[data-stop="rail-cc4"]')
  await click('#travel')
  await hide('#atlas')
  await state(p,'Enter station · CC4 Promenade')
  await press('e')
  await show('#walk.in-activity')
  await state(p,'Next stop Nicoll Highway')
  await press('v')
  await state(p,'Next stop Esplanade')
  await state(p,text.en.due)
  await snap('branch-esplanade')
  await press('f')
  await state(p,'Next stop Bayfront')
  await state(p,text.en.due)
  await snap('loop-bayfront')
  await press('e')
  await state(p,'Skip to Bayfront',45000)
  await state(p,'Train moving',45000)
  await snap('loop-in-motion')
  await state(p,/Arrived at Bayfront · (?:Left|Right) doors/,180000)
  await state(p,'Get off · Bayfront')
  await snap('docked-bayfront')
  await press('e')
  await state(p,'Arrived at Bayfront · Central exit or keep riding')
  const ride=await saved(p,'singapore','rail')
  assert.equal(ride.lastStation,'CE1')
  assert.equal(ride.rides,1)
  assert(ride.metres>1000,'The trip should accumulate the full wrapped leg')
  await press('Space')
  await show('#walk:not(.in-activity)')
  await state(p,'Station exit')
  await snap('bayfront-street')
  report.effects.ride=ride
}

export default {city:'singapore',editions:[{city:'singapore'}],entries:{
  'en-circle':{locale:'en',drive:circle},
  'en-keyboard':{locale:'en',drive:metro},
  'zh-cn-keyboard':{locale:'zh-CN',drive:metro},
  'zh-tw-keyboard':{locale:'zh-TW',drive:metro},
  'en-touch':{locale:'en',mobile:true,drive:metro},
  'zh-cn-touch':{locale:'zh-CN',mobile:true,drive:metro},
  'zh-tw-touch':{locale:'zh-TW',mobile:true,drive:metro}
}}
