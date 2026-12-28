import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {enter} from '../../tools/verification/enter.mjs'
import {recordApproach} from '../../tools/verification/motion.mjs'
import {forward,goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const words={
  en:{
    sit:'Sit and enjoy the view',stand:'Stand up from the bench',view:'View',free:'Free look',
    angles:['View 1 of 3','View 2 of 3','View 3 of 3'],b2:'Jewel Forest Valley Benches'
  },
  'zh-CN':{
    sit:'坐下看风景',stand:'从座位上起身',view:'换景',free:'自由环顾',
    angles:['观景 1 / 3','观景 2 / 3','观景 3 / 3'],b2:'星耀樟宜森林谷座席'
  },
  'zh-TW':{
    sit:'坐下看風景',stand:'從座位上起身',view:'換景',free:'自由環顧',
    angles:['觀景 1 / 3','觀景 2 / 3','觀景 3 / 3'],b2:'星耀樟宜森林谷座席'
  }
}
const use='#deck [data-bind="KeyE"]',view='#deck [data-bind="Space"]'

async function findBench(ui,destination,arrival){
  const copy=words[ui.locale]
  await goTo(ui,destination)
  if(arrival)await state(ui.p,arrival)
  // The bench is just beyond the map landing. Ease the stick forward so
  // touch-up and walking momentum still leave us on its accessible side.
  if(!(await ui.p.locator('#play-status').textContent()).includes(copy.sit))await walkTo(ui,copy.sit,{stick:.115})
  await state(ui.p,copy.sit)
}

async function seat(ui){
  const {p,locale,mobile,press,click,hide}=ui
  const walkingSpace=mobile?await p.locator(view).innerText():null
  await (mobile?click(use):press('e'))
  const copy=words[locale]
  await state(p,copy.stand)
  if(mobile){
    await hide('#stick')
    assert.equal(await p.locator(view).innerText(),copy.view)
  }
  return walkingSpace
}

async function changeView(ui){
  const {p,locale,mobile,press,click,report}=ui
  const {angles}=words[locale]
  const status=await p.locator('#play-status').textContent()
  const initial=angles.findIndex(value=>status.includes(value))
  assert(initial>=0)
  const next=(initial+1)%angles.length
  if(mobile)await click(view)
  else await press('Space')
  await state(p,angles[next])
  await wait(900)
  report.effects.views??=[angles[initial]]
  report.effects.views.push(angles[next])
}

async function stand(ui,walkingSpace){
  const {p,locale,mobile,press,click,show}=ui
  const copy=words[locale]
  await (mobile?click(use):press('e'))
  await state(p,copy.sit)
  await show('#walk nav')
  if(mobile){
    await show('#stick')
    assert.equal(await p.locator(view).innerText(),walkingSpace)
  }
  const status=await p.locator('#play-status').textContent()
  assert(!copy.angles.some(value=>status.includes(value)))
  assert(!status.includes(copy.stand)&&!status.includes(copy.free))
}

async function bridge(ui){
  await enter(ui)
  await findBench(ui,'henderson-waves')
  await ui.snap('bridge-bench')
  const walkingSpace=await seat(ui)
  await ui.snap('seated')
  await changeView(ui)
  await ui.snap('second-view')
  await stand(ui,walkingSpace)
  await ui.snap('back-on-the-bridge')
}

async function look(ui){
  const {p,action,mobile}=ui
  const box=await p.locator('#world').boundingBox()
  assert(box)
  const x=box.x+box.width*.52,y=box.y+box.height*.48
  const dx=box.width*.15,dy=box.height*.055
  await action(mobile?'swipe the seated view':'drag the seated view',async()=>{
    if(!mobile){
      await p.mouse.move(x,y)
      await p.mouse.down()
      try{await p.mouse.move(x+dx,y+dy,{steps:16})}
      finally{await p.mouse.up()}
      return
    }
    const session=await p.context().newCDPSession(p)
    const send=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
    try{
      await send('touchStart',[{x,y}])
      for(let i=1;i<=12;i++)await send('touchMove',[{x:x+dx*i/12,y:y+dy*i/12}])
    }finally{
      await send('touchEnd',[])
      await session.detach()
    }
  },'#world')
}

async function forest(ui){
  const {p,locale,mobile,press,show,snap,report}=ui
  const copy=words[locale]
  const profile=await saved(p,'singapore','overlook')
  await enter(ui)
  const viewSetting=String(!mobile)
  if(!mobile){
    await press('v')
    await p.waitForFunction(()=>document.querySelector('#view').getAttribute('aria-pressed')==='true')
  }
  const destination='plugin-overlook:forest-benches'
  await findBench(ui,destination,copy.b2)
  await snap('pebble-bench-approach')
  await recordApproach(ui,async()=>{
    const walkingSpace=await seat(ui)
    await state(p,copy.angles[0])
    await wait(950)
    await snap('water-at-seated-eye-height')
    await changeView(ui)
    await snap('view-up-the-waterfall')
    await changeView(ui)
    await snap('view-along-the-forest-gallery')
    await look(ui)
    await state(p,copy.free)
    await snap('free-look-from-the-seat')
    await stand(ui,walkingSpace)
    await snap('standing-at-the-pebble-bench')
  })
  assert.equal(await p.locator('#view').getAttribute('aria-pressed'),viewSetting)
  await forward(ui,()=>p.waitForFunction(sit=>!document.querySelector('#play-status').textContent.includes(sit),copy.sit))
  await snap('walking-the-gallery-again')
  assert.deepEqual(await saved(p,'singapore','overlook'),profile)
  await ui.action('reload',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await findBench(ui,destination,copy.b2)
  assert.equal(await p.locator('#view').getAttribute('aria-pressed'),viewSetting)
  assert.deepEqual(await saved(p,'singapore','overlook'),profile)
  report.effects.walkingRestored=true
  report.effects.firstPersonBeforeAndAfter=!mobile
  report.effects.seatingRecord=profile
  await snap('bench-available-after-reload')
}

export default {city:'singapore',editions:[{city:'singapore'}],entries:{
  english:{locale:'en',drive:bridge},
  simplified:{drive:bridge},
  traditional:{locale:'zh-TW',mobile:true,drive:bridge},
  'jewel-english':{locale:'en',drive:forest},
  'jewel-simplified':{drive:forest},
  'jewel-traditional':{locale:'zh-TW',mobile:true,drive:forest}
}}
