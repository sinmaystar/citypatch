import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {state,goTo,walkTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {recordApproach} from '../../tools/verification/motion.mjs'

async function savedLights(page){
  const lights={}
  for(const city of ['singapore','quayside']){
    const homes=await saved(page,city,'homes')
    lights[city]=Object.fromEntries(Object.entries(homes).map(([id,home])=>[id,home.lights?.reading]))
  }
  return lights
}

// Exclude status, toast, compass and controls. A saved bit without a visible
// warm light is a real failure, for example when a jamb occludes the desk.
export function lampChange(before,after){
  const {width,height}=before
  assert.equal(width,after.width)
  assert.equal(height,after.height)
  let warm=0,bright=0,total=0
  for(let y=Math.floor(height*.22);y<height*.77;y++)for(let x=Math.floor(width*.14);x<width*.94;x++){
    const i=(y*width+x)*4
    const r=after.data[i],g=after.data[i+1],b=after.data[i+2]
    const diff=r-before.data[i]
    if(diff>45&&r>g&&g>b)warm++
    if(diff>45&&r>238&&g>187&&b>94&&r>b+14)bright++
    total++
  }
  const metrics={litFraction:warm/total,shadeFraction:bright/total}
  assert(metrics.litFraction>.035&&metrics.shadeFraction>.002,'Check lamp visibility and shadows '+JSON.stringify(metrics))
  return metrics
}

async function enterWorkshop(ui){
  const {p}=ui
  await recordApproach(ui,async()=>{
    await walkTo(ui,/潮汐小筑.*开灯/)
    await state(p,/潮汐小筑.*开灯/)
    // Allow the actual follow camera to come to rest before comparing light.
    await p.waitForTimeout(930)
  })
  const inside=await ui.snap('inside')
  if(ui.mobile)await ui.click('[data-bind="KeyE"]')
  else await ui.press('e')
  await state(p,/潮汐小筑.*关灯/)
  const lit=await ui.snap('lit')
  const image=frame=>PNG.sync.read(readFileSync(join(ui.root,frame.name+'.png')))
  ui.report.effects.lamp=lampChange(image(inside),image(lit))
}

async function district(ui,street){
  const {click,show,p,snap,report,action}=ui
  await enter(ui)
  await state(p,'潮汐街')
  await snap('street')
  if(!street)await goTo(ui,'place-tide-house','atlas')
  await enterWorkshop(ui)
  const lights=await savedLights(p)
  assert.deepEqual(lights,{quayside:{'tide-house':true},singapore:{}})
  report.effects.switched=lights
  if(street){
    await goTo(ui,'place-blossom')
    await walkTo(ui,/花信.*开灯/)
    await snap('independent-neighbour')
    assert.deepEqual(await savedLights(p),lights)
    await click('#action')
    await state(p,/花信.*关灯/)
    await snap('neighbour-lit')
    await click('#action')
    await state(p,/花信.*开灯/)
    assert.deepEqual((await savedLights(p)).quayside,{'tide-house':true,blossom:false})
  }
  await action('reload district',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await goTo(ui,'place-tide-house')
  await walkTo(ui,/潮汐小筑.*关灯/)
  if(ui.mobile)await p.waitForTimeout(830)
  await snap('restored')
  report.effects.afterReload=await savedLights(p)
  assert.equal(report.effects.afterReload.quayside['tide-house'],true)
  if(street||ui.mobile){
    await walkTo(ui,'花树小径')
    await snap('rear-garden')
  }
}

async function switchCity(ui,source,target){
  const {p,click,show,snap}=ui
  await click(source+' [data-cities]')
  await show('#cities')
  await snap('switch-'+target)
  await click('[data-city-id="'+target+'"]')
  await p.locator('meta[name="citypatch-city"][content="'+target+'"]').waitFor({state:'attached'})
  await p.locator('#city:enabled').waitFor({timeout:150000})
  await snap('arrived-'+target)
}

async function singapore(ui){
  const {p,press,fill,show,hide,click,snap,report}=ui
  const glbs=()=>report.requests.filter(r=>r.pathname.endsWith('-tide-house.glb')).length
  await enter(ui)
  const network=report.effects.placeRequests={atWaterfront:glbs()}
  assert.equal(network.atWaterfront,0,'The East Coast model should load at the destination')
  await press('m')
  await show('#streetQuery')
  await fill('#streetQuery','Tide House')
  await p.locator('.choice strong').filter({hasText:'潮汐小筑'}).waitFor()
  assert.match(await p.locator('.choice small').innerText(),/社区样屋/)
  await snap('atlas')
  await click('#travel')
  await hide('#atlas')
  await state(p,/城市公园|潮汐小筑/)
  network.atHouse=glbs()
  assert.equal(network.atHouse,1)
  await snap('east-coast')
  await enterWorkshop(ui)
  await press('m')
  await show('#streetQuery')
  await switchCity(ui,'#atlas','quayside')
  await enter(ui)
  await goTo(ui,'place-tide-house')
  await walkTo(ui,/潮汐小筑.*开灯/)
  await snap('separate-city')
  report.effects.isolated=await savedLights(p)
  assert.deepEqual(report.effects.isolated,{singapore:{'coast-workshop':true},quayside:{}})
  await press('m')
  await switchCity(ui,'#atlas','singapore')
  await switchCity(ui,'#title','quayside')
  await switchCity(ui,'#title','singapore')
}

export default {
  city:'quayside',
  entries:{
    street:{drive:ui=>district(ui,true)},
    atlas:{drive:ui=>district(ui,false)},
    touch:{mobile:true,drive:ui=>district(ui,false)},
    singapore:{city:'singapore',needs:['quayside'],drive:singapore}
  }
}

export async function checkCity(ui,{city,models,menu}){
  const lamps=[]
  for(const place of models.filter(place=>place.check.light)){
    assert.equal(menu.find(row=>row.id===place.key).label,'走进门廊，到灯旁互动')
    await goTo(ui,place.key)
    await walkTo(ui,'开灯')
    assert.equal(await ui.p.locator('#location').textContent(),place.title)
    await ui.press('e')
    await state(ui.p,'关灯')
    await ui.snap('lamp-'+place.id)
    lamps.push({place:place.id,light:place.check.light})
  }
  ui.report.effects.lamps=lamps
  return async()=>{
    const homes=await saved(ui.p,city,'homes')
    for(const {place,light} of lamps)assert.equal(homes[place].lights[light],true)
  }
}
