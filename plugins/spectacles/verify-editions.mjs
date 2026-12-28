import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename,join} from 'node:path'
import {PNG} from 'pngjs'
import {serve} from '../../serve.mjs'
import {checkRelease} from '../../tools/build/check.mjs'
import {withBrowser,journey} from '../../tools/verification/browser.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {folder,fresh} from '../../tools/verification/session.mjs'
import {env,exportCity,revision} from '../../test/support/checkout.mjs'

const city='singapore'
const id='spectacles-editions-'+fresh(),evidence=folder(id)
const scratch=mkdtempSync(join(tmpdir(),'citypatch-spectacles-'))
const source=join(scratch,'source'),cityRoot='cities/'+city+'/'
const settings=cityRoot+'plugins/spectacles.json'
const report={revision,city,pass:false,editions:{}}
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const json=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n')
const onlyShow=/Spectra \/ spray and ballistic arches|rain-projection|DBS Outdoor Theatre \/ lighting desk/
const artifacts=/\/.*journal-(?:show|orchid)[.-]/
mkdirSync(evidence,{recursive:true})

function build(edition,owned){
  const output=join(scratch,edition),graph=output+'-graph'
  mkdirSync(graph)
  const log=execFileSync(process.execPath,['build.mjs','--web'],{
    cwd:source,encoding:'utf8',env:{...env,CITYPATCH_BUILD_DIR:output,CITYPATCH_GRAPH_DIR:graph}
  })
  writeFileSync(join(evidence,edition+'-build.log'),log)
  const meta=read(join(graph,city+'.json'))
  const selected=path=>owned.includes(path)||path.startsWith('plugins/spectacles/')
  const files=Object.entries(meta.outputs).filter(([,info])=>Object.keys(info.inputs).some(selected))
    .map(([path])=>'/assets/'+basename(path))
  const inputs=Object.keys(meta.inputs).filter(selected)
  const release=checkRelease(output)
  const enabled=edition==='enabled'
  assert.equal(inputs.length>0,enabled)
  assert.equal(files.length>0,enabled)
  if(enabled)for(const path of [...owned,'plugins/spectacles/program.js','plugins/spectacles/sound.js']){
    assert(inputs.includes(path),path+' missing from enabled browser graph')
  }
  const scripts=readdirSync(join(output,'assets')).filter(name=>name.endsWith('.js'))
  assert.equal(scripts.some(name=>onlyShow.test(readFileSync(join(output,'assets',name),'utf8'))),enabled)
  const covers=Object.keys(read(join(output,'release.json')).hashes).filter(path=>artifacts.test('/'+path))
  assert.equal(covers.length>0,enabled)
  report.editions[edition]={build:release.id,files,inputs,covers,player:{}}
  writeFileSync(join(evidence,edition+'-graph.json'),JSON.stringify(meta))
  return {output,release}
}

function openAtlas(ui){return ui.mobile?ui.click('#map'):ui.press('m')}
function menu(ui,id){return ui.click('#atlas [data-menu="'+id+'"]')}
async function visit(ui,id,search){
  await openAtlas(ui)
  await ui.show('#streetQuery')
  await ui.fill('#streetQuery',search)
  await ui.click('[data-stop="'+id+'"]')
  await ui.click('#travel')
  await ui.hide('#atlas')
  // The atlas updates its location before the new geometry reaches the
  // displayed canvas. Give the browser several actual presentation frames.
  await ui.p.evaluate(async()=>{
    for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)
  })
}

