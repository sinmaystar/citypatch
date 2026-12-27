import assert from 'node:assert/strict'
import {enter} from './enter.mjs'
import {goTo,state} from './places.mjs'
import {hold} from './hold.mjs'
import {saveKey} from '../../src/engine/progress.js'

const targets={
  'hong-kong':{flight:'plugin-flight-kai-tak-flight',name:/Kai Tak|啟德|启德/},
  singapore:{flight:'plugin-flight-flight-deck',name:/carrier|航母|航空母艦/i}
}
const words={
  en:{tag:'Community show home · Fictional addition',lamp:'Enter the porch and interact by a lamp',turn:/Turn right in [\d,]+ m · 梳士巴利道/,clear:'Clear route'},
  'zh-CN':{tag:'社区样屋 · 虚构加建',lamp:'走进门廊，到灯旁互动',turn:/[\d,]+ 米后右转 · 梳士巴利道/,clear:'清除路线'},
  'zh-TW':{tag:'社群樣品屋 · 虛構加建',lamp:'走進門廊，到燈旁互動',turn:/[\d,]+ 公尺後右轉 · 梳士巴利道/,clear:'清除路線'}
}

async function open(ui){
  if(ui.mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#atlas')
}

function countPaint(canvas,{red,green,blue,x,y,r}){
  const ctx=canvas.getContext('2d'),{a,d}=ctx.getTransform()
  const full=ctx.getImageData(0,0,canvas.width,canvas.height)
  const w=full.width,h=full.height,{data}=full
  let count=0
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
    if(r&&Math.hypot(u/a-x,v/d-y)>r)continue
    const i=(v*w+u)*4
    if(data[i]===red&&data[i+1]===green&&data[i+2]===blue&&data[i+3]===255)count++
  }
  return count
}

async function markers(ui){
  const {p,snap,report,click,fill,hide,mobile}=ui
  const target=targets[report.city],native=report.city==='singapore'
  await enter(ui)
  await goTo(ui,target.flight)
  await state(p,target.name)
  const size=report.viewport
  const uiScale=Math.min(1.65,Math.max(.86,Math.min(size.width/1280,size.height/720)))
  const w=size.width/uiScale,h=size.height/uiScale
  const radius=native?mobile?48:w<904?58:74:mobile?44:62
  const hudX=native?mobile&&w<904?w-radius-29:27+radius:mobile?w-radius-17:26+radius
  const hudY=native?mobile?w<904?76:158:h-radius-30:mobile?112+radius:h-radius-28
  const colors={red:255,green:224,blue:155}
  await snap('flight-markers-hud')
  const hud=await p.locator('#hud').evaluate(countPaint,{...colors,x:hudX,y:hudY,r:radius-3})
  assert(hud>2,'Parked aircraft pixels should appear in the live HUD minimap')
  await open(ui)
  if(native){
    await fill('#streetQuery',target.flight)
    await click('[data-destination="'+target.flight+'"]')
  }else await click('[data-chart="centre"]')
  await snap('flight-markers-atlas')
  const atlas=await p.locator(native?'#islandMap':'#chart canvas').evaluate(countPaint,colors)
  assert(atlas>2,'Parked aircraft pixels should appear in the atlas')
  report.effects.aircraft={hud,atlas,selected:target.flight}
  await click('#back')
  await hide('#atlas')
}

