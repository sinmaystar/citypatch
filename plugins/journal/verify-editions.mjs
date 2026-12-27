import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename,join} from 'node:path'
import {serve} from '../../serve.mjs'
import {saveKey} from '../../src/engine/progress.js'
import {checkRelease} from '../../tools/build/check.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {journey,ready,withBrowser} from '../../tools/verification/browser.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {folder,fresh} from '../../tools/verification/session.mjs'
import {state} from '../../tools/verification/places.mjs'
import {env,exportCity,revision} from '../../test/support/checkout.mjs'

const city='singapore',locale='en',id='journal-editions-'+fresh()
const evidence=folder(id),temp=mkdtempSync(join(tmpdir(),'citypatch-journal-'))
const source=join(temp,'source')
const tea=readCatalog('plugins/tea/locales')[locale]
const journal=readCatalog('plugins/journal/locales')[locale]
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const release=(name)=>{
  const directory=join(temp,name)
  const stdout=execFileSync(process.execPath,['build.mjs','--web'],{
    cwd:source,env:{...env,CITYPATCH_BUILD_DIR:directory},encoding:'utf8'
  })
  writeFileSync(join(evidence,name+'.log'),stdout)
  return {directory,build:checkRelease(directory)}
}

let app
async function publishLocal({directory,build}){
  const origin=app?.url
  await app?.close()
  app=await serve({port:origin?Number(new URL(origin).port):0,directory,headers:{'X-CityPatch-Run':build.id}})
  if(origin)assert.equal(app.url,origin)
  return {url:app.url,id,owner:build.id,source:{revision},build}
}

async function play(ui,full,short){
  const {action,p,show,hide,press,click,snap,report}=ui
  async function open(){
    await press('Shift+m')
    await show('.journal')
    await click('[data-walk="rooms"]')
  }
  const records=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey(city,'journal'))
  async function check(label,count,stamps){
    const items=p.locator('.jrStops [data-leg]')
    const status=await p.locator('.journal header div span').innerText()
    const earned=await items.evaluateAll(stops=>stops.filter(stop=>stop.querySelector('i').innerText==='✓').map(stop=>stop.dataset.leg))
    assert.equal(await items.count(),count)
    assert.deepEqual(earned,stamps)
    assert.equal(await p.locator('#souvenir').count(),Number(stamps.length===count))
    assert.equal(status.includes(journal.shortItinerary),count===1)
    report.effects[label]={count,earned,status,record:await records()}
    await snap(label)
  }
  async function change(name,edition){
    const next=await publishLocal(edition)
    const observed=await action('Open '+name+' on the same origin',()=>ready(p,next,city))
    assert.equal(observed.language,locale)
    report.effects[name+'Build']=next.build.id
    await enter(ui)
    await open()
  }

  await enter(ui)
  await open()
  await check('first',5,[])
  await change('reduced',short)
  await check('short',1,[])
  await click('[data-leg="tea"]')
  await click('[data-trip-go]')
  await hide('.journal')
  await state(p,tea.sit)
  await press('e')
  await state(p,tea.readyKeyboard)
  await action('Hold J to pour',()=>p.keyboard.down('j'))
  try{
    await state(p,tea.prediction)
    await p.waitForTimeout(1350)
    await snap('pour')
    await p.waitForTimeout(700)
  }finally{await action('Release J',()=>p.keyboard.up('j'))}
  await state(p,tea.settledKeyboard)
  await press('Space')
  await state(p,tea.refillKeyboard)
  await press('e')
  await state(p,tea.sit)
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key))?.postmarks.rooms?.length===1,saveKey(city,'journal'))
  await open()
  await check('sealed',1,['tea'])
  const download=p.waitForEvent('download')
  await click('#souvenir')
  await (await download).saveAs(join(ui.root,'tea.jpg'))
  await change('restored',full)
  await check('expanded',5,['tea'])
  assert.deepEqual(report.effects.expanded.record.postmarks.rooms,['tea'])
  const target='[data-leg="hill"]'
  await click(target)
  await click('[data-trip-guide]')
  await hide('.journal')
  assert.equal((await records()).trip.focus,'hill')
  await snap('resumed')
}

try{
  mkdirSync(evidence,{recursive:true})
  exportCity(source,city)
  const full=release('full')
  const dir=join(source,'cities',city,'plugins')
  for(const file of readdirSync(dir)){
    if(!file.endsWith('.json')||['journal','tea'].includes(basename(file,'.json')))continue
    const path=join(dir,file)
    writeFileSync(path,JSON.stringify({...read(path),enabled:false})+'\n')
  }
  const short=release('short')
  assert.notEqual(full.build.id,short.build.id)
  const run=await publishLocal(full)
  await withBrowser(browser=>journey(run,browser,'journal','return',ui=>play(ui,full,short),{city,locale},'same-origin'))
  console.log('RETAINED',evidence)
}finally{
  await app?.close()
  rmSync(temp,{recursive:true,force:true})
}
