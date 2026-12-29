import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {Space} from '../src/engine/space.js'
import {Survey} from '../src/engine/survey/data.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {plain} from '../cities/xian/geo/grade.js'
import {region} from '../cities/xian/geo/region.js'
import {waterways} from '../cities/xian/geo/water.js'
import {bridges,bridgeLevel} from '../cities/xian/geo/bridges.js'
import {balustrades} from '../cities/xian/geo/ribbon.js'
import {underside} from '../cities/xian/geo/supports.js'
import {installMetro} from '../cities/xian/metro/layout.js'
import {claimsStations,installStations,stationGrade} from '../cities/xian/stations/layout.js'
import {drawStations} from '../cities/xian/stations/view.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
const area=region(gunzipSync(input('geo/region.gz')),plain(data))
data.readVectors(area.blocks.routes,0)
const sampled=area.grade
data.grade=area.grade=(x,z)=>stationGrade(x,z,sampled(x,z))
const shore=waterways(area)
data.land=shore.land
data.water=shore.height
const baseRoad=data.roadY.bind(data)
data.roadY=(f,x,z)=>f.profile?bridgeLevel(data,f,x,z):baseRoad(f,x,z)
bridges(data)
for(const [id,list] of data.walls)data.walls.set(id,list.filter(f=>!claimsStations(f)))
const stations=installStations(data)
for(const f of data.ways){
  if(f.type===20&&f.profile&&f.left>1450&&f.right<1550&&f.top> -2270&&f.bottom< -1940)balustrades(data,f)
}
const baseSurface=data.surface.bind(data)
data.surface=(x,z,limit=Infinity)=>stations.surface(x,z,limit,baseSurface(x,z,limit))
installMetro(data)
const space=new Space(surveySurface({},data))

function walk([x,z],[u,v],start=Infinity){
  const p={x,z,y:space.height(x,z,start)}
  const n=Math.ceil(Math.hypot(u-x,v-z)/.225)
  for(let i=1;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n
    assert.equal(space.move(p,a-p.x,b-p.z,.38,1.78,.2),false,'blocked at '+[a,b,p.y])
    const h=space.ground(a,b,p.y+.47)
    const head=Math.min(data.soffit(a,b,h)??Infinity,underside(data,a,b,h)??Infinity)-h
    assert.ok(head>1.88,'low soffit at '+[a,b,h])
    assert.ok(Math.abs(h-p.y)<.2,'missing step at '+[a,b,p.y,h])
    p.y=h
  }
  return p
}

function near(a,b,delta=.02){
  assert.ok(Math.abs(a-b)<delta,'expected '+b+', got '+a)
}

// Coordinates independent of scene objects. Walk from both public plazas
// and cross the elevated waiting level above the tracks in both directions.
function station(x,z,a,limit,edge,span,islands){
  const point=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+v*Math.cos(a)+u*Math.sin(a)]
  const y=data.land(x,z)
  for(const side of [-1,1]){
    const start=point(side,side*limit)
    const p=walk(start,point(side,0))
    near(p.y-y,9.3)
    assert.ok(stations.indoors(p))
    const q=walk(point(side,0),point(side,-side*limit))
    near(q.y-data.land(q.x,q.z),.13)
    assert.ok(!stations.indoors(q))
    for(const u of [-6.94,6.94]){
      const a=point(u,side*(span+22)),b=point(u,side*(span-2))
      near(walk(a,b).y-y,9.3)
      near(walk(b,a).y-y,.13)
    }
    for(const v of islands){
      const a=point(side*(edge-7),v),b=point(side*(edge+25),v)
      const platform=walk(a,b)
      near(platform.y-y,1.43)
      near(walk(b,a,platform.y+.2).y-y,9.3)
    }
  }
  return point
}
const old=station(1386,-2099,-.0085,214,74,102,[90.35,61.28,40.32,18.62,-2.37,-30.13,-50.2,-70.95,-94])
const north=station(-835.2,-12943,-.301,365,62,198,[187,163.36,141.15,120.38,97.98,77.15,
  55.9,34.45,12.42,-9.13,-31,-54.72,-76.45,-97.85,-119.85,-140.75,-162.85,-187])

// Use the cross aisles between seat rows, then stay beside the canopy
// columns on the way to the timetable. Preserve the walking level under
// the elevated drop-off road instead of landing on the road above.
function transfer(anchor,path,h=1.43){
  let y=Infinity
  for(let i=1;i<path.length;i++){
    const p=walk(anchor(...path[i-1]),anchor(...path[i]),y+.2)
    y=p.y
  }
  const [x,z]=anchor(...path.at(-1))
  near(y-data.land(x,z),h)
}
transfer(old,[[0,211],[0,63.5],[-65,63.5],[-65,61.28],[-98,61.28],[-98,59.2],[-119,59.2]])
transfer(north,[[0,367],[0,79.6],[-55,79.6],[-55,77.15],[-85,77.15],[-85,79.6],[-139,79.6]])

