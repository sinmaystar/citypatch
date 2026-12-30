import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readCatalog} from '../../tools/locales.mjs'
import {translator} from '../../src/engine/locale.js'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {watchdog} from '../../tools/verification/pacing.mjs'

const id='street-food',city='xian'
const bind=key=>'#deck [data-bind="'+key+'"]'

async function order(ui,counter){
  const {p,mobile,locale,press,click,snap,show,action,report}=ui
  const t=translator(id,readCatalog('plugins/street-food/locales'),locale)
  const local=readCatalog('cities/xian/locales/plugins/street-food')[locale]
  const settings=JSON.parse(readFileSync('cities/xian/plugins/street-food.json','utf8'))
  const {menu}=settings.sites.find(s=>s.id===counter)
  const {gift}=settings.config
  const field=key=>local['sites.'+counter+'.'+key]
  const dish=i=>field('menu.'+menu[i].id+'.name')
  const offer=t('order',{name:field('name')})
  const interact=()=>mobile?click(bind('KeyE')):press('e')
  const use=async(key,binding,label)=>{
    if(!mobile)return press(key)
    await p.locator(bind(binding)).filter({hasText:t(label)}).waitFor()
    return click(bind(binding))
  }
  const confirm=label=>use('j','Mouse0',label)
  const other=()=>use('d','KeyF','change')
  const record=async()=>({
    book:await saved(p,city,id),coins:(await saved(p,city)).coins??0,
    otherCity:await saved(p,'singapore',id)
  })

  async function arrive(capture){
    await enter(ui)
    await goTo(ui,'plugin-street-food:'+counter,capture)
    await state(p,offer)
  }
  await arrive('map')
  report.effects.start=await record()
  assert.deepEqual(report.effects.start,{book:{},coins:0,otherCity:{}})
  await snap('at-counter')
  await interact()
  await state(p,t('first'))
  await state(p,dish(0))
  await confirm('serve')
  await state(p,t('try'))
  await snap('short-of-coins')
  await other()
  await state(p,dish(1))
  await use('k','Space','sample')
  await state(p,t('free',{coins:gift}))
  await snap('free-sample')
  await confirm('taste')
  await state(p,t('earned',{coins:gift}))
  report.effects.sample=await record()
  assert.deepEqual(report.effects.sample,{book:{stamps:[counter],orders:{}},coins:gift,otherCity:{}})
  await snap('stamp')
  await confirm('again')
  await state(p,t('stamped'))
  await other()
  await state(p,dish(0))
  const {price}=menu[0]
  await confirm('serve')
  await state(p,t('bill',{price}))
  await snap('full-portion')
  await use('k','Space','back')
  await state(p,t('stamped'))
  assert.deepEqual(await record(),report.effects.sample)
  await confirm('serve')
  await state(p,t('bill',{price}))
  await confirm('buy')
  await state(p,t('paid',{price}))
  await state(p,t('wallet',{coins:gift-price}))
  report.effects.paid=await record()
  assert.deepEqual(report.effects.paid,{book:{stamps:[counter],orders:{[counter]:1}},coins:gift-price,otherCity:{}})
  await snap('paid')
  await interact()
  await state(p,offer)
  await show('#walk:not(.in-activity)')
  if(mobile)assert.equal(await p.locator(bind('Mouse0')).filter({hasText:t('again')}).count(),0)
  await snap('back-on-foot')

  await action('reload the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:watchdog(p,60000)})
  await arrive()
  await interact()
  await state(p,t('stamped'))
  await state(p,t('history',{orders:1}))
  if(mobile)assert.equal(await p.locator(bind('Space')).filter({hasText:t('sample')}).count(),0)
  else await press('k')
  await other()
  await state(p,dish(1))
  report.effects.restored=await record()
  assert.deepEqual(report.effects.restored,report.effects.paid)
  await snap('stamp-and-order-restored')
  await interact()
  await state(p,offer)
}

const entries={xiaozhai:{locale:'zh-CN',mobile:false,drive:ui=>order(ui,'xiaozhai')}}
for(const [locale,kiosk,phone] of [
  ['zh-CN','beiyuan','south'],['zh-TW','dates','qujiang'],['en','campus','shuyuan']
]){
  for(const mobile of [false,true]){
    const key=locale.toLowerCase()+'-'+(mobile?'touch':'keyboard')
    entries[key]={locale,mobile,drive:ui=>order(ui,mobile?phone:kiosk)}
    if(mobile&&locale==='zh-TW')entries[key].viewport={width:844,height:390}
  }
}
export default {city,editions:[{city}],entries}
