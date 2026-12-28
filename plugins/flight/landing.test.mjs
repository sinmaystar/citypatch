import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {test} from 'node:test'
import {gunzipSync} from 'node:zlib'
import {terrainTools,vehicleTools,waterTools} from '../../src/client/world-queries.js'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {landingSpot} from './landing.js'

const file=name=>new URL('../../cities/hong-kong/'+name,import.meta.url)

function context(map){
 const space=new Space(map),world={map,space,vehicles:space.vehicles}
 return {config:{},terrain:terrainTools(world),water:waterTools(world),vehicles:vehicleTools(world,[],()=>{})}
}

test('a raised road can support the aircraft but a matching roof under one wing cannot',()=>{
 const road=()=>12
 const map={bounds:{west:-100,east:100,north:-100,south:100},land:()=>2,ground:road,surface:road,water:()=>0}
 const straightDown=()=>landingSpot(context(map),null,V(0,80,0),0,0)
 assert.deepEqual(straightDown(),V(0,12,0))
 map.surface=x=>x>4?2:12
 assert.equal(straightDown(),undefined)
})

test('field landing near Hong Kong Block B2 finds street level past the raised building',
 {skip:!existsSync(file('plugins/flight.json'))},()=>{
 const bytes=gunzipSync(readFileSync(file('survey.bin.gz')))
 const data=new Survey(bytes,JSON.parse(readFileSync(file('survey.json'))))
 data.readVectors(bytes)
 const map=surveySurface({},data)
 const spot=landingSpot(context(map),null,V(5336,200,-206),-Math.PI/2)
 assert.ok(spot,'There is open ground nearby')
 assert.equal(spot.y,map.surface(spot.x,spot.z))
})
