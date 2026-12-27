import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {saveKey} from '../../src/engine/progress.js'

const messages=readCatalog('plugins/tea/locales')
const button=key=>'#deck [data-bind="'+key+'"]'

export async function pour(ui,destination='plugin-tea:afternoon-seat'){
  const {p,locale,mobile,press,click,show,hide,snap,report,action}=ui
  const text=messages[locale]
  const interact=()=>mobile?click(button('KeyE')):press('e')
  const record=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey(report.city,'tea'))
  async function visit(){
    await enter(ui)
    await goTo(ui,destination)
    await state(p,text.sit)
    await snap('lobby')
    await interact()
    await state(p,text['tea.earlGrey'])
    await state(p,text[mobile?'readyTouch':'readyKeyboard'])
  }
  async function holdPour(){
    if(!mobile){
      await action('hold J to pour',()=>p.keyboard.down('j'))
      try{
        await state(p,text.prediction)
        await p.waitForTimeout(1250)
        await snap('pouring')
        await p.waitForTimeout(1000)
      }finally{await action('release J',()=>p.keyboard.up('j'))}
      return
    }
    const selector=button('Mouse0'),control=p.locator(selector)
    assert.equal(await control.innerText(),text.pour)
    const box=await control.boundingBox()
    assert(box)
    const session=await p.context().newCDPSession(p)
    try{
      await action('hold the pour button',()=>session.send('Input.dispatchTouchEvent',{
        type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]}),selector)
      await state(p,text.prediction)
      await p.waitForTimeout(1250)
      await snap('pouring')
      await p.waitForTimeout(1000)
    }finally{
      await action('release the pour button',()=>session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}),selector)
      await session.detach()
    }
  }
  await visit()
  assert.equal(await record(),null)
  await p.waitForTimeout(250)
  if(mobile)await click(button('KeyF'))
  else await press('d')
  await state(p,text['tea.jasmine'])
  await snap('blend-selected')
  await holdPour()
  await state(p,text[mobile?'settledTouch':'settledKeyboard'])
  await snap('settled-pour')
  if(mobile)await click(button('Space'))
  else await press('Space')
  await state(p,text.drinking)
  await snap('tasting')
  await state(p,text[mobile?'refillTouch':'refillKeyboard'])
  const result=await record()
  assert.ok(result?.best?.[1]>0&&result.best[1]<=100,'A positive score must be recorded for jasmine tea')
  assert.equal(result.best[0],0)
  assert.equal(result.best[2],0)
  await state(p,text.best.replace('{score}',result.best[1]))
  await snap('scored')
  await interact()
  await state(p,text.sit)
  await show('#walk:not(.in-activity)')
  if(mobile)await hide(button('Mouse0'))
  await snap('walking-restored')

  await action('reload the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  await visit()
  await p.waitForTimeout(250)
  if(mobile)await click(button('KeyF'))
  else await press('d')
  await state(p,text['tea.jasmine'])
  await state(p,text.best.replace('{score}',result.best[1]))
  report.effects.tea={result,restored:await record()}
  assert.deepEqual(report.effects.tea.restored,result)
  const other=report.city==='singapore'?'hong-kong':'singapore'
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey(other,'tea')),null)
  await snap('restored-jasmine-record')
  await interact()
  await state(p,text.sit)
}

export default {city:'singapore',editions:[{city:'singapore'}],entries:Object.fromEntries(Object.keys(messages).flatMap(locale=>
  ['keyboard','touch'].map(mode=>[locale.toLowerCase()+'-'+mode,{locale,mobile:mode==='touch',drive:pour}])))}
