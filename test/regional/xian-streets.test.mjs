import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {layoutSurface} from '../../cities/xian/bundle.mjs'
import {SurveyStreets} from '../../src/engine/survey/streets.js'
import {findArrival,searchSurvey} from '../../src/engine/survey/find.js'
import {standingHeight} from '../../src/engine/arrivals.js'
import {signalPhase,laneCount,usableLanes} from '../../cities/xian/transit/signals.js'
import {apron,circle,mouths,edge,start,tangent} from '../../cities/xian/geo/roundabout.js'
import {turning} from '../../cities/xian/xiaozhai/returns.js'
import {clearOfRoads} from '../../cities/xian/streets/verge.js'
import {drawXiaozhai} from '../../cities/xian/xiaozhai/view.js'
import {drawPaving} from '../../cities/xian/streets/paving.js'
import {drawRoundabout} from '../../cities/xian/streets/plaza.js'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'

const read=file=>readFileSync('cities/xian/'+file)
const map=JSON.parse(read('map.json'))
const layout=layoutSurface(gunzipSync(read('survey.bin.gz')),JSON.parse(read('survey.json')))
const space=layout.createSpace(map)
const {data}=layout
// Surveyed inner and outer roads share nodes at their mouths. Elsewhere
// project the full asphalt width onto each transect. Testing just the
// separation of centre lines misses overlaps at the tighter bends.
for(const [name,from,to,split,merge,count] of [
  ['东大街',32,1402,425,1182,3],['西大街',-1340,-158,-1340,-161,2]
]){
  const ways=data.ways.filter(f=>f.flags===4&&f.left<to&&f.right>from&&f.top<42&&f.bottom> -42&&
    (f.type===17&&f.name===name||f.type===18&&!f.name&&f.right-f.left>180))
  for(const f of ways){
    assert.ok(data.tile(f.x,f.z).ways.includes(f))
    const lanes=f.type===17?count:1
    assert.equal(laneCount(f),lanes)
    assert.equal(usableLanes(data,f),lanes)
  }
  for(let x=from;x<to;x+=.25){
    const edges=[],outer=x>=split&&x<=merge
    for(const {pts:p,h,type} of ways){
      if(type===18&&!outer)continue
      for(let i=2;i<p.length;i+=2){
        if((p[i]>x)===(p[i-2]>x))continue
        const slope=(p[i+1]-p[i-1])/(p[i]-p[i-2])
        const z=p[i-1]+(x-p[i-2])*slope,r=h*.5*Math.hypot(1,slope)
        edges.push([z-r,z+r])
      }
    }
    edges.sort((a,b)=>a[0]-b[0])
    assert.equal(edges.length,outer?4:2,name+' missing carriageway '+x)
    for(let j=1;j<edges.length;j++)assert.ok(edges[j][0]-edges[j-1][1]>.1,name+' overlap at '+x)
  }
}
{
  const island=new Group(),camera=new PerspectiveCamera()
  drawRoundabout(island,data,data.tile(circle.x,circle.z),2,{})
  island.updateMatrixWorld(true)
  // Ordinary ribbons follow the OSM centrelines under the flared apron.
  // From the hotel the exposed triangles used to look like black patches.
  const street=new Group()
  for(const x of [-176,-112])for(const z of [-32,32]){
    drawPaving(street,data,data.tile(x,z),2,{})
  }
  street.updateMatrixWorld(true)
  const lanes=street.children.filter(f=>f.name==='Asphalt, tyre wear and lane paint')
  const mouth=island.getObjectByName('Bell Tower roundabout')
  const down=new Vector3(0,-1,0)
  for(const [x,z] of [[-124.6,22.23],[-121.84,21.34],[-121.48,23.88],[-124.72,-13.3],[-130.12,-10.8]]){
    const cast=new Raycaster(new Vector3(x,420,z),down)
    const surface=cast.intersectObject(mouth)[0]
    const deck=cast.intersectObjects(lanes)[0]
    assert.ok(surface&&deck&&surface.distance+.006<deck.distance,'west apron gap at '+[x,z])
    assert.ok(Math.abs(space.ground(x,z)-surface.point.y)<.03,'wheel support at '+[x,z])
  }
  const beds=island.children.filter(f=>f.isLOD)
  assert.ok(beds.length>=4)
  for(const bed of beds){
    camera.position.copy(bed.position).addScalar(1.7)
    camera.updateMatrixWorld()
    bed.update(camera)
    const flowers=bed.getObjectByName('Roundabout planting')
    assert.ok(flowers?.isMesh&&flowers.parent.visible)
    assert.ok(flowers.geometry.attributes.position.array.every(Number.isFinite))
    camera.position.x+=90
    camera.updateMatrixWorld()
    bed.update(camera)
    assert.equal(flowers.parent.visible,false,'Distant sector kept rendering individual sprigs')
  }
}
for(let i=0;i<4;i++){
  const p=a=>({x:circle.x+34*Math.cos(a),z:circle.z+34*Math.sin(a)})
  const lane=p(i*Math.PI/2),flowers=p((i+.5)*Math.PI/2)
  const floor=data.grade(circle.x,circle.z)+.158
  if(i===2){
    assert.ok(data.push(lane,floor,.39,1.81,.18),'Western bed breaks in front of the arch')
    assert(space.ground(lane.x,lane.z)>floor+.5)
  }else if(i!==3)assert(!data.push(lane,floor,.39,1.81,.18),'Blocked Bell Tower service path')
  assert(space.ground(flowers.x,flowers.z)>floor+.5,'Missing sloped bed')
  assert(data.push(flowers,floor,.39,1.81,.18),'Walked into a flower bed')
}
{
  const island=new Group(),camera=new PerspectiveCamera()
  const month=data.displayMonth
  drawRoundabout(island,data,data.tile(circle.x,circle.z),1,{xaMonth:month})
  island.updateMatrixWorld(true)
  const lights=island.getObjectByName('Flower festival lights')
  const floor=data.grade(circle.x,circle.z)
  for(const [m,lit] of [[9,false],[10,true],[2,true],[6,false],[9,false]]){
    month.value=m
    lights.parent.update(camera)
    assert.equal(lights.visible,lit)
    for(const deg of [115,182,246,62,323,27]){
      const a=deg*Math.PI/180
      for(const u of [-4.27,-2.36,0,2.36,4.27]){
        const x=circle.x+41.17*Math.cos(a)+u*Math.sin(a)
        const z=circle.z+41.17*Math.sin(a)-u*Math.cos(a)
        const roof=space.ground(x,z)
        if(!lit){
          assert(Math.abs(roof-floor-.676)<.02,'Removed display still blocks the hedge')
          continue
        }
        const drop=new Raycaster(new Vector3(x,floor+5,z),new Vector3(0,-1,0),0,5)
        const [hit]=drop.intersectObject(lights,false)
        assert(hit&&Math.abs(roof-hit.point.y)<.025,'Lamp display and collision differ at '+[deg,u,roof,hit?.point.y])
      }
    }
    for(let r=18;r<22;r+=.25){
      assert(!data.push({x:circle.x-r,z:circle.z},floor+.158,.42,1.86,.18),'West arch exit')
    }
    for(const i of [0,1,3])for(let r=40;r<46;r+=.5){
      const lane={x:circle.x+Math.cos(i*Math.PI/2)*r,z:circle.z+Math.sin(i*Math.PI/2)*r}
      assert(!data.push(lane,floor+.158,.42,1.86,.18),'Festival stand blocks service lane '+[m,i,r])
    }
  }
}
for(const row of data.southCorner.fences){
  for(const [i,p] of row.entries()){
    assert(!apron(p.x,p.z,.54))
    if(!i)continue
    const a=row[i-1],x=(p.x+a.x)/2,z=(p.z+a.z)/2
    assert(data.push({x,z},data.grade(x,z),.34,1.84,.18),'No fence at '+[x,z])
    const u=circle.x+(circle.x-x>0?-1:1)*(Math.abs(x-circle.x)-2.12)
    assert(!data.push({x:u,z},data.grade(u,z),.61,1.84,.18),'Fence inside a lane')
  }
}
for(const {x,y,z} of data.southCorner.planters){
  assert(!data.passage.reserve(x,z))
  assert(data.push({x,z},y,.28,1.8,.18))
}
const cornerPosts=[]
for(const x of [-256,0])for(const z of [-256,0]){
  const tile=data.tile(x,z)
  const posts=data.furniture.get(tile).posts
  cornerPosts.push(...posts.filter(p=>p.bracket!=null))
  const objects=[...data.plants.stand(tile),...posts]
  for(const obj of objects)assert(!apron(obj.x,obj.z),'Object on a Bell Tower entrance lane at '+[obj.x,obj.z])
}
assert.equal(cornerPosts.filter(p=>p.x>circle.x).length,3)
assert.equal(cornerPosts.filter(p=>p.x<circle.x).length,3)
for(const {x,z,y} of cornerPosts){
  assert(!apron(x,z,1.45)&&!data.passage.reserve(x,z))
  assert(Math.abs(y-data.surface(x,z,y+.45))<.031)
  assert(data.furniture.posts(x,z,.3).some(p=>p.x===x&&p.z===z))
}
const apronModel=new Group()
drawRoundabout(apronModel,data,data.tile(circle.x,circle.z),2,{})
apronModel.updateMatrixWorld(true)
const carriageway=apronModel.getObjectByName('Bell Tower roundabout')
const sampleDown=new Raycaster(new Vector3(),new Vector3(0,-1,0))
for(const [i,mouth] of mouths.entries()){
  const angle=i*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
  const world=(d,l)=>[circle.x+d*c-l*s,circle.z+d*s+l*c]
  for(const sign of [-1,1]){
    const first=edge(mouth,start,sign)
    assert.ok(Math.abs(Math.hypot(start,first)-circle.outer)<1e-5)
    const slope=(edge(mouth,start+.01,sign)-first)*100
    assert.ok(Math.abs(slope+sign/Math.tan(tangent))<.004)
    for(let d=65;d<mouth.end;d+=.8){
      const [x,z]=world(d,edge(mouth,d,sign)+sign*.09)
      assert.ok(Math.abs(data.surface(x,z)-data.grade(x,z)-.17)<.018,'Apron kerb '+[x,z])
      const [a,b]=world(d,mouth.middle)
      // Test the paving beneath the separate, slightly raised ochre markings.
      sampleDown.ray.origin.set(a,data.grade(a,b)+.094,b)
      const hit=sampleDown.intersectObject(carriageway)[0]
      assert.ok(hit&&Math.abs(data.surface(a,b)-hit.point.y)<.005,'Median hatch '+[a,b])
    }
  }
}
for(const [i,nominal,usable] of [[35309,2,1],[35318,3,2],[39682,3,2],[39684,3,2]]){
  const f=data.ways[i]
  assert.equal(laneCount(f),nominal)
  assert.equal(usableLanes(data,f),usable)
}
const junction=data.furniture.get(data.tile(-101,4053))
const mainArms=junction.lights.filter(a=>a.f.type===17&&Math.hypot(a.x+87,a.z-4060)<20)
assert.equal(mainArms.length,4,'A divided crossing must have exactly four main approaches')
for(const a of mainArms){
  const head=junction.posts.find(p=>p.kind==='signal'&&p.a===a)
  assert(head,'Missing signal at Xiaozhai')
  const p={x:head.x,y:head.y,z:head.z}
  assert(data.push(p,p.y,.33,1.75,.2),'Signal pole has no collision')
  for(const [t,colour] of [[.45,'green'],[14.5,'amber'],[17.5,'red'],[35.5,'red']]){
    assert.equal(signalPhase(a.x,a.z,a.yaw,36+t-a.phaseOffset),colour)
  }
}
for(let t=0;t<72;t+=.25){
  const active=mainArms.filter(a=>signalPhase(a.x,a.z,a.yaw,t)==='green')
  assert(active.every(b=>Math.abs(b.ux*active[0].uz-b.uz*active[0].ux)<.2),'Cross traffic got a green light')
}
for(const x of [-79.71,-73.07,-72.16]){
  assert(space.height(x,136)>data.land(x,136)+.14,'Lost raised edge at South Street')
  assert(space.height(x,153.25)<data.land(x,153.25)+.08,'Kerb across access road')
}
// Walk across the median at the marked crossings. Keep a clear bus-width
// corridor in each carriageway and confirm that the rail is a physical edge.
for(const z of [224.03,364.03,372.3,431.45]){
  const p={x:-78,y:space.height(-78,z),z}
  for(let i=0;i<162;i++){
    assert.ok(!space.move(p,.2,0,.32,1.75,.22),'Closed crossing '+[p.x,z])
    p.y=space.height(p.x,z,p.y+.225)
  }
}
const avenue=[...data.avenue.tiles.values()].flat()
const rails=avenue.filter(a=>a.rail)
for(const direction of [1,-1]){
  const across=rails.filter(p=>p.a.across&&p.a.x*direction>0)
  assert.ok(across.length>285)
  assert.ok(across.every(({a,b})=>Math.min(a.width,b.width)>.35))
}
assert.ok(rails.filter(p=>!p.a.across&&p.a.z>0).length>145)
const beidajie=rails.filter(p=>!p.a.across&&p.a.z<0)
assert.ok(beidajie.length>110)
for(const {a} of beidajie){
  assert.ok(a.x> -61&&a.x< -52&&a.width>3&&a.width<6.5,'Beidajie median at '+[a.x,a.z])
  assert.ok(!data.plants.trunks(a.x,a.z,3).some(p=>Math.hypot(p.x-a.x,p.z-a.z)<3))
  for(const side of [-1,1]){
    const x=a.x+side*(a.width*.5+1.62)
    assert.ok(!data.push({x,z:a.z},space.height(x,a.z),1.23,3.2,.18),'Beidajie vehicle lane obstructed '+[x,a.z])
  }
}
for(const {a,b} of rails){
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2
  assert.ok(!data.crossings.at(x,z,1.56))
  assert.ok(data.inside(x,z),'Missing median rail '+[x,z])
}
for(const z of [0,256,512]){
  const trees=data.plants.stand(data.tile(-64,z))
  assert.ok(!trees.some(t=>data.avenue.between(t.x,t.z)),'Tree blocks the view of Yongning Gate')
}
const corridors=data.ways.filter(f=>(f.type===17||f.type===18)&&f.flags===4&&f.top<686&&f.bottom>90&&
  f.left< -47&&f.right> -78&&f.bottom-f.top>180)
