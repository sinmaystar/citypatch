import assert from 'node:assert/strict'
import {saved} from '../../tools/verification/progress.mjs'

export async function climate(ui,night){
  const {p,mobile,press,click,show,hide,action,report}=ui
  if(mobile){
    await click('#map')
    await click('#atlas nav [data-menu="weatherbox"]')
  }else await press('n')
  await show('#weatherbox')
  if(night)await action('select 23:59',()=>p.locator('#sundial').press('End'),'#sundial')
  else await click('[data-hour="13.066"]')
  const mode=night?'squall':'clear',sky='[data-sky="'+mode+'"]'
  await click(sky)
  await action('hold the selected time',()=>p.locator('#pace').selectOption('0'),'#pace')
  assert.equal(await p.locator(sky).getAttribute('aria-pressed'),'true')
  const time=await p.locator('#now').innerText()
  assert.equal(time,night?'23:59':'13:03')
  await click('#accept')
  await hide('#weatherbox')
  const stored=await saved(p,'singapore','climate')
  assert.equal(stored.mode,mode)
  assert.equal(stored.rate,0)
  assert.equal(stored.hour,night?1439/60:13.066)
  const climates=report.effects.climates??=[]
  climates.push({time,...stored})
}
