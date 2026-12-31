import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Triangle,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {street,terrace,levels,basement} from '../cities/xian/joy/decks.js'
import {claimsJoy} from '../cities/xian/joy/footprint.js'
import {at} from '../cities/xian/mall/shape.js'
import {kite} from '../cities/xian/joy/lantern.js'
import {drawJoy,gallery} from '../cities/xian/joy/view.js'
import {plan} from '../cities/xian/render/plan.js'

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(map)
const {data}=scene
const {site,paths}=data.joy
const {abs,hypot,ceil}=Math
const close=(n,target,tolerance=.02)=>assert.ok(abs(n-target)<tolerance,n+' ≠ '+target)
const inside=(x,y,z)=>space.map.enclosed({x,y,z})

assert.equal(data.buildings.filter(claimsJoy).length,8)
const points=[[1356.5,4834.5],[1408.4,4776.1],[1399.694,4666.659]]
for(const [i,[x,z]] of points.entries()){
  const f=site.doors.find(d=>d.door===i+1)
  close(hypot(f.x-x,f.z-z),0,.135)
}
let area=0
kite((a,b,c)=>area+=new Triangle(...[a,b,c].map(p=>new Vector3(...p))).getArea())
close(area,500,.5)
const entry=site.doors.find(d=>d.door===1)
for(const v of [2,4,6,8,10,11.58]){
  const [x,z]=at(entry,0,v)
  const soffit=street+3.82+(v-1.94)*(11.8-3.82)/(11.71-1.94)
  close(data.soffit(x,z,street),soffit,.154)
  const top=street+19.4-Math.max(0,v-2.284)*(19.4-11.8)/(11.71-2.284)
  close(data.ground(x,z),top,.08)
}
assert(inside(1282,basement,4753))
assert(inside(1387,terrace,4685))
assert(!inside(1372,terrace+1,4663))

let distance=0,steps=0
function walk(y,route){
  const p=new Vector3(route[0][0],y,route[0][1])
  close(space.ground(p.x,p.z,p.y+.218),p.y,.06)
  for(const [x,z] of route.slice(1)){
    const length=hypot(x-p.x,z-p.z)
    const n=ceil(length/.11),dx=(x-p.x)/n,dz=(z-p.z)/n
    for(let j=0;j<n;j++){
      if(space.move(p,dx,dz,.366,1.812,.218,'pedestrian'))assert.fail('Blocked at '+p.toArray())
      const next=space.ground(p.x,p.z,p.y+.218)
      if(abs(next-p.y)>.218)assert.fail('Discontinuity at '+p.toArray()+' to '+next)
      const soffit=data.soffit(p.x,p.z,next)
      if(soffit!=null&&soffit-next<1.812)assert.fail('Low ceiling at '+p.toArray())
      p.y=next
      steps++
    }
    distance+=length
    close(hypot(p.x-x,p.z-z),0)
  }
  return p.y
}
function roundTrip(y,route,target=y){
  const top=walk(y,route)
  close(top,target)
  close(walk(top,route.toReversed()),y)
}

for(const f of site.doors){
  const [x,z]=at(f,0,f.depth+.34)
  roundTrip(space.height(x,z),[[x,z],at(f,0,-4.81)],street)
}
roundTrip(street,[[1243,4776],[1262,4776],[1262,4754],[1281,4754],[1288,4770],[1343,4774.7],[1345,4774.7]],basement)
roundTrip(street,[[1405,4776],[1388,4776],[1388,4697],[1382,4695],[1382,4687],[1387.75,4685.82]])
roundTrip(street,[[1399.687,4666.687],[1393.2,4673],[1391,4685.82],[1387.75,4685.82],
  [1382,4686],[1382,4693],[1361,4693],[1361,4689.06]])
roundTrip(street,[[1356.56,4834.5],[1340.4,4808.1],[1336,4783.47],[1386.26,4783.47],[1388,4698.32]])
for(let i=1;i<=3;i++){
  roundTrip(levels[i],[[1361,4689.06],[1383,4689.06],[1383,4693.18],[1361,4693.18],[1361,4689.06]],levels[i+1])
}
roundTrip(terrace,[[1387.75,4685.82],[1387.75,4687.1],[1398.74,4687.1],[1403,4682],[1390,4663.6],[1371.72,4663.6],[1371.72,4661.39]])
roundTrip(terrace,[[1376,4696],[1375,4702],[1367,4703],[1367,4730],[1394.64,4730],[1394.64,4696]])
console.log('Joy City, doors to amphitheatre, escalators, lift and viewing terraces',distance.toFixed(1),'m',steps,'moves')

for(const path of paths){
  const {from,to}=path
  for(let j=0;j<=100;j++){
    const [x,z]=from.map((a,k)=>a+(to[k]-a)*j/100)
    const y=path.height?.(x,z)??path.y,p=new Vector3(x,y,z)
    close(space.ground(x,z,y+.22),y,.048)
    if(space.move(p,0,0,.37,1.77,.41,'pedestrian'))assert.fail('Blocked shopper at '+[x,y,z])
  }
}
console.log(paths.length,'continuous visitor paths')

for(const p of [{x:1281,y:423,z:4754},{x:1376,y:444,z:4687}]){
  const guests=[]
  data.joy.vendors(guests,p,2)
  assert.equal(guests.length,0)
  data.joy.vendors(guests,p,17)
  assert(guests.length>4)
  for(const {x,y,z,seatHeight,yaw} of guests){
    close(data.ground(x,z,y+1.11),y+seatHeight)
    close(data.ground(x+Math.sin(yaw)*.458,z-Math.cos(yaw)*.458,y+1.11),y)
  }
}
for(const {x,y,z,h} of site.services)close(data.ground(x,z),y+h)


const tile=data.tile(1324,4776)
const city=Object.create(data)
city.anchors=new Set([tile.id])
for(const mobile of [true,false]){
  const stream=(x,y,z,loaded=false)=>plan(city,loaded?new Map([['joy',{level:2}]]):new Map(),{x,y,z},mobile)
  assert.equal(stream(1354,street,4836).wanted.get('joy'),2)
  assert(!stream(1520,street,4776).wanted.has('joy'))
  assert(stream(1520,street,4776,true).wanted.has('joy'))
  assert(!stream(1343,670,4776,true).wanted.has('joy'))
}
const shell=new Group()
function check(root){
  let triangles=0
  for(const mesh of root.children){
    if(!mesh.geometry)continue
    for(const attr of Object.values(mesh.geometry.attributes))assert(attr.array.every(Number.isFinite),attr.name)
    triangles+=mesh.geometry.index.count/3
  }
  assert(triangles>0)
  return triangles
}
let previous=0
for(const level of [-2,0,1,2]){
  shell.clear()
  for(const _ of drawJoy(shell,data,tile,level,{})){}
  const count=check(shell)
  assert(count>previous)
  previous=count
}
const shops=new Group()
for(const _ of gallery(shops,data,{})){}
console.log('Joy City near triangles',previous,'shell',check(shops),'interior')
