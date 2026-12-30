import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import description from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}
import {pedestrians} from '../cities/xian/life/flow.js'
import {apronShadow} from '../cities/xian/tang/apron.js'
import {nozzles} from '../cities/xian/tang/sprays.js'
import {pressure} from '../cities/xian/tang/programme.js'
import {drawTang} from '../cities/xian/tang/view.js'

const bytes=gunzipSync(readFileSync('cities/xian/survey.bin.gz'))
const scene=layoutSurface(bytes,description)
const space=scene.createSpace(plan)
const {data}=scene
const north=1512.375
for(const h of [12,16,19,21]){
  assert.equal(pressure(h-1/60),0)
  assert.ok(pressure(h)>0)
  assert.ok(pressure(h+.1)>pressure(h+.1,1))
  assert.ok(pressure(h+9.9/60)>0)
  assert.equal(pressure(h+10/60),0)
  assert.equal(pressure(h+20/60),0)
}
assert.equal(pressure(19.75),0)

function walk(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.198)
  const p={x,z,y:space.height(x,z)}
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n
    assert.equal(space.move(p,a-p.x,b-p.z,.391,1.79,.2),false,'blocked at '+[a,b])
    const y=space.height(a,b)
    assert.ok(Math.abs(y-p.y)<.2,'step at '+[a,b,y-p.y])
    assert.ok(y>data.water(a,b)+.08,'water over walk at '+[a,b])
    assert.ok(y>data.grade(a,b)-.32,'sunken pavement at '+[a,b])
    p.y=y
  }
}

function circuit(){
  const stop=plan.stops.find(s=>s.id==='dayan-square')
  walk(stop.x,stop.z,north,4133.82)
  walk(north,4093,north,4133.82)
  walk(1483.5,4130,1541.375,4130)
  for(const x of [1483.5,1541.375])walk(x,4130,x,4391.25)
  walk(1451,4391.25,1574,4391.25)
  for(const x of [1457.625,1567.125])walk(x,4391.25,x,4430)
  walk(1457.625,4430,1567.125,4430)
  // Way 1416057263 is the 3.6 m granite relief at the end of the square.
  walk(north,4417,north,4442.75)
  walk(1456.6,4442.75,1568.2,4442.75)
  for(const x of [1461,north,1561]){
    const p={x,z:4442.96,y:space.height(x,4442.96)}
    assert.ok(space.move(p,0,.28,.391,1.79,.2),'Granite relief missing at '+x)
    assert.ok(p.z<4443.26)
  }
  walk(north-35,4426.125,north+35,4426.125)
  for(let i=1;i<9;i++){
    const z=4134.375+i*28.25-.818
    walk(1483.5,z,1541.375,z)
  }
}
circuit()

// A street, a cross passage through the front shops, then the narrow
// inner court. Check both banks and the two ends of each block.
for(const side of [-1,1]){
  const x=u=>side<0?u:2*north-u
  for(const z of [4150,4178.25,4206.5]){
    const a=x(1463.75),b=x(1478)
    walk(a,z-7.125,b,z-7.125)
    walk(b,z-7.125,b,z+7.125)
    walk(b,z+7.125,a,z+7.125)
    walk(a,z+7.125,a,z-7.125)
  }
  for(const [a,z,b] of [[4154,4174.125,4191],[4335,4351.625,4371]]){
    walk(x(1414),z,x(1397.83),z)
    walk(x(1397.83),a,x(1397.83),b)
    const point={x:x(1404.37),z,y:space.height(x(1404.37),z)}
    assert.ok(data.tang.indoors(point))
    assert.ok(data.soffit(point.x,z,point.y)>point.y+3.48)
    assert.ok(!data.tang.indoors({...point,x:x(1397.83)}))
    assert.ok(data.inside(x(1384),z),'rear wing')
  }
}

