import assert from 'node:assert/strict'
import {languages} from '../../src/engine/locale.js'
import {saveKey} from '../../src/engine/progress.js'
import {readCatalog} from '../../tools/locales.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {recordApproach} from '../../tools/verification/motion.mjs'
import {forward,goTo,state} from '../../tools/verification/places.mjs'

const seller='config.groups.produce-stall.rules.fruit-seller.'
const labels=city=>readCatalog(`cities/${city}/locales/plugins/encounters`,[
  seller+'label',seller+'name',seller+'lines.0',seller+'lines.1',seller+'lines.2'
])
const travel=city=>readCatalog(`cities/${city}/locales/travel`,['place.chinatown.name','place.start.name'])

// Camera input uses a drag on the visible scene in both modes. The same
// real control keeps the camera unrestricted during the conversation.
export async function look(ui,radians){
  const {p,mobile,action}=ui
  const world=await p.locator('#world').boundingBox()
  assert(world)
  const x=world.x+world.width*(radians<0?.76:.24),y=world.y+world.height*.42
  const travel=radians/(mobile?.0052:.0037)
  if(!mobile){
    await action('drag the street camera',async()=>{
      await p.mouse.move(x,y)
      await p.mouse.down()
      try{await p.mouse.move(x+travel,y,{steps:9})}
      finally{await p.mouse.up()}
    },'#world')
    return
  }
  const session=await p.context().newCDPSession(p)
  const touch=(type,dx=0)=>session.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x:x+dx,y,id:1}]})
  try{
    await action('swipe the street camera',async()=>{
      await touch('touchStart')
      try{for(let i=1;i<=9;i++)await touch('touchMove',travel*i/9)}
      finally{await touch('touchEnd')}
    },'#world')
  }finally{await session.detach()}
}

export async function approach(ui,until){
  await goTo(ui,'chinatown')
  await state(ui.p,travel(ui.report.city)[ui.locale]['place.chinatown.name'])
  await look(ui,-.26)
  await forward(ui,until)
  await look(ui,-.77)
}

export async function pagoda(ui){
  const {p,mobile,locale,click,press,show,snap,report,action}=ui
  const text=labels(report.city)[locale]
  const prompt=text[seller+'label'],name=text[seller+'name']
  const line=i=>`${name}  ·  ${text[seller+'lines.'+i]}`
  const status=p.locator('#play-status')
  const interact=()=>mobile?click('#deck [data-bind="KeyE"]'):press('e')
  const saved=(city,id)=>p.evaluate(key=>localStorage.getItem(key),saveKey(city,id))
  const walk=async()=>{
    await approach(ui,()=>state(p,prompt))
    await state(p,prompt)
    await show('#walk:not(.engaged)')
  }

  await enter(ui)
  if(!mobile){
    await press('v')
    await p.waitForFunction(()=>document.querySelector('#view').getAttribute('aria-pressed')==='true')
  }
  await walk()
  await snap('fruit-seller-prompt')
  const before=await saved('singapore')
  const talk=async()=>{
    await interact()
    await state(p,line(0))
    await snap('first-reply')
    await action('watch the seller finish the gesture',()=>p.waitForTimeout(1250))
    await snap('first-reply-gesture')
  }
  await recordApproach(ui,talk)
  await interact()
  await state(p,line(1))
  await snap('next-reply')
  await look(ui,-.38)
  await snap('camera-remains-in-control')
  await look(ui,.38)
  await interact()
  await state(p,line(2))
  await snap('temple-directions')
  assert.equal(await saved('singapore'),before)
  assert.equal(await saved('singapore','encounters'),null)
  assert.equal(await saved('hong-kong','encounters'),null)
  await goTo(ui,'start')
  await state(p,travel(report.city)[locale]['place.start.name'])
  assert.ok(!(await status.textContent()).includes(prompt))
  assert.ok(!(await status.textContent()).includes(line(2)))
  await snap('left-market')
  await action('reload the same city profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  await enter(ui)
  await walk()
  await interact()
  await state(p,line(0))
  await snap('fruit-seller-after-reload')
  report.effects.replies=[line(0),line(1),line(2)]
  report.effects.freeLookDuringSpeech=true
  report.effects.writesDuringSpeech=false
  report.effects.controls=mobile?'touch':'keyboard and mouse'
}

export default {city:'singapore',editions:[{city:'singapore',needsPlugins:['print-shop']}],entries:Object.fromEntries([
  ...languages.flatMap(locale=>['keyboard','touch'].map(mode=>[
    locale.toLowerCase()+'-'+mode,{locale,mobile:mode==='touch',drive:pagoda}
  ]))
])}
