import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,lstatSync,mkdirSync,readdirSync,readFileSync,realpathSync} from 'node:fs'
import {basename,join,resolve} from 'node:path'
import {digest,json} from '../build/site.mjs'
import {fresh,write} from './session.mjs'

const root=resolve('test/output/studio')
const files=dir=>readdirSync(dir).filter(name=>name!=='receipt.json').sort()
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const revision=()=>execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()

export function newProof(feature){
  const id=fresh(),output=join(root,id)
  mkdirSync(root,{recursive:true})
  assert.equal(realpathSync(root),root,'Refusing a linked output directory')
  mkdirSync(output)
  const report={id,feature,revision:revision(),events:[],errors:[],pass:false}
  write(join(output,'report.json'),report)
  console.log('LAUNCH',feature,id,output)
  return {output,report}
}

// Each short-lived CLI owns the studio and context. Probe the exact server
// and disposable profile that the user journey will then drive.
export async function studioDoctor(app,page,expectPrivate){
  const headers={redirect:'error',signal:AbortSignal.timeout(8000)}
  const jsonAt=async name=>{
    const response=await fetch(app.url+name,headers)
    assert(response.ok&&response.headers.get('cache-control')==='no-store')
    return response.json()
  }
  const status=await jsonAt('_studio.json')
  assert.equal(status.version,app.info.version)
  assert.equal(status.error,null)
  const site=await jsonAt('release.json')
  const local=read(join(app.directory,'release.json'))
  assert.deepEqual(site,local)
  assert.equal(site.channel,'studio')
  assert.equal(site.product,'CityPatch')
  const {id,...record}=site
  assert.equal(id,digest(json(record)))
  const response=await page.goto(app.url,{waitUntil:'domcontentloaded'})
  assert.equal(response.status(),200)
  assert.equal(digest(await response.body()),site.hashes['index.html'])
  await page.locator('#city:enabled').waitFor({timeout:120000})
  await page.locator('#city:enabled').click({trial:true})
  await page.locator('#studio-plan').waitFor()
  const ready=await page.evaluate(()=>{
    const canvas=document.querySelector('#world')
    return {city:document.querySelector('meta[name=citypatch-city]').content,
      version:document.querySelector('#studio-version').content,
      private:JSON.parse(document.querySelector('#city-pack').textContent).privateMode,
      button:document.querySelector('#city').innerText,
      dimensions:[canvas.width,canvas.height],qa:typeof window.qa}
  })
  assert.equal(ready.qa,'undefined')
  assert(ready.dimensions.every(n=>n>100)&&ready.button)
  assert.equal(ready.version,status.version)
  assert.equal(ready.private,expectPrivate)
  assert.deepEqual(site.pages,{[ready.city]:'index.html'})
  console.log('DOCTOR',ready.city,app.url,ready.button,id.slice(0,16))
  return {action:'doctor',at:new Date().toISOString(),browser:page.context().browser().version(),url:app.url,id,...ready}
}

export async function closeStudio(app){
  if(!app)return
  await app.close()
  assert(!existsSync(app.directory),'Studio build survived cleanup')
  await assert.rejects(fetch(app.url,{signal:AbortSignal.timeout(3000)}),'Studio port still responds')
}

function hashes(dir){
  return Object.fromEntries(files(dir).map(name=>{
    const path=join(dir,name)
    assert(lstatSync(path).isFile()&&realpathSync(path)===path,'Scratch or link in evidence: '+name)
    return [name,digest(readFileSync(path))]
  }))
}

export function retained(id){
  assert.match(id,/^\d{14}-[a-f\d]{8}$/)
  const dir=join(root,id)
  assert.equal(realpathSync(dir),dir)
  const report=read(join(dir,'report.json'))
  assert(report.id===id&&report.cleaned&&report.pass,'Diagnosis only: '+id)
  assert.deepEqual(report.errors,[])
  assert.deepEqual(hashes(dir),read(join(dir,'receipt.json')),'Proof changed')
  const lightFrame=report.lights===false?'walking':'lit'
  const reloadEntries=['desktop','compact','touch'].flatMap(display=>['zh-CN','en','zh-TW'].map(locale=>display+'-'+locale))
  const required={
    layout:['public','private'].flatMap(mode=>['02-plan','04-overlap','05-draft','07-door','08-'+lightFrame].map(n=>mode+'-'+n)),
    language:['en-preview','en-layout','zh-CN-layout','zh-CN-trial','en-reloaded-draft','zh-TW-preview','zh-TW-layout','zh-TW-floor','en-phone-layout','en-phone-trial'],
    reload:reloadEntries.flatMap(entry=>['diagnosis','repair','still-playable','ready','retained'].map(frame=>entry+'-'+frame)),
    blender:['01-original','02-revised','03-restored','04-'+lightFrame]
  }
  for(const name of required[report.feature]){
    const path=join(dir,name)
    assert(readFileSync(path+'.png').length>5000&&readFileSync(path+'.aria.txt','utf8').trim(),name)
  }
  const probes=report.events.filter(e=>e.action==='doctor')
  const privacy={layout:[false,true],language:[false,false],reload:reloadEntries.map(()=>true),blender:[true]}
  assert.deepEqual(probes.map(q=>q.private),privacy[report.feature])
  if(report.feature==='reload')assert.deepEqual(probes.map(q=>q.name),reloadEntries)
  if(report.feature==='layout'){
    const exports=report.events.filter(e=>e.action==='read downloaded layout')
    assert.deepEqual(exports.map(e=>e.name),['public','private'])
    for(const {name,rows} of exports)assert.equal(read(join(dir,name+'-models.json')).length,rows)
    assert.equal(exports[1].rows,1)
  }
  if(report.feature==='blender'){
    const {original,revised,preserved}=report.export
    assert(original!==revised&&preserved===revised)
  }
  console.log('RETAINED',report.feature,id,dir)
  return report
}

export function finish(output,report){
  write(join(output,'report.json'),report)
  console.log('CLEANUP',report.id,report.cleaned?'closed':'check work directory',output)
  if(!report.pass)return
  assert.equal(report.revision,revision(),'Revision changed during rehearsal')
  assert(report.cleaned)
  write(join(output,'receipt.json'),hashes(output))
  retained(basename(output))
}
