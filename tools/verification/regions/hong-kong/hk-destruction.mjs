import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {enter} from '../../enter.mjs'
import {waitForWorld} from '../../browser.mjs'
import {hold} from '../../hold.mjs'
import {forward,state,turnView,walkTo} from '../../places.mjs'
import {paintedDuration} from '../../pacing.mjs'
import {saved} from '../../progress.mjs'

const words={
  'zh-CN':['驾驶 红隼 12','待命','自由飞行','空域巡防','起飞','飞行','自动返航'],
  'zh-TW':['駕駛 紅隼 12','待命','自由飛行','空域巡防','起飛','飛行','自動返航'],
  en:['Fly Kestrel 12','Standby','Free flight','Air patrol','Take off','Flying','Auto return']
}

async function visit({p,mobile,click,press,fill,hide},name){
  if(mobile)await click('#map')
  else await press('m')
  await fill('#places input[type="search"]',name)
  const place='#places .atlas-row:first-child .atlas-entry'
  assert((await p.locator(place).innerText()).startsWith(name))
  await click(place)
  await hide('#atlas')
  await paintedDuration(p,550)
}

function command({mobile,click,press},key){
  return mobile?click('[data-bind="Key'+key+'"]'):press(key.toLowerCase())
}

// Measure the window just inside the brackets, excluding the crosshair,
// sky, other windows, deck and status. Use the saved player screenshot.
function windowLight(root,frame){
  const {width,height,data}=PNG.sync.read(readFileSync(join(root,frame.name+'.png')))
  let total=0,count=0
  for(let y=Math.ceil(.507*height);y<.528*height;y++){
    for(let x=Math.ceil(width*.5-.013*height);x<width*.5+.019*height;x++){
      const i=4*(y*width+x)
      total+=data[i]+data[i+1]+data[i+2]
      count+=3
    }
  }
  return Math.round(total/count)
}

async function windowView(ui,label){
  await visit(ui,'瀝源廣場')
  await turnView(ui,1.68,.8214)
  await command(ui,'C')
  if(ui.mobile)await ui.show('#deck [data-bind="Mouse2"]')
  else await ui.hide('#walk:not(.in-activity) nav')
  let frame
  await hold(ui,['k'],'Mouse2',async()=>{
    await paintedDuration(ui.p,650)
    frame=await ui.snap(label)
  })
  await command(ui,'C')
  await ui.show('#walk:not(.in-activity) nav')
  return windowLight(ui.root,frame)
}

async function patrol(ui){
  const {p,mobile,click,press,hide,show,snap,locale,report,action}=ui
  const [board,park,free,patrol,launch,fly,home]=words[locale]
  const progress=()=>Promise.all([saved(p,'singapore'),saved(p,'singapore','flight'),
    saved(p,report.city,'driving'),saved(p,report.city,'photography')])
  await enter(ui)
  const original=await progress()
  const intact=await windowView(ui,'intact')
  await visit(ui,'沙田賽馬會游泳池')
  await turnView(ui,3.0747)
  if(mobile){
    await click('[data-bind="menu-dispatch"]')
    await click('#dispatch [data-summon="KeyY"]')
    await hide('#dispatch')
  }else await press('y')
  await paintedDuration(p,4000)
  await snap('delivery')
  await walkTo(ui,board)
  await command(ui,'E')
  await state(p,park+' · '+free)
  await paintedDuration(p,1600)
  await state(p,'309°')
  await snap('heading')
  await command(ui,'X')
  await state(p,park+' · '+patrol)
  await forward(ui,()=>state(p,launch+' · '+patrol))
  await state(p,fly+' · '+patrol,45000)
  if(mobile)await show('#deck [data-bind="Mouse0"]')
  await hold(ui,['j'],'Mouse0',async()=>{
    await paintedDuration(p,1400)
    await snap('cannon')
  })
  await command(ui,'X')
  await state(p,fly+' · '+free)
  await command(ui,'E')
  await state(p,home+' · '+free)
  await snap('return')
  await state(p,park+' · '+free,95000)
  await command(ui,'E')
  await show('#walk:not(.engaged):not(.in-activity)')
  await snap('kai-tak')
  const returned=await windowView(ui,'broken')
  assert.deepEqual(await progress(),original)
  await action('reload after inspecting the breach',()=>p.reload({waitUntil:'domcontentloaded'}))
  await waitForWorld(p,report.city)
  await enter(ui)
  const fresh=await windowView(ui,'fresh')
  await snap('walking')
  assert.deepEqual(await progress(),original)
  report.effects.window={intact,returned,fresh}
  assert(intact-returned>24&&Math.abs(intact-fresh)<(intact-returned)*.6,
    'Compare the window before and after the pass, then on reload '+JSON.stringify(report.effects.window))
}

export default {
  needsPlugins:['flight','photography'],
  entries:{
    patrol:{drive:patrol,viewport:{width:1280,height:720}},
    english:{drive:patrol,locale:'en'},
    touch:{drive:patrol,locale:'zh-TW',mobile:true,viewport:{width:960,height:540},
      needsPlugins:['flight','photography','ride-picker','driving']}
  }
}
