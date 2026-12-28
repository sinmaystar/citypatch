import assert from 'node:assert/strict'
import {waitForWorld} from '../../tools/verification/browser.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,tapOnCue} from '../../tools/verification/places.mjs'
import {paintedDuration} from '../../tools/verification/pacing.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {saveKey} from '../../src/engine/progress.js'

const messages=readCatalog('plugins/print-shop/locales')
const sites={press:'letterpress',bar:'tea-bar',gift:'tea-gifts',seat:'tea-seat'}
const button=key=>'#deck [data-bind="'+key+'"]'
const format=(line,values)=>line.replace(/\{(\w+)\}/g,(_,name)=>values[name])
const expected=id=> id==='press'?'print':id

async function workshop(ui){
  const {p,locale,mobile,press,click,show,hide,snap,report,action}=ui
  const text=messages[locale]
  const places=readCatalog('cities/singapore/locales/pagoda-workshop',
    Object.keys(sites).map(id=>'pagoda.station.'+id))[locale]
  const interact=()=>mobile?click(button('KeyE')):press('e')
  const status=label=>state(p,label)
  const record=(city='singapore')=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey(city,'print-shop'))
  async function act(key,code,label){
    if(!mobile)return press(key)
    const control=p.locator(button(code)).filter({hasText:label})
    await control.waitFor()
    assert.equal(await control.innerText(),label)
    await click(button(code))
  }
  const work=name=>act('Space','Space',text[name])
  const next=name=>act('d','KeyF',text[name])
  async function pour(start,target,duration){
    const goal=format(text.valveGoal,{target})
    // Start timing on the first valve prompt. Allow one 200 ms paint
    // for the opening frame and two for delivery of the close input.
    const ms=report.identity.software?duration-600:duration
    const open=()=>Promise.all([paintedDuration(p,ms,goal),work(start)])
    if(mobile)return tapOnCue(ui,button('Space'),text.shutValve,goal,open)
    await open()
    await press('Space')
  }
  const prompt=id=>format(text.entrance,{station:places['pagoda.station.'+id]})
  async function station(id){
    await goTo(ui,'plugin-print-shop-'+sites[id])
    await status(prompt(id))
    await snap(id+'-entry')
    await interact()
    await status(text[id==='seat'?'leaveSeat':'stop'])
    if(id!=='seat')await status(text[expected(id)+'.0'])
    await p.waitForTimeout(300)
  }
  async function leave(id){
    await interact()
    await status(prompt(id))
    await show('#walk:not(.in-activity)')
    if(mobile)await hide(button('KeyF'))
    await snap(id+'-walking-restored')
  }
  const title=key=>format(text[key],{name:text['print.0']})
  const scoreStatus=(name,score)=>format(text.score,{name,score})

  await enter(ui)
  assert.equal(await record(),null)
  await station('press')
  await status(text['intro.press'])
  await snap('design')
  await work('align')
  await status(title('alignX'))
  await snap('horizontal-alignment')
  await work('setX')
  await status(title('alignY'))
  await snap('vertical-alignment')
  await work('print')
  await status(text.printDone)
  const impression=await record()
  assert.equal(impression.cards,1)
  assert.equal(impression.count,1)
  await status(scoreStatus(text['print.0'],impression.press[0]))
  await snap('postcard-saved')
  await leave('press')

  await station('gift')
  await work('acceptOrder')
  await status(format(text.firstTin,{leaf:text['leaf.0']}))
  await work('pack')
  await status(format(text.secondTin,{leaf:text['leaf.1']}))
  await next('chooseTea')
  await status(format(text.secondTin,{leaf:text['leaf.2']}))
  await snap('gift-second-tin')
  await work('pack')
  await status(format(text.tieRibbon,{ribbon:text['ribbon.0']}))
  await next('ribbon')
  await status(format(text.tieRibbon,{ribbon:text['ribbon.1']}))
  await work('tie')
  await status(text.giftDone)
  assert.equal((await record()).gift[0],100)
  await snap('matched-gift')
  await leave('gift')

  await station('bar')
  await status(text['intro.bar'])
  await snap('tea-guide')
  await next('swapOrder')
  await status(text['bar.1'])
  await next('swapOrder')
  await status(text['bar.2'])
  await next('swapOrder')
  await status(text['bar.0'])
  await pour('brew',270,1550)
  await status(format(text.milkGoal,{target:457}))
  await snap('brewed-tea')
  await pour('milk',457,1280)
  await status(text.serve)
  const beverage=await p.waitForFunction(key=>{
    const item=JSON.parse(localStorage.getItem(key))
    return item?.count===3?item:null
  },saveKey('singapore','print-shop'))
  report.effects.completed=await beverage.jsonValue()
  assert.equal(report.effects.completed.cards,1)
  assert.equal(report.effects.completed.press[0],impression.press[0])
  assert.equal(report.effects.completed.gift[0],100)
  assert.ok(report.effects.completed.bar[0]>=0&&report.effects.completed.bar[0]<=100)
  await status(scoreStatus(text['bar.0'],report.effects.completed.bar[0]))
  await snap('tea-scored')
  await leave('bar')

  await action('reload the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await waitForWorld(p,report.city)
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  await enter(ui)
  report.effects.restored=await record()
  assert.deepEqual(report.effects.restored,report.effects.completed)
  assert.equal(await record('hong-kong'),null)
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey('singapore','tea')),null)
  await goTo(ui,'plugin-print-shop-letterpress')
  await status(prompt('press'))
  await interact()
  await status(text.stop)
  if(impression.press[0]>=82){
    await status(text['print.1'])
    await next('design')
    await status(text['print.2'])
    await next('design')
  }
  await status(text['print.0'])
  await status(format(text.best,{score:impression.press[0]}))
  await snap('restored-print-record')
  await leave('press')

  await station('seat')
  await status(format(text.collection,{name:text['print.0']}))
  await status(format(text.progress,{current:1,total:3}))
  await status(format(text.seePrint,{control:text.viewPrint}))
  await next('viewPrint')
  await p.waitForTimeout(500)
  await snap('postcard-at-tea-seat')
  await work('sip')
  await status(text.sipSlowly)
  await p.waitForTimeout(600)
  await snap('sip-at-tea-seat')
  await leave('seat')
}

export default {city:'singapore',entries:Object.fromEntries([
  ...Object.keys(messages).flatMap(locale=>['keyboard','touch'].map(mode=>[
    locale.toLowerCase()+'-'+mode,{locale,mobile:mode==='touch',drive:workshop}])),
  ['en-landscape',{locale:'en',mobile:true,viewport:{width:852,height:393},drive:workshop}]
])}
