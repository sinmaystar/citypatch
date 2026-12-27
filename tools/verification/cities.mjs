import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {download} from './map-data.mjs'
import {readCatalog} from '../locales.mjs'
import {installations,available,standardScene} from '../installation.mjs'
import {visit} from './districts.mjs'
import {state} from './places.mjs'
import {enter} from './enter.mjs'

// Check every installed entry, including a single-city edition and an
// edition with a different home. Only use the controls visible to a player.
async function catalogue(ui){
  const {p,report,run,snap,press,show,click}=ui
  const nav=readCatalog('src/client/locales')[ui.locale]
  const cities=installations().map(city=>({...city,title:readCatalog('cities/'+city.id+'/locales')[ui.locale].title}))
  const active=report.city
  const playing=cities.filter(available),pending=cities.filter(c=>!available(c))
  const order=[...playing,...pending]
  assert.deepEqual(run.build.cities,playing.map(c=>c.id))
  assert.deepEqual(run.build.upcoming,pending.map(c=>c.id))
  assert.equal(run.build.home,playing[0].id)
  const featured=cities.filter(c=>c.status==='preview'||!available(c))
  if(featured.length){
    await show('#city-line')
    const captions=await p.locator('#city-line').innerText()
    for(const c of featured){
      assert(captions.includes(c.title))
      assert(captions.includes(available(c)?nav['city.preview']:nav['city.pending']))
    }
    report.effects.featured=captions
    await click('#city-line')
  }else await click('#title [data-cities]')
  await show('#cities')
  const directory=await p.locator('#cities [data-city]').evaluateAll(rows=>rows.map(el=>({
    id:el.dataset.city,status:el.dataset.availability,text:el.innerText,
    url:el.getAttribute('href'),disabled:el.getAttribute('aria-disabled'),
    current:el.getAttribute('aria-current')
  })))
  report.effects.directory=directory
  assert.deepEqual(directory.map(c=>c.id),order.map(c=>c.id))
  for(const [i,c] of order.entries()){
    const row=directory[i]
    assert.equal(row.status,c.status??'playable')
    assert(row.text.includes(c.title))
    assert.equal(row.current,c.id===active?'page':null)
    assert.equal(row.url,available(c)&&c.id!==active?run.build.routes[c.id]:null)
    if(!available(c)){
      assert(row.text.includes(nav['city.pending']))
      assert.equal(row.disabled,'true')
      assert(!Object.hasOwn(run.build.maps,c.id))
    }else if(c.status==='preview')assert(row.text.includes(nav['city.preview']))
  }
  await snap('catalogue')
  await press('Escape')
  await ui.hide('#cities')
  await enter(ui)
  await show('#world')
  await snap('arrival')
  assert.deepEqual(report.requests.filter(r=>r.pathname.endsWith('-survey.gz')).map(r=>r.pathname),report.identity.maps)
}

async function survey(ui){
  const {report,p,click,show,hide,press,snap}=ui
  const city=report.city
  const labels=readCatalog('cities/'+city+'/locales')[ui.locale]
  await visit(ui)
  await show('#chart .navigator')
  await click('[data-chart="centre"]')
  await snap('neighbourhood')
  await click('[data-chart="in"]')
  await snap('streets')
  await click('[data-chart="overview"]')
  await snap('extent')
  const stops=JSON.parse(readFileSync(join('cities',city,'map.json'))).stops??[]
  for(const stop of stops.slice(1)){
    await click('[data-stop="stop-'+stop.id+'"]')
    await hide('#atlas')
    await state(p,readCatalog('src/engine/locales')[ui.locale]['atlas.arrived'].replace('{place}',labels['map.stops.'+stop.id+'.name']??stop.name))
    await snap('arrive-'+stop.id)
    await press('m')
    await show('#atlas')
  }
  await click('#atlas [data-cities]')
  await show('#cities')
  await download(ui,'#cities')
  await snap('map-data')
}

const cities=installations().filter(available)
const entries=(rows,drive)=>Object.fromEntries(rows.map(({id})=>[id,{city:id,drive}]))
export const selection={entries:entries(cities,catalogue)}
export const geography={entries:entries(cities.filter(c=>c.preset==='survey'&&standardScene(c.id)),survey)}
