import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {state,goTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const copy={
  en:{entry:'Badminton · Singles',started:/Badminton singles.*Your serve.*0 – 0/,
    manual:'Manual positioning',toggle:'Auto off',rally:'Rally',point:/Badminton singles.*(?:0 – 1|1 – 0)/,
    long:'Deep serve',exit:'Exit'},
  'zh-CN':{entry:'羽毛球 · 单打',started:/羽毛球单打.*我方发球.*0 比 0/,
    manual:'手动跑位',toggle:'手动',rally:'回合中',point:/羽毛球单打.*(?:0 比 1|1 比 0)/,
    long:'长发',exit:'退场'},
  'zh-TW':{entry:'羽球 · 單打',started:/羽球單打.*我方發球.*0 比 0/,
    manual:'手動跑位',toggle:'手動',rally:'回合中',point:/羽球單打.*(?:0 比 1|1 比 0)/,
    long:'長發',exit:'退場'}
}

async function badminton(ui,court){
  const {p,snap,click,press,mobile,locale,report}=ui
  const words=copy[locale],city=report.city
  const input=(key,code)=>mobile?click('[data-bind="'+code+'"]'):press(key)
  await enter(ui)
  await goTo(ui,court,'atlas')
  await state(p,words.entry)
  const before=await saved(p,city,'badminton')
  await input('e','KeyE')
  await state(p,words.started)
  await snap('serve')
  await input('f','KeyF')
  await state(p,words.manual)
  if(mobile)assert.equal(await p.locator('#deck [data-bind="KeyF"]').innerText(),words.toggle)
  await snap('manual')
  if(mobile)assert.equal(await p.locator('#deck [data-bind="Mouse0"]').innerText(),words.long)
  await input('j','Mouse0')
  await state(p,words.rally)
  await snap('exchange')
  await state(p,words.point)
  report.effects.score=await p.locator('#play-status').textContent()
  await snap('point')
  if(mobile)assert.equal(await p.locator('#deck [data-bind="KeyE"]').innerText(),words.exit)
  await input('e','KeyE')
  await state(p,words.entry)
  await ui.show('#walk:not(.in-activity)')
  if(mobile){
    await ui.hide('#deck [data-bind="Mouse0"]')
    await ui.hide('#deck [data-bind="Mouse2"]')
    await ui.show('#deck [data-bind="KeyE"]')
  }
  assert(!(await p.locator('#play-status').textContent()).includes(words.manual))
  await snap('courtside')
  await ui.action('reload city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await ui.show('#city:enabled')
  await enter(ui)
  await goTo(ui,court)
  await state(p,words.entry)
  const after=await saved(p,city,'badminton')
  assert.deepEqual(after,before,'An unfinished match must not write a result')
  report.effects.afterReload=after
  await snap('reloaded')
}

const cityCourts={quayside:'court-72',singapore:'plugin-badminton:toa-payoh',xian:'court-1391534184'}
const entries={touch:{mobile:true,drive:ui=>badminton(ui,cityCourts.quayside)}}
for(const [city,court] of Object.entries(cityCourts))for(const locale of Object.keys(copy)){
  if(city==='quayside'&&locale==='zh-CN')continue
  entries[city+'-'+locale.toLowerCase()]={city,locale,mobile:locale!=='zh-CN',drive:ui=>badminton(ui,court)}
}
export default {city:'quayside',entries}

export async function checkCity(ui,{map,menu}){
  const court=map.courts.find(q=>q.kind==='badminton')
  if(!court)return
  const key='court-'+court.id,words=copy[ui.locale]
  assert(menu.find(row=>row.id===key).label)
  await goTo(ui,key)
  await state(ui.p,words.entry)
  await ui.press('e')
  await state(ui.p,words.started)
  await ui.snap('badminton')
  await ui.press('e')
  await state(ui.p,words.entry)
}
