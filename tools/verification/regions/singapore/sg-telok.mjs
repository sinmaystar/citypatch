import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {recordApproach} from '../../motion.mjs'
import {state} from '../../places.mjs'

const sites=[
  {id:'telok-ayer',query:'1.2803523, 103.8474316',key:'a',side:'ArrowLeft'},
  {id:'cecil-court',query:'1.2809869, 103.8487805',key:'s',side:'ArrowRight'}
]

async function hold({p,action},key,ms){
  await action('hold '+key,()=>p.keyboard.down(key))
  try {await wait(ms)}
  finally {await action('release '+key,()=>p.keyboard.up(key))}
}

async function drive(ui,site){
  const {query}=site
  const {p,snap}=ui
  await ui.click('#city')
  await ui.press('m')
  await ui.show('#streetQuery')
  await ui.fill('#streetQuery',query)
  await ui.click('#results button:first-child')
  assert.equal(await p.locator('#results button:first-child span').textContent(),query)
  await ui.click('#travel')
  await ui.hide('#atlas')
  await state(p,'Arrived · '+query)
  await wait(550)
  const arrival=await snap('arrival')
  await recordApproach(ui,()=>hold(ui,site.key,1150))
  const approach=await snap('approach')
  await hold(ui,site.side,600)
  await snap('side')
  await hold(ui,site.key==='a'?'d':'w',1100)
  const clear=await snap('clear')
  assert.notEqual(approach.sha256,arrival.sha256)
  assert.notEqual(clear.sha256,approach.sha256)
}

export default {locale:'en',entries:Object.fromEntries(sites.map(site=>[
  site.id,{viewport:{width:1600,height:900},drive:ui=>drive(ui,site)}
]))}