for(const z of [4143,4197,4335]){
  const p={x:1485.965,z,y:space.height(1485.965,z)}
  assert.ok(space.move(p,.32,0,.39,1.8,.2),'pool edge at '+z)
  assert.equal(space.impact({x:north,y:data.water(north,z),z}).kind,'water')
}
// Keep the outer stream of visitors clear of the sound towers and
// the inner one clear of the lamp plinths on both sides of the pool.
for(const {from,to} of data.tang.paths){
  const [x,z]=from
  if(x>1368&&x<1656&&z>4124&&z<4429)walk(...from,...to)
}

const audience=pedestrians(data,true)
const apron={x:1540.87,z:4130.57,y:space.height(1540.87,4130.57)}
audience.update(1,apron,21.12,0)
const watchers=()=>data.life.walkers.filter(a=>a.route.deck?.spectator)
assert.ok(watchers().some(a=>a.role==='visitor'),'ordinary visitors can stop at the fountain')
for(const a of watchers()){
  assert.ok(a.y>data.water(a.x,a.z)+.08,'dry spectator')
  if(a.z<4134.375)assert.ok(Math.cos(a.yaw)<-.6,'looking south')
  else assert.ok((north-a.x)*Math.sin(a.yaw)>0,'looking in from the bank')
}
audience.update(2,apron,23.8,0)
assert.equal(watchers().length,0,'evening viewing rows disperse')

// Visitors gather for both daytime and evening shows. The central
// sightline stays clear and people hold a place to film the performance.
function watching(hour){
  data.life.walkers.length=0
  const group=pedestrians(data,true)
  group.update(1,apron,hour,0)
  for(let i=1;i<=8;i++)group.update(1+i*.2,apron,hour,0)
  const front=watchers().filter(a=>a.z<4134.375)
  assert.ok(front.every(a=>Math.abs(a.x-north)>2.1))
  return front
}
for(const start of [12,16,19,21]){
  const viewers=watching(start+.05)
  assert.ok(viewers.length>=19,'empty viewing area during '+start+' h show')
  assert.ok(viewers.some(a=>a.photo),'no one filming at '+start)
  assert.ok(watching(start+.63).length<viewers.length/2,'no break after '+start)
}

for(const dir of [-1,1]){
  const x=north+dir*23.45,z=4131.25
  const figure={x,y:space.height(x,z),z}
  const shadows=[]
  const collect=(...args)=>shadows.push(args)
  apronShadow(figure,{width:1},1,1,collect)
  apronShadow({...figure,z:4138},{width:1},1,1,collect)
  assert.equal(shadows.length,1)
  const [[u,y,v,angle,w,d,slope,alpha]]=shadows
  assert.ok(dir*(u-x)>0&&v<z,'shadow must point away from the nearest light')
  assert.ok(alpha>0&&alpha<1&&d>w)
  for(const end of [-1,1]){
    const floor=space.height(u+end*d*Math.sin(angle),v+end*d*Math.cos(angle))
    assert.ok(Math.abs(y+end*d*slope-floor)<.015,'shadow misses the paving')
  }
}

const passage={x:north,z:4426.125,y:space.height(north,4426.125)}
assert.ok(data.tang.indoors(passage))
assert.ok(!data.tang.indoors({...passage,z:4422}))
const basins=[...data.tang.tiles.values()].flat().filter(p=>p.kind==='springs')
let countPipes=0
for(const basin of basins){
  nozzles(basin,(x,z,h,dx,dz)=>{
    countPipes++
    assert.ok(h>0&&h<35)
    for(const t of [0,.5,1]){
      const water=space.map.water(basin.x+x+t*dx,basin.z+z+t*dz)
      assert.equal(water,basin.y,'jets must land in their source pool')
    }
  })
}

