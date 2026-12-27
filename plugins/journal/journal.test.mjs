import assert from 'node:assert/strict'
import test from 'node:test'
import {translator} from '../../src/engine/locale.js'
import en from './locales/en.json' with {type:'json'}
import tw from './locales/zh-TW.json' with {type:'json'}
import {point,session,walks} from './fixture.mjs'

const trip={id:'waterfall',focus:'train'}
const recover=(fixture,saved)=>session({city:'port',saved:saved??fixture.data})
const distance=(session,mode,metres)=>session.emit('travel.distance',{mode,metres})
const ride=(session,mode,metres)=>session.emit('travel.ride',{mode,metres})

test('following a route restores its waypoint and marks successive goals once ashore',()=>{
  const walk=session({saved:{trip}})
  walk.frame()
  assert.equal(walk.waypoint.leg,'train')
  assert.equal(walk.waypoint.x,100)

  walk.free(false)
  distance(walk,'tram',40)
  walk.frame()
  assert.equal(walk.data.trip.focus,'photo')
  assert.equal(walk.waypoint.leg,'train')

  walk.record('photography.record',{landmarks:{waterfall:{score:91}}})
  walk.frame()
  assert.equal(walk.data.trip.focus,'garden')
  assert.equal(walk.waypoint.leg,'train')
  assert.equal(walk.plugin.ambientStatus(),'2/3  花园 · 花园')

  const reload=recover(walk)
  reload.frame()
  assert.equal(reload.waypoint.leg,'garden')
  walk.free(true)
  walk.frame()
  assert.equal(walk.waypoint.leg,'garden')
  walk.frame()
  assert.equal(walk.notes.filter(note=>note.includes('2 / 3')).length,1)
})

test('a different navigation plan survives pending journal guidance',()=>{
  const walk=session({saved:{trip}})
  walk.frame()
  walk.free(false)
  distance(walk,'tram',40)
  walk.frame()
  walk.mark({...point(500,0),id:'independent'})
  walk.free(true)
  walk.frame()
  assert.equal(walk.waypoint.id,'independent')
  assert.equal(walk.data.trip.focus,'photo')

  const planned=session({saved:{trip}})
  planned.plan({id:'rail'})
  planned.frame()
  assert.equal(planned.waypoint,undefined)
})

test('route completion saves a postmark once and clears only its own waypoint',()=>{
  const walk=session({saved:{trip}})
  walk.frame()
  walk.record('photography.record',{landmarks:{waterfall:{score:92}}})
  walk.record('canopy.record',{wins:1})
  distance(walk,'tram',12)
  walk.frame()
  assert.equal(walk.plugin.ambientStatus(),'2/3  登车 12/40 米')

  distance(walk,'tram',28)
  walk.frame()
  assert.equal(walk.data.trip,undefined)
  assert.deepEqual(walk.data.postmarks,{waterfall:['train','photo','garden']})
  assert.equal(walk.waypoint,undefined)
  assert.equal(walk.plugin.ambientStatus(),undefined)
  walk.frame()
  assert.deepEqual(walk.notes,['已集章  ·  水边'])

  const other=session({saved:{trip,distances:{tram:40}},records:{
    'tram.record':{},'photography.record':{landmarks:{waterfall:{score:84}}},'canopy.record':{wins:1}
  }})
  other.mark({...point(500,0),id:'independent'})
  other.frame()
  assert.equal(other.waypoint.id,'independent')
  assert.deepEqual(other.data.postmarks,{waterfall:['train','photo','garden']})
})

test('disabled providers cannot receive automatic guidance or silently earn a souvenir',()=>{
  const walk=session({saved:{trip},records:{'canopy.record':{wins:1}}})
  walk.frame()
  assert.equal(walk.waypoint,undefined)
  assert.deepEqual(walk.plugin.record().postmarks,{})
  assert.equal(walk.plugin.ambientStatus(),undefined)
})