assert.equal(corridors.length,8)
for(const {pts,h} of corridors)for(let i=2;i<pts.length;i+=2){
  const [a,b,x,z]=pts.slice(i-2,i+2)
  const start=Math.max(90,Math.min(b,z)),end=Math.min(686,Math.max(b,z))
  if(end<start||z===b)continue
  for(let v=start;v<end;v+=.85)for(const side of [-1,1]){
    const u=a+(v-b)*(x-a)/(z-b)+side*h*.25
    const y=space.height(u,v)
    assert.ok(!data.push({x:u,z:v},y,1.22,3.2,.18),'Nandajie vehicle lane obstructed '+[u,v])
  }
}
const {x,z}=data.project(108.94234,34.26101)
assert(Math.hypot(x+60.625,z+1.3125)<1)
assert(data.land(x,z)>390&&data.land(x,z)<430)
for(const point of [map.spawn,...map.stops]){
  const p={...point,y:standingHeight(space,point)}
  assert(Number.isFinite(p.y))
  assert(!space.move(p,0,0,.36,1.79,.18),'Blocked landing at '+point.name)
  // A clear centre can still sit at the edge of a high road above the
  // intended landing. Take a full stride in the authored direction.
  for(let i=0;i<9;i++){
    const dx=.09*Math.sin(point.yaw),dz=-.09*Math.cos(point.yaw)
    assert(!space.move(p,dx,dz,.34,1.77,.45,'pedestrian'),'No first step at '+point.name)
    const floor=space.ground(p.x,p.z,p.y+.46)
    assert(Math.abs(p.y-floor)<.46,'Drop at '+point.name)
    p.y=floor
  }
}
for(const [x,z] of [[-70,232],[-67,643],[-113,2]]){
  const p={x,z,y:space.height(x,z)}
  assert(!space.move(p,0,.1,.34,1.8,.18),'Blocked street at '+[x,z])
}
for(const name of ['西安钟楼','西安鼓楼','大雁塔','小雁塔','永宁门','华清宫','兵马俑','咸阳机场']){
  const [x,z]=data.dest[name]
  const p=findArrival(space,name,x,z)
  assert(p&&Math.hypot(p.x-x,p.z-z)<=145,'Unreachable search result '+name)
  const landing={...p,y:standingHeight(space,p)}
  assert(!space.move(landing,0,0,.34,1.8,.19),'Arrival changed floors at '+name)
  assert(Math.abs(landing.y-p.y)<.3,'Map search lost its checked landing height')
}

