import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {roadBlocked} from '../src/engine/hulls.js'
import {cycles} from '../plugins/cycling/motion.js'
import {utility} from '../plugins/driving/fleet.js'
import {chassis} from '../plugins/driving/chassis.js'
import {sweepContact} from '../plugins/driving/contact.js'
import {laneOffset} from '../plugins/road-transit/lanes.js'
import {drawXingqing} from '../cities/xian/xingqing/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}
import {layer} from '../cities/xian/layers/urban-roads.js'

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(plan)
const {data}=scene,campus=data.xingqing
const roads=layer({data})
const gate=roads.cell(51,15).find(f=>f.points[0]===3311.5)
assert.equal(gate.lanes,2)
assert.equal(gate.oneWay,false)
const offset=laneOffset(gate,0)
const ground=data.ground.bind(data)
// Sample the surveyed bearing along the full approach. Ride closer to
// the yellow line than the SUV, including the swerve past the centre pier.
const bearing=(3311.5-3310.375)/(984.75-949.25)
for(const sign of [-1,1]){
  for(const mode of [cycles.bike,cycles.moto,utility]){
    const motor=mode===utility,delta=motor?offset:.89
    const spec=motor?chassis(mode):mode
    const at=z=>{
      const x=3310.875+sign*delta+(z-963.875)*bearing
      return {x,y:ground(x,z,data.surface(x,z)+.48),z}
    }
    const yaw=(sign<0?Math.PI:0)-Math.atan(bearing)
    const v={p:at(963.875+sign*9),yaw,spec}
    const step=mode.step??.46,h=mode.headroom??mode.height+.026
    for(let i=1;i<=160;i++){
      const from=v.p
      v.p=at(963.875+sign*(9-.1125*i))
      assert.ok(!roadBlocked(space,v,step,h),'gate clearance '+[mode.id??mode.mode,v.p.x,v.p.z])
      if(motor)assert.ok(sweepContact(ground,mode,from,yaw,v.p,yaw))
    }
    v.p.x=3310.875
    v.p.z=963.875+sign*spec.length*.5
    assert.ok(roadBlocked(space,v,step,h),'a vehicle must not cross through the pillar')
  }
}

// Sweep both ways. Keep the starting height on the correct side of a deck.
// Using the highest surface for every sample would teleport a car upstairs.
function walk(name,points,r=.38,h=1.78){
  for(const route of [points,[...points].reverse()]){
    let [x,z,y=data.surface(x,z)]=route[0]
    const person={x,z,y}
    for(const [u,v] of route.slice(1)){
      const n=Math.ceil(Math.hypot(u-x,v-z)/.135)
      for(let i=1;i<=n;i++){
        const a=x+(u-x)*i/n,b=z+(v-z)*i/n
        const next=data.surface(a,b,person.y+.21)
        const hit=space.move(person,a-person.x,b-person.z,r,h,.2)
        const where=name+' at '+[a,b]
        assert.ok(!hit&&Math.hypot(a-person.x,b-person.z)<.01,where)
        assert.ok(Math.abs(next-person.y)<.21,where)
        assert.ok(next>data.water(a,b)+.08,where)
        assert.ok((data.soffit(a,b,next)??Infinity)>next+h,where)
        person.y=next
      }
      x=u
      z=v
    }
  }
}