test('mileage uses declared travel modes and city-specific thresholds',()=>{
  const alternate=structuredClone(walks)
  alternate[0].stops[0].progress.metres=2
  const rideJournal=session({config:{walks:alternate},saved:{trip}})
  rideJournal.frame()
  ride(rideJournal,'tram',900)
  distance(rideJournal,'wrong-mode',900)
  for(const amount of [NaN,Infinity,-1,0,'20'])distance(rideJournal,'tram',amount)
  assert.deepEqual(rideJournal.plugin.record().distances,{})
  distance(rideJournal,'tram',1)
  rideJournal.plugin.flush()
  assert.equal(rideJournal.data.distances.tram,1)
  const resumed=session({config:{walks:alternate},saved:rideJournal.data})
  distance(resumed,'tram',1)
  resumed.frame()
  assert.equal(resumed.data.distances.tram,2)
  assert.equal(resumed.data.trip.focus,'photo')
  assert.deepEqual(session({city:'elsewhere',config:{walks:alternate}}).plugin.record().distances,{})
})

test('height comes from a ride event, not the player position',()=>{
  const extra=structuredClone(walks)
  extra[0].stops[0].progress={type:'height',topic:'tram.record',mode:'gondola',metres:60}
  const wheel=session({config:{walks:extra},saved:{trip},position:{x:100,y:125,z:0}})
  wheel.frame()
  wheel.emit('travel.height',{mode:'gondola',altitude:59.9})
  wheel.frame()
  assert.equal(wheel.data.trip.focus,'train')
  assert.deepEqual(wheel.plugin.record().heights,{})
  wheel.emit('travel.height',{mode:'gondola',altitude:60.1})
  wheel.frame()
  assert.equal(wheel.data.heights.gondola,60.1)
  assert.equal(wheel.data.trip.focus,'photo')
})

test('the build diagnoses duplicate route IDs and invalid named points',async()=>{
  const {check}=await import('./build.mjs')
  const map={bounds:{west:0,east:400,north:-100,south:100}}
  assert.doesNotThrow(()=>check({map,config:{walks}}))
  assert.throws(()=>check({map,config:{walks:[...walks,...walks]}}),/walks\/1\/id/)
  const small={bounds:{...map.bounds,east:120}}
  assert.throws(()=>check({map:small,config:{walks}}),/stops\/1\/point/)
})


test('the restored route uses the active language without changing saved progress',()=>{
  const saved={trip,distances:{tram:12}}
  const dictionaries={en,'zh-TW':tw}
  for(const [language,tab,status] of [
    ['en','Journal','0/3  登车 12/40 m'],
    ['zh-TW','行程','0/3  登车 12/40 公尺']
  ]){
    const translate=translator('plugin:journal',dictionaries,language,assert.fail)
    const walk=session({saved,translate})
    walk.frame()
    assert.equal(walk.plugin.menus()[0].label,tab)
    assert.equal(walk.plugin.ambientStatus(),status)
    assert.equal(walk.waypoint.leg,'train')
    assert.deepEqual(walk.data,saved)
  }
})

test('a stamp only certifies the stops in the edition the player finished',()=>{
  const [walk]=walks
  const mini=stop=>({walks:[{...walk,stops:[stop]}]})
  const reduced=session({config:mini(walk.stops[0]),saved:{trip}})
  distance(reduced,'tram',40)
  reduced.frame()
  assert.deepEqual(reduced.data.postmarks,{waterfall:['train']})
  const restored=session({saved:{...reduced.data,trip}})
  restored.frame()
  assert.equal(restored.data.trip.focus,'photo')
  assert.equal(restored.plugin.ambientStatus(),'1/3  瀑布 · 瀑布')
  const other=session({config:mini(walk.stops[2]),saved:restored.data})
  other.record('canopy.record',{wins:1})
  other.frame()
  assert.deepEqual(other.data.postmarks,{waterfall:['train','garden']})
  const last=session({saved:{...other.data,trip}})
  last.frame()
  assert.equal(last.data.trip.focus,'photo')
  last.record('photography.record',{landmarks:{waterfall:{score:76}}})
  last.frame()
  assert.deepEqual(last.data.postmarks,{waterfall:['train','garden','photo']})
  assert.equal(last.data.trip,undefined)
})
