import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import description from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}
import {pedestrians} from '../cities/xian/life/flow.js'
import {routes} from '../cities/xian/life/footpaths.js'
import {drawTang} from '../cities/xian/tang/view.js'

const bytes=gunzipSync(readFileSync('cities/xian/survey.bin.gz'))
const scene=layoutSurface(bytes,description)
const space=scene.createSpace(plan)
const {data}=scene,district=data.tang

function walk(x,z,u,v,radius=.38){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.236)
  const actor={x,z,y:space.height(x,z)}
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n
    assert.equal(space.move(actor,a-actor.x,b-actor.z,radius,1.78,.2),false,'blocked at '+[a,b])
    const y=space.height(a,b)
    assert.ok(Math.abs(y-actor.y)<.2,'step at '+[a,b,y-actor.y])
    assert.ok(y>data.water(a,b)+.08,'water over walk at '+[a,b])
    actor.y=y
  }
}

// Keep the service roads, both pedestrian aisles, the pomegranate stall,
// the stage and all four public entrances connected across vector tiles.
walk(1499,4902,1499,6139.81)
walk(1521.5,6139.81,1521.5,4902)
walk(1486.875,5327,1486.875,5968,1.12)
walk(1533.5,5968,1533.5,5327,1.12)
walk(1479.8,4957,1499,4957)
// Walk round the vendor, through the museum and back to the boulevard.
function visit(){
  walk(1479.8,4957,1479.8,4966)
  walk(1479.8,4966,1465,4966)
  walk(1465,4966,1465,4956.48)
  walk(1465,4956.48,1473.5,4956.48)
  walk(1473.5,4956.48,1473.5,4954.9)
  walk(1473.5,4954.9,1499,4954.9)
}
visit()
for(const [x,z,inside] of [[1464,4958,true],[1471,4966,true],[1473.5,4966,false]]){
  const p={x,z,y:space.height(x,z)}
  assert.equal(district.indoors(p),inside,'rain cover at '+[x,z])
}
for(const [x,z] of [[1469.96,4961.24],[1468.14,4961.24],[1471.43,4963.62]]){
  assert.ok(data.push({x,z},data.grade(x,z)+.15,.39,1.86,.17),'glass, display or pillar at '+[x,z])
}
walk(1510.75,4994,1510.75,5008)
for(const s of [-1,1]){
  const lane=1510.75+2.24*s
  walk(lane,4999.7,lane,5005)
  const x=1510.75+s*4.88,z=5006.3-3.824
  assert.ok(data.push({x,z},space.height(x,z),.39,1.86,.17),'stage balustrade')
}
walk(1483,5003.4,1464.5,5003.4)
walk(1483,5044,1466.4,5044)
walk(1482,5085,1465,5085)
walk(1538,5792,1545.9,5792)
walk(1540,5835,1554.6,5835)
walk(1470,5358.94,1550,5358.94)
for(const x of [1480.06,1540.23])walk(x,5327.14,x,5389.74)
for(const x of [1479.46,1540.34])walk(x,5472.18,x,5531.82)
walk(1469.4,5502.25,1549.4,5502.25)
walk(1449,5430.5,1502,5430.5)
walk(1518,5430.5,1571,5430.5)
walk(1510.19,5344,1510.19,5404)
walk(1510.19,5775,1510.19,5803)
walk(1467.81,6037,1467.81,6115)
walk(1510.19,6096,1510.19,6141)
assert.ok(data.inside(1510,5430),'Zhenguan plinth')
assert.ok(data.inside(1510,5889),'culture column')
assert.ok(data.inside(1510,6080),'Kaiyuan group')
assert.ok(district.reserve(1510,5119),'suppress wild trees in basins')
assert.ok(!district.reserve(1511,4570),'pagoda precinct belongs to the temple')
assert.equal(district.surface(1511,4570,Infinity,400),400)
assert.ok(data.soffit(1476,5502.25,space.height(1476,5502.25))>space.height(1476,5502.25)+5)
assert.ok(Math.abs(space.height(1510.75,5005)-space.height(1510.75,4999.9)-.56)<.01)

