import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import description from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}
import {pedestrians} from '../cities/xian/life/flow.js'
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
  walk(north,4093,north,4133.82)
  walk(1483.5,4130,1541.375,4130)
  for(const x of [1483.5,1541.375])walk(x,4130,x,4391.25)
  walk(1451,4391.25,1574,4391.25)
  for(const x of [1457.625,1567.125])walk(x,4391.25,x,4430)
  walk(1457.625,4430,1567.125,4430)
  walk(north,4417,north,4447)
  walk(north-35,4426.125,north+35,4426.125)
  for(let i=1;i<9;i++){
    const z=4134.375+i*28.25-.818
    walk(1483.5,z,1541.375,z)
  }
}
circuit()

for(const z of [4143,4197,4335]){
  const p={x:1485.965,z,y:space.height(1485.965,z)}
  assert.ok(space.move(p,.32,0,.39,1.8,.2),'pool edge at '+z)
  assert.equal(space.impact({x:north,y:data.water(north,z),z}).kind,'water')
}
// Keep the outer stream of visitors clear of the sound towers and
// the inner one clear of the lamp plinths on both sides of the pool.
for(const {from,to} of data.tang.paths){
  const [x,z]=from
  if(x>1446&&x<1578&&z>4124&&z<4429)walk(...from,...to)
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
  const probes=[[1483.5,4140.28],[1541.375,4251],[1512,4161.69],[1511,4391],[1457.62,4411]]
  for(const [x,z,y] of [...samples,...probes.map(([x,z])=>[x,z,space.height(x,z)])]){
    const ray=new Raycaster(new Vector3(x,y+.089,z),new Vector3(0,-1,0),0,.13)
    const hit=ray.intersectObjects(group.children)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.034,'visible water or stone at '+[x,z,level])
  }
  assert.ok(level>0?jets===countPipes:jets>=100&&jets<countPipes)
  assert.equal(lights,61)
  console.log('North square',level,group.children.length,count,jets,lights)
  group.children.forEach(m=>m.geometry.dispose())
  group.clear()
}
circuit()
