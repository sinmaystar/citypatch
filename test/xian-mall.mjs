import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {at} from '../cities/xian/mall/shape.js'
import {drawMall} from '../cities/xian/mall/view.js'
import {Survey} from '../src/engine/survey/data.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {Space} from '../src/engine/space.js'
import {plain} from '../cities/xian/geo/grade.js'
import {bridges,bridgeLevel} from '../cities/xian/geo/bridges.js'
import {installMetro} from '../cities/xian/metro/layout.js'
import {installLife} from '../cities/xian/life/layout.js'
import {claimsMall,installMall} from '../cities/xian/mall/layout.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
data.grade=data.land=plain(data)
const claimed=data.buildings.filter(claimsMall)
assert.equal(claimed.length,2)
assert.ok(claimed.some(f=>f.name==='赛格国际购物中心'))
for(const [id,list] of data.walls)data.walls.set(id,list.filter(f=>!claimsMall(f)))
bridges(data)
const road=data.roadY.bind(data)
data.roadY=(f,x,z)=>f.profile?bridgeLevel(data,f,x,z):road(f,x,z)
const natural=data.surface.bind(data)
installLife(data)
const mall=installMall(data)
data.land=(x,z)=>mall.land(x,z,data.grade(x,z))
data.surface=(x,z,top=Infinity)=>mall.surface(x,z,top,natural(x,z,top))
installMetro(data)
const space=new Space(surveySurface({},data))

function close(value,target,error=.012){
 assert.ok(Math.abs(value-target)<error,[value,target])
}
function walk(y,route){
 const p={x:route[0][0],y,z:route[0][1]}
 close(space.ground(p.x,p.z,y+.18),y,.09)
 for(const [x,z] of route){
  const dx=x-p.x,dz=z-p.z
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.125))
  for(let i=0;i<n;i++){
   const detail=JSON.stringify({p,x,z})
   assert.ok(!space.move(p,dx/n,dz/n,.38,1.8,.18,'pedestrian'),'blocked '+detail)
   const next=space.ground(p.x,p.z,p.y+.18)
   assert.ok(Math.abs(p.y-next)<.18,'step '+next+' '+detail)
   const overhead=data.soffit(p.x,p.z,next)
   if(overhead!=null)assert.ok(overhead-next>=1.82,'headroom '+detail)
   p.y=next
  }
  close(p.x,x)
  close(p.z,z)
 }
 return p.y
}
function thereAndBack(y,route,target){
 const end=walk(y,route)
 close(end,target,.09)
 close(walk(end,route.toReversed()),y,.09)
}

const bridge=423.5686,lobby=417.94
thereAndBack(space.height(-41.5,4047.875),[[-41.5,4047.875],[-25.5,4031],[5,3999],[8,3997]],bridge)
thereAndBack(bridge,[[8,3997],[8,3981.3],[32,3981.3],[32,3978],[8,3978],[8,3981.3],[32,3981.3],[32,3997],[7.92,3997]],408.5)

for(const [x,z,u,v] of [[53,4042,53,3999],[22,4042,22,3999],[108,4042,108,3999],
 [148,4041,148,4002],[-38,3985,8,3985],[-53,3920,-32,3920]]){
 thereAndBack(space.height(x,z,lobby),[[x,z],[u,v]],lobby)
}
thereAndBack(space.height(-29,4034.6,lobby),[[-29,4034.6],[-25.5,4031],[5,3999]],lobby)
for(const z of [3985,3987.66]){
 thereAndBack(lobby,[[72,z],[128,z]],443.09)
}
const stairs=[[140,3995.04]]
for(let i=0;i<8;i++){
 const z=i%2?3996.96:3995.04
 stairs.push([i%2?156:140,z],[i%2?140:156,z])
}
thereAndBack(lobby,stairs,458.14)
thereAndBack(447.97,[[62,3967],[62,4001]],447.97)
thereAndBack(408.5,[[33,3992],[38.6,3992],[38.6,3972],[61.7,3972],[61.7,3992],[33,3992]],408.5)
thereAndBack(lobby,[[32,4001],[36.5,4001],[36.5,4026]],lobby)
const gate=data.metro.gates.find(g=>g.name==='小寨'&&g.ref==='D')
close(gate.y,417.368)
walk(gate.y,[[gate.x,gate.z],[-38,4019]])