for(const path of district.paths){
  const {from:[x,z],to:[u,v],y}=path
  if(Math.hypot(u-x,v-z)<6){
    const candidates=routes(data,{x,z,y},9,(path.open+path.close)/2,9)
    assert.ok(candidates.some(a=>a.route.deck===path),'no crowd slot on short route at '+[x,z])
  }
  for(let i=0;i<=12;i++){
    const a=x+(u-x)*i/12,b=z+(v-z)*i/12,floor=data.surface(a,b,y+.19)
    assert.ok(Math.abs(y-floor)<.17,'crowd floor at '+[a,b])
    assert.ok(!data.push({x:a,z:b},floor,.39,1.86,.17),'crowd obstruction at '+[a,b])
  }
}

// A customer turns towards the east-facing counter without occupying
// the interaction point. The vendor and customer paths share the hours.
const cart=data.life.stalls.find(s=>s.id==='qujiang')
function customers(hour,rain){
  const p={x:1479.8,z:4957,y:space.height(1479.8,4957)}
  pedestrians(data,true).update(1,p,hour,rain)
  return data.life.walkers.filter(a=>{
    if(a.counterYaw==null||Math.hypot(a.x-cart.x,a.z-cart.z)>4.5)return false
    assert.ok(!data.life.reserve(a.x,a.z),'stall and player remain clear')
    const dx=cart.x-a.x,dz=cart.z-a.z
    assert.ok(dx*Math.sin(a.yaw)-dz*Math.cos(a.yaw)>.97*Math.hypot(dx,dz),'customer facing')
    return true
  }).length
}
assert.equal(customers(cart.start-.5,0),0)
assert.ok(customers(13,0)>0)
assert.ok(customers(20,1)>0)
assert.equal(customers(cart.end%24+.5,0),0)

const probes=[[1464,4966],[1465,4961.24],[1467.81,4956.48],[1471.44,4966],[1499,4935],[1510.75,5000.52],[1510.75,5001.24],[1510.75,5006.1],
  [1468,5044],[1467,5085],[1544,5792],[1520,5098],[1499,5120.25],[1510.19,5376.03],[1455,5430.5],[1476,5502.25],
  [1510,5784],[1520,5889],[1467.81,6092],[1503,6133]]
function checkDraw(level){
  const group=new Group(),u={}
  for(const id of district.tiles.keys()){
    const tile=data.blocks.get(id)
    assert.ok(tile,'anchor in survey')
    drawTang(group,data,tile,level,u)
  }
  let count=0
  for(const m of group.children){
    const g=m.geometry
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius))
    count+=g.index.count/3
  }
  if(level>=0)for(const [x,z] of probes){
    const y=space.height(x,z)
    const ray=new Raycaster(new Vector3(x,y+.36,z),new Vector3(0,-1,0),0,.42)
    const hit=ray.intersectObjects(group.children)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.035,'drawn floor at '+[x,z,level,hit?.point.y,y])
  }
  const eye=(x,y,z,dx,dy,dz,max)=>{
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,max)
    return ray.intersectObjects(group.children)[0]
  }
  if(level>=0){
    const y=data.grade(1510.1875,5719.25)+.135
    const crown=eye(1511.61,y+8.5,5710.9,0,-1,0,1.5)
    assert.ok(crown&&crown.distance>.79&&crown.distance<.99,'arch above the envoy relief')
    const h=space.height(1470.64,4966)+1.62
    assert.ok(!eye(1470.64,h,4966,-1,0,0,4),'open sightline through the museum doors')
    const pane=eye(1470.64,h,4960.27,-1,0,0,.89)
    assert.ok(pane&&pane.distance>.58,'display window in front of the exhibit')
    if(level===2)assert.ok(pane.object.material.transparent,'view into the display')
  }
  group.children.forEach(m=>m.geometry.dispose())
  group.clear()
  return count
}

const far=checkDraw(-2),mid=checkDraw(0),near=checkDraw(1),close=checkDraw(2)
assert.ok(far<mid&&mid<near&&near<close)
visit()
walk(1510.75,5006,1510.75,4998)
console.log('Tang district',district.tiles.size,'tiles, triangles by detail',[far,mid,near,close])
