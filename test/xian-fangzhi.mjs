import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawFangzhi} from '../cities/xian/fangzhi/view.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(plan)
const {data}=scene
const local=(u,v)=>[10094.125+.98575*u-.1682*v,-1338.25+.1682*u+.98575*v]

function walk(points,name,r=.37,h=1.81){
  for(const path of [points,[...points].reverse()]){
    const [x,z]=path[0]
    const person={x,y:data.surface(x,z),z}
    for(const [u,v] of path.slice(1)){
      const dx=u-person.x,dz=v-person.z
      const n=Math.ceil(Math.hypot(dx,dz)/.145)
      for(let j=0;j<n;j++){
        const a=person.x+dx/n,b=person.z+dz/n
        const fail=name+' '+JSON.stringify({a,b,y:person.y})
        assert.ok(!space.move(person,dx/n,dz/n,r,h,.2),fail)
        const y=data.surface(a,b,person.y+.21)
        assert.ok(Math.abs(y-person.y)<.21&&Math.hypot(a-person.x,b-person.z)<.01,fail)
        assert.ok((data.soffit(a,b,y)??Infinity)>y+h,fail)
        person.y=y
      }
    }
  }
}

walk([[194,16],[184.5,35],[184.5,50.9],[153,53.325],[-4,53.325]].map(p=>local(...p)),'gallery')
walk([[70.725,-2.4],[70.725,98.55]].map(p=>local(...p)),'side doors')
walk([[0,98.4],[154,98.4],[154,53.325],[151.58,52.2],[151.58,12]].map(p=>local(...p)),'southern alley',.93,2.3)
walk([[158,51],[158,69],[163,76],[163,110],[173,110],[173,68],[157,68]].map(p=>local(...p)),'engine walk')
walk([[125,41],[125,45],[130.85,45],[130.85,50],[136,50],[136,55.5]].map(p=>local(...p)),'loom walk')
walk([[251,340],[243,344],[238,353.9],[203,354],[214.9,354],[214.9,378]].map(p=>local(...p)),'mill gate')
walk([[208,353.59],[199.58,353.59]].map(p=>local(...p)),'mill office steps')
// Keep the tiled apron clear of both bends in the road.
for(const p of [[195.78,-.43],[227.11,52.34],[230.45,66.12]]){
  const [x,z]=local(...p),lane=data.road(x,z,6)
  assert.ok(lane&&lane.d<lane.f.h/2)
  assert.ok(Math.abs(data.surface(x,z)-data.roadY(lane.f,x,z))<.012,'road edge '+p)
}
walk([[10288.625,-1309.625],[10295.75,-1299.75],[10305.5,-1283.5],[10311.5,-1265],
  [10319.5,-1193.75],[10324.125,-1149.625],[10321.875,-1125.375]],'West Street carriageway',1.28,3.52)
// Follow the west verge between the old works and the gate across the street.
walk([local(184.5,50.9),local(215,50.2),[10303.57,-1251],[10310,-1193.75],
  [10312.375,-1171.75],[10313.25,-1163.125],[10314.625,-1149.625],[10313.625,-1136.5],
  [10312.375,-1125.375],[10304.875,-1074.75],[10295.1,-1012],[10294,-1005],
  [10287.88,-965.625],[10287.41,-963],local(251,340)],'West Street')
walk([[10295.1,-1012],[10322.68,-1005.67],[10329,-1005.67]],'west gate crossing')
walk([[10314,-1005.67],[10375.5,-1005.67],[10374.9,-992.7],[10451,-989.3],[10450,-957.4],[10374,-960.7]],'workers courtyard')
walk([[215,50.2],[214.66,84.28],[202.2,84.91],[202.1,76.88]].map(p=>local(...p)),'noodle counter')
for(const p of data.fangzhi.paths){
  walk([p.from,p.to],'pedestrians',.29)
  for(const t of [0,.25,.5,.75,1]){
    const x=p.from[0]+(p.to[0]-p.from[0])*t,z=p.from[1]+(p.to[1]-p.from[1])*t
    assert.ok(Math.abs(p.height(x,z)-data.surface(x,z))<.05,'street contact '+[x,z])
  }
}
for(const [x,z] of [[10282.65,-1289.8],[10322.68,-1005.67]]){
  assert.ok(!data.push({x,z},data.surface(x,z),.7,1.89,.21),'arrival '+[x,z])
}
const [landingX,landingZ]=local(199.58,353.59)
assert.ok(scene.stairs({x:landingX,y:data.surface(landingX,landingZ),z:landingZ}))

