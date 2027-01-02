import assert from 'node:assert/strict'
import {devices} from 'playwright'
import {spawnSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {withBrowser,ready} from '../../tools/verification/browser.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {hold} from '../../tools/verification/hold.mjs'
import {state} from '../../tools/verification/places.mjs'
import {saveKey} from '../../src/engine/progress.js'
import {walkLayout,touchLayout} from '../../tools/verification/layout.mjs'

import {env,exportCity,revision,source} from '../../test/support/checkout.mjs'

// Deliberately different controls in these two test fixtures: an existing
// public pier in one, an independent map stop at the shore in the other.
const city=process.argv[2]??'hong-kong',plugin='fishing',waypoint='edition-shore'
assert(['hong-kong','singapore'].includes(city),'Choose hong-kong or singapore')
const pier=city==='singapore'
const shore=pier?'勿洛码头':'维港岸线'
const fishingLabels=/海钓|钓竿|抛竿|收竿|换饵|逗饵|拟饵|提竿|收线|压竿|渔获图鉴/
const sceneryInput='cities/singapore/layers/shore-anglers.js'
const fishingInput=path=>path===sceneryInput||path.startsWith('plugins/fishing/')
const waterInput=path=>path.startsWith('src/models/angling/')||path==='art/sg-fish/specimens.js'
const assetPath=path=>'assets/'+basename(path)
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const write=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n')
const evidence=join(source,'test/output/editions',`plugins-${city}-${new Date().toISOString().replaceAll(/[:.]/g,'-')}-${process.pid}`)
mkdirSync(evidence,{recursive:true})
const report={revision,city,plugin,editions:[],cleaned:false}
const scratch=mkdtempSync(join(tmpdir(),'citypatch-plugin-editions-'))
const game=join(scratch,'source'), config=join(game,'cities',city,'plugins',plugin+'.json')

function build(directory,graph,log){
  const result=spawnSync(process.execPath,['build.mjs','--web'],{
    cwd:game,env:{...env,CITYPATCH_BUILD_DIR:directory,CITYPATCH_GRAPH_DIR:graph},encoding:'utf8'
  })
  const output=(result.stdout??'')+(result.stderr??'')
  writeFileSync(log,output)
  if(result.error)throw result.error
  return {status:result.status,signal:result.signal,output}
}

function graphEvidence(graph,matches){
  const outputs=Object.entries(graph.outputs)
  const inputs=Object.keys(graph.inputs).filter(matches)
  const entries=outputs.filter(([,row])=>row.entryPoint&&matches(row.entryPoint)).map(([path])=>path)
  const code=outputs.filter(([path,row])=>path.endsWith('.js')&&Object.keys(row.inputs).some(matches))
  const assetFiles=outputs.filter(([path,row])=>!path.endsWith('.js')&&Object.keys(row.inputs).some(matches))
  return {inputs,entries:entries.map(assetPath),code:code.map(([path])=>assetPath(path)),
    assets:assetFiles.map(([path])=>assetPath(path))}
}

function fishingAssets(pack,graph){
  const descriptor=pack.plugins.find(row=>row.id===plugin)
  const declared=JSON.stringify(descriptor?.assets??{}).match(/\/assets\/[\w.-]+/g)??[]
  return [...new Set([...declared.map(url=>url.slice(1)),...graph.assets])].sort()
}

// A reef can host both a dive and a cast. Verify every direct importer, then
// remove the other consumers in a separate build to expose orphaned assets.
function waterEvidence(pack,graph,manifest){
  const owners=new Set()
  const inputs=Object.entries(graph.inputs)
  for(const [path,row] of inputs){
    if(waterInput(path)||!row.imports.some(item=>waterInput(item.path)))continue
    const id=path.match(/^plugins\/([^/]+)\//)?.[1]
    assert(id&&pack.plugins.some(item=>item.id===id),'Unexpected underwater import from '+path)
    owners.add(id)
  }
  const surfaces=Object.keys(manifest).filter(path=>/(?:^|[/-])(?:sand|basalt)(?:-[A-Z0-9]{8})?\.jpg$/.test(path))
  return {consumers:[...owners].sort(),surfaces,graph:graphEvidence(graph,waterInput)}
}

async function drive({browser,run,kind,venue,enabled,root,trace}){
  const mobile=kind==='touch'
  const context=await browser.newContext({
    viewport:mobile?{width:845,height:390}:{width:1152,height:720},hasTouch:mobile,isMobile:mobile,
    ...(mobile?{userAgent:devices['iPhone 15 Pro'].userAgent}:{})
  })
  const page=await context.newPage()
  const origin=new URL(run.url).origin, requests=new WeakMap()
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
  page.on('request',request=>{
    const url=new URL(request.url())
    if(url.protocol==='data:'||url.protocol==='blob:')return
    const row={url:request.url(),path:url.pathname,method:request.method(),type:request.resourceType()}
    requests.set(request,row)
    trace.requests.push(row)
    if(url.origin!==origin||!['GET','HEAD'].includes(row.method))trace.errors.push('Unexpected request '+row.method+' '+row.url)
  })
  page.on('response',response=>{
    const row=requests.get(response.request())
    if(row)row.status=response.status()
    if(response.status()>=400)trace.errors.push(`${response.status()} ${response.url()}`)
  })
  page.on('requestfailed',request=>{
    const row=requests.get(request)
    if(row)row.failure=request.failure()?.errorText
    if(!/ERR_ABORTED/.test(row?.failure??''))trace.errors.push('Failed request '+request.url())
  })
  page.on('pageerror',error=>trace.errors.push(error.message))
  page.on('console',entry=>{if(entry.type()==='error'||entry.text().includes('[CityPatch i18n]'))trace.errors.push(entry.text())})

  const action=async (label,perform)=>{
    const entry={label,requestOffset:trace.requests.length}
    trace.actions.push(entry)
    await perform()
    entry.completed=true
  }
  const click=selector=>action((mobile?'tap ':'click ')+selector,()=>mobile?page.locator(selector).tap():page.locator(selector).click())
  const press=key=>action('press '+key,()=>page.keyboard.press(key))
  const show=selector=>page.locator(selector).waitFor({state:'visible'})
  const hide=selector=>page.locator(selector).waitFor({state:'hidden'})
  const live=()=>page.locator('#play-status').innerText()
  const snap=async label=>{
    const frame=join(root,kind+'-'+label)
    await page.screenshot({path:frame+'.png',timeout:30000})
    writeFileSync(frame+'.aria.txt',await page.locator('body').ariaSnapshot({timeout:12000}))
    const saved={label,status:await live()}
    trace.frames.push(saved)
    if(label!=='failed'){
      saved.controls=await walkLayout(page,label)
      if(mobile)saved.buttons=await touchLayout(page,label)
    }
  }
  const ui={p:page,mobile,click,press,show,hide,action}
  const map=async()=>{
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
  }
  const interact=()=>mobile?click('[data-bind="KeyE"]'):press('e')
  const noFishing=async()=>{
    // Sample after input has crossed a render frame, without advancing game time.
    await page.evaluate(()=>new Promise(resolve=>globalThis.requestAnimationFrame(()=>globalThis.requestAnimationFrame(resolve))))
    const controls=await page.locator('#action:visible, #keys:visible, #deck button:visible').allTextContents()
    const status=await live()
    trace.shoreProbes.push({after:trace.actions.at(-1)?.label,status,controls})
    assert.doesNotMatch([status,...controls].join(' '),fishingLabels)
    assert.equal(await page.locator('#deck [data-bind="Digit5"], [data-plugin="fishing"]:visible').count(),0)
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey(city,plugin)),null)
    if(!pier)assert.equal(await page.locator('#walk.engaged #action:visible, #deck [data-bind="Mouse0"]:visible, #deck [data-bind="Mouse2"]:visible').count(),0)
  }
  try{
    trace.identity=await ready(page,run,city)
    trace.compact=await page.locator('#world[data-compact]').count()===1
    assert.equal(trace.compact,mobile,'The player must select the expected texture tier')
    await enter(ui)
    if(!pier)await state(page,'印记 0 /')
    await map()
    const entry=`#atlas [data-plugin="${plugin}"]`
    trace.fishingDestinations=await page.locator(entry).allTextContents()
    if(enabled){
      const destination=page.locator(entry+'[data-destination="plugin-fishing:'+venue.id+'"]')
      assert((await destination.innerText()).includes(venue.name))
      assert.equal(await destination.count(),1)
      await destination.scrollIntoViewIfNeeded()
      await snap('atlas')
      await action((mobile?'tap ':'click ')+venue.name,()=>mobile?destination.tap():destination.click())
      if(pier)await click('#travel')
      await hide('#atlas')
      await state(page,'抛竿 · '+venue.name)
      if(!pier)await map()
    }else{
      assert.deepEqual(trace.fishingDestinations,[])
      const labels=await page.locator('#atlas').innerText()
      assert.doesNotMatch(labels,fishingLabels)
      assert(!labels.includes(venue.name),'Fishing site still appears in the atlas')
      await snap('atlas')
    }
    if(!pier||!enabled){
      await click('[data-stop="'+(pier?venue.id:'stop-'+waypoint)+'"]')
      if(pier)await click('#travel')
      await hide('#atlas')
    }
    await state(page,enabled?'抛竿 · '+venue.name:shore)
    if(!enabled)await noFishing()
    await snap('shore')
    if(enabled){
      await interact()
      await state(page,'仿生虾 · 轻点逗饵')
      await show(mobile?'#deck [data-bind="Mouse0"]':'#walk.engaged #action')
      trace.cast=await live()
      if(mobile)await interact()
      else await click('#walk.engaged #action')
      await state(page,'已收竿 · '+venue.name)
      await state(page,'抛竿 · '+venue.name)
      await snap('exit')
    }else{
      if(!pier){await interact();await noFishing()}
      if(!mobile){
        for(const key of ['5','j','k']){
          await press(key)
          await noFishing()
        }
        for(const button of ['left','right']){
          await action(button+' click on world',()=>page.mouse.click(540,325,{button}))
          await noFishing()
        }
      }else{
        await action('tap world',()=>page.touchscreen.tap(419,167))
        await noFishing()
      }
      await snap('no-fishing')
      if(pier&&!mobile){
        await state(page,'收起装备')
        await interact()
        await show('#walk:not(.engaged)')
        await noFishing()
        await snap('stowed')
      }
    }
    if(pier){
      // A different plugin must still own the camera and shutter.
      const camera=()=>mobile?click('#deck [data-bind="KeyC"]'):press('c')
      await camera()
      await state(page,'取景中')
      if(mobile)await click('#deck [data-bind="Mouse0"]')
      else await press('j')
      const photoKey=saveKey(city,'photography')
      await page.waitForFunction(key=>localStorage.getItem(key)?.includes('data:image/'),photoKey)
      await snap('photo')
      await camera()
      await show('#walk:not(.in-activity)')
      await snap('resumed')
      if(!enabled){
        await noFishing()
        // With the fishing plugin absent, the same E prompt takes a dive.
        await state(page,'潜水')
        await interact()
        await state(page,'米 · 空气')
        await noFishing()
        await snap('dive')
        await hold(ui,['Space'],'Space',()=>state(page,'回到水面'))
        await show('#walk:not(.in-activity)')
        await noFishing()
        await snap('surface')
      }
    }else{
      const count=async()=>Number((await page.locator('#saved').innerText()).match(/印记 (\d+) \//)?.[1])
      await map()
      const before=await count()
      assert(Number.isInteger(before),'Missing trail counter')
      assert.match(await page.locator('[data-stop="stop-nathan"]').innerText(),/待盖章/)
      await click('[data-stop="stop-nathan"]')
      await hide('#atlas')
      await state(page,'盖章 · 弥敦道')
      await interact()
      await state(page,'已盖章')
      await map()
      const stamped=page.locator('[data-stop="stop-nathan"]')
      assert.match(await stamped.innerText(),/✓ 已盖章/)
      assert.equal(await count(),before+1)
      await stamped.scrollIntoViewIfNeeded()
      await snap('trail')
    }
    const surveys=trace.requests.filter(row=>row.path.endsWith('-survey.gz'))
    assert.deepEqual(surveys.map(row=>[row.path,row.status]),[[run.build.surveys[city],200]])
    assert.deepEqual(trace.errors,[])
  }catch(error){
    await snap('failed').catch(()=>{})
    throw error
  }finally{
    await context.close()
  }
}

function check(edition,label,verify){
  try{verify()}
  catch(error){edition.failures.push({label,reason:error.stack})}
}

function releaseEdition({edition,root,directory,settings,checkRelease,baseline}){
  const {name}=edition
  if(name==='disabled')write(config,{...settings,enabled:false})
  if(name==='unclaimed'){
    for(const id of baseline.water.consumers){
      if(id===plugin)continue
      const file=join(game,'cities',city,'plugins',id+'.json')
      write(file,{...read(file),enabled:false})
    }
  }
  if(name==='deleted'){
    rmSync(join(game,'plugins',plugin),{recursive:true})
    write(config,settings)
    const graph=join(root,'dangling')
    mkdirSync(graph)
    const result=build(join(scratch,'dangling'),graph,join(root,'dangling.log'))
    check(edition,'dangling plugin reference',()=>{
      assert.equal(result.status,1)
      assert(result.output.includes('cities/'+city+'/plugins/fishing.json'),result.output)
      assert.match(result.output,/Unknown activity or plugin fishing|(?:unknown|missing|not installed)[^\n]*fishing/i)
    })
    rmSync(config)
    rmSync(join(game,'cities',city,'locales','plugins',plugin),{recursive:true,force:true})
    assert(!existsSync(config)&&!existsSync(join(game,'plugins',plugin)))
  }
  const result=build(directory,root,join(root,'build.log'))
  assert.equal(result.status,0,result.output)
  const release=checkRelease(directory)
  assert.deepEqual(release.cities,[city])
  assert.deepEqual(release.upcoming,[])
  edition.release=release
  const metadata=read(join(directory,'release.json')), manifest=read(join(directory,'manifest.json'))
  write(join(root,'release.json'),metadata)
  write(join(root,'manifest.json'),manifest)
  const html=readFileSync(join(directory,'index.html'),'utf8')
  const pack=JSON.parse(html.match(/<script type="application\/json" id="city-pack">(.+?)<\/script>/)[1])
  const modules=read(join(root,city+'.json'))
  const graph=edition.graph=graphEvidence(modules,fishingInput)
  const assets=edition.fishingAssets=fishingAssets(pack,graph)
  const water=edition.water=waterEvidence(pack,modules,manifest)
  const enabled=name==='enabled'
  check(edition,'shared underwater imports and terrain follow their consumers',()=>{
    const expected=enabled?water.consumers:name==='unclaimed'?[]:baseline.water.consumers.filter(id=>id!==plugin)
    assert.deepEqual(water.consumers,expected)
    assert.equal(water.consumers.includes(plugin),enabled)
    assert.equal(water.graph.inputs.length>0,expected.length>0)
    assert.equal(water.graph.code.length>0,expected.length>0)
    // Singapore also uses these scans on land. The survey fixture has
    // neither surface in its scenery and must drop both with the last user.
    const scans=water.surfaces.map(path=>basename(path).replace(/^[a-f0-9]{16}-/,'')).sort()
    assert.deepEqual(scans,expected.length||pier?['basalt.jpg','sand.jpg','small-basalt.jpg','small-sand.jpg']:[])
    if(!pier){
      if(name==='unclaimed'){
        assert.deepEqual(water.graph,{inputs:[],entries:[],code:[],assets:[]})
        assert.deepEqual(Object.keys(manifest).filter(path=>baseline.waterHashes.includes(metadata.hashes[path])),[])
      }
    }
  })
  check(edition,'compiled plugin selection',()=>assert.equal(pack.plugins.some(row=>row.id===plugin),enabled))
  if(pier)check(edition,'catch tables and collection artwork follow the selected package',()=>{
    const code=Object.keys(manifest).filter(path=>/\.(?:js|css)$/.test(path)).map(path=>readFileSync(join(directory,path),'utf8'))
    const odds=/\[0,42,0,23,24,11\]/
    const compiled=pack.plugins.find(row=>row.id===plugin)
    assert.equal(Boolean(compiled?.config.areas?.['bedok-pier']?.pilings),enabled,'Bedok underwater setting follows fishing')
    assert.equal(JSON.stringify(pack).includes('bedok-pier'),enabled,'Bedok area ID in city pack')
    assert(!code.some(bytes=>bytes.includes('bedok-pier')),'Bedok area ID must not live in scenery code')
    assert.equal(odds.test(JSON.stringify(pack)),enabled,'Bedok catch table in city pack')
    assert(!code.some(bytes=>odds.test(bytes)),'A catch table must never be embedded in a scenery module')
    assert.equal(code.some(bytes=>bytes.includes('quay-print')),enabled,'Fishing styles in public client')
    assert.equal(graph.inputs.includes(sceneryInput),enabled,'Optional procedural tackle and angler layer follows fishing')
    assert.equal(code.some(bytes=>bytes.includes('Shore anglers')),enabled,'Tackle geometry follows fishing')
  })
  if(enabled){
    check(edition,'fishing code and assets in the enabled release',()=>{
      assert(graph.inputs.length&&graph.entries.length&&graph.code.length,'No fishing modules in the enabled graph')
      assert(graph.inputs.includes('plugins/fishing/models/hook-reef.js'),'Missing hook camera and near bed')
      for(const path of [...graph.code,...assets])assert(Object.hasOwn(manifest,path),'Missing release file '+path)
    })
    return {code:graph.code,entries:graph.entries,assets,hashes:assets.map(path=>metadata.hashes[path]),
      water,waterHashes:water.surfaces.map(path=>metadata.hashes[path])}
  }
  check(edition,'no disabled tasks or localised instructions shipped',()=>{
    assert.doesNotMatch(JSON.stringify(pack),/fishing\.record|海钓|抛竿|拋竿|[钓釣]竿|[sS]ea fishing|cast from the shore/)
    assert(!JSON.stringify(pack).includes('sites.'+settings.sites[0].id+'.name'))
  })
  check(edition,'no fishing modules in the production graph',()=>assert.deepEqual(graph,{inputs:[],entries:[],code:[],assets:[]}))
  check(edition,'no fishing-exclusive assets or code in release',()=>{
    assert(baseline,'Missing enabled edition as the positive control')
    const named=new Set([...baseline.code,...baseline.assets,...assets])
    const leaked=Object.keys(manifest).filter(path=>named.has(path)||baseline.hashes.includes(metadata.hashes[path]))
    assert.deepEqual(leaked,[])
  })
  return baseline
}

async function playEdition({browser,serve,edition,root,directory,venue,baseline}){
  const {name,release}=edition, enabled=name==='enabled'
  const app=await serve({directory,headers:{'X-CityPatch-Run':release.id}})
  try{
    for(const kind of ['desktop','touch']){
      const trace={kind,actions:[],frames:[],requests:[],errors:[],shoreProbes:[]}
      edition.players.push(trace)
      console.log('PLAY',name,kind)
      try{await drive({browser,run:{url:app.url,owner:release.id,build:release},kind,venue,enabled,root,trace})}
      catch(error){edition.failures.push({label:kind+' player journey',reason:error.stack})}
      check(edition,kind+' fishing network',()=>{
        assert(baseline,'Missing enabled edition as the positive control')
        if(enabled){
          // Both resolutions ship. The chosen renderer must fetch exactly
          // one of each terrain scan and leave the other tier untouched.
          const scans=baseline.water.surfaces
          const selected=scans.filter(path=>path.includes('-small-')===trace.compact)
          const fetched=trace.requests.filter(row=>scans.includes(row.path.slice(1)))
          assert.deepEqual(fetched.map(row=>row.path.slice(1)).sort(),selected.sort())
          for(const file of [...baseline.entries,...baseline.assets,...selected]){
            assert(trace.requests.some(row=>row.path==='/'+file&&row.status===200),file+' was not fetched')
          }
        }else{
          const blocked=new Set([...baseline.code,...baseline.assets,...edition.fishingAssets].map(path=>'/'+path))
          if(name==='unclaimed'){
            for(const path of [...baseline.water.graph.code,...baseline.water.surfaces])blocked.add('/'+path)
          }
          assert.deepEqual(trace.requests.filter(row=>blocked.has(row.path)),[])
        }
      })
      write(join(root,kind+'.json'),trace)
    }
  }finally{await app.close()}
}

console.log('PLUGIN EDITIONS',revision,evidence)
try{
  exportCity(game,city)
  const settings=read(config), mapFile=join(game,'cities',city,'map.json'), map=read(mapFile)
  assert.equal(settings.enabled,true,city+' needs an enabled positive control')
  const venue=settings.sites[0]
  assert(venue,city+' needs an authored fishing site for the positive control')
  report.control={site:venue}
  if(!pier){
    const {x,z,yaw}=venue
    const translations={
      en:['Harbour shore','Waterfront walk'],
      'zh-CN':[shore,'海滨步道'],
      'zh-TW':['維港岸線','海濱步道']
    }
    map.stops.push({id:waypoint,name:shore,description:translations['zh-CN'][1],x,z,yaw})
    write(mapFile,map)
    for(const [locale,[name,description]] of Object.entries(translations)){
      const path=join(game,'cities',city,'locales',locale+'.json'),labels=read(path)
      labels['map.stops.'+waypoint+'.name']=name
      labels['map.stops.'+waypoint+'.description']=description
      write(path,labels)
    }
    report.control.waypoint=map.stops.at(-1)
  }
  const {checkRelease}=await import(pathToFileURL(join(game,'tools/build/check.mjs')))
  const {serve}=await import(pathToFileURL(join(game,'serve.mjs')))
  const cases=['enabled','disabled','deleted',...(pier?[]:['unclaimed'])].map(name=>({
    edition:{name,failures:[],players:[]}, root:join(evidence,name), directory:join(scratch,name)
  }))
  let baseline
  for(const spec of cases){
    const {edition,root}=spec
    report.editions.push(edition)
    mkdirSync(root)
    console.log('BUILD',edition.name)
    check(edition,'edition setup and release',()=>{baseline=releaseEdition({...spec,settings,checkRelease,baseline})})
  }
  try{
    await withBrowser(async browser=>{
      report.browser=browser.version()
      for(const spec of cases){
        if(!spec.edition.release)continue
        try{await playEdition({...spec,browser,serve,venue,baseline})}
        catch(error){spec.edition.failures.push({label:'serve the release',reason:error.stack})}
      }
    })
  }finally{
    for(const {edition,root} of cases){
      write(join(root,'edition.json'),edition)
      console.log(edition.failures.length?'FAIL':edition.players.length?'PASS':'BLOCKED',edition.name,
        edition.failures.map(failure=>failure.label).join(', '))
    }
  }
}catch(error){
  report.failure=error.stack
  throw error
}finally{
  try{rmSync(scratch,{recursive:true,force:true});report.cleaned=true}
  finally{write(join(evidence,'report.json'),report)}
}
assert(report.editions.every(edition=>edition.failures.length===0),'Plugin edition regression failed. Evidence: '+evidence)
