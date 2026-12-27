import assert from 'node:assert/strict'
import test from 'node:test'
import {discover} from '../../tools/cities.mjs'
import {resolvePlan} from '../../tools/plugins/registry.mjs'

const {playable,scenes}=await discover({choice:'singapore'})
const [singapore]=playable
const venueStops=['show','orchid']

function edition(enabled){
  const rows=structuredClone(singapore.settings)
  for(const row of rows)if(!['journal','photography','spectacles'].includes(row.id))row.enabled=false
  const provider=rows.find(row=>row.id==='spectacles')
  if(provider)provider.enabled=enabled
  const {layers,courtKinds}=scenes.get('singapore')
  const available=new Set(singapore.plugins.flatMap(plugin=>plugin.requires))
  return resolvePlan(rows,{city:singapore.city.id,map:singapore.map,layers,courtKinds,available})
}

function content(plan){
  const [journal,camera]=['journal','photography'].map(id=>plan.find(row=>row.id===id))
  return {journal,camera}
}

const active=singapore.plugins.some(row=>row.id==='spectacles')
test('show-enabled itineraries and camera subjects carry their local labels and instructions',{skip:!active},()=>{
  const {journal,camera}=content(singapore.plugins)
  for(const id of venueStops){
    const walk=journal.config.walks.find(row=>row.cover===id)
    assert(walk.stops.some(stop=>stop.key===id&&stop.copy.length>0))
    assert(camera.config.landmarks.some(subject=>subject.id===id&&subject.light.cue))
  }
})

function checkPruned(plan){
  assert(!plan.some(row=>row.id==='spectacles'))
  const {journal,camera}=content(plan)
  assert(!journal.config.walks.some(walk=>venueStops.includes(walk.cover)||walk.stops.some(stop=>venueStops.includes(stop.key))))
  assert(!camera.config.landmarks.some(subject=>venueStops.includes(subject.id)))
  assert(camera.config.landmarks.some(subject=>subject.id==='vortex'))
  assert(journal.config.walks.find(walk=>walk.id==='cloud').stops.some(stop=>stop.key==='vortex'))
  for(const [code,labels] of Object.entries(camera.labels.tables)){
    for(const id of venueStops)assert(!Object.hasOwn(labels,'config.landmarks.'+id+'.detail'))
    assert(labels['config.landmarks.vortex.name'],code)
  }
  for(const labels of Object.values(journal.labels.tables)){
    assert(!Object.hasOwn(labels,'config.walks.shore.stops.4.copy'))
    assert(!Object.hasOwn(labels,'config.walks.cloud.stops.3.copy'))
  }
}

test('disabling spectacles prunes routes, cover art and translated camera instructions without losing ordinary visits',()=>{
  checkPruned(edition(false))
})

test('the installed edition keeps ordinary visits without a spectacles provider',{skip:active},()=>{
  checkPruned(singapore.plugins)
})

test('optional show shortcuts and journal detours only reach editions with their owners',()=>{
  const reduced=edition(true)
  const stops=['config.walks.cloud.stops.1','config.walks.flower.stops.4']
  const full=content(singapore.plugins).journal
  const journal=content(reduced).journal
  for(const [i,owner] of ['skytrain','bindery'].entries()){
    const installed=singapore.plugins.some(row=>row.id===owner)
    for(const code of ['en','zh-CN','zh-TW']){
      const labels=journal.labels.tables[code],fallback=stops[i]+'.copy',extended=stops[i]+'.extendedCopy'
      assert.ok(labels[fallback],code+' '+fallback)
      assert.equal(labels[extended],undefined)
      assert.equal(Boolean(full.labels.tables[code][extended]),installed)
    }
  }
  if(active){
    const key='config.waits.1.desktopHint'
    const show=reduced.find(row=>row.id==='spectacles')
    assert.equal(show.config.waits[1].desktopHint,undefined)
    assert.equal(Object.hasOwn(show.config.waits[1],'hintRequires'),false)
    const complete=singapore.plugins.find(row=>row.id==='spectacles')
    const clock=singapore.plugins.some(row=>row.id==='climate')
    for(const [code,table] of Object.entries(show.labels.tables)){
      assert.equal(table[key],undefined)
      assert.equal(Boolean(complete.labels.tables[code][key]),clock)
    }
  }
})
