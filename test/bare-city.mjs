// A release with no gameplay packages must still be a city you can enter,
// explore and navigate. Disable the city's declarations without deleting art.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {available,installations} from '../tools/installation.mjs'
import {verifyArchive} from '../tools/build/survey.mjs'
import {journey,withBrowser} from '../tools/verification/browser.mjs'
import {enter} from '../tools/verification/enter.mjs'
import {forward} from '../tools/verification/places.mjs'
import {folder,fresh,write} from '../tools/verification/session.mjs'
import {env,exportCity,revision} from './support/checkout.mjs'

const installed=installations().filter(available).map(c=>c.id)
const city=process.argv[2]??installed[0]
assert(installed.includes(city),'Expected an installed playable city')
const id='bare-'+fresh(),evidence=folder(id)
mkdirSync(evidence,{recursive:true})
const report={revision,city,disabled:[],pass:false}
const scratch=mkdtempSync(join(tmpdir(),'citypatch-bare-'))
const game=join(scratch,'source'),out=join(scratch,'build')
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const absent=/Wrap a tea gift|Print a postcard|Make milk tea|Campbell Lane · String a garland|gallery[.]plate[.]library|strike-edge|guard-point|strikeEdge|guardPoint|Cutlass trail|Moving magazine|"(?:boss|brute|gunner)"|photography\.request|quay-print|starlight-foil|\[0,42,0,23,24,11\]|hoopImpact|racketNetStrike/
const courtActivity=/篮球 · 半场|羽毛球 · 单打|自由投篮|长发|投篮|退场/

async function emptyCourts(ui){
  const {p,mobile,show,hide,press,click,fill,snap,report}=ui
  async function openAtlas(){
    if(!await p.locator('#atlas').isVisible()){
      if(mobile)await click('#map')
      else await press('m')
    }
    await show('#atlas')
  }
  const visits=[]
  for(const {id,kind} of read(join(game,'cities',city,'map.json')).courts??[]){
    if(kind!=='basketball'&&kind!=='badminton')continue
    visits.push({kind,async arrive(){
      await openAtlas()
      await click('[data-stop="court-'+id+'"]')
      if(await p.locator('#atlas #travel').isVisible())await click('#travel')
      await hide('#atlas')
    }})
  }
  if(city==='singapore'){
    const {toGeo}=await import(pathToFileURL(join(game,'cities/singapore/map/data.js')))
    for(const kind of ['basketball','badminton']){
      const file=join(game,'cities',city,'plugins',kind+'.json')
      if(!existsSync(file))continue
      const site=read(file).sites?.find(row=>row.id==='toa-payoh')
      assert(site,'Missing Toa Payoh court for '+kind+' bare player proof')
      const {x,z}=site
      const coordinates=toGeo(x,z).map(n=>n.toFixed(8)).join(', ')
      visits.push({kind,async arrive(){
        await openAtlas()
        await fill('#streetQuery',coordinates)
        await click('#results button:first-child')
        assert.equal(await p.locator('.choice strong').textContent(),coordinates)
        await click('#travel')
        await hide('#atlas')
      }})
    }
  }
  report.effects.courts=[]
  for(const {kind,arrive} of visits){
    await arrive()
    const touchInteraction='#deck [data-bind="KeyE"]'
    if(mobile){
      if(await p.locator(touchInteraction).isVisible())await click(touchInteraction)
    }else{
      await press('e')
      await press('j')
    }
    await p.evaluate(()=>new Promise(resolve=>globalThis.requestAnimationFrame(()=>globalThis.requestAnimationFrame(resolve))))
    await show('#walk:not(.engaged):not(.in-activity)')
    const controls=await p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
    assert.doesNotMatch(controls.join(' '),courtActivity)
    assert.equal(await p.locator('#deck [data-bind="Mouse0"]:visible,#deck [data-bind="Mouse2"]:visible').count(),0)
    const frame=await snap('static-'+kind)
    report.effects.courts.push({kind,controls,frame:frame.name})
  }
}

