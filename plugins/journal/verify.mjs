import {state as waitStatus} from '../../tools/verification/places.mjs'
import {saveKey} from '../../src/engine/progress.js'
import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'

const book='.journal'
const train='[data-leg="train"]'
const cloud='[data-walk="cloud"]'
const selected=cloud+'[aria-current="true"]'
const atlas='#streetQuery'
const progress='.journal header div span'
const city='#city:enabled'
const atlasLink='#atlas .openBook'
const tab=id=>'#atlas nav [data-menu="'+id+'"]'
const close='[data-journal-close]'
const button=key=>'#deck [data-bind="'+key+'"]'

function openAtlas(ui){
  return ui.mobile?ui.click('#map'):ui.press('m')
}

// Only read externally persisted side effects. Never arrange a save or touch a
// game object. A complete check also requires a visible state after a reload.
async function saved(page){
  return page.evaluate(({journalKey,photoKey})=>{
    const journal=JSON.parse(localStorage.getItem(journalKey)||'{}')
    const photo=JSON.parse(localStorage.getItem(photoKey)||'{}')
    const metres=journal.distances?.skytrain??0
    return {trip:journal.trip??null,metres,photo:photo.landmarks?.vortex?.score??0}
  },{journalKey:saveKey('singapore','journal'),photoKey:saveKey('singapore','photography')})
}

async function freshStart(ui){
  await ui.action('reload',()=>ui.p.reload({waitUntil:'domcontentloaded'}))
  await ui.p.locator(city).waitFor({timeout:140000})
  await enter(ui)
}

async function openJournal(ui){
  if(ui.mobile){
    await openAtlas(ui)
    await ui.click(tab('journal'))
  }else await ui.press('Shift+m')
}

async function choose(ui,entry){
  const {p,press,click,snap,show,report,mobile}=ui
  await enter(ui)
  if(entry==='shortcut')await openJournal(ui)
  else if(entry==='guide'){
    if(mobile){
      await openAtlas(ui)
      await click(tab('guide'))
    }else await press('F1')
    await show('.cityGuide button')
    await snap('controls')
    await click('.cityGuide button')
  }else {
    await openAtlas(ui)
    await show(atlas)
    await snap('atlas')
    await click(entry==='nav'?tab('journal'):atlasLink)
  }
  await show(book)
  await click(cloud)
  await click(train)
  await show(selected)
  assert.match(await p.locator(progress).innerText(),/0\s*\/\s*4/)
  assert.equal(await p.locator(train).getAttribute('aria-pressed'),'true')
  report.effects.before=await saved(p)
  assert.deepEqual(report.effects.before,{trip:null,metres:0,photo:0})
  await snap('flyover')
}

async function flight(ui){
  const {p,click,press,show,hide,snap,report,mobile}=ui
  const drive=(key,code)=>mobile?click(button(code)):press(key)
  await choose(ui,'shortcut')
  await click('[data-trip-go]')
  await hide(book)
  await waitStatus(p,'搭乘机场轻轨')
  await snap('platform')
  const platform=await saved(p)
  assert.equal(platform.trip.id,'cloud')
  assert.equal(platform.metres,0)
  report.effects.platform=platform
  await drive('e','KeyE')
  await waitStatus(p,'樟宜机场轻轨 · 前往 T')
  await drive('f','KeyF')
  await snap('aboard')
  await waitStatus(p,'樟宜机场轻轨 · 星耀樟宜',180000)
  await snap('approach')
  await waitStatus(p,'雨漩涡 · '+(mobile?'点按拍照':'J 拍照'),120000)
  await snap('waterfall')
  await drive('j','Mouse0')
  await waitStatus(p,/雨漩涡\s+\d+ 分/,6000)
  await snap('after-shutter')
  await drive('e','KeyE')
  await show('#walk:not(.in-activity)')
  if(mobile){
    await hide(button('KeyF'))
    await hide(button('Mouse0'))
  }else await p.locator('#keys').filter({hasText:'WASD 移动'}).waitFor({state:'visible'})
  await snap('platform-return')
  await openJournal(ui)
  await show(selected)
  await snap('stamps')
  const ride=await saved(p)
  report.effects.ride=ride
  assert.equal(ride.metres,40)
  assert(ride.photo>0,'Waterfall absent from the camera roll')
  assert.match(await p.locator(progress).innerText(),/2\s*\/\s*4/)
  await freshStart(ui)
  await openJournal(ui)
  await show(selected)
  await snap('restored')
  assert.match(await p.locator(progress).innerText(),/2\s*\/\s*4/)
  for(const id of ['train','vortex'])assert.equal(await p.locator('[data-leg="'+id+'"] i').innerText(),'✓')
  report.effects.restored=await saved(p)
  assert.deepEqual(report.effects.restored,ride)
}

async function guide(ui){
  const {p,click,press,show,hide,snap,report}=ui
  await choose(ui,'nav')
  await click('[data-trip-guide]')
  await hide(book)
  await waitStatus(p,'鱼尾狮公园')
  await snap('guided')
  report.effects.guidance=await saved(p)
  assert.equal(report.effects.guidance.trip.id,'cloud')
  assert.equal(report.effects.guidance.metres,0)
  await openAtlas(ui)
  await click(atlasLink)
  await show(selected)
  await snap('following')
  await click('#stoptrip')
  await hide('#stoptrip')
  await snap('stopped')
  await freshStart(ui)
  await openJournal(ui)
  await show(book)
  await click(cloud)
  assert(!await p.locator('#stoptrip').count())
  assert.match(await p.locator(progress).innerText(),/0\s*\/\s*4/)
  report.effects.restored=await saved(p)
  assert.deepEqual(report.effects.restored,report.effects.before)
  await snap('cleared')
  if(ui.mobile)await click(close)
  else await press('Escape')
  await hide(book)
  await waitStatus(p,'鱼尾狮公园')
  await snap('walking-restored')
}

async function inspect(ui,entry='atlas') {
  const {p,click,snap,show,report}=ui
  await choose(ui,entry)
  const stop='[data-leg="vortex"]'
  await click(stop)
  await click('[data-journal-album]')
  await show('#book .cityBook')
  await snap('album')
  await click('#book .jrLink button')
  await show(selected)
  assert.equal(await p.locator(stop).getAttribute('aria-pressed'),'true')
  await snap('returned-from-album')
  await click(train)
  await click('[data-trip-map]')
  await show(atlas)
  assert.equal(await p.locator('#atlas .choice strong').innerText(),'樟宜机场三号航站楼')
  await snap('map-stop')
  await click(atlasLink)
  await show(selected)
  assert.equal(await p.locator(train).getAttribute('aria-pressed'),'true')
  assert.match(await p.locator(progress).innerText(),/0\s*\/\s*4/)
  report.effects.inspected=await saved(p)
  assert.deepEqual(report.effects.inspected,report.effects.before)
  await snap('preview-only')
  await click(close)
  await ui.hide(book)
  await waitStatus(p,'鱼尾狮公园')
}

export default {needsPlugins:['photography','skytrain'],
  city:'singapore',
  editions:[{city:'singapore',needsPlugins:['tea']}],
  entries:{
    shortcut:{drive:flight},
    nav:{drive:guide},
    atlas:{drive:inspect},
    guide:{drive:ui=>inspect(ui,'guide')},
    'touch-guide':{mobile:true,drive:ui=>inspect(ui,'guide')},
    'touch-ride':{mobile:true,drive:flight},
    'touch-nav':{mobile:true,drive:guide}
  }
}
