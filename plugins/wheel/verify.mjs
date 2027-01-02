import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {comparePrint} from '../../tools/verification/prints.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saveKey} from '../../src/engine/progress.js'
import {saved} from '../../tools/verification/progress.mjs'

const text={
  en:{board:'Ride the Singapore Flyer',exit:'Return to the wheel entrance',speed:'Speed',title:'Flyer capsule',ascent:'East ascent',west:'Upper west',view:'Bay view'},
  'zh-CN':{board:'搭乘新加坡摩天轮',exit:'返回摩天轮入口',speed:'变速',title:'摩天轮观景舱',ascent:'东侧上升段',west:'西侧高空段',view:'海湾全景'},
  'zh-TW':{board:'搭乘新加坡摩天輪',exit:'返回摩天輪入口',speed:'變速',title:'摩天輪觀景艙',ascent:'東側上升段',west:'西側高空段',view:'海灣全景'}
}
const deck=code=>'#deck [data-bind="'+code+'"]'

export async function ride(ui,{empty,rated=false}={}){
  const {p,mobile,locale,click,press,show,hide,snap,report,action}=ui
  const copy=text[locale]
  const control=(key,code)=>mobile?click(deck(code)):press(key)
  const stored=()=>saved(p,'singapore','wheel')
  await enter(ui)
  if(empty){
    if(mobile){
      await click('#map')
      await click('#atlas nav [data-menu="book"]')
    }else await press('i')
    const message=p.locator('#book .empty-collection')
    await message.waitFor()
    assert.equal(await message.innerText(),empty)
    report.effects.empty=empty
    await snap('first-visit')
    await click('#book header button')
    await hide('#book')
  }
  await goTo(ui,'boarding','atlas')
  await state(p,copy.board)
  await snap('ticket-hall')
  assert.deepEqual(await stored(),{})
  await control('e','KeyE')
  await show('#walk.in-activity')
  await state(p,copy.exit)
  await snap('boarding')
  if(mobile)assert.equal(await p.locator(deck('KeyQ')).innerText(),copy.speed)
  await control('q','KeyQ')
  await state(p,/· [0-9]+ m/,45000)
  if(mobile){
    await show(deck('Mouse0'))
    await control('q','KeyQ')
    // At 12×, reaching East ascent takes about 47 software-rendered frames.
    // Check the climb from 17 m partway through, then require the named sector.
    await state(p,/· (?:19|2[0-2]) m\b/,65000)
  }else await press('ArrowRight')
  await state(p,copy.title+' · '+copy.ascent,65000)
  await state(p,/· [0-9]+ m/)
  await control('f','KeyF')
  await snap('ascent')
  if(mobile)assert.equal(await p.locator(deck('KeyR')).innerText(),copy.view)
  await control('r','KeyR')
  await state(p,copy.title+' · '+copy.west,43000)
  await state(p,/· 14[0-4] m/)
  await snap('unobstructed-view')
  await control('j','Mouse0')
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)??'{}').window?.src,saveKey('singapore','wheel'))
  const photo=(await stored()).window.src
  assert.match(photo,/^data:image\/jpeg;base64,/)
  await snap('photograph')
  if(rated){
    const shot=(await saved(p,'singapore','photography')).landmarks?.sands
    assert(shot?.score>=74,'Expected a clear view over the bay, score '+shot?.score)
    assert.equal((await saved(p,'singapore')).coins,90)
    report.effects.bayViewScore=shot.score
  }
  await control('e','KeyE')
  await show('#walk:not(.in-activity)')
  if(mobile)await hide(deck('KeyQ'))
  await state(p,copy.board)
  await snap('returned')
  await action('reload after exiting the capsule',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  if(mobile){
    await click('#map')
    await click('#atlas nav [data-menu="book"]')
  }else await press('i')
  const print=p.locator('.reference-body a[download]').filter({has:p.getByRole('img',{name:copy.title,exact:true})})
  await print.waitFor()
  assert.equal(await p.locator('#book .empty-collection').count(),0)
  if(empty){
    assert.deepEqual(await saved(p,'singapore','photography'),{})
    const selector='#book .photo-card[data-size="original"]'
    await show(selector)
    const [result]=await Promise.all([p.waitForEvent('download'),click(selector)])
    const file=join(ui.root,'window.jpg')
    await result.saveAs(file)
    const info=await comparePrint(p,readFileSync(file),selector)
    assert(info.difference<24&&info.contrast>5,JSON.stringify(info))
    assert(info.width>info.thumbnail[0]&&info.height>info.thumbnail[1])
    report.effects.download=info
  }
  assert.equal(await print.locator('img').getAttribute('src'),photo)
  report.effects.photo={title:copy.title,bytes:photo.length}
  assert.deepEqual(await saved(p,'hong-kong','wheel'),{})
  await snap('reopened-photo')
}

export default {city:'singapore',editions:[{city:'singapore'}],entries:{
  'en-keyboard':{locale:'en',needsPlugins:['photography'],drive:ui=>ride(ui,{rated:true})},
  'zh-cn-keyboard':{locale:'zh-CN',drive:ride},
  'zh-tw-keyboard':{locale:'zh-TW',drive:ride},
  'en-touch':{locale:'en',mobile:true,drive:ride},
  'zh-cn-touch':{locale:'zh-CN',mobile:true,drive:ride},
  'zh-tw-touch':{locale:'zh-TW',mobile:true,needsPlugins:['photography'],drive:ui=>ride(ui,{rated:true})}
}}