const samples=[]
for(let i=0;i<9;i++){
  const z=4146+i*28.25
  const y=space.map.water(north,z)
  assert.ok(Math.abs(y-data.grade(north,z))<.39,'shallow fountain')
  if(i)assert.ok(y>samples.at(-1)[2]+.18,'water rises towards the pagoda')
  for(const x of [1487.6,1508,1535.73]){
    assert.ok(Math.abs(space.map.water(x,z+6)-y)<.001,'a level pool')
    assert.ok(y-space.height(x,z)>.105&&y-space.height(x,z)<.56,'shallow basin depth')
  }
  samples.push([north,z,y])
}
for(const x of [1465,1511,1562])samples.push([x,4405,space.map.water(x,4405)])
for(const [x,z] of [[1500,4104],[1512,4443],[1475,4200],[1565,4326],[1511,4570]]){
  assert.equal(space.map.water(x,z),data.shore.height(x,z))
}

for(const level of [-2,0,1,2]){
  const group=new Group(),u={sgHour:{value:19.75},sgRain:{value:0},sgNight:{value:1}}
  for(const id of data.tang.tiles.keys()){
    const tile=data.blocks.get(id)
    if(tile.z<4096||tile.z>4352||tile.x<1280||tile.x>1536)continue
    drawTang(group,data,tile,level,u)
  }
  let count=0,jets=0,lights=0
  for(const mesh of group.children){
    const g=mesh.geometry
    if(g.isInstancedBufferGeometry){
      u.sgHour.value=19.75
      mesh.onBeforeRender()
      assert.equal(g.instanceCount,0)
      u.sgHour.value=21.12
      mesh.onBeforeRender()
      const evening=g.instanceCount
      u.sgNight.value=0
      u.sgHour.value=12.12
      mesh.onBeforeRender()
      assert.ok(g.instanceCount===0||g.instanceCount===evening)
      lights+=evening-g.instanceCount
      jets+=g.instanceCount
      u.sgNight.value=1
      assert.ok(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius>42)
    }else g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius))
    count+=g.index.count/3
  }
  const probes=[[1463.75,4150],[1561,4178.25],[1483.5,4140.28],[1541.375,4251],[1512,4161.69],[1511,4391],[1457.62,4411]]
  for(const [x,z,y] of [...samples,...probes.map(([x,z])=>[x,z,space.height(x,z)])]){
    const ray=new Raycaster(new Vector3(x,y+.089,z),new Vector3(0,-1,0),0,.13)
    const hit=ray.intersectObjects(group.children)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.034,'visible water or stone at '+[x,z,level])
  }
  for(const side of [-1,1]){
    const x=u=>side<0?u:2*north-u
    const z=4137.6875
    const y=space.height(x(1411),z)
    const ray=new Raycaster(new Vector3(x(1411),y+1.71,z),new Vector3(side,0,0),0,4)
    const walls=ray.intersectObjects(group.children)
    assert.ok(walls[0]?.distance>1.74,'preserve the approach outside the shop')
    if(level===2){
      assert.ok(walls[0].object.material.transparent,'outer display glazing')
      assert.ok(walls.some(m=>!m.object.material.transparent&&m.distance>walls[0].distance+.56),
        'recessed display visible through the pane')
    }
    const up=new Raycaster(new Vector3(x(1404.37),y+1.71,4174.125),new Vector3(0,1,0),0,7)
    const entry=up.intersectObjects(group.children)[0]
    assert.ok(entry&&entry.distance>1.8,'ceiling above the court passage')
    const roof=new Raycaster(new Vector3(x(1396),y+28,4141.56),new Vector3(0,-1,0),0,10)
    const ridge=roof.intersectObjects(group.children)[0]
    assert.ok(ridge&&ridge.distance>1,'crown over the corner wing')
  }
  assert.ok(level>0?jets===countPipes:jets>=100&&jets<countPipes)
  assert.equal(lights,61)
  console.log('North square',level,group.children.length,count,jets,lights)
  group.children.forEach(m=>m.geometry.dispose())
  group.clear()
}
circuit()