async function hongKongRoad(ui){
  const {p,report,locale,press,click,snap,show,hide,mobile,action}=ui
  const expected=words[locale]
  const play=()=>p.locator('#play-status').innerText()
  const interact=()=>mobile?click('#deck [data-bind="KeyE"]'):press('e')
  const read=key=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),key)
  const key=saveKey('hong-kong','driving'),other=saveKey('singapore','driving')
  await goTo(ui,'ride-2')
  await state(p,'Hyundai IONIQ 5')
  await interact()
  await show('#walk.in-activity')
  const stopped=/(?:^|\s)0 km\/h/
  await state(p,stopped)
  // Let the real door and seat transition finish before opening the atlas.
  await p.waitForTimeout(1250)
  await open(ui)
  const route='[data-route="stop-kowloon"]'
  await show(route)
  const label=await p.locator(route).getAttribute('aria-label')
  assert.match(label,/Clock Tower|鐘樓|钟楼/)
  await click(route)
  await hide('#atlas')
  await state(p,expected.turn)
  const turn=await play()
  await snap('guidance-in-car')
  await open(ui)
  await click('[data-chart="centre"]')
  await snap('surveyed-route')
  const trace=await p.locator('#chart canvas').evaluate(countPaint,{red:104,green:233,blue:208})
  assert(trace>10,'The car route should paint surveyed segments on the city map')
  await click('#back')
  await hide('#atlas')
  await hold(ui,['w'],'KeyW',()=>state(p,/(?:^|\s)(?:2[5-9]|[3-9]\d) km\/h/))
  await state(p,expected.turn)
  const moving=await play()
  assert.notEqual(turn,moving)
  await snap('moving-turn')
  await hold(ui,['Space'],'Space',()=>state(p,stopped))
  await interact()
  await show('#walk:not(.in-activity):not(.engaged)')
  // Let the exit animation finish and verify the ordinary walking controls.
  await p.waitForTimeout(800)
  const walking=await play()
  assert.doesNotMatch(walking,/km\/h/)
  await snap('guidance-on-foot')
  await open(ui)
  assert.equal(await p.locator('#unmark').textContent(),expected.clear)
  await click('#unmark')
  await click('#back')
  const saved=await read(key)
  assert(saved?.trips.metres>0)
  assert.equal(await read(other),null)
  await action('reload after parking',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  assert.deepEqual(await read(key),saved)
  await open(ui)
  assert.equal(await p.locator('#unmark').isVisible(),false)
  await snap('reloaded')
  report.effects.road={label,turn,moving,walking,trace,saved}
}

async function singaporePlacement(ui){
  const {p,click,fill,snap,hide,report,locale}=ui
  await open(ui)
  await fill('#streetQuery','Tide House')
  const row=p.locator('#results [data-stop^="place-"]').first()
  const id=await row.getAttribute('data-stop')
  const caption=await row.locator('small').innerText()
  assert.equal(caption,[words[locale].tag,words[locale].lamp].join(' · '))
  await snap('placement-atlas')
  await click('[data-stop="'+id+'"]')
  await click('#travel')
  await hide('#atlas')
  await snap('placement-arrived')
  report.effects.placement={id,caption}
}

async function singaporeLevel(ui){
  const {p,press,click,fill,hide,show,snap,report}=ui
  await enter(ui)
  await goTo(ui,'national-library-building')
  await state(p,'Take Lift 7 to The Pod')
  await press('e')
  await state(p,'The Pod gallery · Floor 16')
  await show('#walk:not(.in-activity)')
  await open(ui)
  await fill('#streetQuery','national-library-building')
  await click('[data-stop="national-library-building"]')
  await click('#route')
  await hide('#atlas')
  const below=/Destination [78][0-9] m below/
  await state(p,below)
  const text=await p.locator('#play-status').textContent()
  await snap('destination-below')
  await open(ui)
  assert.equal(await p.locator('#unmark').isEnabled(),true)
  await snap('keeps-the-pin')
  await click('#back')
  await hide('#atlas')
  await state(p,'Take the lift back to the ground floor')
  await press('e')
  await state(p,'National Library · Floor 1')
  await show('#walk:not(.in-activity)')
  await open(ui)
  assert.equal(await p.locator('#unmark').isDisabled(),true)
  await snap('clears-at-ground-floor')
  report.effects.floors={text,upstairs:16,clearedAt:1}
}

const profile=(city,locale,feature,needsPlugins,options)=>({
  city,locale,needsPlugins,...options,
  async drive(ui){
    await markers(ui)
    await feature(ui)
  }
})
export const atlasPlatform={entries:{
  'hong-kong-en-keyboard':profile('hong-kong','en',hongKongRoad,['driving','flight']),
  'hong-kong-zh-cn-touch':profile('hong-kong','zh-CN',hongKongRoad,['driving','flight'],{mobile:true}),
  'hong-kong-zh-tw-touch':profile('hong-kong','zh-TW',hongKongRoad,['driving','flight'],{mobile:true,viewport:{width:845,height:390}}),
  'singapore-level-guide':{city:'singapore',locale:'en',needsPlugins:['lifts'],drive:singaporeLevel},
  'singapore-en-keyboard':profile('singapore','en',singaporePlacement,['flight','homes']),
  'singapore-zh-cn-touch':profile('singapore','zh-CN',singaporePlacement,['flight','homes'],{mobile:true}),
  'singapore-zh-tw-touch':profile('singapore','zh-TW',singaporePlacement,['flight','homes'],{mobile:true,viewport:{width:845,height:390}})
}}
