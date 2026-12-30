import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {waitForWorld} from '../../browser.mjs'
import {enter} from '../../enter.mjs'
import {recordApproach} from '../../motion.mjs'
import {hold} from '../../hold.mjs'
import {paintedDuration} from '../../pacing.mjs'
import {forward,state,turnView,walkTo} from '../../places.mjs'
import {saved} from '../../progress.mjs'

const street='1.3115176,103.8827559',park='1.3216957,103.8180915'
const south='1.3113910,103.8827559',north='1.3121000,103.8827559'
const padang='1.2896507,103.8528869'
const nbrView='1.2925630,103.8514850',nbrRoad='1.2924400,103.8514000',nbrSouth='1.2923638,103.8514492'
const molekKerb='1.3115700,103.8828400'
const label={
  en:['Shortfin SMG','Peregrine rifle','Stow gear'],
  'zh-CN':['短鳍冲锋枪','游隼狙击枪','收起装备'],
  'zh-TW':['短鰭衝鋒槍','遊隼狙擊槍','收起裝備']
}

function rubbleRequests(report){
  return report.requests.filter(r=>/rubble-.*\.glb$/i.test(r.pathname))
}

async function setWeather({p,press,click,show,hide,action},night){
  await press('n')
  await show('#weatherbox')
  await click('[data-hour="'+(night?'20.01667':'13.066')+'"]')
  await click('[data-sky="clear"]')
  await action('freeze the clock for repeatable day/night comparison',()=>p.locator('#pace').selectOption('0'),'#pace')
  await click('#accept')
  await hide('#weatherbox')
  await paintedDuration(p,650)
}

async function dragAim({p,action},dx,dy=0){
  await action('drag aim by '+dx+', '+dy,async()=>{
    await p.mouse.move(600,360)
    await p.mouse.down({button:'middle'})
    try{await p.mouse.move(600+dx,360+dy,{steps:4})}
    finally{await p.mouse.up({button:'middle'})}
  })
  await paintedDuration(p,500)
}

