import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import {claimsDaming} from '../cities/xian/daming/layout.js'
import {claimsStations} from '../cities/xian/stations/layout.js'

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey),space=scene.createSpace(map)
const {data}=scene,park=data.daming
const removed=data.buildings.filter(claimsDaming)
for(const label of ['丹凤门','含元殿遗址','宣政殿遗址','紫宸殿遗址','麟德殿']){
  assert.equal(removed.filter(f=>f.name===label&&scene.reserved(f)).length,1,label)
}
assert.ok(!removed.some(claimsStations))
assert.ok(!removed.some(f=>f.name.includes('游客服务中心')))

function walk(route,points,indoor=false){
  const [[x,z]]=points,p={x,z,y:space.height(x,z)}
  let length=0
  for(const [u,v] of points.slice(1)){
    const distance=Math.hypot(u-p.x,v-p.z)
    length+=distance
    for(let j=Math.ceil(distance/.13);j>0;j--){
      const blocked=space.move(p,(u-p.x)/j,(v-p.z)/j,.37,1.82,.34,'pedestrian')
      assert.ok(!blocked,route+' blocked at '+JSON.stringify(p))
      const top=space.ground(p.x,p.z,p.y+.34)
      assert.ok(Math.abs(top-p.y)<.34,route+' drop at '+JSON.stringify(p))
      p.y=top
    }
    assert.ok(Math.hypot(u-p.x,v-p.z)<.001,route)
  }
  assert.equal(park.indoors(p),indoor,route)
  console.log(route,length.toFixed(1)+' m')
  return p
}

walk('North square to the museum',[[1522,-2269],[1522,-2396],[1645,-2396],[1645,-2449],
  [1576,-2449],[1576,-2423],[1557,-2423],[1557,-2437],[1522,-2437]],true)
walk('West gallery to the Imperial Way',[[1522,-2437],[1487,-2437],[1487,-2423],[1468.7,-2423],
  [1468.7,-2451],[1517,-2451],[1517,-2868]])
walk('Footbridge to Hanyuan',[[1517,-2868],[1508,-2868],[1508,-2892],[1518,-2892],
  [1518,-2995],[1459.75,-2995],[1459.75,-3095.57],[1516.25,-3095.57],[1516.25,-3104]])
walk('Eastern flight',[[1572.75,-3040],[1572.75,-3097],[1527,-3097]])
walk('Rear stairs and exhibit',[[1516.25,-3104],[1516.25,-3141],[1499,-3141],
  [1499,-3161],[1470,-3161],[1470,-3175]],true)
walk('Second rear stair',[[1531.75,-3165],[1531.75,-3140],[1516,-3140]])
walk('To the interpretation window',[[1470,-3175],[1470,-3191],[1515,-3191],
  [1515,-3345],[1513,-3385],[1512.3,-3385]])
walk('Xuanzheng to Zichen',[[1512.3,-3385],[1470,-3385],[1470,-3507],[1511,-3507],
  [1511,-3631],[1511,-3665]])
walk('Shoreside walk',[[1511,-3665],[1511,-3837],[1480,-3842],[1483.625,-3852.25],[1469,-3851.125],[1459.25,-3856.75],[1456.75,-3862.75],[1456.75,-3877.5],[1434,-3878.5],[1434,-3905]])
walk('Linde Hall',[[960.6,-3900],[960.6,-4063]])
for(const side of [-1,1]){
  const x=1516.25+side*46,w=1516.25+side*77.3
  walk('Side stair '+side,[[x,-3061],[x,-3097],[x,-3109],[w-10*side,-3109],
    [w-10*side,-3095],[w,-3095],[w,-3073]])
}
walk('West bridge',[[1499,-2890],[1499,-2955]])
walk('East bridge',[[1536,-2890],[1536,-2955]])

for(const [x,z] of [[1522.75,-2326.8],[1517,-2995],[1511,-3568],[1434,-3905],[1468,-3877]]){
  const p={x,z,y:space.height(x,z)}
  assert.equal(space.move(p,0,0,.44,1.93,.18),false,'Blocked arrival '+[x,z])
  assert.equal(park.indoors(p),false)
}
for(const [x,z] of [[1528,-2421],[1452.4,-2419.9],[1512,-3452],[1512,-3388.4],[1517,-2875],[1434,-3908]]){
  const y=park.surface(x,z,Infinity,data.land(x,z))
  assert.ok(data.push({x,z},y,.37,1.82,.34),'Missing barrier '+[x,z])
}

const gate=[...park.tiles.values()].flat().find(s=>s.kind==='gate')
assert.ok(gate)
assert.ok(park.indoors({x:1557,z:-2421,y:gate.y}))
assert.ok(!park.indoors({x:1557,z:-2421,y:gate.y+31}))
assert.ok(data.soffit(1557,-2421,gate.y)-gate.y>9)
const [doorX,doorZ]=park.point(gate,0,19.76)
assert.ok(!data.push({x:doorX,z:doorZ},gate.y,.37,1.82,.34))

const {Group,Raycaster,Vector3}=await import('three')
const {drawDaming}=await import('../cities/xian/daming/view.js')
let previous=0
for(const level of [-2,-1,0,1,2]){
  const root=new Group(),uniforms={}
  for(const id of park.tiles.keys())drawDaming(root,data,{id},level,uniforms)
  let triangles=0
  for(const mesh of root.children){
    const g=mesh.geometry
    assert.ok(g.getAttribute('position').data.array.every(Number.isFinite))
    assert.ok(g.getIndex().count%3===0)
    triangles+=g.getIndex().count/3
  }
  assert.ok(triangles>previous,'Levels should add finer visible details')
  previous=triangles
  function hit(x,y,z,direction,distance){
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(...direction),0,distance)
    return ray.intersectObjects(root.children)[0]
  }
  for(const u of [-23.04,-11.52,0,11.52,23.04]){
    const [x,z]=park.point(gate,u,23)
    const door=hit(x,gate.y+1.64,z,[0,0,-1],5)
    const physical=data.trace({x,y:gate.y+1.64,z},{x:0,y:0,z:-1},5)
    assert.ok(door&&Math.abs(door.distance-physical)<.24,'Recessed door '+[u,level])
  }
  if(level>=0){
    for(const [x,z,flight] of [[1459.75,-3069.1,true],[1532.75,-3153.2,true],
      [1516.25,-3098.3,true],[1517,-3112,false],[1511.2,-3631,false],
      [1434,-3885.43,true],[1434,-3905,false]]){
      const y=park.surface(x,z,Infinity,-Infinity)
      assert.ok(Number.isFinite(y))
      assert.equal(park.stairs({x,y,z}),flight)
      const ground=hit(x,y+.71,z,[0,-1,0],1.25)
      assert.ok(ground&&Math.abs(ground.point.y-y)<.026,'Surface disagreement '+[x,z,level])
    }
  }
  for(const mesh of root.children)mesh.geometry.dispose()
}
