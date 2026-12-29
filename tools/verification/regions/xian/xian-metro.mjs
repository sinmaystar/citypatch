import assert from 'node:assert/strict'
import {enter} from '../../enter.mjs'
import {state} from '../../places.mjs'
import {saved} from '../../progress.mjs'

const terms={
  'zh-CN':{
    street:'进站 · 121 北大街',east:'下一站 五路口',south:'下一站 钟楼',north:'下一站 安远门',
    platform:/列车 \d+ 秒后到站|列车已到站/,wait:/上车 · |候车 · /,next:'到下一站 · 钟楼',
    moving:'列车行驶中',out:'已到 钟楼 · 前往中央出口或继续搭乘',exit:'钟楼 · 出站',log:'乘轨道列车 1 次'
  },
  'zh-TW':{
    street:'進站 · 121 北大街',east:'下一站 五路口',south:'下一站 鐘樓',north:'下一站 安遠門',
    platform:/列車 \d+ 秒後到站|列車已到站/,wait:/上車 · |候車 · /,next:'到下一站 · 鐘樓',
    moving:'列車行駛中',out:'已到 鐘樓 · 前往中央出口或繼續搭乘',exit:'鐘樓 · 出站',log:'搭乘軌道列車 1 次'
  },
  en:{
    street:'Enter station · 121 Beidajie',east:'Next stop Wulukou',south:'Next stop Bell Tower',north:'Next stop Anyuanmen',
    platform:/Train due in \d+ seconds?|Train at platform/,wait:/Wait · |Board · /,next:'Skip to Bell Tower',
    moving:'Train moving',out:'Arrived at Bell Tower · Central exit or keep riding',exit:'Bell Tower · Station exit',log:'1 train trip'
  }
}

async function visit(ui,code,label){
  const {p,mobile,click,fill,press,show,hide,snap}=ui
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  await click('[data-atlas-layer="rail"]')
  await fill('#places input[type=search]',code)
  await click('[data-stop="rail-'+code+'"]')
  await snap('atlas')
  await click('#travel')
  await hide('#atlas')
  await state(p,label)
  await snap('entrance')
  assert.deepEqual(await saved(p,'xian','rail'),{})
}

async function transfer(ui){
  const {p,mobile,click,press,show,snap,report,locale,action}=ui
  const m=terms[locale]
  const control=(key,code)=>mobile?click('#deck [data-bind="'+code+'"]'):press(key)
  await visit(ui,'121',m.street)
  await control('e','KeyE')
  await show('#walk.in-activity')
  await state(p,m.east)
  await state(p,m.platform)
  await snap('line-one')
  await control('r','KeyR')
  await state(p,m.south)
  await state(p,m.wait)
  await snap('line-two')
  await control('v','KeyV')
  await state(p,m.north)
  await control('v','KeyV')
  await state(p,m.south)
  await state(p,m.wait)
  await control('e','KeyE')
  await state(p,m.next,45000)
  await snap('on-board')
  await state(p,m.moving,45000)
  await snap('departing')
  await control('e','KeyE')
  await state(p,m.out)
  await snap('bell-tower-platform')
  const ride=await saved(p,'xian','rail')
  assert.equal(ride.rides,1)
  assert.equal(ride.lastStation,'213')
  assert(ride.metres>1)
  await control('Space','Space')
  await show('#walk:not(.in-activity)')
  await state(p,m.exit)
  await snap('bell-tower-street')
  await action('reload Xi’an',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  assert((await p.locator('#saved').innerText()).includes(m.log))
  assert.deepEqual(await saved(p,'xian','rail'),ride)
  assert.deepEqual(await saved(p,'singapore','rail'),{})
  report.effects.ride=ride
  await snap('reopened-log')
}

async function south(ui){
  const {p,press,show,snap,report}=ui
  await visit(ui,'213','进站 · 213 钟楼')
  await press('e')
  await state(p,'下一站 永宁门')
  await state(p,terms['zh-CN'].wait)
  await snap('bell-tower')
  await press('e')
  await state(p,'到下一站 · 永宁门',45000)
  await press('Space')
  await state(p,'就座')
  await snap('seated')
  await state(p,'列车行驶中',45000)
  await press('Space')
  await state(p,'到下一站 · 永宁门')
  await snap('in-motion')
  await state(p,'下车 · 永宁门',210000)
  await snap('doors-open')
  await press('e')
  await state(p,'已到 永宁门 · 前往中央出口或继续搭乘')
  const ride=await saved(p,'xian','rail')
  assert.equal(ride.lastStation,'214')
  assert(ride.metres>1400&&ride.metres<1500)
  await press('Space')
  await show('#walk:not(.in-activity)')
  await state(p,'永宁门 · 出站')
  await snap('yongningmen')
  report.effects.ride=ride
}

const viewport={width:1920,height:1080}
export default {needsPlugins:['rail'],entries:{
  transfer:{drive:transfer,viewport},
  'en-touch':{drive:transfer,mobile:true,locale:'en'},
  'zh-tw-touch':{drive:transfer,mobile:true,locale:'zh-TW'},
  south:{drive:south,viewport}
}}
