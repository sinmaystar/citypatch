import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {saveKey} from '../../src/engine/progress.js'

const messages=readCatalog('plugins/bindery/locales')
const chapters=['bumboat','gardens','tides','postcards']
const button=key=>'#deck [data-bind="'+key+'"]'

async function read(ui){
  const {p,locale,mobile,press,click,show,hide,snap,report,action}=ui
  const text=messages[locale],copy=readCatalog('cities/singapore/locales/places')[locale]
  const city=readCatalog('cities/singapore/locales/plugins/bindery')[locale]
  const prompt=text.read.replace('{title}',city['config.title'])
  const interact=()=>mobile?click(button('KeyE')):press('e')
  const progress=p.locator('#play-status')
  const saved=()=>p.evaluate(key=>localStorage.getItem(key),saveKey('singapore','bindery'))
  async function open(){
    await enter(ui)
    await goTo(ui,'plugin-bindery:bookshop')
    if(!(await progress.textContent()).includes(prompt))await walkTo(ui,prompt)
    await state(p,prompt)
    await snap('shelf')
    await interact()
    await state(p,text.close)
  }
  async function verifyPage(number){
    const chapter='book.'+chapters[number-1]
    const position=text.pagePosition.replace('{page}',number).replace('{pages}',chapters.length)
    await state(p,position)
    const aria=await progress.ariaSnapshot()
    assert.ok(aria.includes(copy[chapter+'.heading']))
    for(const line of copy[chapter+'.body'].split('\n'))assert.ok(aria.includes(line),'Missing page text in accessible status: '+line)
    return copy[chapter+'.heading']
  }

  await open()
  assert.equal(await saved(),null)
  const headings=[await verifyPage(1)]
  if(!mobile){
    for(const key of ['m','p']){
      await press(key)
      assert.equal(await p.locator('#atlas').isVisible(),false,'Reader owns the menu keys')
      assert.equal(await verifyPage(1),headings[0])
    }
  }
  if(mobile){
    for(const [key,label] of [['KeyI',text.showArtTouch],['KeyE',text.close],['ArrowLeft',text.prevTouch],['ArrowRight',text.nextTouch]]){
      assert.equal(await p.locator(button(key)).innerText(),label)
    }
    await click(button('KeyI'))
    await p.locator(button('KeyI')).filter({hasText:text.showTextTouch}).waitFor()
    await state(p,text.plate)
    await p.waitForTimeout(450)
    await snap('illustration')
    await click(button('KeyI'))
  }
  await snap('page-one')
  for(let number=2;number<=4;number++){
    if(mobile)await click(button('ArrowRight'))
    else await press('ArrowRight')
    headings.push(await verifyPage(number))
    await snap('page-'+number)
  }
  if(mobile)await click(button('ArrowLeft'))
  else await press('ArrowLeft')
  await verifyPage(3)
  await snap('previous-page')
  if(mobile)await interact()
  else await press('Escape')
  await state(p,prompt)
  await show('#walk:not(.in-activity)')
  if(mobile)await hide(button('ArrowRight'))
  await snap('walking-restored')

  await action('reload the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  await open()
  assert.equal(await verifyPage(1),headings[0])
  assert.equal(await saved(),null)
  report.effects.book={headings,saved:false}
  await snap('reopened-at-shelf-page')
  await interact()
  await state(p,prompt)
}

export default {city:'singapore',entries:Object.fromEntries(Object.keys(messages).flatMap(locale=>
  ['keyboard','touch'].map(mode=>[locale.toLowerCase()+'-'+mode,{locale,mobile:mode==='touch',drive:read}])))}