// The eastern walkway has a separately mapped flight of stairs.
// Its elevated crossing should return to grade beyond the north yard.
const tianjie=[1530.125,-2001.625]
const high=walk([1530.5,-1983.5],tianjie)
near(high.y-data.land(...tianjie),7.345)
const low=walk(tianjie,[1525.375,-2227],high.y+.2)
assert.ok(low.y-data.land(low.x,low.z)<.2)
walk([low.x,low.z],[1524.625,-2259.625],low.y+.2)
transfer(old,[[265.646,136.388],[265.64,145],[258,161],[145,161],[145,187],[0,187],[0,83]],9.3)
transfer(north,[[64.927,-294.832],[64.9,-301],[0,-301],[0,-162]],9.3)

for(const code of ['414','203','401','1410']){
  const gates=data.metro.stops.get(code)
  assert.ok(gates.length)
  for(const gate of gates){
    const {x,z,y,yaw}=gate
    near(space.height(x,z),y)
    walk([x,z],[x+2.5*Math.sin(yaw),z-2.5*Math.cos(yaw)])
  }
}
assert.ok(data.inside(...old(6.6,164)),'portico column')
assert.ok(data.inside(...north(4,-260)),'north entrance column')
assert.ok(!data.inside(...old(0,195)),'Jiefangmen forecourt')
assert.ok(!data.inside(...north(0,-334)),'north plaza')
assert.equal(stations.tracks.length,2)
for(const {id,pts} of stations.tracks){
  let length=0
  for(let k=2;k<pts.length;k+=2){
    const [x,z,u,v]=pts.slice(k-2,k+2),d=Math.hypot(u-x,v-z)
    const c=(u-x)/d,s=(v-z)/d
    length+=d
    for(let i=0;i<d;i+=.27)for(const offset of [-2.1,-1,0,1,2.1]){
      const a=x+i*c-offset*s,b=z+i*s+offset*c,h=data.land(a,b)
      const clearance=(underside(data,a,b,h+.215)??Infinity)-h-.215
      assert.ok(clearance>5.29,'bridge intrusion '+[id,a,b,clearance])
      assert.ok(!data.push({x:a,z:b},h+.215,.05,5.5,.08),'train obstruction '+[id,a,b])
    }
  }
  assert.ok(length>440,'service track must span the station')
}

const totals=[],u={}
for(const level of [2,1,0,-1,-2]){
  const root=new Group()
  for(const id of stations.tiles.keys())drawStations(root,data,{id},level,u)
  let triangles=0
  for(const {geometry} of root.children){
    const positions=geometry.getAttribute('position')
    const uv=geometry.getAttribute('uv')
    for(const v of positions.array)if(!Number.isFinite(v))throw Error('invalid station vertex')
    for(let i=0;i<uv.count;i++)if(!Number.isFinite(uv.getX(i)+uv.getY(i)))throw Error('invalid sign')
    triangles+=geometry.index.count/3
  }
  totals.push(triangles)
  function top([x,z],height){
    const y=data.land(x,z)+height
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0))
    return ray.intersectObjects(root.children,false)[0]?.point.y
  }
  for(const anchor of [old,north]){
    const [x,z]=anchor(4,16)
    near(top([x,z],52),data.ground(x,z),.19)
    if(level<0)continue
    for(const p of [anchor(4,0),anchor(0,175),anchor(0,-178),anchor(1,198)]){
      const y=space.height(...p)
      near(top(p,y-data.land(...p)+1.6),y,.05)
    }
  }
  if(level===2){
    for(const {id,pts} of stations.tracks){
      const [a,b]=pts
      for(let i=2;i<pts.length;i+=2){
        const [x,z,u,v]=pts.slice(i-2,i+2)
        const d=Math.hypot(u-x,v-z)
        for(let j=0;j<d;j+=11.3){
          const r=x+(u-x)*j/d,t=z+(v-z)*j/d
          const h=data.land(a,b)
          const ray=new Raycaster(new Vector3(r,h+.22,t),new Vector3(0,1,0),0,5.5)
          assert.ok(!ray.intersectObjects(root.children,false).length,'station mesh in train path '+[id,r,t])
        }
      }
    }
  }
  for(const mesh of root.children)mesh.geometry.dispose()
}
assert.ok(totals.at(-1)<totals[2]&&totals[2]<totals[0])
console.log('Xi’an railway stations, through walks, platform stairs, metro gates and train paths. Triangles',totals)
