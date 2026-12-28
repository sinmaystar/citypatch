import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,tapOnCue} from '../../tools/verification/places.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {saveKey} from '../../src/engine/progress.js'

const messages=readCatalog('plugins/dining/locales')
const button=key=>'#deck [data-bind="'+key+'"]'

async function meal(ui){
  const {p,locale,mobile,press,click,show,hide,snap,report,action}=ui
  const text=messages[locale],photo=readCatalog('plugins/photography/locales')[locale]
  const landmarks=readCatalog('cities/singapore/locales/plugins/photography')[locale]
  const balance=readCatalog('src/engine/locales')[locale]['progress.coins'].other
  const interact=()=>mobile?click(button('KeyE')):press('e')
  const status=label=>state(p,label)
  const coins=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)||'{}').coins??0,saveKey('singapore'))
  async function act(key,code,label){
    if(!mobile)return press(key)
    const control=p.locator(button(code))
    await control.filter({hasText:label}).waitFor()
    assert.equal(await control.innerText(),label)
    await click(button(code))
  }
  async function visit(){
    await goTo(ui,'plugin-dining-table')
    await status(text.sit)
    await p.waitForTimeout(200)
    await snap('riverside-seats')
    await interact()
    await status(text.welcome)
    await status(text['dish.chicken'])
  }

  await enter(ui)
  assert.equal(await coins(),0)
  await goTo(ui,'photo-crown')
  await act('c','KeyC',photo.camera)
  // Arrival also announces the landmark. Wait for the viewfinder before
  // sending a separate shutter press, including on slow renderers.
  await show('#walk.engaged.in-activity')
  await status(photo.framing.replace('{subject}',landmarks['config.landmarks.crown.name']))
  await act('j','Mouse0',photo.shutter)
  await status('+90')
  report.effects.earned=await coins()
  assert.equal(report.effects.earned,90)
  await snap('earned-dinner-coins')
  await act('c','KeyC',photo.close)
  await show('#walk:not(.in-activity)')

  await visit()
  await status(text[mobile?'chooseTouch':'choose'])
  await snap('menu')
  await act('d','KeyF',text.dishes)
  await status(text['dish.laksa'])
  await snap('laksa-selected')
  const order=()=>act('j','Mouse0',text.order)
  if(mobile){
    await tapOnCue(ui,button('KeyE'),text.cancel,text.cancelAndLeave,order)
  }else{
    await order()
    await status(text.cancelAndLeave)
    await interact()
  }
  await status(text.cancelled)
  assert.equal(await coins(),report.effects.earned)
  await snap('unserved-order-cancelled')

  await status(text.sit)
  await interact()
  await status(text['dish.chicken'])
  await p.waitForTimeout(350)
  await act('Space','Space',text.swap)
  await snap('opposite-seat')
  await act('j','Mouse0',text.order)
  await status(text[mobile?'servedTouch':'served'])
  report.effects.paid=await coins()
  assert.equal(report.effects.paid,report.effects.earned-6)
  await snap('dish-served')
  await p.waitForTimeout(450)
  await act('j','Mouse0',text.eat)
  await status(text.taste)
  await snap('tasting')
  await status(text[mobile?'finishedTouch':'finished'])
  await snap('meal-finished')
  await interact()
  await status(text.sit)
  await show('#walk:not(.in-activity)')
  if(mobile)await hide(button('Mouse0'))
  await snap('walking-restored')

  await action('reload the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  await enter(ui)
  report.effects.restored=await coins()
  assert.equal(report.effects.restored,report.effects.paid)
  if(mobile)await click('#map')
  else await press('m')
  await show('#saved')
  assert.ok((await p.locator('#saved').innerText()).includes(balance.replace('{count}',report.effects.paid)))
  await snap('restored-purse')
  await click('#resume')
  await hide('#atlas')
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey('singapore','dining')),null)
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey('hong-kong')),null)
  await visit()
  await snap('reopened-at-free-menu')
  await interact()
  await status(text.sit)
}

export default {needsPlugins:['photography'],city:'singapore',entries:Object.fromEntries(Object.keys(messages).flatMap(locale=>
  ['keyboard','touch'].map(mode=>[locale.toLowerCase()+'-'+mode,{locale,mobile:mode==='touch',drive:meal}])))}
