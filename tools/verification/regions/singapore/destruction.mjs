import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {waitForWorld} from '../../browser.mjs'
import {enter} from '../../enter.mjs'
import {recordApproach} from '../../motion.mjs'
import {hold} from '../../hold.mjs'
import {paintedDuration} from '../../pacing.mjs'
import {forward,state,turnView} from '../../places.mjs'
import {saved} from '../../progress.mjs'

const street='1.3115176,103.8827559',park='1.3216957,103.8180915'
const south='1.3113910,103.8827559',north='1.3121000,103.8827559'
const label={
  en:['Shortfin SMG','Peregrine rifle','Stow gear'],
  'zh-CN':['短鳍冲锋枪','游隼狙击枪','收起装备'],
  'zh-TW':['短鰭衝鋒槍','遊隼狙擊槍','收起裝備']
}

async function search({fill,show},query){
  await fill('#streetQuery',query)
  await show('.choice strong[title="'+query+'"]')
}

async function atlas({click,show,mobile,press}){
  if(mobile)await click('#map')
  else await press('m')
  await show('#streetQuery')
}

async function travel(ui,query){
  await atlas(ui)
  await search(ui,query)
  await ui.click('#travel')
  await ui.hide('#atlas')
}

// These two pins bracket the building on the same north-south line.
// Reading both catches a detour along the footpath outside the wall.
async function distances(ui){
  await atlas(ui)
  async function metres(query){
    await search(ui,query)
    const label=await ui.p.locator('.choice small').innerText()
    const match=label.match(/·\s*(\d+)\s*(?:m|米|公尺)$/)
    assert(match,'Check the map distance in metres: '+label)
    return Number(match[1])
  }
  const reading={south:await metres(south),north:await metres(north)}
  await ui.click('#resume')
  await ui.hide('#atlas')
  return reading
}

function frameAt(root,frame){
  return PNG.sync.read(readFileSync(join(root,frame.name+'.png')))
}

// Sample the sill directly in front of the camera without including the
// character, passing pedestrians, road, weather display or ammunition HUD.
function difference(root,first,second){
  const {width,height,data}=frameAt(root,first),other=frameAt(root,second).data
  let sum=0,n=0
  for(let y=Math.floor(height*.48);y<height*.52;y++)for(let x=Math.floor(width*.48);x<width*.52;x++){
    const i=4*(y*width+x)
    for(let c=i;c<i+3;c++){sum+=Math.abs(data[c]-other[c]);n++}
  }
  return Math.round(sum/n*10)/10
}

async function streetView(ui,name){
  await travel(ui,street)
  await paintedDuration(ui.p,650)
  return ui.snap(name)
}

async function shootWindow(ui){
  const {p,locale,mobile,click,press,snap}=ui
  const [smg,rifle,stow]=label[locale]
  const use=(key,bind)=>mobile?click('#deck [data-bind="'+bind+'"]'):press(key)
  await use('b','KeyB')
  await state(p,smg+' · 32 / 32')
  // The first hit sets the height of the breach. From the hip, a round
  // close to the floor can leave a rim too low to walk under.
  const fire=async()=>{
    await paintedDuration(p,650)
    await use('j','KeyJ')
    await state(p,'31 / 32')
    await snap('first-round')
  }
  if(mobile){
    const sight='#deck [data-bind="Sight"]'
    await click(sight)
    await fire()
    await click(sight)
  }else await hold(ui,['KeyK'],'KeyK',fire)
  if(mobile)await click('#deck [data-bind="Kit"]')
  await use('2','Digit2')
  await state(p,rifle+' · 6 / 6')
  await paintedDuration(p,650)
  await use('j','KeyJ')
  await state(p,'5 / 6')
  await snap('breached')
  await use('e','KeyE')
  await state(p,new RegExp('^(?!.*'+stow+').+'))
  await ui.show('#walk')
}

