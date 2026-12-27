import assert from 'node:assert/strict'
import {settings,vehiclePlan} from '../plugins/registry.mjs'
import {installations,available,standardScene} from '../installation.mjs'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {saveKey} from '../../src/engine/progress.js'
import {languageKey} from '../../src/engine/locale.js'
import {readCatalog} from '../locales.mjs'
import {saved} from './progress.mjs'
import {pluginRecipes} from './plugin-recipes.mjs'
import {enter} from './enter.mjs'
import {state,goTo,walkTo} from './places.mjs'

// The source describes the promise, never the result. Observe only the
// normal controls, network and resulting browser save to check that promise.
export async function visit(ui){
  const {p,report,action,click,press,snap,show}=ui
  const id=report.city
  const read=name=>JSON.parse(readFileSync(join('cities',id,name+'.json'),'utf8'))
  const city=read('city'),places=read('models'),map={stops:[],courts:[],...read('map')}
  const labels=readCatalog(join('cities',id,'locales'))[ui.locale]
  const words=readCatalog('src/engine/locales')[ui.locale]
  const plugins=settings(join('cities',id)).filter(row=>row.enabled)
  map.vehicles=vehiclePlan(plugins,id).vehicles
  const installed=new Set(plugins.map(row=>row.id))
  const name=(scope,entry)=>labels[scope+'.name']??entry.name
  const arrived=title=>words['atlas.arrived'].replace('{place}',title)
  assert(standardScene(city.id))
  assert.equal(await p.locator('h1').textContent(),labels.title)
  assert.equal(await p.locator('.latin').textContent(),city.name===labels.title?'':city.name)
  await click('#title [data-cities]')
  await show('#cities')
  await click('#cities summary')
  for(const model of new Set(places.map(place=>place.model))){
    const metadata=JSON.parse(readFileSync(join('models',model,'model.json'),'utf8'))
    const row=p.locator('#cities [data-model-credit="'+model+'"]')
    const credit=await row.textContent()
    assert(credit.includes(metadata.name)&&credit.includes(metadata.author))
    if(metadata.changes)assert(credit.includes(metadata.changes))
    if(metadata.rights!=='original'){
      assert.equal(await row.locator('a').first().innerText(),metadata.rights)
      assert.equal(await row.locator('a').last().getAttribute('href'),metadata.reference)
    }
  }
  await snap('credits')
  await press('Escape')
  await ui.hide('#cities')
  await enter(ui)
  await show('#view[aria-pressed="false"]')
  await snap('street')
  await press('v')
  await show('#view[aria-pressed="true"]')
  await state(p,words['action.first'])
  await snap('eyes')
  await press('m')
  await show('#atlas')
  await snap('directory')
  const rows=p.locator('#places button[data-stop]')
  const menu=await rows.evaluateAll(items=>items.map(b=>({
    id:b.dataset.stop,plugin:b.dataset.plugin,destination:b.dataset.destination,landmark:b.dataset.landmarkName,
    name:b.firstChild.textContent,label:b.querySelector('span')?.textContent??''
  })))
  report.effects.destinations=menu
  const spawn=name('map.spawn',map.spawn)
  const expected=[['start',spawn],
    ...places.map(q=>['place-'+q.id,name('models.'+q.id,q)]),
    ...map.courts.map((q,i)=>['court-'+q.id,name('map.courts.'+i,q)]),
    ...map.stops.map(q=>['stop-'+q.id,name('map.stops.'+q.id,q)])]
  assert.deepEqual(menu.filter(q=>!q.plugin||q.landmark).map(q=>[q.id,q.landmark??q.name]),expected)
  assert.equal(new Set(menu.map(q=>q.id)).size,menu.length,'Duplicate destination')
  for(const row of menu){
    assert(row.name.trim(),row.id+' is missing its destination name')
    if(row.plugin){
      assert(installed.has(row.plugin),'Unexpected map entry for '+row.plugin)
      assert(row.destination,'Missing plugin destination for '+row.id)
    }
    if(row.landmark&&row.landmark!==row.name)assert(row.label.includes(row.landmark))

  }
  await click('[data-stop="start"]')
  await state(p,arrived(spawn))
  await press('v')
  await show('#view[aria-pressed="false"]')
  const visited=report.effects.visited=[]
  const models=[]
  for(const place of places){
    if(visited.includes(place.model))continue
    visited.push(place.model)
    const key='place-'+place.id,title=name('models.'+place.id,place)
    await goTo(ui,key)
    await state(p,arrived(title))
    await snap('door-'+place.id)
    const spec=JSON.parse(readFileSync(join('models',place.model,'model.json'),'utf8'))
    const check=spec.entryCheck
    if(check?.input==='forward'){
      await walkTo(ui,new RegExp('^'+RegExp.escape(title)+'(?: · |$)'))
      assert.equal(await p.locator('#location').textContent(),title)
      await snap('room-'+place.id)
      models.push({id:place.id,key,title,check})
    }
  }
  const after=[]
  for(const {id:plugin,config={},sites=[]} of plugins){
    const rows=menu.filter(row=>row.plugin===plugin)
    const verify=pluginRecipes[plugin]?.checkCity
    if(!verify)continue
    const restore=await verify(ui,{city:id,models,map,menu,rows,sites,config,labels})
    if(restore)after.push(restore)
  }
  await press('v')
  await show('#view[aria-pressed="true"]')
  await action('reload the same city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:150000})
  await enter(ui)
  await show('#view[aria-pressed="true"]')
  await press('m')
  await show('#atlas')
  for(const check of after)await check()
  await snap('restored')
  const {firstPerson}=await saved(p,id)
  const keys=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('citypatch:')))
  const allowed=new Set([saveKey(id),languageKey,...plugins.map(row=>saveKey(id,row.id))])
  assert(keys.every(key=>allowed.has(key)),'Unexpected save key in '+id+': '+keys.join(', '))
  assert.equal(firstPerson,true)
  report.effects.saved={firstPerson,keys}
  if(city.preset==='district')for(const request of report.requests)assert(!/-survey(?:-\d+)?\.(bin|gz)$/.test(request.pathname),'Unexpected survey payload')
}

// Directories are registered without evaluating pack scripts. The build
// gate requires a valid manifest, preset and matching ID before any drive.
export function districtEntries(base='cities'){
  return Object.fromEntries(installations(base)
    .filter(city=>available(city)&&city.preset==='district')
    .map(({id})=>[id,{city:id,drive:visit}]))
}

export const districts={entries:districtEntries()}