// The street outside Shidai Guangchang is searchable even without a
// ride installed. The coordinates use the city projection in survey.json.
for(const query of [
  '34.16837739, 108.86249333','108.86249333，34.16837739',
  '34.16837739 108.86249333','３４．１６８３７７３９，１０８．８６２４９３３３'
]){
  const result=searchSurvey(data,query,map.spawn)
  assert.equal(result.length,1,query)
  const [{name,x,z}]=result
  assert.equal(name,'WGS84 · 34.16837739, 108.86249333')
  assert.ok(Math.hypot(x+7413.859,z-10274.626)<.001)
  const p=findArrival(space,name,x,z)
  assert.ok(p&&Math.hypot(p.x-x,p.z-z)<.001)
  assert.ok(Math.abs(standingHeight(space,p)-421.154)<.02)
}
for(const query of ['1.2844,103.8512','34.221.21,108.94412','91,108.943','34.261,181']){
  assert.deepEqual(searchSurvey(data,query,map.spawn),[],query)
}
const [building]=searchSurvey(data,'外贸国际',map.spawn)
const address=data.toGeo(building.x,building.z).join(', ')
const [pin]=searchSurvey(data,address,map.spawn)
const outside=findArrival(space,pin.name,pin.x,pin.z)
assert.ok(outside&&Math.hypot(outside.x-building.x,outside.z-building.z)>1)
assert.ok(!space.move(outside,0,0,.48,1.8,.18))