async function breach(ui){
  const {p,root,snap,action,report}=ui
  const progress=()=>Promise.all([saved(p,report.city,'driving'),saved(p,'hong-kong')])
  await enter(ui)
  const initial=await progress()
  const intact=await streetView(ui,'intact')
  await recordApproach(ui,()=>shootWindow(ui),(image,frame)=>{
    frame.upperSky=visibleSky(image)
    assert(frame.upperSky<35,'The upper wall disappeared during the ground-floor breach in '+frame.name)
  })
  await travel(ui,park)
  await paintedDuration(p,650)
  await snap('away')
  const returned=await streetView(ui,'returned')
  const start=await distances(ui)
  // The reticle looks over the right shoulder. Line the player up with
  // the actual hole before walking, or the left jamb can stop them.
  await turnView(ui,.074)
  await forward(ui,()=>paintedDuration(p,4100),{stick:.41})
  await snap('interior')
  const end=await distances(ui)
  report.effects.passage={start,end}
  const a=end.south-start.south,b=start.north-end.north
  // The front and rear walls are 9 m and 29.6 m north of this spawn.
  // Leave room for the whole-metre rounding of each atlas reading.
  assert(Math.abs(a-b)<=2&&Math.min(a,b)>=12&&Math.max(a,b)<=27,
    'Expected to walk into the building: '+JSON.stringify(report.effects.passage))
  assert.deepEqual(await progress(),initial)
  await action('reload the game after exploring the opening',()=>p.reload({waitUntil:'domcontentloaded'}))
  await waitForWorld(p,report.city)
  await enter(ui)
  const fresh=await streetView(ui,'fresh')
  const breach=difference(root,intact,returned),reset=difference(root,intact,fresh)
  report.effects.wall={breach,reset}
  assert(breach>12&&reset<breach*.7,'Check the lower wall before travel, on return and after reload '+JSON.stringify(report.effects.wall))
  assert.deepEqual(await progress(),initial)
}

function visibleSky({width,height,data}){
  let n=0,sky=0
  for(let y=Math.floor(height*.135);y<height*.234;y++)for(let x=Math.floor(width*.32);x<width*.74;x++){
    if(data[4*(y*width+x)+2]>204)sky++
    n++
  }
  return Math.round(sky*100/n)
}

async function collapse(ui){
  const {p,root,press,snap,action,report}=ui
  const aim=async(dx,dy=0)=>{
    await action('drag aim by '+dx+', '+dy,async()=>{
      await p.mouse.move(600,360)
      await p.mouse.down({button:'middle'})
      try{await p.mouse.move(600+dx,360+dy)}
      finally{await p.mouse.up({button:'middle'})}
    })
    await paintedDuration(p,550)
  }
  await enter(ui)
  const intact=await streetView(ui,'intact')
  await shootWindow(ui)
  await streetView(ui,'opening')
  await press('b')
  await state(p,'短鳍冲锋枪')
  await aim(-165,-25)
  await press('g')
  await paintedDuration(p,3600)
  await snap('grenade')
  await press('b')
  await ui.show('#walk')
  await travel(ui,south)
  await press('9')
  await state(p,'驾驶坦克')
  await press('e')
  await state(p,'0 km/h · 就绪')
  await aim(595)
  await aim(595)
  await aim(60,-5)
  await snap('aim')
  await recordApproach(ui,async()=>{
    await press('j')
    await state(p,'装填')
    await snap('first-shell')
    await state(p,'就绪')
    await aim(-173,1)
    await press('j')
    await state(p,'装填')
    await snap('second-shell')
    await state(p,'就绪')
    await snap('fall')
    await paintedDuration(p,6100)
  })
  await snap('settled')
  await press('e')
  await ui.show('#walk')
  await travel(ui,park)
  await snap('away')
  const returned=await streetView(ui,'returned')
  await forward(ui,()=>paintedDuration(p,3600))
  await snap('ruins')
  const before=visibleSky(frameAt(root,intact)),after=visibleSky(frameAt(root,returned))
  report.effects.upperStoreys={before,after}
  assert(after>before+35,'Expected sky above the ruins after travel '+JSON.stringify(report.effects.upperStoreys))
}

export default {needsPlugins:['combat'],entries:{
  street:{drive:breach,locale:'zh-CN',viewport:{width:1280,height:720}},
  collapse:{drive:collapse,needsPlugins:['tank'],locale:'zh-CN',viewport:{width:1280,height:720}},
  keyboard:{drive:breach,locale:'en',viewport:{width:1440,height:810}},
  touch:{drive:breach,locale:'zh-TW',mobile:true,viewport:{width:852,height:480}}
}}
