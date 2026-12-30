import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/layout.js'
import {drawModern} from '../cities/xian/modern/view.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const load=name=>gunzipSync(readFileSync(new URL('../cities/xian/'+name+'.gz',import.meta.url)))
const city=layoutSurface(load('survey.bin'),survey,load('geo/region'),load('geo/infill'),load('geo/roadbeds'))
const {data}=city,space=city.createSpace(map)

function walk(points){
  const [x,z]=points[0]
  const actor={x,z,y:space.height(x,z)}
  for(const [u,v] of points.slice(1)){
    const left=actor.x,top=actor.z
    const steps=Math.ceil(Math.hypot(u-left,v-top)/.23)
    for(let i=1;i<=steps;i++){
      const a=left+(u-left)*i/steps,b=top+(v-top)*i/steps
      assert.equal(space.move(actor,a-actor.x,b-actor.z,.38,1.78,.2),false,'blocked at '+[a,b])
      const y=space.height(actor.x,actor.z)
      assert.ok(Math.abs(y-actor.y)<.2,'step at '+[a,b])
      assert.ok(y<data.land(a,b)+.28,'on roof at '+[a,b])
      actor.y=y
    }
    assert.ok(Math.hypot(u-actor.x,v-actor.z)<.02,'walk to '+[u,v])
  }
}

// Check both the camera collision and the visible geometry. Aim at
// the cafe's upper windows and the lettering over the curved gallery.
function approach(x,z,u,v,h){
  const road=data.road(x,z,100)
  assert.ok(road.d>road.f.h/2+2,'arrival clear of traffic at '+[x,z])
  assert.ok(!data.inside(x,z),'open arrival at '+[x,z])
  assert.ok(space.height(x,z)-data.land(x,z)<.28,'arrival on paving at '+[x,z])
  const eye=new Vector3(x,space.height(x,z)+1.56,z)
  const line=new Vector3(u,data.land(u,v)+h,v).sub(eye)
  const span=line.length()
  assert.ok(data.trace(eye,line.normalize(),span)>=span-.23,'sight line from '+[x,z])
  return new Raycaster(eye,line,0,span+.3)
}
const cafe=approach(-5026.5,2526.5,-5012.75,2470.26,6)
const sign=approach(-5260.5,3273.5,-5215.95,3263.25,16.7)

// Walk around both sides of the freestanding cafe and past the first
// row of pavilions. Enter Keji Road's forecourt from the south.
walk([[-5026.5,2526.5],[-5021.4,2507],[-5019.45,2499]])
assert.ok(data.modern.reserve(-5008.79,2501.68),'open forecourt during survey rebuild')
assert.ok(!data.modern.reserve(-5009,2519.375),'neighbour beyond the forecourt')
assert.ok(data.inside(-5012.75,2465.375),'cafe at OSM node 9009899638')
walk([[-5019.45,2523.44],[-5019.45,2475],[-5020.5,2463],[-5020.5,2382],[-4996.3,2382],[-4996.3,2340],[-4993,2340]])
walk([[-4997.5,2522],[-5002,2509],[-5002,2470],[-5000,2430],[-4987.8,2430],[-4987.8,2407],[-4949,2408],[-4949,2384]])
walk([[-4949,2384],[-4825,2382],[-4807,2381]])
assert.ok(data.inside(-5027,2479),'west shops')
assert.ok(data.inside(-4990,2479),'east shops')
assert.ok(data.inside(-5021,2321)&&data.inside(-4970,2321),'paired apartment blocks')
assert.ok(!data.inside(-4993,2321),'gap in the north skyline')