for(const sign of [-1,1])walk('gate lane '+sign,[[3310.375+sign*offset,949.25],[3310.875+sign*offset,963.875],[3311.5+sign*offset,984.75]],1.25,3.25)
for(const sign of [-1,1]){
  const entrance=3314.8+sign*6.25
  walk('school outside lane',[[entrance,1030.5],[entrance,1035.3]])
  const x=3311.86+sign*10.98
  walk('terrace outside lane',[[x,1175.24],[x,1179.84]])
  const u=3313.14+sign*13.71
  walk('archive outside lane',[[u,1293.82],[u,1298.85]])
  const v=3312.62+sign*9.58
  walk('library outside lane',[[v,1444.91],[v,1448.71]])
}
walk('garden',[[3310.6,805.5],[3310.6,912.4],[3311.13,927.12],[3310.75,934.75],[3310.13,941.25],[3310.36,949.25],[3316,954]])
walk('gallery',[[3239.3,873.55],[3286,874.13],[3310.63,874.25],[3334.13,871.38],[3395,872.04]])
walk('campus',[[3316,954],[3316,987],[3314.63,1009.42],[3314.63,1013.14],[3313.2,1021],[3314.8,1037.9]])
walk('school',[[3314.8,1030],[3314.8,1039.3],[3312.75,1039.7],[3312.75,1043.25],[3320,1043.25],[3320.3,1043.4]])
walk('east',[[3320,1030],[3325.8,1030.25],[3325.8,1034.95],[3338,1034],[3381.3,1033],[3381.34,1126],[3380.1,1234],[3380.4,1287],[3381.2,1410],[3382.1,1481]])
walk('west',[[3305,1029],[3295,1034],[3247,1033],[3243.75,1034],[3243,1127],[3244.46,1288],[3242.4,1407],[3243,1485]])
walk('pond',[[3316.3,1133],[3316.3,1176.14],[3316.3,1211.6]])
walk('pond east',[[3334,1126],[3334,1207],[3334,1287]])
walk('pond west',[[3288,1126],[3288,1207],[3288,1287]])
for(const x of [3300.02,3324.62]){
  walk('waterside garden',[[x,1199],[x,1262.8]])
  const z=1226.42
  assert.ok(data.push({x,z},data.water(x,z),.28,1.23,.2),'bank below the lawn')
}
walk('north hall',[[3312,1286],[3312,1299.86]])
walk('library underpass',[[3259,1428.7],[3278,1407.38],[3290.5,1400.7],[3297,1396.75],[3328,1396.75],[3346,1406.4],[3355,1407],[3381,1407]],1.08,3.28)
walk('south plaza',[[3310,1527],[3302.8,1501],[3303.4,1483],[3310.5,1475],[3310.5,1453],[3312.62,1448.5],[3312.62,1441.5],[3314.5,1440.7],[3314.5,1435.25],[3301,1435.25]])
for(const sign of [-1,1]){
  const aisle=3312.62+sign*2.27,end=3312.62+sign*9.42
  walk('library tables',[[3312.62,1445.9],[3312.62,1442],[aisle,1441.32],
    [aisle,1435],[end,1435],[end,1441.31],[3312.62+sign*13.09,1440.56]])
  const floor=data.surface(3312.62,1442)
  for(const [u,z] of [[5.92,1438.68],[6.47,1439.49],[8.17,1443.63],[8.17,1433.85]]){
    const pos={x:3312.62+sign*u,z}
    assert.ok(data.push(pos,floor,.16,1.78,.18),'missing desk, seat or shelf '+[u,z])
  }
}
walk('wenzhi',[[3244,1557],[3300,1557.3],[3388,1557.6]],1.16,3.25)
for(const sign of [-1,1]){
  const x=3311.57+sign*8.21
  walk('main staircase',[[x,1526],[x,1553.25],[x,1560.52]])
  const u=3311.57+sign*10.49,z=1542
  assert.ok(data.push({x:u,z},data.surface(u,z),.35,1.8,.2),'main stair sidewall')
}
walk('main podium',[[3317,1526],[3317,1551],[3317,1619],[3317,1622]])
walk('main path',[[3247,1620.875],[3384.7,1620.875]])
walk('main path 2',[[3279.75,1659.25],[3340,1659.75]])
for(const route of campus.paths){
 const [x,z]=route.from
 walk('students '+x+' '+z,[[x,z,route.height(x,z)],route.to],.31)
}