// Reject the original four-metre terrain steps on both carriageways.
for(const x of [-68,-57]){
  let y=data.land(x,80)
  for(let z=81;z<=690;z++){
    const next=data.land(x,z)
    assert(Math.abs(next-y)<.065,'Unrideable South Street grade at '+[x,z])
    y=next
  }
}

const deck=map.stops.find(v=>v.id==='wall')
assert.ok(standingHeight(space,deck)>data.land(deck.x,deck.z)+10)
const gateWays=data.ways.filter(f=>f.gate)
assert.equal(gateWays.filter(f=>f.rampart).length,38)
assert.equal(gateWays.length,285)
for(const way of gateWays){
  assert(!(way.flags&2))
  assert(data.lines.get(Math.floor(way.x/64)+4096*Math.floor(way.z/64))?.includes(way))
}

// Qujiang Pool East Road crosses both legs of the old tourist monorail.
// Check the soffit above the rail as well as the actual sliding car surface.
for(const [north,south] of [[3677.125,3676],[3666.625,3674.5]]){
  const road=data.ways.find(f=>f.type===17&&f.bot===2&&[north,south].includes(f.pts[0])&&[north,south].includes(f.pts.at(-2)))
  assert(road)
  for(const [z,first] of [[6719,3693.875],[6859,3477.125]]){
    const rail=data.ways.find(f=>f.type===22&&f.pts[0]===first&&f.top<z&&f.bottom>z)
    assert(rail)
    const x=north+(south-north)*(z-6677)/230
    const over=data.roadY(road,x,z),under=data.roadY(rail,x,z)
    const gap=data.soffit(x,z,under)-under
    assert.ok(over-under>5.6&&gap>=4.9,'rail at '+[x,z]+' has '+gap+' m')
  }
  for(let way=0;way<road.pts.length-2;way+=2){
    const [x,z,a,b]=road.pts.slice(way,way+4)
    const count=Math.ceil(Math.hypot(a-x,b-z))
    let y=data.roadY(road,x,z)
    for(let i=1;i<=count;i++){
      const u=x+(a-x)*i/count,v=z+(b-z)*i/count
      const at=data.roadY(road,u,v)
      assert.ok(Math.abs(at-y)<.09,'pitch at '+[u,v])
      assert.ok(Math.abs(space.height(u,v,y+.2)-at)<.22,'road surface at '+[u,v])
      y=at
    }
  }
}

