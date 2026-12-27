// Production atlas and station language verification. Run with Node from
// the checkout root and the browser configured by verify-citypatch.
import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {state} from '../../tools/verification/places.mjs'
import {withBrowser,doctor,journey} from '../../tools/verification/browser.mjs'
import {fresh,identify,start} from '../../tools/verification/session.mjs'
import {planDrive,evidenceCheck} from '../../tools/verification/proof.mjs'

const copy={
  en:{search:'Street, place or coordinates',start:'Merlion Park',landmark:'Chinatown',go:'Navigate',
    rail:'Rail lines',station:'Raffles Place Station',enter:'Enter station · EW14 Raffles Place',inside:'Raffles Place'},
  'zh-CN':{search:'搜街道、地点或经纬度',start:'鱼尾狮公园',landmark:'牛车水',go:'导航',
    rail:'地铁线路',station:'莱佛士坊站',enter:'进站 · EW14 莱佛士坊',inside:'莱佛士坊'},
  'zh-TW':{search:'搜尋街道、地點或經緯度',start:'魚尾獅公園',landmark:'牛車水',go:'導航',
    rail:'捷運路線',station:'萊佛士坊站',enter:'進站 · EW14 萊佛士坊',inside:'萊佛士坊'}
}

async function checkLayout(p){
  return p.locator('.explorer').evaluate(el=>{
    const root=el.getBoundingClientRect()
    const controls=[...el.querySelectorAll('.actions button:not([hidden]), .atlasLayers button, .zooms button, #streetQuery')]
    const over=controls.filter(button=>{
      const r=button.getBoundingClientRect()
      return r.left<root.left-1||r.right>root.right+1||button.scrollWidth>button.clientWidth+1
    })
    const overlaps=[]
    for(const [i,button] of controls.entries()){
      const r=button.getBoundingClientRect()
      for(const other of controls.slice(i+1)){
        const q=other.getBoundingClientRect()
        if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>3&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>3)
          overlaps.push([button.textContent,other.textContent])
      }
    }
    return {width:root.width,over:over.map(button=>button.textContent),overlaps}
  })
}

async function drive(ui){
  const {p,locale,mobile,click,press,fill,show,hide,snap,report}=ui
  const text=copy[locale]
  const query='#streetQuery',title='.choice strong'
  const open=async()=>{
    if(mobile)await click('#map')
    else await press('m')
    await show(query)
  }
  await enter(ui)
  await open()
  assert.equal(await p.locator(query).getAttribute('aria-label'),text.search)
  assert.equal((await p.locator(title).innerText()).trim(),text.start)
  assert.match(await p.locator('.legend').innerText(),/OpenStreetMap contributors · ODbL/)
  await click('[data-zoom="island"]')
  await snap('island')
  for(const alias of ['Chinatown','牛車水','牛车水']){
    await fill(query,alias)
    assert.equal(await p.locator('#results button').first().getAttribute('data-stop'),'chinatown')
    await click('[data-stop="chinatown"]')
    assert.equal(await p.locator(title).innerText(),text.landmark)
  }
  assert.equal(await p.locator('#route').innerText(),text.go)
  await snap('landmark')
  await click('#route')
  await hide(query)
  await snap('street-guidance')
  await open()
  await click('#unmark')
  const layer='[data-atlas-layer="rail"]'
  assert.equal(await p.locator(layer).innerText(),text.rail)
  await click(layer)
  await fill(query,'EW1')
  await click('[data-stop="rail-ew1"]')
  await show('.atlasAction:enabled')
  await snap('long-metro-plan')
  await fill(query,'EW14')
  const rail='[data-stop="rail-ew14"]'
  const selectors=p.locator(rail)
  assert.equal(await selectors.count(),1)
  for(const alias of ['Raffles Place','萊佛士坊','莱佛士坊']){
    await fill(query,alias)
    await click(rail)
    assert.equal(await p.locator(title).innerText(),text.station)
  }
  const layout=await checkLayout(p)
  assert.deepEqual(layout.over,[])
  assert.deepEqual(layout.overlaps,[])
  report.effects.atlas={language:locale,landmark:text.landmark,station:text.station,layout}
  await snap('metro-plan')
  await click('#travel')
  await hide(query)
  await state(p,text.enter)
  await snap('metro-entrance')
  if(mobile)await click('#deck [data-bind="KeyE"]')
  else await press('e')
  await show('#walk.in-activity')
  await state(p,text.inside)
  await snap('metro-platform')
  if(mobile)await click('#deck [data-bind="Space"]')
  else await press('Space')
  await show('#walk:not(.in-activity)')
  await snap('metro-exit')
}

const only=process.argv.slice(2)
const cases=Object.keys(copy).flatMap(locale=>[false,true].map(mobile=>({
  name:'travel-language',id:locale.toLowerCase()+(mobile?'-touch':'-desktop'),
  city:'singapore',locale,mobile
}))).filter(({id})=>!only.length||only.includes(id))
assert(cases.length,'Supply a language and input case from the verification matrix')
const id=fresh()
const owner=await start(id)
try{
  const run=await identify(id)
  const plan=planDrive(run,cases)
  await withBrowser(async browser=>{
    plan.doctor(await doctor(id,browser,'singapore',true))
    for(const {id:entry,...options} of cases)
      await journey(run,browser,'travel-language',entry,drive,options,plan.attempt)
  })
  await plan.complete()
}finally{
  await owner.close()
}
evidenceCheck(id,cases.map(({name,id})=>name+'/'+id))
