import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const labels={
  'zh-CN':{
    entry:'进站 · 云巴 · 时代广场站 A 口',reverse:'开往 鱼化寨',out:'开往 恒业大道',
    wait:'候车',next:'下一站 · 发展大道',ride:'快进至 发展大道',chosen:'快进至 西太路',
    shot:'已保存云巴沿途照片',here:'停靠 · 发展大道',exit:'进站 · 云巴 · 发展大道站 B 口',
    print:'云巴沿途',stand:'起身',sit:'坐下'
  },
  'zh-TW':{
    entry:'進站 · 雲巴 · 時代廣場站 A 口',reverse:'開往 魚化寨',out:'開往 恆業大道',
    wait:'候車',next:'下一站 · 發展大道',ride:'快轉至 發展大道',chosen:'快轉至 西太路',
    shot:'已儲存雲巴沿途照片',here:'停靠 · 發展大道',exit:'進站 · 雲巴 · 發展大道站 B 口',
    print:'雲巴沿途',stand:'起身',sit:'坐下'
  },
  en:{
    entry:'Enter · SkyShuttle · Shidai Guangchang · A',reverse:'To Yuhuazhai',out:'To Hengye Dadao',
    wait:'Platform',next:'Next · Fazhan Dadao',ride:'Skip to Fazhan Dadao',chosen:'Skip to Xitai Lu',
    shot:'SkyShuttle picture saved',here:'Stopped at Fazhan Dadao',exit:'Enter · SkyShuttle · Fazhan Dadao · B',
    print:'Along the guideway',stand:'Stand',sit:'Sit'
  }
}

const button=code=>'#deck [data-bind="'+code+'"]'
async function ride(ui){
  const {p,mobile,locale,click,press,show,hide,snap,report,action}=ui
  const text=labels[locale]
  const control=(key,code)=>mobile?click(button(code)):press(key)
  const stored=()=>saved(p,'xian','shuttle')
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  await snap('station-map')
  await click('[data-destination="plugin-shuttle:shidai-a"]')
  if(await p.locator('#atlas #travel').isVisible())await click('#travel')
  await hide('#atlas')
  await state(p,text.entry)
  assert.deepEqual(await stored(),{})
  await snap('street')
  await control('e','KeyE')
  await show('#walk.in-activity')
  await state(p,text.out)
  await snap('platform')
  await control('q','KeyQ')
  await state(p,text.reverse)
  await control('q','KeyQ')
  await state(p,text.out)
  await control('f','KeyF')
  await snap('arrival-curve')
  await control('Space','Space')
  await state(p,text.ride,65000)
  await snap('boarded')
  await state(p,text.next,65000)
  await control('q','KeyQ')
  await control('Space','Space')
  if(mobile)await p.getByRole('button',{name:text.stand,exact:true}).waitFor()
  await control('f','KeyF')
  // Allow enough distance to pass the platform wind screens before
  // framing the street. Use the displayed speed, including touch runs.
  await state(p,/\b(?:3[6-9]|[4-7]\d) km\/h/,85000)
  await snap('side-window')
  await control('j','Mouse0')
  await state(p,text.shot,35000)
  const photo=(await stored()).window.src
  assert.match(photo,/^data:image\/jpeg;base64,/)
  await control('Space','Space')
  if(mobile)await p.getByRole('button',{name:text.sit,exact:true}).waitFor()
  await control('r','KeyR')
  await state(p,text.here,65000)
  await snap('station-doors')
  await control('e','KeyE')
  await state(p,text.wait,65000)
  await control('r','KeyR')
  await control('e','KeyE')
  await show('#walk:not(.in-activity)')
  await state(p,text.exit)
  if(mobile)await hide(button('KeyR'))
  await snap('other-exit')
  const {metres,trips}=await stored()
  assert.equal(trips,1)
  assert.ok(metres>250&&metres<2400)
  await control('e','KeyE')
  await state(p,text.reverse)
  await snap('return-direction')
  await control('e','KeyE')
  await state(p,text.exit)
  await action('reload the same city and find the saved ride',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  if(mobile){
    await click('#map')
    await click('#atlas nav [data-menu="book"]')
  }else await press('i')
  const print=p.locator('.reference-body a[download]').filter({has:p.getByRole('img',{name:text.print,exact:true})})
  await print.waitFor()
  assert.equal(await print.locator('img').getAttribute('src'),photo)
  assert.equal((await stored()).metres,metres)
  await snap('saved-window')
  report.effects={trips,metres,photoBytes:photo.length}
}

export default {editions:[{city:'xian'}],city:'xian',entries:{
  'zh-cn-keyboard':{locale:'zh-CN',drive:ride},
  'zh-tw-keyboard':{locale:'zh-TW',drive:ride},
  'en-keyboard':{locale:'en',drive:ride},
  'zh-cn-touch':{locale:'zh-CN',mobile:true,drive:ride},
  'zh-tw-touch':{locale:'zh-TW',mobile:true,drive:ride},
  'en-touch':{locale:'en',mobile:true,drive:ride}
}}