for(const [x,z] of [[3676,6897.625],[3674.5,6906.625],[3677.125,6677.375],[3666.625,6677.5]]){
  const linked=data.ways.filter(f=>f.type<=19&&
    f.pts.some((a,i)=>!(i%2)&&a===x&&f.pts[i+1]===z))
  assert(linked.length>=2)
  const y=linked.map(f=>data.roadY(f,x,z))
  assert(Math.max(...y)-Math.min(...y)<.02,'broken abutment at '+[x,z]+' '+y)
}

// Approach each bridge from the street in both directions. The short
// openings along the city wall once put a wheel on a 30 cm vertical step.
for(const [x,z0,z1] of [[579,853,923],[1430,842,923],[-1351,-1906,-1840]]){
  for(const dir of [-1,1]){
    const a=dir>0?z0:z1,b=dir>0?z1:z0
    let y=data.surface(x,a,data.land(x,a)+.31)
    for(let z=a+.2*dir;dir*(z-b)<0;z+=.2*dir){
      const next=data.surface(x,z,y+.31)
      assert(Math.abs(next-y)<.035,'Bridge discontinuity at '+[x,z,y,next])
      y=next
    }
  }
}

// The northeast spur ends at SEG's doorway. Each of the four paired
// stairways must meet the loop without a railing or a raised end cap.
const crossing=data.ways.find(f=>f.name==='小寨人行天桥')
assert.ok(crossing)
const elevated=data.ways.filter(f=>f.crossingHeight&&
  f.right>=crossing.left&&f.left<=crossing.right&&
  f.top<=crossing.bottom&&f.bottom>=crossing.top)
