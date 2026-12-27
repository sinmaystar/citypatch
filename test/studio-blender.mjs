// Maintainer-run only. Explicitly trust the starter and exporter first.
// This is a real Blender edit and GLB round trip, absent from untrusted CI.
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {PNG} from 'pngjs'
import {studio} from '../tools/studio.mjs'
import {starter} from '../tools/model-cli.mjs'
import {studioCity,studioDistrict} from './support/studio-district.mjs'
import {readModel} from '../tools/cities.mjs'
import {parseDocument} from '../tools/models.mjs'
import {digest} from '../tools/build/site.mjs'
import {newProof,studioDoctor,closeStudio,finish} from '../tools/verification/authoring.mjs'
import {walkTo,state} from '../tools/verification/places.mjs'
import {launch} from './launch.mjs'

const {output,report}=newProof('blender')
const base=mkdtempSync(join(output,'working-'))
const fallback='/Applications/Blender.app/Contents/MacOS/Blender'
const blender=process.env.BLENDER||(existsSync(fallback)?fallback:'blender')
let app,browser,page
const event=(action,extra={})=>report.events.push({action,at:new Date().toISOString(),...extra})
function run(stage,executable,args,success=true){
  const result=spawnSync(executable,args,{encoding:'utf8',timeout:180000,maxBuffer:8*1024*1024})
  const safe=text=>text.replaceAll(base,'<temporary>').replaceAll(process.cwd(),'<checkout>')
  const log=safe((result.stdout||'')+'\n'+(result.stderr||''))
  writeFileSync(join(output,stage+'.txt'),log)
  event(stage,{args:args.map(safe),status:result.status})
  if(result.error)throw result.error
  assert(Number.isInteger(result.status)&&(result.status===0)===success,stage+' '+log.slice(-600))
  return log
}
async function snap(name){
  const file=join(output,name)
  const png=await page.screenshot({path:file+'.png'})
  writeFileSync(file+'.aria.txt',(await page.locator('body').ariaSnapshot())+'\n')
  event('frame',{name,url:page.url()})
  return PNG.sync.read(png)
}
function colourChange(original,revised){
  let n=0,changed=0
  for(let y=72;y<original.height*.66;y+=3)for(let x=Math.floor(original.width*.35);x<original.width*.78;x+=3){
    const i=(original.width*y+x)*4
    const p=original.data,q=revised.data
    if(q[i]-q[i+1]-(p[i]-p[i+1])>18)changed++
    n++
  }
  return changed/n
}
try{
  const {lights}=studioDistrict(base)
  report.lights=lights
  const {destination}=starter('ochre-house',studioCity,'tide-house',base)
  const asset=join(destination,'model.glb')
  const original=digest(readFileSync(asset))
  const prior=(await readModel(destination)).geometry.triangles
  app=await studio({base,privateMode:true,place:'tide-house',watchFiles:false})
  browser=await launch()
  page=await browser.newPage({viewport:{width:1440,height:810}})
  page.setDefaultTimeout(90000)
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  page.on('request',r=>{
    if(!r.url().startsWith(app.url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))report.errors.push(r.url())
    if(!['GET','HEAD'].includes(r.method()))report.errors.push(r.method())
  })
  report.events.push(await studioDoctor(app,page,true))
  const before=await snap('01-original')
  const edit=join(destination,'revised.blend'),bad=join(destination,'invalid.blend')
  report.blender=run('edit',blender,['-b','--factory-startup','--disable-autoexec',join(destination,'house.blend'),
    '--python-exit-code','1','-P',resolve('test/studio-edit.py'),'--',edit,bad]).match(/Blender \d+\.\d+[^\n]*/)?.[0]
  run('export',process.execPath,['tools/model-cli.mjs','export',destination,edit])
  const bytes=readFileSync(asset),revised=digest(bytes)
  assert.notEqual(original,revised)
  const gltf=parseDocument(bytes)
  assert(gltf.nodes.some(n=>n.name==='Copper sun hood'))
  const after=(await readModel(destination)).geometry
  assert.equal(after.triangles,prior+12)
  await app.refresh()
  assert(!app.info.error)
  await page.locator('#studio-version[content="'+app.info.version+'"]').waitFor({state:'attached'})
  await page.locator('#city:enabled').waitFor()
  const edited=await snap('02-revised')
  const proportion=colourChange(before,edited)
  assert(proportion>.005,'New finish not visible in the street view: '+proportion)
  const failure=run('refusal',process.execPath,['tools/model-cli.mjs','export',destination,bad],false)
  assert.match(failure,/Number CITYPATCH_PATH markers from 00 without gaps/)
  const preserved=digest(readFileSync(asset))
  assert.equal(preserved,revised)
  report.export={original,revised,preserved,prior,triangles:after.triangles,proportion}
  await page.reload({waitUntil:'domcontentloaded'})
  await page.locator('#city:enabled').waitFor()
  const restored=await snap('03-restored')
  assert(colourChange(before,restored)>.005)
  event('start revised studio')
  await page.locator('#city').click()
  await page.locator('#title').waitFor({state:'hidden'})
  if(lights){
    await walkTo({p:page,action:(key,fn)=>{event(key);return fn()}},/ochre-house.*开灯/)
    event('press E')
    await page.keyboard.press('e')
    await state(page,/ochre-house.*关灯/)
  }else{
    await page.locator('#walk:visible').waitFor()
    event('The light-switch check needs the homes plugin')
  }
  await snap(lights?'04-lit':'04-walking')
  assert.deepEqual(report.errors,[])
  report.pass=true
}catch(error){
  if(page)await snap('failure').catch(()=>{})
  report.errors.push(error.message)
  throw error
}finally{
  try{try{await browser?.close()}finally{await closeStudio(app)}}
  finally{
    rmSync(base,{recursive:true,force:true})
    report.cleaned=!existsSync(base)&&(!app||!existsSync(app.directory))
    finish(output,report)
  }
}