for(const [u,v] of [[147.6,42],[147.6,57.4],[23,35],[61.5,47.4],[178,16],[37,105],
  [202.04,75.977],[199.23,78.04],[199.05,80.1],[197.5,47.2],
  [222.17,346.69],[180.38,16],[155.68,37.2],[167.6,82],[126.075,47.4],[132.22,57.26],[9.225,47.4]]){
  const [x,z]=local(u,v)
  assert.ok(data.push({x,z},data.surface(x,z),.35,1.8,.21),'solid '+[u,v])
}
for(const [u,v,indoor] of [[147,53.325,true],[60,41,true],[70.725,86,true],[125,98,false],[191,16,false],
  [202.05,78.08,true],[202.05,84.1,false]]){
  const [x,z]=local(u,v)
  assert.equal(scene.enclosed({x,y:data.surface(x,z),z}),indoor,'enclosure '+[u,v])
}

const shop=local(132.2,54),clerks=[]
const eye={x:shop[0],y:data.surface(...shop),z:shop[1]}
data.districts.vendors(clerks,eye,1)
assert.equal(clerks.length,0)
data.districts.vendors(clerks,eye,12)
assert.ok(clerks.some(p=>Math.hypot(p.x-eye.x,p.z-eye.z)<5))
for(const {x,y,z} of clerks)assert.ok(!data.push({x,z},y,.28,1.8,.21),'staff position')

const [x,z]=local(202.1,77.06),counter=[]
data.districts.vendors(counter,{x,y:data.surface(x,z),z},12)
assert.ok(counter.some(p=>Math.hypot(p.x-x,p.z-z)<3))
for(const {x,y,z} of counter)assert.ok(!data.push({x,z},y,.28,1.8,.21),'counter position')

const uniforms={}
for(const level of [-2,0,1,2]){
  const root=new Group()
  for(const id of data.fangzhi.tiles.keys())drawFangzhi(root,data,{id},level,uniforms)
  const objects=[]
  root.traverseVisible(o=>{
    if(!o.isMesh)return
    o.geometry.computeBoundingSphere()
    assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
    objects.push(o)
  })
  const ray=new Raycaster()
  // The model should leave the same lines of sight as the walkable
  // plan, both on approach and after a switch to the close meshes.
  function doorway(){
    const [x,z]=local(150.9,53.325)
    const y=data.surface(x,z)
    ray.set(new Vector3(x,y+1.56,z),new Vector3(-.98575,0,-.1682).normalize())
    const [hit]=ray.intersectObjects(objects,false)
    assert.ok(!hit||hit.distance>152,'blocked gallery '+[level,hit?.distance])
    const [u,v]=local(70.725,-2.41)
    ray.set(new Vector3(u,data.surface(u,v)+1.56,v),new Vector3(-.1682,0,.98575).normalize())
    const [side]=ray.intersectObjects(objects,false)
    assert.ok(!side||side.distance>98,'blocked cross aisle '+[level,side?.distance])
    const [a,b]=local(202.05,84.61)
    ray.set(new Vector3(a,data.surface(a,b)+1.56,b),new Vector3(.1682,0,-.98575).normalize())
    const [back]=ray.intersectObjects(objects,false)
    assert.ok(back&&back.distance>9.7&&back.distance<10.5,'noodle shop depth '+[level,back?.distance])
  }
  doorway()
  for(const [u,v] of [[14,2],[21,7],[64,11],[124,63],[34,110],[120,285],[141,312],[137,402],[202.1,78.11]]){
    const [x,z]=local(u,v)
    ray.set(new Vector3(x,500,z),new Vector3(0,-1,0))
    const [hit]=ray.intersectObjects(objects,false)
    assert.ok(hit&&Math.abs(hit.point.y-data.ground(x,z))<.23,'roof '+[level,u,v,hit?.point.y,data.ground(x,z)])
  }
  if(level===2){
    const camera=new PerspectiveCamera(61,16/9,.1,3000)
    for(const distance of [1200,80,3]){
      const [x,z]=local(148+distance,53.325)
      camera.position.set(x,424.8,z)
      camera.updateMatrixWorld()
      root.traverse(o=>{if(o.isLOD)o.update(camera)})
      objects.length=0
      root.traverseVisible(o=>{if(o.isMesh)objects.push(o)})
      doorway()
    }
  }
}
console.log('Fangzhicheng gallery, mill, workers’ courts and roof contacts passed')
