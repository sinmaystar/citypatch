import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Space} from '../src/engine/space.js'
import {Survey} from '../src/engine/survey/data.js'
import {claimsRamparts,installRamparts} from '../cities/xian/ramparts/layout.js'

const city=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(city('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(city('survey.json')))
data.readVectors(bytes)
// Keep all unclaimed building collisions. Use a known gentle grade so changes
// to the separate terrain filter cannot mask a broken connection.
data.land=(x,z)=>410+3*Math.sin(x/370)+2*Math.cos(z/270)
for(const [key,buildings] of data.walls)data.walls.set(key,buildings.filter(f=>!claimsRamparts(f)))
const wall=installRamparts(data)
const surface=(x,z,limit)=>wall.surface(x,z,limit,data.land(x,z)+.065)
data.surface=surface
const world=new Space({
 bounds:{west:-3000,east:3000,north:-2500,south:2500},
 water:()=>0,land:data.land,surface,
 ground:data.ground.bind(data),push:data.push.bind(data),trace:data.trace.bind(data)
})
const foot=[.34,1.77,.45,'pedestrian']
const cycle=[.302,1.82,.47,'ground']
const car=[.96,2.16,.28,'ground']

function travel(path,body,check){
 const [[x,z]]=path,limit=body!==car?Infinity:data.land(x,z)+.28
 const p={x,z,y:surface(x,z,limit)}
 let distance=0
 for(const [u,v] of path.slice(1)){
  const dx=u-p.x,dz=v-p.z,length=Math.hypot(dx,dz),n=Math.ceil(length/.23)
  distance+=length
  for(let i=0;i<n;i++){
   assert.ok(!world.move(p,dx/n,dz/n,...body),'obstruction at '+JSON.stringify(p))
   const y=world.ground(p.x,p.z,p.y+body[2])
   assert.ok(Math.abs(y-p.y)<.21,'disconnected grade at '+JSON.stringify(p))
   p.y=y
   check?.(p.y-data.land(p.x,p.z),p)
  }
  assert.ok(Math.hypot(p.x-u,p.z-v)<.001,'missed '+[u,v])
 }
 return {distance,p}
}

// Independent waypoints on the surveyed parapet, using the outer apron to
// pass the four cardinal gatehouses. Close the circuit back at the bike.
const path=[
 [-166,840.5],[-108,840],[-94,850],[-28,850],[-15,840],
 [810,840],[955,846],[1220,832],[1650,814],[2167,787],
 [2167,54],[2176,44],[2176,-14],[2164,-24],
 [2164,-1100],[2168,-1420],[2168,-1856],
 [700,-1835],[4,-1829],[-8,-1836],[-68,-1836],[-77,-1823],
 [-2059,-1794],[-2051,-1100],[-2051,-38],[-2060,-26],[-2060,36],[-2049,46],
 [-2046,844],[-1700,846],[-780,841],[-166,840.5]
]
const loop=travel(path,cycle,(rise,p)=>assert.ok(rise>10&&rise<14,'off deck at '+JSON.stringify(p)))
assert.ok(loop.distance>13600&&loop.distance<13900)
travel(path.toReversed(),foot,(rise,p)=>assert.ok(rise>10&&rise<14,'off deck at '+JSON.stringify(p)))

const south=[-1477,-1469,-1357,-1350,-1069,-790,-777,-137.5,8,579,589,1430,1442,1451,1775]
const north=[-1351,-1343,-107.6,21.9,1185,1617.5,1772]
const west=[-1152,-1140,-1131,-1118,-72.5,74]
const east=[-1181,-1168,-556,-511,-62.8,82.8]
function under(rise,p){assert.ok(rise<.2,'teleported above street at '+JSON.stringify(p))}
for(const x of south)travel([[x,788],[x,870]],car,under)
for(const x of north)travel([[x,-1790],[x,-1870]],car,under)
for(const z of west)travel([[-2030,z],[-2080,z]],car,under)
for(const z of east)travel([[2150,z],[2190,z]],car,under)
travel([[-63,1032],[-63,969],[-62,910],[-61,821]],foot)
const climb=travel([[-63,1000],[-63,930],[-62,897],[-97,897],[-97,842]],foot)
assert.ok(climb.p.y-data.land(-97,842)>11)
const descent=travel([[-25,842],[-25,890],[-62,890]],foot)
assert.ok(descent.p.y-data.land(-62,890)<.2)
for(const [x,z] of [[8,840],[-166,841]]){
 const base=data.land(x,z),down={x:0,y:-1,z:0}
 assert.ok(world.trace({x,y:base+15,z},down,6,false)<4,'camera passed through deck')
}
const arch=data.land(-63,971)
assert.ok(data.soffit(-63,971,arch)>arch+4,'low arch')
assert.ok(world.move({x:-167,z:848,y:surface(-167,841)},0,0,...cycle),'no parapet at deck height')
assert.ok(world.move({x:-167,z:848,y:data.land(-167,847)},0,0,...foot),'no wall at street height')
assert.ok(!world.move({x:-166,z:840.5,y:surface(-166,840.5)},0,0,...cycle))
console.log('Xi’an City Wall',Math.round(loop.distance),'m cycle loop,',south.length+north.length+east.length+west.length,'road crossings, south bridge and climb')