function regionLuminance(root,frame,{x0=0,y0=0,x1=1,y1=1}){
  const {width,height,data}=frameAt(root,frame)
  let sum=0,n=0,bright=0
  for(let y=Math.floor(height*y0);y<height*y1;y++){
    for(let x=Math.floor(width*x0);x<width*x1;x++){
      const i=4*(y*width+x)
      const lum=.213*data[i]+.715*data[i+1]+.072*data[i+2]
      sum+=lum;n++
      if(lum>160)bright++
    }
  }
  return {mean:Math.round(sum/Math.max(1,n)*10)/10,bright}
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
function differenceRegion(root,first,second,{x0=.48,y0=.48,x1=.52,y1=.52}={}){
  const {width,height,data}=frameAt(root,first),other=frameAt(root,second).data
  let sum=0,n=0
  for(let y=Math.floor(height*y0);y<height*y1;y++)for(let x=Math.floor(width*x0);x<width*x1;x++){
    const i=4*(y*width+x)
    for(let c=i;c<i+3;c++){sum+=Math.abs(data[c]-other[c]);n++}
  }
  return Math.round(sum/Math.max(1,n)*10)/10
}

function difference(root,first,second){
  return differenceRegion(root,first,second)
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
  assert.equal(rubbleRequests(report).length,0,'Cold start must not fetch close-up rubble .glb assets')
  await recordApproach(ui,()=>shootWindow(ui),(image,frame)=>{
    frame.upperSky=visibleSky(image)
    assert(frame.upperSky<35,'The upper wall disappeared during the ground-floor breach in '+frame.name)
  })
  const glbBeforeTravel=rubbleRequests(report).length
  await travel(ui,park)
  await paintedDuration(p,650)
  await snap('away')
  const returned=await streetView(ui,'returned')
  assert.equal(rubbleRequests(report).length,glbBeforeTravel,'Returning from travel must not re-fetch rubble .glb assets')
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
  assert.equal(rubbleRequests(report).length,0,'Cold start must not fetch close-up rubble .glb assets')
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
  const glbBeforeTravel=rubbleRequests(report).length
  await press('e')
  await ui.show('#walk')
  await travel(ui,park)
  await snap('away')
  const returned=await streetView(ui,'returned')
  assert.equal(rubbleRequests(report).length,glbBeforeTravel,'Returning from travel must not re-fetch rubble .glb assets')
  await forward(ui,()=>paintedDuration(p,3600))
  await snap('ruins')
  const before=visibleSky(frameAt(root,intact)),after=visibleSky(frameAt(root,returned))
  report.effects.upperStoreys={before,after}
  assert(after>before+35,'Expected sky above the ruins after travel '+JSON.stringify(report.effects.upperStoreys))
}

async function bombing(ui){
  const {p,root,press,snap,show,report}=ui
  await enter(ui)
  await travel(ui,nbrView)
  await turnView(ui,.45,-.03)
  const intact=await snap('intact')
  assert.equal(rubbleRequests(report).length,0,'Cold start must not fetch close-up rubble .glb assets')
  await travel(ui,padang)
  await turnView(ui,-.4)
  await press('y')
  await paintedDuration(p,4200)
  await snap('delivery')
  await walkTo(ui,'驾驶 红隼 12')
  await press('e')
  await state(p,'待命 · 自由飞行')
  await paintedDuration(p,1600)
  await snap('parked')
  await press('x')
  await state(p,'待命 · 空域巡防')
  await forward(ui,()=>state(p,'起飞 · 空域巡防'))
  await state(p,'飞行 · 空域巡防',45000)
  await snap('airborne')
  // Fly NNW from Padang over the North Bridge Road arterial corridor and release two bombs
  // while holding G so the impact camera tracks both strikes into the road and adjacent blocks.
  await recordApproach(ui,async()=>{
    await paintedDuration(p,10450)
    await hold(ui,['g'],'KeyG',async()=>{
      await state(p,'落点视角')
      await paintedDuration(p,2500)
      await snap('bomb-impact-1')
    })
    await state(p,'外部视角')
    await paintedDuration(p,1800)
    await hold(ui,['g'],'KeyG',async()=>{
      await state(p,'落点视角')
      await paintedDuration(p,2500)
      await snap('bomb-impact-2')
    })
    await state(p,'外部视角')
  })
  await snap('post-pass')
  await press('x')
  await state(p,'飞行 · 自由飞行')
  await press('e')
  await state(p,'自动返航 · 自由飞行')
  await snap('returning')
  await state(p,'待命 · 自由飞行',95000)
  await press('e')
  await show('#walk:not(.engaged):not(.in-activity)')
  await snap('landed')
  await travel(ui,nbrView)
  await turnView(ui,.45,-.03)
  const returned=await snap('returned-street')
  await forward(ui,()=>paintedDuration(p,2800))
  await snap('returned-ruins')
  const glbAfterReturn=rubbleRequests(report).length
  await travel(ui,park)
  await paintedDuration(p,650)
  await travel(ui,nbrView)
  await turnView(ui,.45,-.03)
  await snap('revisited')
  assert.equal(rubbleRequests(report).length,glbAfterReturn,'Second return must not re-fetch rubble .glb assets')
  report.effects.bombing={
    intactSky:visibleSky(frameAt(root,intact)),
    returnedSky:visibleSky(frameAt(root,returned)),
    siteDiff:differenceRegion(root,intact,returned,{x0:.15,y0:.25,x1:.85,y1:.88}),
    glbRequests:glbAfterReturn
  }
  assert(report.effects.bombing.siteDiff>10,'Expected persisted bomb crater and damage on foot '+JSON.stringify(report.effects.bombing))
}

async function fixtures(ui){
  const {p,root,press,snap,report}=ui
  await enter(ui)
  await travel(ui,nbrView)
  await turnView(ui,.56,.12)
  assert.equal(rubbleRequests(report).length,0,'Cold start must not fetch close-up rubble .glb assets')
  await setWeather(ui,true)
  const nightBefore=await snap('night-before')
  await setWeather(ui,false)
  const dayBefore=await snap('day-before')
  await travel(ui,nbrSouth)
  await paintedDuration(p,650)
  await press('9')
  await state(p,'Drive tank')
  await press('e')
  await state(p,'0 km/h · Ready')
  // Wait for the boarding climb to complete. At nbrSouth the tank spawns already facing NE
  // directly along the footpath toward the framed lamp, street sign and Samanea tree.
  await paintedDuration(p,1100)
  await dragAim(ui,-68,-18)
  await snap('tank-aim')
  await recordApproach(ui,async()=>{
    await press('j')
    await state(p,'Load')
    await snap('fixture-shell-1')
    await state(p,'Ready')
    await dragAim(ui,46,-14)
    await press('j')
    await state(p,'Load')
    await snap('fixture-shell-2')
    await state(p,'Ready')
  })
  await press('e')
  await ui.show('#walk')
  // Step up to the foreground North Bridge Rd sign and street lamp on the raised footpath
  // and blast their base with two frag grenades (past the 2.76 s throw cooldown) so both topple.
  await travel(ui,nbrView)
  await turnView(ui,.56,-.04)
  await forward(ui,()=>paintedDuration(p,900))
  await press('b')
  await state(p,'Shortfin SMG')
  await press('g')
  await paintedDuration(p,3200)
  await forward(ui,()=>paintedDuration(p,1100))
  await dragAim(ui,25,85)
  await press('g')
  await paintedDuration(p,3600)
  await snap('fixture-grenade')
  await press('b')
  await ui.show('#walk')
  await travel(ui,nbrView)
  await turnView(ui,.56,.12)
  const dayAfter=await snap('day-after')
  const glbBeforeTravel=rubbleRequests(report).length
  await setWeather(ui,true)
  const nightAfter=await snap('night-after')
  await travel(ui,park)
  await paintedDuration(p,650)
  await travel(ui,nbrView)
  await turnView(ui,.56,.12)
  await snap('night-returned')
  assert.equal(rubbleRequests(report).length,glbBeforeTravel,'Returning must not re-fetch rubble .glb assets')
  // Sample the foreground street lamp luminaire above the arrival banner and the vanished tree canopy.
  const beforeGlow=regionLuminance(root,nightBefore,{x0:.39,y0:.065,x1:.43,y1:.082})
  const afterGlow=regionLuminance(root,nightAfter,{x0:.39,y0:.065,x1:.43,y1:.082})
  const canopyDiff=differenceRegion(root,dayBefore,dayAfter,{x0:.35,y0:.08,x1:.75,y1:.55})
  report.effects.fixtures={
    canopyDiff,
    nightBefore:beforeGlow,
    nightAfter:afterGlow,
    glbRequests:glbBeforeTravel
  }
  assert(canopyDiff>20,'Expected felled tree canopy and shade change '+JSON.stringify(report.effects.fixtures))
  assert(beforeGlow.bright>60&&afterGlow.bright<beforeGlow.bright*.25&&afterGlow.mean<beforeGlow.mean-40,
    'Expected downed street lamp glow extinguished at night '+JSON.stringify(report.effects.fixtures))
}

async function craterTraffic(ui){
  const {p,press,snap,report}=ui
  await enter(ui)
  await travel(ui,nbrRoad)
  await paintedDuration(p,650)
  assert.equal(rubbleRequests(report).length,0,'Cold start must not fetch close-up rubble .glb assets')
  await snap('road-intact')
  await press('b')
  await state(p,'短鳍冲锋枪')
  await dragAim(ui,0,120)
  await press('g')
  await paintedDuration(p,3600)
  await snap('shallow-crater')
  await press('b')
  await ui.show('#walk')
  // Move 17 m upstream and face SW along the open North Bridge Rd carriageway so
  // car dispatch spawns on the SW-bound lane directly upstream of the shallow crater.
  await travel(ui,nbrView)
  await turnView(ui,-2.53)
  await paintedDuration(p,650)
  await press('8')
  await state(p,'已到')
  await snap('car-summoned')
  await press('e')
  await state(p,'跟车视角')
  await paintedDuration(p,1100)
  await recordApproach(ui,async()=>{
    await forward(ui,()=>paintedDuration(p,2900))
    await snap('car-over-shallow')
  })
  await hold(ui,['Space'],'Space',()=>state(p,/(?:^|\s)0 km\/h/))
  await press('e')
  await ui.show('#walk')
  await travel(ui,nbrView)
  await paintedDuration(p,650)
  await press('9')
  await state(p,'驾驶坦克')
  await press('e')
  await state(p,'0 km/h · 就绪')
  await paintedDuration(p,1100)
  await dragAim(ui,0,85)
  await press('j')
  await state(p,'装填')
  await state(p,'就绪')
  await dragAim(ui,35,6)
  await press('j')
  await state(p,'装填')
  await state(p,'就绪')
  await snap('deep-crater-tank')
  // Reverse and steer left onto the grass lawn so the tank completely clears the carriageway
  // and oncoming SW-bound AI traffic confronts the unobstructed deep crater directly.
  await hold(ui,['s','a'],'KeyS',()=>paintedDuration(p,2100))
  await hold(ui,['Space'],'Space',()=>state(p,/0 km\/h/))
  await press('e')
  await ui.show('#walk')
  // Stand slightly downstream on the footpath looking NE (upstream) across the deep crater
  // toward approaching AI buses, taxis and pedestrians.
  await travel(ui,nbrSouth)
  await turnView(ui,.34,-.03)
  await paintedDuration(p,1400)
  await snap('traffic-wait-1')
  await paintedDuration(p,3200)
  await snap('traffic-wait-2')
  await paintedDuration(p,3200)
  await snap('traffic-wait-3')
  const glbAfter=rubbleRequests(report).length
  await travel(ui,park)
  await paintedDuration(p,650)
  await travel(ui,nbrSouth)
  await turnView(ui,.34,-.03)
  await paintedDuration(p,650)
  await snap('crater-returned')
  assert.equal(rubbleRequests(report).length,glbAfter,'Returning must not re-fetch rubble .glb assets')
  report.effects.craterTraffic={glbRequests:glbAfter}
}

async function chainMelee(ui){
  const {p,root,press,snap,report}=ui
  await enter(ui)
  const meleeIntact=await streetView(ui,'melee-intact')
  assert.equal(rubbleRequests(report).length,0,'Cold start must not fetch close-up rubble .glb assets')
  // Part 1: Approach the shophouse window on foot and shatter it with a melee blade swing.
  await turnView(ui,.074)
  await forward(ui,()=>paintedDuration(p,2100))
  await press('3')
  await state(p,'破浪彎刀')
  await paintedDuration(p,550)
  await snap('melee-ready')
  await press('j')
  await paintedDuration(p,850)
  await press('j')
  await paintedDuration(p,850)
  await snap('melee-swing')
  await press('e')
  await ui.show('#walk')
  const meleeAfter=await streetView(ui,'melee-after')
  // Part 2: Park a sedan beside the shophouses, soften Building B's bays, then
  // collapse Building A so the blast detonates the parked car and chains into Building B.
  await travel(ui,molekKerb)
  await paintedDuration(p,650)
  await press('8')
  await state(p,'已到')
  await snap('parked-car')
  await travel(ui,south)
  await paintedDuration(p,650)
  await press('9')
  await state(p,'駕駛坦克')
  await press('e')
  await state(p,'0 km/h · 就緒')
  await paintedDuration(p,1100)
  await dragAim(ui,595)
  await dragAim(ui,595)
  await dragAim(ui,60,-5)
  await snap('chain-aim')
  await recordApproach(ui,async()=>{
    await dragAim(ui,115,0)
    await press('j')
    await state(p,'裝填')
    await state(p,'就緒')
    await dragAim(ui,55,0)
    await press('j')
    await state(p,'裝填')
    await state(p,'就緒')
    await dragAim(ui,48,0)
    await press('j')
    await state(p,'裝填')
    await state(p,'就緒')
    await dragAim(ui,-218,0)
    await press('j')
    await state(p,'裝填')
    await snap('chain-shell-1')
    await state(p,'就緒')
    await dragAim(ui,-165,0)
    await press('j')
    await state(p,'裝填')
    await snap('chain-shell-2')
    await state(p,'就緒')
    await dragAim(ui,90,0)
    await press('j')
    await state(p,'裝填')
    await snap('chain-collapse')
    await paintedDuration(p,6800)
  })
  await snap('chain-settled')
  const glbBeforeTravel=rubbleRequests(report).length
  await press('e')
  await ui.show('#walk')
  await travel(ui,park)
  await paintedDuration(p,650)
  await snap('away')
  const chainReturned=await streetView(ui,'chain-returned')
  assert.equal(rubbleRequests(report).length,glbBeforeTravel,'Returning must not re-fetch rubble .glb assets')
  await forward(ui,()=>paintedDuration(p,3400))
  await snap('chain-ruins')
  const meleeDiff=differenceRegion(root,meleeIntact,meleeAfter,{x0:.43,y0:.36,x1:.52,y1:.46})
  const skyBefore=visibleSky(frameAt(root,meleeIntact)),skyAfter=visibleSky(frameAt(root,chainReturned))
  report.effects.chainMelee={meleeDiff,skyBefore,skyAfter,glbRequests:glbBeforeTravel}
  assert(meleeDiff>10,'Expected melee swing to shatter the ground-floor window '+JSON.stringify(report.effects.chainMelee))
  assert(skyAfter>skyBefore+35,'Expected sky above the chain ruins after travel '+JSON.stringify(report.effects.chainMelee))
}

export default {needsPlugins:['combat'],entries:{
  street:{drive:breach,locale:'zh-CN',viewport:{width:1280,height:720}},
  collapse:{drive:collapse,needsPlugins:['tank'],locale:'zh-CN',viewport:{width:1280,height:720}},
  keyboard:{drive:breach,locale:'en',viewport:{width:1440,height:810}},
  touch:{drive:breach,locale:'zh-TW',mobile:true,viewport:{width:852,height:480}},
  bombing:{drive:bombing,needsPlugins:['flight'],locale:'zh-CN',viewport:{width:1280,height:720}},
  fixtures:{drive:fixtures,needsPlugins:['tank','climate'],locale:'en',viewport:{width:1280,height:720}},
  'crater-traffic':{drive:craterTraffic,needsPlugins:['driving','tank','traffic'],locale:'zh-CN',viewport:{width:1280,height:720}},
  'chain-melee':{drive:chainMelee,needsPlugins:['driving','tank'],locale:'zh-TW',viewport:{width:1280,height:720}}
}}