assert.ok(elevated.includes(crossing))
assert.equal(elevated.length,22)
assert.equal(elevated.filter(f=>f.flags===16).length,4)
const pedestrianBridge=new Group()
drawXiaozhai(pedestrianBridge,data,data.tile(-88,4060),2,{})
pedestrianBridge.updateMatrixWorld()
// The ramps and the two crossings below the deck fall in the gap
// between the high mast lights. Check the pool in walking space.
for(const x of [-132,-43])for(const z of [4044,4060,4076]){
  const lights=pedestrianBridge.userData.emitters
  assert(lights.some(p=>p.gain>0&&Math.hypot(x-p.x,z-p.z)<p.r*.52&&
    Math.abs(p.y-data.land(x,z))<.2),'Unlit underpass at '+[x,z])
}
const slab=pedestrianBridge.children[0]
const down=new Raycaster(new Vector3(),new Vector3(0,-1,0))
for(const f of elevated){
  const vertices=Array.from({length:f.pts.length/2},(_,i)=>[f.pts[2*i],f.pts[2*i+1]])
  for(let pass=0;pass<2;pass++){
    const [x,z]=vertices[0],p={x,z,y:data.roadY(f,x,z)}
    for(let i=1;i<vertices.length;i++){
      const [x0,z0]=vertices[i-1],[x1,z1]=vertices[i],dx=x1-x0,dz=z1-z0
      const steps=Math.ceil(Math.hypot(dx,dz)/.17)
      for(let k=0;k<steps;k++){
        const old=p.y
        assert(!space.move(p,dx/steps,dz/steps,.34,1.76,.18),'Obstructed stair at '+[p.x,p.z])
        p.y=space.ground(p.x,p.z,old+.18)
        assert(Math.abs(p.y-old)<.123,'Step between ways at '+[p.x,p.z])
        if(!pass&&k===Math.floor(steps/2)&&p.y>data.land(p.x,p.z)+.175){
          down.ray.origin.set(p.x,p.y+.26,p.z)
          const hit=down.intersectObject(slab)[0]
          assert.ok(hit&&Math.abs(hit.point.y-p.y)<.115,'Missing tread or deck at '+[p.x,p.z])
        }
        assert(Math.abs(p.y-data.roadY(f,p.x,p.z))<.15,'Fell off bridge at '+[p.x,p.z])
      }
    }
    vertices.reverse()
  }
}
for(const x of [-101,-74]){
  const z=4032.875,road=space.height(x,z,data.land(x,z)+.31)
  const deck=space.height(x,z)
  const ceiling=data.soffit(x,z,road)
  assert(deck-road>5.68&&ceiling>road+5&&ceiling<deck)
  const under={x,z,y:road}
  assert(!space.move(under,0,.22,1.16,3.44,.21,'ground'))
  const on={x,z,y:deck}
  for(let i=0;i<9;i++)space.move(on,0,.14,.34,1.76,.18)
  assert(on.z-z<.82,'Walked through an elevated railing')
}
const lights=data.crossings.get(data.tile(-88,4060)).lights.filter(q=>q.overpass)
assert.ok(lights.length>=4&&lights.every(q=>!q.crossing))
const masts=data.furniture.get(data.tile(-88,4060)).posts.filter(q=>q.a?.overpass)
assert.equal(masts.length,4)
const floodlights=data.furniture.get(data.tile(-88,4060)).posts.filter(q=>q.mast)
assert.equal(floodlights.length,4)
for(const {x,z,y} of floodlights){
  assert(clearOfRoads(data,x,z,.62))
  assert(!turning(x,z,.7))
  assert(Math.abs(space.ground(x,z,y+.25)-y)<.14)
  assert(data.push({x,z},y,.29,1.8,.18))
}
const {bikes,fences}=data.xiaozhai.bridge.apron
assert(bikes.some(q=>q.bicycle)&&bikes.some(q=>!q.bicycle))
for(const {x,z,y,angle} of bikes){
  assert(data.push({x,z},y,.29,1.8,.18))
  for(const end of [-.537,.537]){
    const u=x+end*Math.cos(angle),v=z+end*Math.sin(angle)
    assert(clearOfRoads(data,u,v,.305))
    assert(Math.abs(space.ground(u,v,y+.18)-y)<.088,'Wheel above pavement at '+[u,v])
  }
}
for(const posts of fences)for(const {x,y,z} of posts){
  assert(clearOfRoads(data,x,z,.13))
  assert(data.push({x,z},y,.29,1.8,.18))
}
for(const [x,z] of [[-110,4046],[-65,4046],[-110,4074],[-68,4074]]){
  const y=data.land(x,z)
  assert(turning(x,z))
  assert(Math.abs(space.ground(x,z,y+.2)-y-.081)<.035)
  assert(!data.push({x,z},y+.081,.73,2.31,.18))
}
const underpass=data.ways.filter(f=>f.type>=17&&f.type<=18&&!(f.flags&3)&&
  f.left<=-39&&f.right>=-136&&f.top<=4095&&f.bottom>=4027)
assert.equal(underpass.length,10)
for(const f of underpass){
  const count=laneCount(f)
  for(let i=2;i<f.pts.length;i+=2){
    const [x0,z0,x1,z1]=f.pts.slice(i-2,i+2),dx=x1-x0,dz=z1-z0
    const length=Math.hypot(dx,dz)
    for(let m=0;m<length;m+=.41)for(let j=0;j<count;j++){
      const offset=f.h*((j+.5)/count-.5)
      const x=x0+(m*dx-offset*dz)/length,z=z0+(m*dz+offset*dx)/length
      if(x< -155||x> -21||z<4019||z>4101)continue
      const y=space.ground(x,z,data.land(x,z)+.25)
      assert(!data.push({x,z},y,1.24,3.53,.18),'Obstructed vehicle lane at '+[x,z])
      assert.ok((data.soffit(x,z,y)??Infinity)-y>=4.5,'Low beam over traffic at '+[x,z])
    }
  }
}
for(const x of [-111,-95,-88,-80,-65]){
  assert.ok(data.avenue.between(x,4060))
  assert.ok(space.ground(x,4060,data.land(x,4060)+.3)>data.land(x,4060)+.05)
}
const mall=data.ways[39590]
assert(data.roadY(mall,-25.5,4031)-data.land(-25.5,4031)>5.75)