for(const [x,z] of [[3310.875,963.88],[3311,1009],[3311.86,1206],[3312.23,1489.64]]){
  const y=data.grade(x,z)+.2
  assert.ok(data.push({x:x+.07,z:z+.09},y,.32,1.8,.2),'missing obstacle at '+[x,z])
}
for(const [x,z] of [[3314.75,1038.41],[3312.62,1442.36]]){
  assert.ok(Math.abs(data.soffit(x,z,data.surface(x,z))-data.surface(x,z)-3.78)<.01)
  assert.ok(scene.enclosed({x,y:data.surface(x,z)+1.5,z}),'missing hall at '+[x,z])
  const p={x:x+3.2,z:z<1100?1036.43:1445.01}
  p.y=data.surface(p.x,p.z)
  assert.ok(space.move(p,0,z<1100?.63:-.68,.38,1.78,.2),'glazed wall at '+[x,z])
}
assert.ok(data.surface(3316,1557)-data.grade(3316,1557)>5)
assert.ok(data.soffit(3316,1557,data.grade(3316,1557))-data.grade(3316,1557)>4)
assert.ok(data.soffit(3313,1396,data.grade(3313,1396))-data.grade(3313,1396)>4)
assert.ok(scene.stairs({x:3316,z:1540,y:data.surface(3316,1540)}))
const camera=new PerspectiveCamera(),up=new Vector3(0,1,0),down=new Vector3(0,-1,0)
function geometry(level){
  const root=new Group(),u={}
  for(const id of campus.tiles.keys())drawXingqing(root,data,data.blocks.get(id),level,u)
  root.updateMatrixWorld()
  let count=0
  root.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius))
    count+=g.index.count/3
  })
  function ray(x,z,y,dir,length){
    const visible=[]
    camera.position.set(x,y,z)
    camera.updateMatrixWorld()
    root.traverse(o=>{if(o.isLOD)o.update(camera)})
    root.traverseVisible(o=>{if(o.isMesh)visible.push(o)})
    return new Raycaster(camera.position,dir,0,length).intersectObjects(visible,false)[0]
  }
  const park=data.grade(3310.59,879.58)
  const canopy=ray(3310.59,879.58,park+.5,up,8)
  assert.ok(canopy&&Math.abs(canopy.point.y-data.soffit(3310.59,879.58,park))<.08,'park soffit')
  const road=data.grade(3312.47,964)
  const roof=ray(3312.47,964,road+.2,up,10)
  assert.ok(roof&&roof.distance>4.5&&roof.distance<6,'clearance at the north gate')
  const top=ray(3312.62,1425.89,490,down,30)
  assert.ok(top&&Math.abs(top.point.y-data.grade(3312.62,1449.68)-50.51)<.16,'library clock height')
  const plaza=new Vector3(3312.24,data.surface(3312.24,1517)+1.56,1517)
  const sightline=new Vector3(3312.62,top.point.y-1.87,1427.82).sub(plaza)
  assert.ok(!ray(plaza.x,plaza.z,plaza.y,sightline.clone().normalize(),sightline.length()-.5),'clock hidden from plaza')
  if(level>=0){
    for(const [x,z] of [[3310.6,879.58],[3314.8,1038.41],[3312.62,1442],[3316,1557],[3316,1546],[3317,1204],[3311.8,1140],[3312.24,1517]]){
      const y=data.surface(x,z)
      const floor=ray(x,z,y+.38,down,.68)
      assert.ok(floor&&Math.abs(floor.point.y-y)<.035,'floor at '+[x,z,level,floor?.point.y,y])
    }
    for(const [x,z,dz] of [[3314.8,1036,1],[3312.62,1445,-1]]){
      const eye=data.surface(x,z)+1.64,dir=new Vector3(0,0,dz)
      assert.ok(!ray(x,z,eye,dir,2.6),'hall entrance blocked')
      assert.ok(ray(x+3.2,z,eye,dir,2.6),'glazed wall missing')
    }
  }
  if(level===2){
    const floor=data.surface(3312.62,1442)
    const desk=ray(3318.54,1438.68,floor+1.65,down,1.2)
    assert.ok(desk&&Math.abs(desk.point.y-floor-.756)<.01,'reading table top')
  }
  root.traverse(o=>o.geometry?.dispose())
  return count
}
const counts=[-2,-1,0,1,2].map(geometry)
assert.ok(counts[0]<counts[2]&&counts[2]<counts[3]&&counts[3]<counts[4])
console.log('Xingqing Campus, bidirectional routes, car clearances and interior floors',counts)