async function walk(ui){
  const {p,mobile,show,snap,press,click,report}=ui
  await enter(ui)
  await show('#walk')
  assert.equal(await p.locator('#deck [data-bind="KeyE"],#action:visible').count(),0)
  if(!mobile)await press('i')
  assert.equal(await p.locator('#book').count(),0)
  const before=await snap('pedestrian')
  await forward(ui,()=>p.evaluate(()=>new Promise(resolve=>{
    let n=12
    function tick(){if(!--n)resolve();else globalThis.requestAnimationFrame(tick)}
    globalThis.requestAnimationFrame(tick)
  })))
  const after=await snap('forward')
  assert.notEqual(before.sha256,after.sha256)
  if(!mobile)for(const key of ['5','j','b','c','6','7','n'])await press(key)
  await show('#walk:not(.engaged):not(.in-activity)')
  assert.equal(await p.locator('style[data-plugin]').count(),0)
  const controls=await p.locator('#action:visible,#keys:visible,#deck button:visible,#play-status').allTextContents()
  assert.doesNotMatch(controls.join(' '),/取出装备|挥刀|弹反|抛竿|收竿|换饵|星翼|取景中|呼叫车辆|钓竿/)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  assert.equal(await p.locator('#atlas [data-destination^="plugin-"]').count(),0)
  assert.equal(await p.locator('#atlas [data-menu="book"]').count(),0)
  if(await p.locator('#tip').isVisible()){
    const hint=await p.locator('#tip').innerText()
    const catalog=read(join(game,'src','engine','locales','zh-CN.json'))
    assert.equal(hint,catalog[mobile?'atlas.exploreTouch':'atlas.exploreKeys'])
    assert.doesNotMatch(hint,/互动|按 E/)
    controls.push(hint)
  }
  await snap('map')
  assert.equal(await p.locator('[data-menu=dispatch],[data-bind=menu-dispatch],[data-menu=weatherbox],#weatherbox').count(),0)
  if(await p.locator('#streetQuery').isVisible()){
    await ui.fill('#streetQuery','parking-')
    assert.equal(await p.locator('[data-destination^="parking-"],[data-stop^="parking-"]').count(),0)
    await ui.fill('#streetQuery','')
    const id=await p.locator('#results [data-stop]').nth(2).getAttribute('data-stop')
    assert.match(id,/^[a-z0-9-]+$/)
    await click('#results [data-stop="'+id+'"]')
    await click('#route')
    await show('#walk:not(.in-activity)')
    await p.waitForFunction(()=>/步行|直线指引/.test(globalThis.document.querySelector('#play-status').textContent))
    const route=await p.locator('#play-status').innerText()
    assert.doesNotMatch(route,/车行/)
    controls.push(route)
    await snap('pedestrian-directions')
    if(city==='singapore'){
      if(mobile)await click('#map')
      else await press('m')
      await ui.fill('#streetQuery','bedok-jetty')
      await click('#results [data-stop="bedok-jetty"]')
      await click('#route')
      await p.waitForFunction(()=>/勿洛码头.*直线指引/.test(globalThis.document.querySelector('#play-status').textContent))
      const bearing=await p.locator('#play-status').innerText()
      assert.doesNotMatch(bearing,/车行/)
      controls.push(bearing)
      await snap('far-waypoint-bearing')
    }
  }
  else if(await p.locator('#places [data-route]').count()){
    const alternate=p.locator('#places [data-route]:not([data-route="start"])').first()
    const target=await alternate.count()?await alternate.getAttribute('data-route'):'start'
    await click('#places [data-route="'+target+'"]')
    await show('#walk:not(.in-activity)')
    const route=await p.locator('#play-status').innerText()
    assert.match(route,/步行|直线指引/)
    assert.doesNotMatch(route,/车行/)
    controls.push(route)
    await snap('pedestrian-directions')
  }
  const saves=await p.evaluate(()=>Object.keys(localStorage).filter(key=>key.includes(':plugin:')))
  assert.deepEqual(saves,[])
  report.effects={saves,controls}
  await emptyCourts(ui)
}