const institute=data.buildings.find(f=>f.name==='西安公路研究院'&&f.left===-6565.125)
assert(institute&&institute.h<50,'Unverified 800 m research building dominates the skyline')
const district=data.region
assert(district.bounds.south>49000&&district.bounds.north< -32000)
assert(data.grade(0,38000)>1100)
assert(data.grade(28000,-7600)>1050)
assert(data.grade(30000,-13000)>400&&data.grade(30000,-13000)<660)
assert.equal(data.zone(-17342,-20700),13)
const {meta,blocks}=district
const acrossAtlas=meta.size/meta.overview.step
assert.equal(blocks.overview.byteLength,acrossAtlas*acrossAtlas*4)
const colours=new Set()
for(let x=-1840;x<=1880;x+=32)for(let z=-1616;z<=692;z+=32){
  const k=Math.floor((x-meta.west)/32)+acrossAtlas*Math.floor((z-meta.north)/32)
  colours.add(blocks.overview[k*4])
}
assert(colours.size>48,'The wall ring hides the old town from the air')
{
  const {step,bins,cells}=meta.fields
  const side=meta.size/step
  assert.equal(blocks.fields.length,side*side*2)
  assert.ok(cells>0&&cells<side*side)
  const field=(x,z)=>{
    const k=Math.floor((x-meta.west)/step)+side*Math.floor((z-meta.north)/step)
    return [blocks.fields[2*k]*180/bins,blocks.fields[2*k+1]]
  }
  for(const [x,z,bearing] of [[18535,-25424,174.86],[23304,-28968,173.03],[15880,-28819,173.96]]){
    const [axis,weight]=field(x,z)
    assert.ok(weight>180&&Math.abs(axis-bearing)<10,'The grain strips diverge from the long field axis')
  }
  for(const [x,z] of [[0,0],[-17342,-20700],[480,-235],[3430,6100],[-8000,26000]]){
    assert.equal(field(x,z)[1],0,'Grain rows cross a street, apron, lake or wooded ridge')
  }
}
{
  const {floodplain}=district
  const cell=(x,z)=>{
    const k=floodplain.at(x,z)
    assert(k>=0,'Missing river tile at '+[x,z])
    return blocks.alluvium.subarray(k,k+4)
  }
  assert.equal(cell(11352,-23192)[3],255,'Upstream Jing')
  assert.equal(cell(11272,-22696)[3],64,'Upstream Wei')
  assert(cell(11464,-23064)[3]<78,'The tributary turns back into the upstream Wei')
  assert(cell(11464,-23160)[3]>226,'The Jing stops short of its own bank')
  // Downstream the north bank keeps the tributary's colour. The
  // cross-channel gradient should attenuate towards the next bend.
  const contrast=(x,n,s)=>cell(x,n)[3]-cell(x,s)[3]
  assert(contrast(12024,-23080,-22952)>155)
  assert(contrast(14600,-22936,-22840)<30)
  assert.equal(cell(9960,-6425)[3],12,'Ba outside the confluence')
  assert.equal(floodplain.sand(0,0),0)
  assert.equal(floodplain.sand(3130,6110),0,'No river bars on Qujiang Pool')
  assert(floodplain.sand(264,-16904)>.97)
  assert(data.land(264,-16904)<data.grade(264,-16904))
  assert(data.land(264,-16904)>data.water(264,-16904))
  assert(data.land(280,-16776)<data.water(280,-16776))
  for(let z=-16937;z< -16856;z+=.5){
    assert(Math.abs(data.land(256-.01,z)-data.land(256+.01,z))<.03,'Hollow breaks at a tile edge')
  }
}
{
  const {west,north,width,height,step,classes}=meta.cityCover
  assert.equal(blocks.cityCover.length*2,width*height)
  const surface=(x,z)=>{
    const k=Math.floor((x-west)/step)+width*Math.floor((z-north)/step)
    return classes[(blocks.cityCover[k>>1]>>(4*(k&1)))&15]
  }
  for(const [x,z] of [[3130,6110],[3457,6524],[2354,4924],[-234,912]]){
    assert.equal(surface(x,z),'inland water','The aerial layer lost a lake or the moat')
  }
  assert.notEqual(surface(3080,6020),'inland water','The Qujiang path is above the water')
  assert.match(surface(3510,5943),/tree|canopy/)
}
for(const [x,z,dx,dz] of [[20480,0,1,0],[-20480,0,1,0],[0,16384,0,1],[0,-16384,0,1]]){
  const y=data.grade(x,z)
  for(const s of [-1,1]){
    assert(Math.abs(y-data.grade(x+dx*s,z+dz*s))<.21,'A cliff at the survey boundary')
  }
}