async function clock(ui,enabled){
  if(ui.mobile){
    await openAtlas(ui)
    await menu(ui,'weatherbox')
  }else await ui.press('n')
  await ui.show('#weatherbox')
  const {p}=ui
  const showtime=p.locator('[data-preset="showtime"]')
  assert.equal(await showtime.count(),enabled?1:0)
  await ui.click('[data-sky="clear"]')
  await ui.action('freeze time of day',()=>p.locator('#pace').selectOption('0'),'#pace')
  if(enabled)await ui.click('[data-preset="showtime"]')
  else {
    const dial=p.locator('#sundial'),width=(await dial.boundingBox()).width
    let x=4+(width-8)*1202/1439
    if(ui.mobile){
      // Reset the thumb before each tap. A tap on a thumb already very close
      // to the target selects the thumb and leaves the input value unchanged.
      for(let tries=0;tries<6;tries++){
        await ui.click('[data-hour="13.066"]')
        await ui.action('set the evening time by touch',()=>dial.tap({position:{x,y:5}}),'#sundial')
        const minute=Number(await dial.inputValue())
        if(minute>=1201&&minute<=1203)break
        x+=(1202-minute)*(width-8)/1439
      }
    }else{
      await ui.action('select evening on the clock',()=>dial.click({position:{x,y:5}}),'#sundial')
      const minute=Number(await dial.inputValue())
      const nudge=1202-minute
      assert(Math.abs(nudge)<24,'The clock click should land near the target minute')
      const key=nudge>0?'ArrowRight':'ArrowLeft'
      await ui.action('adjust the time to 20:02 using the clock keys',async()=>{
        for(let i=0;i<Math.abs(nudge);i++)await dial.press(key)
      },'#sundial')
    }
  }
  const time=await p.locator('#now').innerText()
  assert.match(time,/^20:0[1-3]$/)
  await ui.snap('clock-'+time.replace(':',''))
  await ui.click('#accept')
  await ui.hide('#weatherbox')
  return time
}

async function shot(ui,label){
  const {name,width,height,controls}=await ui.snap(label)
  const area={
    left:Math.floor(width*.23),right:Math.ceil(width*.77),
    top:Math.floor(height*.22),bottom:Math.ceil(height*.78)
  }
  const {world,locationBoxes,paintedHud}=await ui.p.evaluate(area=>{
    const world=document.querySelector('#world').getBoundingClientRect().toJSON()
    const locationBoxes=Array.from(document.querySelectorAll('#walk .where'),element=>element.getBoundingClientRect().toJSON())
    const hud=document.querySelector('#hud')
    const {left,right,top,bottom}=area
    const pixels=hud.getContext('2d').getImageData(left,top,right-left,bottom-top).data
    const paintedHud=!hud.hidden&&pixels.some((value,index)=>index%4===3&&value>0)
    return {world,locationBoxes,paintedHud}
  },area)
  assert.deepEqual([world.left,world.top,world.width,world.height],[0,0,width,height])
  for(const box of [...controls,...locationBoxes]){
    const overlaps=box.left<area.right&&box.right>area.left&&box.top<area.bottom&&box.bottom>area.top
    assert(!overlaps,`Overlay in ${label} world sample: ${box.control||'location'}`)
  }
  assert(!paintedHud,`HUD canvas in ${label} world sample`)
  // Measure the same compositor frame retained in the player proof.
  const png=PNG.sync.read(readFileSync(join(ui.root,name+'.png')))
  let coloured=0,bright=0
  for(let y=area.top;y<area.bottom;y++)for(let x=area.left;x<area.right;x++){
    const i=4*(y*width+x),rgb=png.data.subarray(i,i+3)
    const max=Math.max(...rgb),min=Math.min(...rgb)
    if(max>104&&max-min>65)coloured++
    if((rgb[0]+rgb[1]+rgb[2])/3>145)bright++
  }
  return {coloured,bright,width,height}
}

async function content(ui,enabled){
  const {p}=ui
  await openAtlas(ui)
  for(const [query,ids] of [
    ['兰花雨',['plugin-spectacles-orchid-rain','photo-orchid']],
    ['金沙水幕',['plugin-spectacles-bay-fountain','photo-show']],
    ['调光台',['plugin-spectacles-outdoor-stage']]
  ]){
    await ui.fill('#streetQuery',query)
    for(const id of ids)assert.equal(await p.locator('[data-stop="'+id+'"]').count(),enabled?1:0,id)
  }
  await menu(ui,'journal')
  for(const [walk,stop,keep] of [['shore','show','clock'],['cloud','orchid','vortex']]){
    await ui.click('[data-walk="'+walk+'"]')
    assert.equal(await p.locator('[data-leg="'+stop+'"]').count(),enabled?1:0)
    assert.equal(await p.locator('[data-leg="'+keep+'"]').count(),1)
    await ui.snap('itinerary-'+walk)
  }
  await ui.click('[data-journal-close]')
}