try{
  exportCity(game,city)
  const dir=join(game,'cities',city,'plugins')
  for(const file of existsSync(dir)?readdirSync(dir):[]){
    const path=join(dir,file)
    const declaration=read(path)
    if(!declaration.enabled)continue
    report.disabled.push(file)
    write(path,{...declaration,enabled:false})
  }
  const log=execFileSync(process.execPath,['build.mjs','--web'],{
    cwd:game,encoding:'utf8',env:{...env,CITYPATCH_BUILD_DIR:out,CITYPATCH_GRAPH_DIR:evidence}
  })
  writeFileSync(join(evidence,'build.log'),log)
  const {checkRelease}=await import(pathToFileURL(join(game,'tools/build/check.mjs')))
  const build=report.build=checkRelease(out)
  assert.deepEqual(build.cities,[city])
  assert.equal(build.home,city)
  const inputs=Object.keys(read(join(evidence,city+'.json')).inputs)
  const owned=inputs.filter(path=>/^(?:plugins\/|cities\/[^/]+\/(?:layers|plugins|locales\/plugins)\/)|\/people\/portrait-art\.json$/.test(path))
  assert.deepEqual(owned,[],'Activity sources in an empty city: '+owned.join(', '))
  const {loadScenery}=await import(pathToFileURL(join(game,'tools/installation.mjs')))
  const view=await loadScenery(city,realpathSync(game))
  const exclusive=[...(view?.layerAssets.keys()??[])]
  const leaked=exclusive.filter(file=>inputs.includes('cities/'+city+'/'+file))
  assert.deepEqual(leaked,[],'Disabled layer inputs in an empty city: '+leaked.join(', '))
  report.excludedLayerInputs=exclusive.length
  const rigs=inputs.filter(path=>/^src\/models\/(?:mounts\/|actors\/(?:gear-glove|rig-court-kit|rig-offer|rig-racket)\.js$)|^art\/sg-people-(?:grip|cycle-hand|basket-hand)\.js$/.test(path))
  assert.deepEqual(rigs,[],'Activity rig or grip assets in an empty city: '+rigs.join(', '))
  const html=readFileSync(join(out,'index.html'),'utf8')
  const pack=JSON.parse(html.match(/<script type="application\/json" id="city-pack">(.+?)<\/script>/)[1])
  assert.deepEqual(pack.plugins,[])
  if(build.maps[city]){
    const path=join(scratch,'download.zip')
    writeFileSync(path,Buffer.concat(build.maps[city].parts.map(part=>readFileSync(join(out,part)))))
    if(existsSync(join(game,'cities',city,'layers')))assert(view?.layerAssets.size,'Missing scenery inventory')
    const excluded=[...exclusive,...Object.values(view?.archive?.sources??{}).flat()]
    report.survey={...verifyArchive(path,city,pack.survey.sha256,excluded),excluded:excluded.length}
  }
  assert.doesNotMatch(html,absent)
  const scripts=Object.keys(read(join(out,'manifest.json'))).filter(path=>/\.(?:js|css)$/.test(path))
  for(const path of scripts){
    const text=readFileSync(join(out,path),'utf8')
    const leak=absent.exec(text)
    assert(!leak,path+' retains '+leak?.[0])
  }
  report.files={inputs:inputs.length,scripts:scripts.length}
  const {serve}=await import(pathToFileURL(join(game,'serve.mjs')))
  const app=await serve({directory:out,headers:{'X-CityPatch-Run':build.id}})
  try{
    const run={id,url:app.url,owner:build.id,build,source:{revision}}
    await withBrowser(async browser=>{
      for(const mobile of [false,true])await journey(run,browser,'walk',mobile?'touch':'keyboard',walk,{city,mobile},'no-plugins')
    })
  }finally{await app.close()}
  report.pass=true
}catch(error){
  report.failure=error.stack
  throw error
}finally{
  rmSync(scratch,{recursive:true,force:true})
  report.cleaned=true
  write(join(evidence,'edition.json'),report)
  console.log('BARE CITY',city,report.pass?'PASS':'FAIL',evidence)
}
