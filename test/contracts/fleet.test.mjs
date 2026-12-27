import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {inflate} from '../../src/engine/archive.js'
import {garage,readCars,carSpec} from '../../src/models/vehicles/fleet/cars.js'
import {streetFleet,selectFleet} from '../../tools/build/fleet.mjs'

test('an edition ships only its chosen bodies, wheels and right-hand interiors',async()=>{
  const full=gunzipSync(readFileSync('art/sg-cars/traffic.gz'))
  const subset=streetFleet([{kind:'car',fleet:'ioniq5'},{kind:'bike'},{kind:'car',fleet:'gr86'},{kind:'car',fleet:'gr86'}])
  assert(subset.length<900000)
  const cars=['gr86','ioniq5'].map(carSpec)
  const bySpec=({roadCar,cabin})=>cars.map(v=>[roadCar(v.id),roadCar(v.id,1),roadCar(v.id,0),cabin(v.id)]
    .map(mesh=>[...Object.values(mesh.attributes).map(a=>a.array),mesh.index.array]))
  const fullFleet=readCars(full)
  for(const invalid of [true,false,'mid','high',3,1.5,null]){
    assert.throws(()=>fullFleet.roadCar('altis',invalid),/detail level/)
  }
  const all=bySpec(fullFleet)
  const loaded=await inflate(subset)
  const edition=readCars(loaded,cars)
  assert.deepEqual(bySpec(edition),all)
  assert.throws(()=>edition.roadCar('altis'),/Missing road car geometry/)
  assert.doesNotThrow(()=>fullFleet.roadCar('altis'))
  assert.throws(()=>readCars(loaded,garage),/Incomplete/)
  assert.throws(()=>selectFleet(full,new Set(['absent'])),/Missing/)
  assert.throws(()=>streetFleet([{kind:'car',fleet:'absent'}]),/No such road car/)
  assert.throws(()=>streetFleet([{kind:'car',fleet:0}]),/No such road car/)
  assert.throws(()=>streetFleet([{kind:'car'}]),/No such road car/)
  assert(garage.length>=35)
})