// The glass barriers stop walking but leave the view over the courts.
const eye={x:53,y:lobby+1.56,z:3997}
const north={x:0,y:0,z:-1}
assert.ok(space.trace(eye,north,16)>15)
assert.ok(space.trace({...eye,y:lobby+.9},north,16)<1.1)
const p={x:53,y:lobby,z:3996.46}
assert.ok(space.move(p,0,-.17,.38,1.8,.18))
assert.ok(p.z>3996.4)
assert.ok(space.move({x:33.85,y:lobby,z:4021.62},0,0,.38,1.8,.18))
assert.ok(space.move({x:36.5,y:lobby,z:4028.19},0,.3,.38,1.8,.18))
close(space.trace(eye,{x:0,y:1,z:0},20),bridge-.52-eye.y)
close(space.trace({...eye,z:3989},{x:0,y:-1,z:0},20),eye.y-408.5)
const shopEye=new Vector3(36.5,lobby+1.57,4012)
const roofRay=space.cameraClearance(shopEye,new Vector3(0,1,0),5)
assert.ok(roofRay>.8&&roofRay<1.44)
const streetEye=new Vector3(53,lobby+1.57,4038)
close(space.cameraClearance(streetEye,new Vector3(0,1,0),8),3.74-.18-1.57-.18)
assert.ok(mall.reserve(53,4039)&&mall.reserve(61,3956))
assert.ok(!mall.reserve(-95,4056))
for(const [x,z] of [[-38,4036],[50,4043],[106,3930],[166,4060]]){
 close(space.land(x,z),data.grade(x,z))
}
const [id,site]=mall.tiles.entries().next().value
for(const {y} of site.floors.slice(0,9)){
 thereAndBack(y,[[71.5,3967],[71.5,3973.9],[69.5,3973.9]],y)
 const p={x:69.5,y:y+1.56,z:3973.9}
 const door=space.trace(p,{x:-1,y:0,z:0},4)
 assert.ok(door>1.21&&door<1.6,'observation lift at '+y)
}
// Check the aisle between the showcases in every bay, including the
// narrow returns at the ends of the two shopping wings.
for(const shop of site.shops){
 const {f,d}=shop
 for(let v=.51;v> -d+1;v-=.43){
  const [x,z]=at(shop,0,v)
  const p={x,z,y:f.y}
  assert.ok(!data.push(p,f.y,.38,1.8,.18),'aisle '+JSON.stringify({x,z,y:f.y,v}))
  close(data.ground(x,z,f.y+.18),f.y)
 }
}

// Compare the visible deck to the walkable one. Sampling the actual mesh
// catches mis-triangulated atria, false ceilings and changes to the datum.
function scene(level){
 const root=new Group()
 drawMall(root,data,{id},level,{})
 root.updateMatrixWorld()
 let triangles=0
 for(const {geometry:g} of root.children){
  const buffer=g.getAttribute('position').data.array
  assert.ok(buffer.every(Number.isFinite))
  triangles+=g.index.count/3
 }
 return {root,triangles}
}
const {root,triangles}=scene(2)
const far=scene(-2)
assert.ok(far.triangles>0&&far.triangles<triangles*.1)
const ray=new Raycaster()
function heightAt(root,x,y,z){
 ray.set(new Vector3(x,y,z),new Vector3(0,-1,0))
 const hit=ray.intersectObjects(root.children)[0]
 assert.ok(hit,'missing surface at '+[x,y,z])
 return hit.point.y
}
for(const [x,y,z] of [[53,lobby,4001],[8,408.5,3997],[8,413.15,3997],[32,bridge,3997],
 [62,447.97,3982],[111,443.09,3968],[36,458.14,3998],[-25.5,bridge,4031]]){
 close(heightAt(root,x,y+1.43,z),y,.036)
}
for(const y of [lobby,(lobby+443.09)/2,443.09]){
 const x=y===lobby?76.75:y===443.09?124.1:100.5
 close(heightAt(root,x,y+1.43,3985),y,.116)
}
close(heightAt(root,53,442,3993),408.5)
close(heightAt(far.root,-16,520,4005),485.34)

