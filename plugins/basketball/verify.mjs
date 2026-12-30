import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {state,goTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

async function reload(ui){
  await ui.action('reload district',()=>ui.p.reload({waitUntil:'domcontentloaded'}))
  await ui.show('#city:enabled')
  await enter(ui)
}

async function ledger(p,city='quayside'){
  const {coins=0}=await saved(p,city)
  return {coins,basketball:await saved(p,city,'basketball')}
}

async function basketball(ui){
  const {p,snap,press,action,report}=ui
  await enter(ui)
  await goTo(ui,'court-71')
  await state(p,'篮球 · 半场')
  await press('e')
  await state(p,'自由投篮')
  await snap('free')
  await press('f')
  await state(p,/单挑.*0 比 0/)
  await snap('duel')
  await press('f')
  await state(p,'五点投篮')
  await snap('first-station')
  for(let i=1;i<=15;i++){
    await state(p,'我方持球 · 出手 '+(i-1)+' 次')
    await action('hold and release J · attempt '+i,()=>p.keyboard.press('j',{delay:464}))
    await state(p,'出手 '+i+' 次')
    if(i===1||i%3===0)await snap('attempt-'+i)
  }
  await state(p,'比赛结束')
  await snap('results')
  const finished=await ledger(p)
  assert.equal(finished.basketball?.drills,1)
  const last=finished.basketball.last
  assert.equal(last.mode,2)
  assert.equal(last.id,71)
  assert.equal(finished.basketball.best,last.score)
  assert.equal(finished.coins,last.score*2)
  await press('e')
  await state(p,'篮球 · 半场')
  await reload(ui)
  await goTo(ui,'court-71')
  await state(p,'篮球 · 半场')
  await snap('return-to-court')
  report.effects.afterReload=await ledger(p)
  assert.deepEqual(report.effects.afterReload,finished)
}

const copy={
  en:{entry:'Basketball · Half court',free:'Free shooting',duel:'1-on-1',drill:'Five spots',
    shoot:'Shoot',exit:'Exit',next:'Free play',taken:'Shots 1'},
  'zh-CN':{entry:'篮球 · 半场',free:'自由投篮',duel:'单挑',drill:'五点投篮',
    shoot:'投篮',exit:'退场',next:'练习',taken:'出手 1 次'},
  'zh-TW':{entry:'籃球 · 半場',free:'自由投籃',duel:'單挑',drill:'五點投籃',
    shoot:'投籃',exit:'退場',next:'練習',taken:'出手 1 次'}
}

async function localized(ui,court){
  const {p,snap,click,press,show,hide,mobile,locale,report}=ui
  const words=copy[locale],city=report.city
  const input=(key,code)=>mobile?click('[data-bind="'+code+'"]'):press(key)
  await enter(ui)
  await goTo(ui,court,'atlas')
  await state(p,words.entry)
  const previous=await ledger(p,city)
  await input('e','KeyE')
  await state(p,words.free)
  await snap('free')
  await input('f','KeyF')
  await state(p,words.duel)
  await input('f','KeyF')
  await state(p,words.drill)
  if(mobile){
    assert.equal(await p.locator('#deck [data-bind="KeyF"]').innerText(),words.next)
    const shoot=p.locator('[data-bind="Mouse0"]')
    assert.equal(await shoot.innerText(),words.shoot)
    const target=await shoot.boundingBox()
    assert(target,'The shoot button must be tappable')
    const session=await p.context().newCDPSession(p)
    try {
      await ui.action('hold and release Shoot',async()=>{
        await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:target.x+target.width/2,y:target.y+target.height/2}]})
        await p.waitForTimeout(465)
        await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      },'[data-bind="Mouse0"]')
    } finally {await session.detach()}
  }else await ui.action('hold and release J',()=>p.keyboard.press('j',{delay:465}))
  await state(p,words.taken)
  await snap('shot')
  if(mobile)assert.equal(await p.locator('#deck [data-bind="KeyE"]').innerText(),words.exit)
  await input('e','KeyE')
  await state(p,words.entry)
  await show('#walk:not(.in-activity)')
  if(mobile)await hide('#deck [data-bind="Mouse0"]')
  await snap('courtside')
  await reload(ui)
  await goTo(ui,court)
  await state(p,words.entry)
  assert.deepEqual(await ledger(p,city),previous,'An unfinished drill must not write a result')
  report.effects.afterReload=await ledger(p,city)
  await snap('reloaded')
}

const cityCourts={xian:'court-7194',quayside:'court-71',singapore:'plugin-basketball:toa-payoh'}
const entries={keyboard:{drive:basketball}}
for(const [city,court] of Object.entries(cityCourts))for(const locale of Object.keys(copy)){
  entries[city+'-'+locale.toLowerCase()]={city,locale,mobile:locale==='zh-TW'||(city==='singapore'&&locale==='en'),drive:ui=>localized(ui,court)}
}
entries['xian-campus']={city:'xian',locale:'zh-CN',drive:ui=>localized(ui,'court-287806854')}
export default {city:'quayside',entries}

export async function checkCity(ui,{map,menu}){
  const court=map.courts.find(q=>q.kind==='basketball')
  if(!court)return
  const key='court-'+court.id,words=copy[ui.locale]
  assert(menu.find(row=>row.id===key).label)
  await goTo(ui,key)
  await state(ui.p,words.entry)
  await ui.press('e')
  await state(ui.p,words.free)
  await ui.snap('basketball')
  await ui.press('e')
  await state(ui.p,words.entry)
}