// T11's original mall ring must not wall off the passage between
// Tangyan Road and Fenglin Road. Walk around each side of the lamp.
walk([[-5312,3273],[-5260.5,3273.5],[-5218,3270],[-5101,3271]])
walk([[-5101,3271],[-5185,3265],[-5220,3256.5],[-5234,3261.25],[-5241,3264],[-5265,3264]])
assert.ok(data.inside(-5230.4,3263.2),'lamp base')
const passage=space.height(-5210,3264)
assert.ok(!data.inside(-5210,3264),'walk under the gallery')
const headroom=data.soffit(-5210,3264,passage)-passage
assert.ok(headroom>8.4&&headroom<10,'gallery headroom '+headroom)
for(const [x,z] of [[-5274,3236],[-5267,3311],[-5200,3304],[-5194,3230],[-5140,3303],[-5127,3237]]){
  assert.ok(data.inside(x,z),'shop floors below the tower at '+[x,z])
}

const paths=data.modern.paths
for(const [x,z] of [[-5026.5,2526.5],[-5260.5,3273.5]]){
  assert.ok(paths.some(({from:[a,b],open,close,social})=>
    social&&open<=21&&close>21&&Math.hypot(a-x,b-z)<13),'evening pedestrians near '+[x,z])
}
for(const {from,to} of paths)walk([from,to])

const levels=[2,1,0,-1,-2],uniforms={}
for(const level of levels){
  const group=new Group()
  const sites=[[-5012.75,2465],[-4931,2436],[-5028,2331],[-4893,2404],
    [-5274,3236],[-5214,3284],[-5127,3237]]
  const tiles=new Set(sites.map(([x,z])=>data.tile(x,z).id))
  for(const id of tiles)drawModern(group,data,{id},level,uniforms)
  const solids=group.children.filter(mesh=>!mesh.material.transparent)
  for(const ray of level<0?[cafe]:[cafe,sign]){
    const hit=ray.intersectObjects(solids,false)[0]
    assert.ok(hit&&hit.distance>ray.far-.6,'missing or obscured frontage at '+[level,ray.ray.origin.x])
  }
  const height=(x,z,above=212)=>{
    const ray=new Raycaster(new Vector3(x,data.land(x,z)+above,z),new Vector3(0,-1,0))
    return ray.intersectObjects(solids,false)[0]?.point.y
  }
  for(const [x,z,lo,hi] of [
    [-5012.75,2465.375,12,14],[-5033,2482,94,101],[-5024.5,2482,23,26],
    [-4987,2440,95,103],[-5017,2321,83,103],[-5018,2361,7,12],
    [-5210,3264,14,17],[-5274,3247,168.9,170.9],[-5274,3236,170.9,172],
    [-5267,3311,97,103],[-5200,3304,97,104],
    [-5194,3230,97,104],[-5140,3303,97,104],[-5127,3237,97,104]
  ]){
    const top=data.ground(x,z),h=top-data.land(x,z)
    assert.ok(h>lo&&h<hi,'height at '+[x,z,h])
    assert.ok(Math.abs(top-height(x,z))<.18,'roof or stale shell at '+[level,x,z])
  }
  // Land on a brace, the gaps between the braces and the separate
  // ribbons of the light sculpture. The openings must stay open.
  if(level>=0)for(const [x,z,lo,hi] of [
    [-5012.5,2496.7,5.25,5.49],[-5011.5,2497.277,2.36,2.87],[-5011.4,2496.7,.36,.66],
    [-5230.4,3263.2,8.1,8.46],[-5230.58,3266.7,8.84,9.6],[-5231.4,3266,.01,.24]
  ]){
    const support=data.ground(x,z),h=support-data.land(x,z)
    assert.ok(h>lo&&h<hi,'sculpture or opening at '+[x,z,h])
    assert.ok(Math.abs(support-height(x,z,11))<.18,'landing on sculpture at '+[level,x,z])
  }
  if(level>=0)for(const [x,z] of [[-5019.45,2523],[-5002,2465],[-5020.5,2410],[-5260,3273],[-5210,3264]]){
    assert.ok(Math.abs(height(x,z,1)-space.height(x,z))<.03,'paving at '+[level,x,z])
  }
  for(const mesh of group.children)mesh.geometry.dispose()
}
console.log('Xi’an Gaoxin shopping street walks and roofs at five distances')