// The west curtain wall crosses the podium roof without a gap or
// coincident panels that fight for depth when the camera moves.
for(const y of [site.roof-.38,site.roof+.41,site.roof+1.34]){
 const line=new Raycaster(new Vector3(-36,y,3999.46),new Vector3(1,0,0),0,5)
 for(const model of [root,far.root]){
  const hits=line.intersectObjects(model.children)
  assert.ok(hits.length&&hits.every((hit,i)=>!i||hit.distance-hits[i-1].distance>.001),'west glass at '+y)
 }
}

// A walkable doorway should not have cladding, a screen or a sign
// covering the opening. Check the separate footbridge entrance too.
for(const door of site.doors){
 const [x,z]=at(door,0,door.depth)
 const facing=new Vector3(Math.sin(door.angle),0,-Math.cos(door.angle))
 for(const y of door.link?[lobby,bridge]:[lobby]){
  const line=new Raycaster(new Vector3(x,y+1.56,z),facing,0,door.depth+.3)
  assert.equal(line.intersectObjects(root.children).length,0,'blocked entrance at '+[x,y,z])
 }
}

// From the railing the water catches the light without closing the view
// to the far side. At the bottom the waterline must sit below the lip.
const acrossWater=new Raycaster(new Vector3(50,lobby+1.56,3996.7),new Vector3(0,0,-1),0,23)
const falls=acrossWater.intersectObjects(root.children)
assert.ok(falls.length&&falls.every(hit=>hit.object.material.transparent))
assert.ok(heightAt(root,50,410,3984.4)<heightAt(root,50,410,3987.27))

// A sideways view under the seventh-floor bridge has both a support
// and an open bay. The deck directly above the gap still carries people.
function across(z){
 const ray=new Raycaster(new Vector3(59.3,447.5,z),new Vector3(1,0,0),0,5.4)
 return ray.intersectObjects(root.children).find(hit=>!hit.object.material.transparent)
}
assert.ok(across(3986))
assert.ok(!across(3986.23))
close(heightAt(root,62,449,3986.23),447.97,.01)

// Through the glass, then under the neighbouring roof mullion.
function roofAt(x){
 const ray=new Raycaster(new Vector3(x,455,3980.84),new Vector3(0,1,0),0,4)
 return ray.intersectObjects(root.children)[0]
}
assert.ok(roofAt(45.4).object.material.transparent)
assert.ok(!roofAt(44.67).object.material.transparent)

// The display mesh may omit sales floors hidden by solid slabs. A shop
// window, the first kiosks on each floor, the west escalators and the
// plants below the atrium must hit the same surfaces after trimming.
function visible(camera){
 return [[0,0],[-.38,-.19],[.37,.16]].map(([x,y])=>{
  ray.setFromCamera({x,y},camera)
  return ray.intersectObjects(root.children).find(h=>!h.object.material.transparent)?.distance
 })
}
for(const [from,to] of [
 [[36.5,419.5,4004],[36.5,419.5,4028]],[[53,419.5,3997],[53,414.77,3962.7]],
 [[27.8,410.06,3993.97],[21,416.1,3982]],[[24.6,419.5,3994.6],[21,429,3981]],
 [[71,419.5,3985],[126,444.65,3985]],[[62,449.53,3982],[46,410.06,3989]],
 [[46,410.06,3989],[61,449.53,3982]],[[37.5,410.06,3986.5],[41,410.68,3986.6]],
 [[52.4,419.5,4040.68],[50,410.8,3976]],[[53,419.5,3996.67],[50,412.2,3976]],
 [[-17,419.5,3961.1],[-20.92,419.34,3959]],[[13.55,430.01,3961.1],[10.25,429.68,3958]],
 [[16,449.53,3968],[16,448.77,3964]]
]){
 const camera=new PerspectiveCamera(57,1.6,.09,500)
 camera.position.set(...from)
 camera.lookAt(...to)
 camera.updateMatrixWorld()
 for(const m of root.children)m.geometry.setDrawRange(0,Infinity)
 const full=visible(camera)
 for(const m of root.children)m.onBeforeRender(null,null,camera)
 assert.deepEqual(visible(camera),full)
}
console.log('Xi’an mall · seven street entries, footbridge, basement,',site.shops.length,'bays, express, roof, camera and deck meshes')
