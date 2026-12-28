import {loadScenery} from '../../tools/installation.mjs'
import {slug} from '../../tools/content-file.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Survey} from '../../src/engine/survey/data.js'
import {runFlight,memory} from './support.mjs'
import {bearing,delta} from '../../src/engine/math.js'

// Optional simulation with the installed city surveys. Regular plugin tests use a local range.
const storage=memory()
for(const city of process.argv.slice(2)){
 assert(slug.test(city),'Expected an installed city ID')
 const root=new URL('../../cities/'+city+'/',import.meta.url)
 const {config,sites}=JSON.parse(readFileSync(new URL('plugins/flight.json',root)))
 const bytes=gunzipSync(readFileSync(new URL('survey.bin.gz',root)))
 const scene=await loadScenery(city)
 const description=JSON.parse(readFileSync(new URL('survey.json',root)))
 const survey=scene?.layoutSurface(bytes,description).data??new Survey(bytes,description)
 if(!scene)survey.readVectors(bytes)
 let layers
 if(scene?.layers.has('flight-deck')){
  const {layer}=await import(new URL('layers/flight-deck.js',root))
  layers={'flight-deck':layer()}
 }
 const names=['land','water','ground','surface','occluded','trace','cover','inside','base']
 const map=Object.fromEntries(names.filter(key=>typeof survey[key]==='function').map(key=>[key,survey[key].bind(survey)]))
 Object.assign(map,{bounds:survey.bounds,walls:survey.walls})
 map.occluded??=((x,y,z)=>{
   if(y<survey.land(x,z))return true
   const building=survey.inside(x,z)
   if(!building)return false
   const base=survey.base(building)
   return y>=base&&y<base+building.h
 })
 map.surface??=map.ground
 const spawn={...sites[0],y:config.base.y}
 const session=runFlight({config,spawn,sites,layers,map,city,storage})
 const {runtime,step,move,progress,player}=session
 assert.equal(typeof runtime.near()?.fn,'function','Expected a boarding action at the flight site')
 step('KeyE')
 assert.equal(session.flight.active,config.home[0].name)
 assert.equal(session.flight.armed,false)
 step('KeyX','KeyW')
 let bank=0,maxHeight=0,commanded=0
 for(let i=0;i<60*80&&session.flight.wave!==4;i++){
  const a=session.flight
  if(!a.position)break
  const q=a.shield&&a.incoming<1&&!a.flare
  const turn=a.tracked?delta(a.yaw,bearing(a.position,a.tracked.position)):0
  step('KeyK',q&&'KeyQ',Math.abs(turn)>.428&&(turn>0?'KeyD':'KeyA'),!a.tracked?.shield&&a.wave===3&&'KeyJ')
  bank=Math.max(bank,Math.abs(a.bank))
  maxHeight=Math.max(maxHeight,a.position.y)
  if(q)commanded++
 }
 assert.equal(session.flight.score,4)
 assert.equal(session.flight.armed,false)
 assert.equal(progress.read().sorties,1)
 step('KeyC')
 step('KeyE')
 move(16)
 assert.equal(session.flight.mode,'park')
 assert.equal(session.flight.nose,true)
 step('KeyE')
 assert.equal(runtime.id,undefined)
 assert.equal(player.seated,false)
 assert.ok(Number.isFinite(player.x+player.y+player.z))
 const reopened=runFlight({config,spawn,sites,layers,map,city,storage})
 assert.equal(reopened.runtime.records.flight.sorties,1)
 console.log(JSON.stringify({
   city,bounds:survey.bounds,buildings:survey.buildings.length,ways:survey.ways?.length,
   scheduledSeconds:+session.time.toFixed(2),landing:[player.x,player.y,player.z],
   bank,maxHeight,commanded,record:progress.read()
 }))
}
