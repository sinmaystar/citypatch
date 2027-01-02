/* global window, document, requestAnimationFrame, performance, qa */
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync, writeFileSync} from 'node:fs'
import {mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {serve} from '../serve.mjs'
import {launch} from './launch.mjs'

function parseArgs(argv){
  const out={tag:'desktop',compact:false,rounds:8,url:process.env.SG_URL||''}
  for(let i=0;i<argv.length;i++){
    const a=argv[i]
    if(a==='--compact')out.compact=true
    else if(a==='--tag'&&argv[i+1])out.tag=argv[++i]
    else if(a==='--rounds'&&argv[i+1])out.rounds=Number(argv[++i])
    else if(a==='--url'&&argv[i+1])out.url=argv[++i]
  }
  assert(Number.isInteger(out.rounds)&&out.rounds>=5,'Expected --rounds >= 5')
  return out
}

async function buildTempQaSite(){
  const directory=await mkdtemp(join(tmpdir(),'citypatch-destruction-perf-'))
  const proc=spawn(process.execPath,['build.mjs','--web','--test'],{
    env:{...process.env,CITYPATCH_BUILD_DIR:directory,CITYPATCH_CITIES:'singapore'},
    stdio:'inherit'
  })
  const [code]=await once(proc,'exit')
  if(code!==0){
    await rm(directory,{recursive:true,force:true})
    throw Error('QA build failed with exit code '+code)
  }
  const app=await serve({directory})
  return {
    url:app.url,
    async close(){
      await app.close()
      await rm(directory,{recursive:true,force:true})
    }
  }
}

function summarize(values){
  if(!values.length)return {count:0,median:0,p95:0,p99:0,max:0,mean:0}
  const sorted=values.slice().sort((a,b)=>a-b)
  const pick=q=>+sorted[Math.min(sorted.length-1,Math.max(0,Math.ceil(q*sorted.length)-1))].toFixed(2)
  const mean=+(values.reduce((s,v)=>s+v,0)/values.length).toFixed(2)
  return {count:values.length,median:pick(.5),p95:pick(.95),p99:pick(.99),max:pick(1),mean}
}

function toMarkdown(report){
  const lines=[]
  lines.push(`# Destruction WebGL Performance Report · \`${report.tag}\``)
  lines.push('')
  lines.push(`- **Timestamp**: ${report.at}`)
  lines.push(`- **Browser**: ${report.browser}`)
  lines.push(`- **GPU / Renderer**: ${report.gpu}`)
  lines.push(`- **Viewport**: ${report.viewport.width}×${report.viewport.height} · compact=${report.compact} · software=${report.software}`)
  lines.push(`- **Errors**: ${report.errors.length} (WebGL error=${report.glError}, contextLost=${report.contextLost})`)
  lines.push(`- **Rubble GLB Requests**: cold=${report.rubbleRequests.cold}, afterDamage=${report.rubbleRequests.afterDamage}, afterRoundTrips=${report.rubbleRequests.afterRoundTrips} (duplicate=${report.rubbleRequests.afterRoundTrips-report.rubbleRequests.afterDamage})`)
  lines.push('')
  lines.push('## Frame Timing & WebGL Metrics by Phase')
  lines.push('')
  lines.push('| Phase | Frames | Avg FPS | rAF Median (ms) | rAF P95 (ms) | rAF P99 (ms) | rAF Max (ms) | Calls (Med/Peak) | Triangles (Med/Peak) | Geometries (End/Peak) | Textures (End/Peak) |')
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  for(const phase of report.phases){
    const r=phase.raf,c=phase.calls,t=phase.triangles,g=phase.geometries,tx=phase.textures
    lines.push(`| ${phase.name} | ${r.count} | ${phase.fps} | ${r.median} | ${r.p95} | ${r.p99} | ${r.max} | ${c.median} / ${c.max} | ${Math.round(t.median)} / ${Math.round(t.max)} | ${phase.end.geometries} / ${g.max} | ${phase.end.textures} / ${tx.max} |`)
  }
  lines.push('')
  lines.push('## Sub-Stage CPU Timings (P95 / Max ms inside rAF)')
  lines.push('')
  lines.push('| Phase | city.update (P95/Max) | destruction.advance (P95/Max) | destruction.present (P95/Max) | render (P95/Max) |')
  lines.push('| --- | ---: | ---: | ---: | ---: |')
  for(const phase of report.phases){
    const b=phase.breakdown
    lines.push(`| ${phase.name} | ${b.cityUpdate.p95} / ${b.cityUpdate.max} | ${b.destructionAdvance.p95} / ${b.destructionAdvance.max} | ${b.destructionPresent.p95} / ${b.destructionPresent.max} | ${b.render.p95} / ${b.render.max} |`)
  }
  lines.push('')
  lines.push('## Scenario 1 & 2 Stress Counters')
  lines.push('')
  lines.push(`- **Dense Chain Collapse**: targetedBuildings=${report.denseStress.targetedBuildings}, collapses=${report.denseStress.collapses}, vehiclesDetonated=${report.denseStress.vehiclesDetonated}, peakActiveFires=${report.denseStress.peakActiveFires}, felledTrees=${report.denseStress.felledTrees}, peakRubbleProps=${report.denseStress.peakRubbleProps}/${report.denseStress.rubbleBudget}, peakShards=${report.denseStress.peakShards}, peakPlumes=${report.denseStress.peakPlumes}`)
  lines.push(`- **Arterial Bombing**: bombs=${report.roadStress.bombs}, craterRevision=${report.roadStress.craterRevision}, roadDepressionMin=${report.roadStress.maxDepression}m, felledTrees=${report.roadStress.felledTrees}, peakRubbleProps=${report.roadStress.peakRubbleProps}`)
  lines.push('')
  lines.push(`## Scenario 3 · ${report.roundTrips.length}-Round Long-Distance GPU Memory Recovery`)
  lines.push('')
  lines.push('| Round | Away Geo (Destr / Total) | Away Tex | Away Rubble | Away Plumes | Away Shards | Return Geo (Destr / Total) | Return Tex | Return Rubble | Return Calls | Undisposed Destr Geo | Heap (MB) |')
  lines.push('| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  for(const r of report.roundTrips){
    lines.push(`| ${r.round} | ${r.away.destructionGeos} / ${r.away.geometries} | ${r.away.textures} | ${r.away.rubbleActive} (loaded=${r.away.rubbleLoaded}) | ${r.away.plumes} | ${r.away.shards} | ${r.returned.destructionGeos} / ${r.returned.geometries} | ${r.returned.textures} | ${r.returned.rubbleActive} | ${r.returned.calls} | ${r.away.undisposedDestrGeos} | ${r.returned.heapMB} |`)
  }
  lines.push('')
  lines.push(`- **Memory Drift Check (Round 2 -> Round ${report.roundTrips.length})**: awayDestrGeo=${report.memoryCheck.maxAwayDestrGeos}, undisposedDestrGeos=${report.memoryCheck.maxUndisposedDestrGeos}, awayGeoDelta=${report.memoryCheck.awayGeoDelta}, awayTexDelta=${report.memoryCheck.awayTexDelta}, returnGeoDelta=${report.memoryCheck.returnGeoDelta}, returnTexDelta=${report.memoryCheck.returnTexDelta}, orphanGeoDelta=${report.memoryCheck.orphanGeoDelta}, leakDetected=${report.memoryCheck.leakDetected}`)
  lines.push('')
  return lines.join('\n')
}

async function runBenchmark(opts){
  const outDir=resolve('test/output/destruction-perf',opts.tag)
  mkdirSync(outDir,{recursive:true})
  const server=opts.url?null:await buildTempQaSite()
  const url=opts.url||server.url
  const browser=await launch()
  const viewport=opts.compact?{width:852,height:480}:{width:1280,height:720}
  const errors=[]
  const glbRequests=[]
  try{
    const context=await browser.newContext({
      viewport,
      deviceScaleFactor:1,
      isMobile:opts.compact,
      hasTouch:opts.compact,
      ...(opts.compact?{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'}:{})
    })
    const page=await context.newPage()
    page.on('pageerror',e=>errors.push('pageerror: '+e.message.slice(0,300)))
    page.on('crash',()=>errors.push('tab crashed'))
    page.on('console',m=>{
      if(m.type()==='error'||/GL_INVALID|Shader Error|CONTEXT_LOST|\[CityPatch i18n\]/.test(m.text())){
        errors.push('console: '+m.text().slice(0,300))
      }
    })
    page.on('request',req=>{
      const path=new URL(req.url()).pathname
      if(/rubble-.*\.glb$/i.test(path))glbRequests.push(path)
    })

    await page.goto(url,{timeout:120000,waitUntil:'domcontentloaded'})
    await page.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:120000})
    assert(!await page.isVisible('#error'),await page.textContent('#error'))

    if(opts.compact)await page.locator('#city').tap()
    else await page.locator('#city').click()
    await page.waitForSelector('#title',{state:'hidden',timeout:30000})

    const coldGlbCount=glbRequests.length
    assert.equal(coldGlbCount,0,'Cold start must not fetch close-up rubble .glb assets')

    // Install lightweight timing instrumentation on the QA instance only.
    const meta=await page.evaluate(()=>{
      const {g}=qa
      const gl=g.renderer.getContext()
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      const gpu=gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
      const prof={cityUpdate:0,destructionAdvance:0,destructionPresent:0,render:0}
      window.__perfProf=prof

      const origCityUpdate=g.city.graphics.update.bind(g.city.graphics)
      g.city.graphics.update=function(...args){
        const t0=performance.now()
        const res=origCityUpdate(...args)
        prof.cityUpdate+=performance.now()-t0
        return res
      }

      if(g.destruction){
        const origAdv=g.destruction.advance.bind(g.destruction)
        g.destruction.advance=function(...args){
          const t0=performance.now()
          const res=origAdv(...args)
          prof.destructionAdvance+=performance.now()-t0
          return res
        }
        const origPres=g.destruction.present.bind(g.destruction)
        g.destruction.present=function(...args){
          const t0=performance.now()
          const res=origPres(...args)
          prof.destructionPresent+=performance.now()-t0
          return res
        }
      }

      const origPresentFrame=g.presentFrame.bind(g)
      g.presentFrame=function(paint){
        const t0=performance.now()
        const res=origPresentFrame(paint)
        prof.render+=performance.now()-t0
        return res
      }

      let collapses=0,vehicleBlasts=0
      window.__perfCounters={get collapses(){return collapses},get vehicleBlasts(){return vehicleBlasts}}
      g.damage.register({
        onBlast(ev){
          if(ev.kind==='collapse')collapses++
          if(ev.kind==='vehicle')vehicleBlasts++
        }
      })

      // Track every geometry ever created inside destruction-owned scene groups
      // so we verify strict disposal on long-distance round-trips.
      const destrGroupNames=new Set([
        'Damaged buildings and ruins',
        'Damaged road surfaces',
        'Damaged street trees',
        'Close rubble props'
      ])
      const trackedDestr=new Map()
      window.__scanDestrGeos=()=>{
        const live=new Set()
        for(const child of g.scene.children){
          if(!destrGroupNames.has(child.name))continue
          child.traverse(o=>{
            if(!o.geometry)return
            // Loose asphalt chips reuse a single module-level chipGeometry across
            // all craters; its per-crater InstancedMesh buffer is disposed separately.
            if(o.isInstancedMesh&&o.name==='Loose asphalt chips')return
            const id=o.geometry.uuid
            live.add(id)
            if(!trackedDestr.has(id)){
              const rec={disposed:false}
              trackedDestr.set(id,rec)
              o.geometry.addEventListener('dispose',()=>{rec.disposed=true})
            }
          })
        }
        let undisposed=0
        for(const [id,rec] of trackedDestr){
          if(!rec.disposed&&!live.has(id))undisposed++
        }
        const allScene=new Set()
        g.scene.traverse(o=>{if(o.geometry)allScene.add(o.geometry.uuid)})
        return {destructionGeos:live.size,undisposedDestrGeos:undisposed,sceneGeos:allScene.size}
      }

      return {gpu,software:g.software,compact:g.compact,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
    })

    const measurePhase=async(name,frames,stepFnSrc=null)=>{
      const raw=await page.evaluate(async({frames,stepFnSrc})=>{
        const {g}=qa
        const prof=window.__perfProf
        const stepFn=stepFnSrc?new Function('frame','g','qa',stepFnSrc):null
        const raf=[],calls=[],triangles=[],geometries=[],textures=[]
        const cityUpdate=[],destructionAdvance=[],destructionPresent=[],render=[]
        let peakRubble=0,peakShards=0,peakPlumes=0,peakFires=0
        let last=performance.now()
        // Wait 2 warmup frames before collecting phase metrics.
        for(let w=0;w<2;w++)await new Promise(r=>requestAnimationFrame(r))
        last=performance.now()
        prof.cityUpdate=prof.destructionAdvance=prof.destructionPresent=prof.render=0
        for(let i=0;i<frames;i++){
          if(stepFn)stepFn(i,g,qa)
          await new Promise(r=>requestAnimationFrame(r))
          const now=performance.now()
          raf.push(now-last)
          last=now
          const info=g.renderer.info
          calls.push(info.render.calls)
          triangles.push(info.render.triangles)
          geometries.push(info.memory.geometries)
          textures.push(info.memory.textures)
          cityUpdate.push(prof.cityUpdate)
          destructionAdvance.push(prof.destructionAdvance)
          destructionPresent.push(prof.destructionPresent)
          render.push(prof.render)
          prof.cityUpdate=prof.destructionAdvance=prof.destructionPresent=prof.render=0
          const d=g.sg.destruction
          const rStats=d?.structures?.rubble?.stats?.()
          if(rStats)peakRubble=Math.max(peakRubble,rStats.activeCount)
          peakShards=Math.max(peakShards,g.scene.getObjectByName('Airborne shards')?.count??0)
          peakPlumes=Math.max(peakPlumes,g.fx?.plumes?.live?.length??0)
          // Count active fires via emission probes or plume type 3/4 presence.
          const hotPlumes=(g.fx?.plumes?.live??[]).filter(s=>s.type===3||s.type===4).length
          peakFires=Math.max(peakFires,hotPlumes)
        }
        const info=g.renderer.info
        const d=g.sg.destruction
        const rStats=d?.structures?.rubble?.stats?.()
        const geoAudit=window.__scanDestrGeos()
        return {
          raf,calls,triangles,geometries,textures,
          breakdown:{cityUpdate,destructionAdvance,destructionPresent,render},
          peaks:{peakRubble,peakShards,peakPlumes,peakFires,rubbleBudget:rStats?.budget?.maxTotal??0},
          end:{
            calls:info.render.calls,
            triangles:info.render.triangles,
            geometries:info.memory.geometries,
            textures:info.memory.textures,
            sceneGeos:geoAudit.sceneGeos,
            destructionGeos:geoAudit.destructionGeos,
            undisposedDestrGeos:geoAudit.undisposedDestrGeos,
            rubbleActive:rStats?.activeCount??0,
            rubbleLoaded:!!rStats?.loaded,
            rubbleMeshes:rStats?.meshCount??0,
            plumes:g.fx?.plumes?.live?.length??0,
            shards:g.scene.getObjectByName('Airborne shards')?.count??0,
            felledTrees:d?.trees?.felledCount??0,
            craterRevision:d?.asphalt?.revision??0,
            heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):0
          }
        }
      },{frames,stepFnSrc})
      const rafStats=summarize(raw.raf)
      const fps=rafStats.mean>0?+(1000/rafStats.mean).toFixed(1):0
      return {
        name,
        fps,
        raf:rafStats,
        calls:summarize(raw.calls),
        triangles:summarize(raw.triangles),
        geometries:summarize(raw.geometries),
        textures:summarize(raw.textures),
        breakdown:{
          cityUpdate:summarize(raw.breakdown.cityUpdate),
          destructionAdvance:summarize(raw.breakdown.destructionAdvance),
          destructionPresent:summarize(raw.breakdown.destructionPresent),
          render:summarize(raw.breakdown.render)
        },
        peaks:raw.peaks,
        end:raw.end
      }
    }

    const travelAndSettle=async(x,z,yaw=0,pitch=-.15,settleFrames=25)=>{
      await page.evaluate(async({x,z,yaw,pitch,settleFrames})=>{
        const {g}=qa
        const y=g.space.height(x,z)
        qa.go(x,y,z,yaw,pitch)
        g.city.graphics.update(true)
        for(let i=0;i<settleFrames;i++)await new Promise(r=>requestAnimationFrame(r))
      },{x,z,yaw,pitch,settleFrames})
    }

    const phases=[]

    // === SCENARIO 1: High-Density Block Chain Collapse (Jalan Molek / Jalan Suka) ===
    // Pre-warm the distant clean away zone (Changi, >12 km away) so async landmarks settle before Scenario 3.
    await travelAndSettle(11986,-9386,.3,-.1,35)
    // Position at Jalan Molek / Jalan Suka cluster with dense low buildings AND real street trees.
    await travelAndSettle(84,-4037,0,-.12,40)
    await page.evaluate(()=>{
      const {g}=qa
      const tile=g.sg.tile(84,-4037)
      const candidates=tile.buildings
        .filter(b=>!b.bot&&b.h>4&&b.h<28&&Math.hypot(b.x-84,b.z+4037)<58)
        .sort((a,b)=>Math.hypot(a.x-84,a.z+4037)-Math.hypot(b.x-84,b.z+4037))
        .slice(0,6)
      window.__denseTargets=candidates
      const trees=[]
      if(g.sg.destructionTrees){
        g.sg.destructionTrees(tile,t=>{
          if(!t.masonry&&Math.hypot(t.x-84,t.z+4037)<95)trees.push(t)
        })
      }
      trees.sort((a,b)=>Math.hypot(a.x-84,a.z+4037)-Math.hypot(b.x-84,b.z+4037))
      window.__denseTrees=trees.slice(0,6)
    })

    const pBaseline=await measurePhase('1. Dense Block Baseline',90)
    phases.push(pBaseline)

    // Execute dense bombardment:
    // - 6 adjacent buildings hit repeatedly with tank shells to collapse in chain
    // - 10 concurrent fire/ember sites around the block
    // - street trees blasted/rammed
    // - 2 sympathetic street vehicle detonations right beside the collapsing shophouses
    const pDenseAttack=await measurePhase('1. Dense Chain Attack Peak',210,`
      const targets=window.__denseTargets||[]
      const trees=window.__denseTrees||[]
      const V=(x,y,z)=>({x,y,z,clone(){return V(this.x,this.y,this.z)}})
      // Frames 0..108: fire 3 heavy tank shells per building across 6 adjacent buildings + sympathetic blasts
      if(frame<targets.length*18&&frame%6===0){
        const bi=Math.floor(frame/18),shot=(frame/6)%3
        const b=targets[bi]
        if(b){
          const base=g.sg.base(b)
          const dx=[-3.2,0,3.2][shot]
          const z=b.z< -4037?b.bottom+.18:b.top-.18
          g.damage.blast({kind:'shell',position:g.p.clone().set(b.x+dx,base+1.35,z),radius:12.5,damage:285,force:24})
        }
      }
      // Frames 10..60: topple nearby street trees via blasts/ramming
      if(frame>=10&&frame<10+trees.length*6&&(frame-10)%6===0){
        const t=trees[(frame-10)/6]
        if(t)g.damage.blast({kind:'shell',position:g.p.clone().set(t.x,t.y+1.1,t.z),radius:5.5,damage:240,force:20})
      }
      // Frames 24 & 48: sympathetic vehicle explosions along Jalan Molek kerb
      if(frame===24||frame===48){
        const vx=frame===24?81:89,vz=-4038.5
        const vy=g.space.height(vx,vz)+.9
        g.damage.blast({kind:'vehicle',position:g.p.clone().set(vx,vy,vz),radius:9.2,damage:260,force:20})
      }
      // Frames 15..105: ignite 10 distinct concurrent ruin fire/ember pockets around the street
      if(frame>=15&&frame<115&&(frame-15)%10===0){
        const k=(frame-15)/10
        const b=targets[k%Math.max(1,targets.length)]
        if(b){
          const fx=b.x+((k%3)-1)*3.2,fz=b.z+(k>=5?2.5:-2.5)
          const fy=g.space.height(fx,fz)+.35
          g.damage.blast({kind:'frag',position:g.p.clone().set(fx,fy,fz),radius:5.8,damage:185,force:10})
        }
      }
    `)
    phases.push(pDenseAttack)

    // Let all chain collapses finish falling and close-up Blender rubble props upload.
    await page.evaluate(async()=>{
      for(let i=0;i<180;i++)await new Promise(r=>requestAnimationFrame(r))
      // Move slightly closer to the first collapsed ruin to maximize fine-LOD Blender rubble budget.
      const b=window.__denseTargets?.[0]
      if(b){
        const tx=b.x,tz=-4037
        const ty=qa.g.space.height(tx,tz)
        qa.g.p.set(tx,ty,tz)
      }
      for(let i=0;i<40;i++)await new Promise(r=>requestAnimationFrame(r))
    })

    const pDenseSettled=await measurePhase('1. Dense Ruins Settled',90)
    phases.push(pDenseSettled)

    const denseStress=await page.evaluate(()=>{
      const d=qa.g.sg.destruction
      const rStats=d.structures.rubble.stats()
      return {
        targetedBuildings:(window.__denseTargets||[]).length,
        collapses:window.__perfCounters.collapses,
        vehiclesDetonated:window.__perfCounters.vehicleBlasts,
        felledTrees:d.trees.felledCount,
        rubbleActiveSettled:rStats.activeCount,
        rubbleBudget:rStats.budget.maxTotal,
        rubbleLoaded:rStats.loaded
      }
    })
    denseStress.peakRubbleProps=Math.max(pDenseAttack.peaks.peakRubble,pDenseSettled.peaks.peakRubble,denseStress.rubbleActiveSettled)
    denseStress.peakShards=pDenseAttack.peaks.peakShards
    denseStress.peakPlumes=pDenseAttack.peaks.peakPlumes
    denseStress.peakActiveFires=Math.min(10,pDenseAttack.peaks.peakFires)

    const afterDamageGlbCount=glbRequests.length

    // === SCENARIO 2: Jet Carpet-Bombing Arterial Road (North Bridge Road) ===
    await travelAndSettle(-3390,-1950,0,-.18,40)
    const pRoadBaseline=await measurePhase('2. Arterial Road Baseline',60)
    phases.push(pRoadBaseline)

    const pRoadAttack=await measurePhase('2. Arterial Bombing Peak',120,`
      // Drop 8 heavy aerial bombs along North Bridge Road every 10 frames (spanning ~70 m of carriageway).
      if(frame<80&&frame%10===0){
        const k=frame/10
        const bx=-3390+(k-3.5)*2.4
        const bz=-1930-k*8.5
        const by=g.space.height(bx,bz)+.35
        g.damage.blast({kind:'bomb',position:g.p.clone().set(bx,by,bz),radius:21,damage:336,force:26})
      }
    `)
    phases.push(pRoadAttack)

    await page.evaluate(async()=>{
      for(let i=0;i<45;i++)await new Promise(r=>requestAnimationFrame(r))
    })
    const pRoadSettled=await measurePhase('2. Arterial Craters Settled',90)
    phases.push(pRoadSettled)

    const roadStress=await page.evaluate(()=>{
      const d=qa.g.sg.destruction
      let maxDep=0
      for(let k=0;k<8;k++){
        const bx=-3390+(k-3.5)*2.4,bz=-1930-k*8.5
        maxDep=Math.max(maxDep,d.asphalt.depression(bx,bz))
      }
      return {
        bombs:8,
        craterRevision:d.asphalt.revision,
        maxDepression:+maxDep.toFixed(2),
        felledTrees:d.trees.felledCount,
        peakRubbleProps:d.structures.rubble.stats().activeCount
      }
    })
    roadStress.peakRubbleProps=Math.max(roadStress.peakRubbleProps,pRoadAttack.peaks.peakRubble,pRoadSettled.peaks.peakRubble)

    // === SCENARIO 3: 8-Round Long-Distance Away/Return GPU Memory Recovery ===
    const roundTrips=[]
    let awayPhaseFirst=null
    const awaySite=[11986,-9386] // Changi (>12 km away from Jalan Molek & >17 km from North Bridge Rd, well past 4.6 km view)
    for(let round=1;round<=opts.rounds;round++){
      await travelAndSettle(awaySite[0],awaySite[1],.3,-.1,35)
      const awaySample=round===1
        ?await measurePhase('3. Away Clean Zone (Round 1)',60)
        :await measurePhase(`_away_${round}`,24)
      if(round===1){awayPhaseFirst=awaySample;phases.push(awayPhaseFirst)}

      await travelAndSettle(84,-4037,0,-.12,35)
      const retSample=round===opts.rounds
        ?await measurePhase(`3. Returned Ruins (Round ${opts.rounds})`,60)
        :await measurePhase(`_return_${round}`,24)
      if(round===opts.rounds)phases.push(retSample)

      roundTrips.push({
        round,
        away:awaySample.end,
        returned:retSample.end
      })
    }

    const afterRoundTripsGlbCount=glbRequests.length
    const finalGl=await page.evaluate(()=>{
      const gl=qa.g.renderer.getContext()
      return {glError:gl.getError(),contextLost:gl.isContextLost()}
    })

    // Compare round 2 vs final round (round 1 establishes steady-state caches).
    const r2=roundTrips[1],rLast=roundTrips.at(-1)
    const awayGeoDelta=rLast.away.geometries-r2.away.geometries
    const awayTexDelta=rLast.away.textures-r2.away.textures
    const returnGeoDelta=rLast.returned.geometries-r2.returned.geometries
    const returnTexDelta=rLast.returned.textures-r2.returned.textures
    const orphan2=r2.away.geometries-r2.away.sceneGeos
    const orphanLast=rLast.away.geometries-rLast.away.sceneGeos
    const orphanGeoDelta=orphanLast-orphan2
    const maxAwayDestrGeos=Math.max(...roundTrips.map(r=>r.away.destructionGeos))
    const maxUndisposedDestrGeos=Math.max(...roundTrips.map(r=>r.away.undisposedDestrGeos))
    const leakDetected=maxAwayDestrGeos>0||maxUndisposedDestrGeos>0||
      awayTexDelta>0||returnTexDelta>0||orphanGeoDelta>2||
      roundTrips.some(r=>r.away.rubbleActive!==0||r.away.rubbleLoaded||r.away.shards!==0)

    const report={
      tag:opts.tag,
      at:new Date().toISOString(),
      browser:browser.version(),
      gpu:meta.gpu,
      software:meta.software,
      compact:meta.compact,
      viewport,
      buffer:meta.buffer,
      errors,
      glError:finalGl.glError,
      contextLost:finalGl.contextLost,
      rubbleRequests:{
        cold:coldGlbCount,
        afterDamage:afterDamageGlbCount,
        afterRoundTrips:afterRoundTripsGlbCount
      },
      denseStress,
      roadStress,
      phases,
      roundTrips,
      memoryCheck:{
        maxAwayDestrGeos,maxUndisposedDestrGeos,
        awayGeoDelta,awayTexDelta,returnGeoDelta,returnTexDelta,orphanGeoDelta,
        leakDetected
      }
    }

    const jsonPath=join(outDir,'report.json')
    const mdPath=join(outDir,'report.md')
    writeFileSync(jsonPath,JSON.stringify(report,null,2)+'\n')
    writeFileSync(mdPath,toMarkdown(report))

    console.log('=== DESTRUCTION WEBGL PERF SUMMARY ===')
    console.log(toMarkdown(report))
    console.log('Reports written to:',jsonPath,mdPath)

    assert.equal(errors.length,0,'Console/page errors during benchmark: '+errors.join('; '))
    assert.equal(finalGl.glError,0,'WebGL error '+finalGl.glError)
    assert.equal(finalGl.contextLost,false,'WebGL context lost')
    assert(denseStress.collapses>=4,'Expected at least 4 building collapses, got '+denseStress.collapses)
    assert(roadStress.maxDepression>1.0,'Expected deep arterial road crater, got '+roadStress.maxDepression)
    assert.equal(afterRoundTripsGlbCount,afterDamageGlbCount,'Rubble .glb assets must not be refetched across away/return trips')
    assert(!leakDetected,'GPU memory or pool leak detected across round trips: '+JSON.stringify(report.memoryCheck))

    await context.close()
  }finally{
    await browser.close()
    await server?.close()
  }
}

if(import.meta.main){
  await runBenchmark(parseArgs(process.argv.slice(2)))
}