async function drive(ui,enabled){
  const {p}=ui
  await enter(ui)
  await content(ui,enabled)
  const cdp=await p.context().newCDPSession(p)
  const created=[]
  cdp.on('WebAudio.audioNodeCreated',({node})=>created.push(node.nodeType))
  await cdp.send('WebAudio.enable')
  try {
    await visit(ui,'spectra-event-plaza','滨海湾活动广场')
    const at=await clock(ui,enabled)
    const bay=await shot(ui,'plaza')
    // The audible positive creates its own four persistent panners.
    const pumpPanners=created.filter(type=>type.includes('StereoPanner')).length
    if(enabled)assert(pumpPanners>=4,'Expected plaza pump voices at the scheduled hour')
    else assert.equal(pumpPanners,0,'Unexpected plaza pump voices')
    await visit(ui,'photo-vortex','摄影 · 雨漩涡')
    const jewel=await shot(ui,'vortex')
    const live=await p.locator('#play-status').textContent()
    assert.doesNotMatch(live,/兰花雨|等候灯光秀|调光台/)
    await visit(ui,'dbs-foundation-outdoor-theatre','滨海户外剧场')
    if(!enabled){
      const before=await p.locator('#play-status').textContent()
      assert.doesNotMatch(before,/彩排|调光台/)
    }
    await ui.snap('theatre')
    return {at,bay,jewel,pumpPanners}
  } finally {await cdp.detach()}
}

try{
  exportCity(source,city)
  const names=read(join(source,cityRoot,'layers/show-rigs.assets.json'))
  const owned=[cityRoot+'layers/show-rigs.js',...names.map(path=>cityRoot+path)]
  await withBrowser(async browser=>{
    for(const edition of ['enabled','disabled','deleted']){
      if(edition==='disabled'){
        const path=join(source,settings)
        json(path,{...read(path),enabled:false})
      }
      if(edition==='deleted'){
        rmSync(join(source,settings))
        rmSync(join(source,'plugins/spectacles'),{recursive:true})
      }
      const {output,release}=build(edition,owned)
      const app=await serve({directory:output,headers:{'X-CityPatch-Run':release.id}})
      try {
        const run={id,url:app.url,owner:release.id,build:release,source:{revision}}
        const mobile=edition==='deleted'
        await journey(run,browser,'spectacles-edition',edition,async ui=>{
          const enabled=edition==='enabled',result=await drive(ui,enabled)
          ui.report.effects.observation=result
          report.editions[edition].player=result
          const requests=new Set(ui.report.requests.map(row=>row.pathname))
          const {files,covers}=report.editions.enabled
          if(enabled){
            assert(files.some(path=>requests.has(path)))
            assert(covers.some(path=>requests.has('/'+path)))
          }else{
            assert.deepEqual([...requests].filter(path=>files.includes(path)||artifacts.test(path)),[])
          }
        },{city,mobile,viewport:{width:1044,height:585}},edition)
      }finally{await app.close()}
    }
  })
  const positive=report.editions.enabled.player
  for(const name of ['disabled','deleted']){
    const negative=report.editions[name].player
    for(const place of ['bay','jewel']){
      const on=positive[place],off=negative[place]
      assert.equal(on.width,off.width)
      assert.equal(on.height,off.height)
      assert(on.coloured>off.coloured,place+' should lose coloured show lighting')
    }
  }
  report.pass=true
}catch(error){
  report.failure=error.stack
  throw error
}finally{
  rmSync(scratch,{recursive:true,force:true})
  report.cleaned=true
  json(join(evidence,'edition.json'),report)
  console.log('SPECTACLES EDITIONS',report.pass?'PASS':'FAIL',evidence)
}
