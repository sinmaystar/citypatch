import assert from 'node:assert/strict'
import {waitForWorld} from '../../tools/verification/browser.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const words={
  en:{title:'Equipment workshop',buy:'Upgrade  ◈ 250',points:'pts',hp:'Health',next:'Upgrade  ◈ 550'},
  'zh-CN':{title:'装备工坊',buy:'改装  ◈ 250',points:'分',hp:'生命',next:'改装  ◈ 550'},
  'zh-TW':{title:'裝備工坊',buy:'改裝  ◈ 250',points:'分',hp:'生命',next:'改裝  ◈ 550'}
}
const titles={
  en:{thrust:'High-pressure nozzle',health:'Body armour',penetration:'Armour-piercing rounds',boost:'Turbocharger'},
  'zh-CN':{thrust:'高压喷嘴',health:'防弹背心',penetration:'穿甲改装',boost:'涡轮增压'},
  'zh-TW':{thrust:'高壓噴嘴',health:'防彈背心',penetration:'穿甲改裝',boost:'渦輪增壓'}
}
const armour='#upgrade [data-upgrade="health"]'
const buy=armour+' .buy'
const bind=code=>'#deck [data-bind="'+code+'"]'

export async function workshop(ui, expectedStock=['thrust','health','penetration','boost']){
  const {p,locale,mobile,press,click,show,hide,snap,action,report}=ui
  const copy=words[locale]
  const text=selector=>p.locator(selector).textContent()
  const act=(key,code)=>mobile?click(bind(code)):press(key)
  async function open(which,key){
    if(!mobile)await press(key)
    else{
      await click('#map')
      await click('#atlas nav [data-menu="'+which+'"]')
    }
    await show('#'+which)
  }
  async function close(){
    if(mobile)await click('#upgrade [data-close]')
    else await press('Escape')
    await hide('#upgrade')
    await show('#walk:not(.in-activity) nav')
  }
  async function hp(amount){
    await act('b','KeyB')
    await state(p,copy.hp+' '+amount)
    await snap('avatar-'+amount+'-hp')
    report.effects.avatarHp??=[]
    report.effects.avatarHp.push(amount)
    await act('e','KeyE')
    await show('#walk:not(.in-activity) nav')
  }
  const checkHp=expectedStock.includes('penetration')
  await enter(ui)
  if(checkHp)await hp(100)
  await open('upgrade','u')
  assert.equal(await text('#upgrade h2'),copy.title)
  report.effects.stock=await p.locator('#upgrade [data-upgrade]').evaluateAll(cards=>cards.map(card=>({
    id:card.dataset.upgrade,title:card.querySelector('h3').textContent,
    detail:card.querySelector('p').textContent
  })))
  assert.deepEqual(report.effects.stock.map(({id})=>id),expectedStock)
  assert.deepEqual(report.effects.stock.map(({title})=>title),expectedStock.map(id=>titles[locale][id]))
  assert(report.effects.stock.every(({detail})=>detail.length>0))
  assert.match(report.effects.stock.find(({id})=>id==='health').detail,/40/)
  assert.equal(await text(buy),copy.buy)
  assert(await p.locator(buy).isDisabled())
  await snap('insufficient-coins')
  await close()
  for(const id of ['crown','sands','helix']){
    await open('book','i')
    await click('.cityBook .printCell:has([data-print="'+id+'"]) [data-print-action="visit"]')
    await hide('#book')
    await act('c','KeyC')
    await show('#walk.in-activity')
    await act('j','Mouse0')
    await state(p,new RegExp('\\d+ '+copy.points+'\\s+\\+90'))
    await snap('photo-'+id)
    await act('c','KeyC')
    assert.equal(await p.locator('#atlas').isVisible(),false,'An exit tap reached the atlas')
    await show('#walk:not(.in-activity) nav')
  }
  const before=(await saved(p,'singapore')).coins
  assert.equal(before,270)
  await open('upgrade','u')
  assert.equal(await text('#upgrade output'),'◈ 270')
  assert(await p.locator(buy).isEnabled())
  await snap('can-afford-armour')
  if(locale==='en'){
    // Mount the second profile while both have 270. A stale preferences
    // write after the debit used to reinstate all 270 and erase the receipt.
    const second=await p.context().newPage()
    second.on('pageerror',e=>report.errors.push(e.message))
    second.on('console',m=>{
      if(m.type()==='error'||m.text().includes('[CityPatch i18n]'))report.errors.push(m.text().slice(0,400))
    })
    try{
      await action('open second profile before purchase',async()=>{
        await second.goto(p.url(),{waitUntil:'domcontentloaded'})
        report.effects.companion=await waitForWorld(second,report.city)
        await second.locator('#title [data-page="settings"]').click()
        await second.locator('[data-opt="sound"][aria-pressed="true"]').waitFor()
        assert.equal((await saved(second,'singapore')).coins,270)
      })
      await p.bringToFront()
      await click(buy)
      await second.bringToFront()
      await action('toggle sound from the older tab',()=>second.locator('[data-opt="sound"]').click())
      const check=async page=>{
        const {coins,receipts,sound}=await saved(page,'singapore')
        const {health}=await saved(page,'singapore','workshop')
        assert.deepEqual({coins,serial:receipts?.workshop,health,sound},{coins:20,serial:1,health:1,sound:false})
        return {coins,serial:receipts.workshop,health,sound}
      }
      report.effects.secondTab=await check(second)
      await action('reload and open the other workshop',async()=>{
        await second.reload({waitUntil:'domcontentloaded'})
        report.effects.reloadedCompanion=await waitForWorld(second,report.city)
        await second.locator('#city:enabled').click()
        await second.keyboard.press('u')
        await second.locator('#upgrade[open]').waitFor()
        assert.equal(await second.locator('#upgrade output').textContent(),'◈ 20')
        assert.equal(await second.locator(armour+' footer span').textContent(),'1 / 3')
      })
      report.effects.restoredSecondTab=await check(second)
    }finally{
      await second.close()
      await p.bringToFront()
    }
  }else await click(buy)
  assert.equal(await text(armour+' footer span'),'1 / 3')
  assert.equal(await text(buy),copy.next)
  assert.equal(await text('#upgrade output'),'◈ 20')
  assert(await p.locator(buy).isDisabled())
  await snap('armour-upgraded')
  await close()
  await snap('back-to-walking')
  if(checkHp)await hp(140)
  await action('reload city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await open('upgrade','u')
  assert.equal(await text(armour+' footer span'),'1 / 3')
  assert.equal(await text('#upgrade output'),'◈ 20')
  report.effects.purchase={before,coins:(await saved(p,'singapore')).coins,levels:await saved(p,'singapore','workshop')}
  assert.equal(report.effects.purchase.coins,20)
  assert.equal(report.effects.purchase.levels.health,1)
  if(locale==='en')assert.equal((await saved(p,'singapore')).sound,false)
  await snap('upgrade-restored')
  await close()
  if(checkHp)await hp(140)
}

export default {
  editions:[{city:'singapore',needsPlugins:['glider','combat','tank']}],
  needsPlugins:['photography'],city:'singapore',entries:{
  english:{locale:'en',drive:workshop},
  simplified:{drive:workshop},
  traditional:{locale:'zh-TW',mobile:true,drive:workshop}
}}