assert.ok(data.places.some(([x,z,kind,name])=>kind==='museum'&&name.includes('兵马俑')&&x>30000&&z< -13000))
assert.ok(data.buildings.some(f=>f.name==='秦兵马俑一号坑'&&f.right-f.left>185&&f.bottom-f.top>65))
assert.ok(data.ways.some(f=>f.type===21&&f.h>=45&&f.z< -17000&&f.x< -13000))

// The original coarse cover omitted both lakes near the Big Pagoda.
// The bank, the depth used by fishing and the visible water have one datum.
for(const [x,z] of [[3130,6110],[2354,4924],[-234,912],[5961,-12961],[748,-17600],[24332,-11548]]){
  const top=space.map.water(x,z),bed=space.map.seaFloor(x,z)
  assert(top>350&&top-bed>2&&top-bed<8,'Uncarved river or lake at '+[x,z])
  assert.equal(bed,space.land(x,z))
  assert.equal(data.cover(x,z),5)
}
assert.equal(data.water(3130,6110),data.water(3457,6524))
const southPool=data.water(-63,990)
for(const [x,z] of [[-137.5,977],[-137.5,994],[-96,991],[-24,990],[6,979],[6,994]]){
  assert.equal(data.water(x,z),southPool,'Yongning water sloped up to a bridge abutment')
}
for(let z=984;z<=1015;z+=.125){
  const y=space.height(-63,z)
  assert(y>southPool+3,'Drawbridge or forecourt at water level '+z)
  assert(Math.abs(y-space.height(-63,z-.125))<.05,'Ledge at Yongning landing '+z)
}
assert(space.height(-63,1007)>data.water(-63,1007)+3,'South bridge fell to moat level')
assert(space.height(-63,1028)>data.land(-63,1028))
assert(space.land(3080,6020)>data.water(3080,6020))

const park=data.plants.stand(data.tile(5388,29952))
assert(park.filter(p=>p.kind==='pine'||p.kind==='tabuliformis').length>175)
const main=data.plants.stand(data.tile(-77,139))
const trunk=main.find(p=>p.origin==='avenue'&&p.radius>0&&p.z>85)
assert(trunk)
const foot={x:trunk.x,z:trunk.z,y:trunk.y}
assert(space.move(foot,0,0,.36,1.79,.18),'A visible trunk is passable')
const eye={x:trunk.x-1,y:trunk.y+1.48,z:trunk.z}
const hit=data.trace(eye,{x:1,y:0,z:0},2)
assert(Math.abs(hit-1+trunk.radius)<.001,'Tree and camera disagree')
for(const spot of map.stops){
  for(const p of data.trunks(spot.x,spot.z,1)){
    assert(Math.hypot(p.x-spot.x,p.z-spot.z)>1+p.radius,'Tree blocks '+spot.id)
  }
}
const across=park.find(p=>p.x<5379&&p.radius)
assert(across&&data.trunks(5375.95,across.z,3.15).includes(across),'Missing trunk across tile seam')

// Route through actual shared vertices. A cut-off original way can end
// hundreds of metres before the edge of the core survey.
const roads=new SurveyStreets(data)
for(const [z,dir] of [[4053.375,-1],[4066.875,1]]){
  const ways=data.ways.filter(f=>f.name==='小寨东路'&&f.pts[1]===z&&f.pts.at(-1)===z&&f.left>=-101.25&&f.right<=817)
  assert.equal(ways.length,3)
  let distance=0
  for(const {pts} of ways){
    const length=(pts.at(-2)-pts[0])*dir
    assert(length>0,'Wrong-way carriageway by Xiaozhai')
    distance+=length
  }
  assert.equal(distance,918.25)
}
const origin=roads.access({x:-68,z:148},true).forward.start
const incoming=new Map()
for(const p of roads.joints.values())for(const e of p.next){
  const list=incoming.get(e.end)
  if(list)list.push(e.start)
  else incoming.set(e.end,[e.start])
}
function reachable(edges){
  const visited=new Set([origin])
  for(const p of visited)for(const next of edges(p))visited.add(next)
  return visited
}
const outward=reachable(p=>p.next.map(e=>e.end)),inbound=reachable(p=>incoming.get(p)??[])
for(const [x,z] of [[24569,-11593],[30682,-14384],[-15149,-21797],[-5400,24012],[-27027,-7016]]){
  const p=roads.access({x,z},true).forward
  assert([p.start,p.end].some(u=>outward.has(u)&&inbound.has(u)), 'Disconnected road at '+[x,z])
}
