import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import description from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}
import {underside} from '../cities/xian/geo/supports.js'
import {drawStations} from '../cities/xian/stations/view.js'
import {service} from '../cities/xian/trains/path.js'

const bytes=gunzipSync(readFileSync('cities/xian/survey.bin.gz'))
const scene=layoutSurface(bytes,description)
const space=scene.createSpace(plan)
const {data}=scene,{stations}=data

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
function station(x,z,a,limit,edge,span,islands,bypass=[]){
  const point=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+v*Math.cos(a)+u*Math.sin(a)]
  const y=data.land(x,z)
  for(const side of [-1,1]){
    const enter=side>0?bypass:[],leave=side<0?bypass.toReversed():[]
    const p=transfer(point,[[side,side*limit],...enter,[side,0]],9.3)
    assert.ok(stations.indoors(p))
    const q=transfer(point,[[side,0],...leave,[side,-side*limit]],.13)
    assert.ok(!stations.indoors(q))
    for(const u of [-6.94,6.94]){
      const a=point(u,side*(span+22)),b=point(u,side*(span-2))
      near(walk(a,b).y-y,9.3)
      near(walk(b,a).y-y,.13)
    }
    // The sign faces flank the through route. Leave a second passage
    // on the bench side so travellers can change aisles at any row.
    if(edge===62)for(const u of [10.6,13.45]){
      const from=point(side*u,191),to=point(side*u,-191)
      near(walk(from,to,y+9.5).y-y,9.3)
    }
    for(const v of islands){
      const a=point(side*(edge-7),v),b=point(side*(edge+25),v)
      const platform=walk(a,b)
      near(platform.y-y,1.43)
      near(walk(b,a,platform.y+.2).y-y,9.3)
      // The steps and escalator share a landing but have a handrail
      // between them. Try the narrow side from every platform too.
      const lane=v+side*(edge===74?-2.3:-1.44)
      const west=point(side*(edge-6),lane),east=point(side*(edge+21),lane)
      near(walk(west,east).y-y,1.43)
      near(walk(east,west,y+1.65).y-y,9.3)
      if(edge===62){
        // Both aisles between the three banks of waiting seats must
        // lead to this gate without a detour around a shop counter.
        for(const z of [v-2.5,v+2.5]){
          const seat=point(side*10.6,z),queue=point(side*(edge-6),z)
          near(walk(seat,queue,y+9.5).y-y,9.3)
        }
        const [x,z]=point(side*12.1,v)
        assert.ok(data.push({x,z},y+9.3,.38,1.78,.2),'missing aisle sign at '+[x,z])
        const third=v+side*1.68
        const inner=point(side*(edge-6),third),outer=point(side*(edge-.87),third)
        near(walk(inner,outer).y-y,9.3)
        near(walk(outer,inner).y-y,9.3)
      }
    }
  }
  return point
}
const old=station(1386,-2099,-.0085,214,74,102,[90.35,61.28,40.32,18.62,-2.37,-30.13,-50.2,-70.95,-94])
const north=station(-835.2,-12943,-.301,365,62,198,[187,163.36,141.15,120.38,97.98,77.15,
  55.9,34.45,12.42,-9.13,-31,-54.72,-76.45,-97.85,-119.85,-140.75,-162.85,-187],
  [[0,326],[7.7,316],[7.7,281],[0,270]])

// Use the cross aisles between seat rows, then stay beside the canopy
// columns on the way to the timetable. Preserve the walking level under
// the elevated drop-off road instead of landing on the road above.
function transfer(anchor,path,h=1.43){
  let y=Infinity,p
  for(let i=1;i<path.length;i++){
    p=walk(anchor(...path[i-1]),anchor(...path[i]),y+.2)
    y=p.y
  }
  const [x,z]=anchor(...path.at(-1))
  near(y-data.land(x,z),h)
  return p
}
transfer(old,[[0,211],[0,63.5],[-65,63.5],[-65,61.28],[-98,61.28],[-98,59.2],[-119,59.2]])
for(const side of [-1,1]){
  transfer(old,[[0,211],[0,203],[7.7*side,203],[7.7*side,138],[6.94*side,138],[6.94*side,101]],9.3)
  transfer(old,[[6.94*side,101],[6.94*side,138],[7.7*side,138],[7.7*side,203],[0,203],[0,211]],.13)
  transfer(old,[[10.1*side,153],[10.1*side,138],[9.8*side,138],[9.8*side,100]],9.3)
  transfer(old,[[9.8*side,100],[9.8*side,138],[10.1*side,138],[10.1*side,153]],.13)
  transfer(old,[[10.1*side,-284],[10.1*side,-146]],.13)
  transfer(north,[[7.7*side,-390],[7.7*side,-243]],.13)
}
// South square. Both tactile paths reach the doors. The western one
// turns around the fountain and the six-lobed bed before rejoining.
transfer(north,[[7.7,589],[7.7,238]],.13)
for(const [side,extent] of [[1,250],[-1,255]])for(const sign of [-1,1]){
  const gate=(u,v)=>[sign*u,side*(extent-v)]
  for(const lane of [7.7,10.1,17.3]){
    const path=[gate(7.7,-30),gate(7.7,2.8),gate(lane,2.8),gate(lane,18),gate(6.94,18),[sign*6.94,side*196]]
    transfer(north,path,9.3)
    transfer(north,path.toReversed(),.13)
  }
  for(const u of [5.41,12.5,19.7]){
    const [x,z]=north(...gate(u,12.18))
    assert.ok(data.push({x,z},data.land(x,z)+.13,.38,1.78,.2),'missing belt '+[x,z])
  }
}
transfer(north,[[-7.7,589],[-7.7,407],[-20,407],[-20,352],[-28,352],[-28,278],[-7.7,278],[-7.7,238]],.13)
// Reach the bus bays at plaza level and come back under the deck.
transfer(north,[[0,319],[-120,319],[145,319],[145,315.6],[284,315.6],[145,315.6]],.13)
for(const [u,v] of [[-9,390],[-8,299],[-21,300],[4,299],[-14,290],[-4,308]]){
  assert.ok(data.inside(...north(u,v)),'missing plaza obstacle '+[u,v])
}

// Follow the west road shoulder, two station paths and the north
// plaza walks at ground level, including the path under the viaduct.
for(const [anchor,u,v,a,b] of [
  [old,-115,-251,-52,-251],[old,-64,-175,-50,-175],[old,50,-175.5,62,-175.5],
  [north,-51,-276.7,-32,-276],[north,155,-397.5,168,-397.8],
  [north,71.5,-366.4,78.4,-361],[north,104.9,-342.8,115.6,-349],
  [north,100.7,-301.8,107.6,-301.3]
]){
  const q=anchor(u,v)
  walk(q,anchor(a,b),data.land(...q)+.5)
}
for(const u of [153,235]){
  const q=old(u,161),y=data.land(...q)
  near(stations.surface(...q,y+.5,y)-y,.13)
}
// The pedestrian surface continues above Yuanshuo Avenue.
transfer(north,[[-2,589.92],[0,569],[-85,569],[-85,586],[-85,518],[77,518],[77,569],
  [65,569],[65,593],[65,569],[0,569],[0,390]],.13)
transfer(north,[[-69,403],[-69,471],[0,471],[0,467.5],[68,467.5],[68,403]],.13)
for(const v of [414,463,521,549,565,574,588]){
  const p=north(0,v),y=data.land(...p)
  near(space.height(...p,y+.5)-y,.13)
}
// Leave the western reach of the moat open. Check the approach from
// the central crossing and the dry promenade on its station side.
transfer(old,[[0,218],[0,202],[-60,202],[0,202]],.13)
transfer(old,[[-58,202],[-6,202],[-6,218.1],[-54,218.1],[-54,215.08],[-66,215.08],[-66,202],[0,202]],.13)
const water=old(-36,211)
assert.ok(space.height(...water)<data.water(...water),'open channel')
for(let u=-63;u< -9;u+=1.5){
  const end=u< -51.8?212.8:215.76
  for(let v=206;v<=end;v+=.32){
    const p=old(u,v),land=data.land(...p)
    near(space.height(...p),land)
    near(space.ground(...p),land)
  }
}
const level=data.water(...water)
const eye=new Vector3(water[0],level+.08,water[1])
const [endX,endZ]=old(-36,205.47)
const towardBank=new Vector3(endX,eye.y,endZ).sub(eye).normalize()
near(space.trace(eye,towardBank,10),5.27,.05)
near(space.cameraClearance(eye,towardBank,10),5.09,.05)
assert.equal(space.impact(eye).kind,'water')
assert.ok(data.inside(...old(-36,205.47)),'station bank railing')
for(const u of [-63.6,-58,-51,-38,-22,-9]){
  const v=u< -51.8?213.24:216.14
  for(const z of [205.87,v-.4]){
    const p=old(u,z)
    assert.ok(data.land(...p)<data.water(...p),'wet edge below the coping')
  }
  for(const z of [204.8,v+.72]){
    const p=old(u,z)
    assert.ok(space.height(...p)>data.water(...p),'dry promenade')
  }
}
transfer(old,[[1,0],[2.1,0],[2.1,4],[8.9,4],[8.9,-4]],9.3)
transfer(old,[[40,-218],[40,-153],[0,-153],[0,-100]],9.3)
transfer(north,[[-2,589.92],[0,367],[7.7,316],[7.7,281],[0,269],[0,79.6],[-55,79.6],[-55,77.15],[-85,77.15],[-85,79.6],[-139,79.6]])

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
transfer(north,[[192.29,-295.12],[192,-305],[0,-305],[0,-252]],.13)
transfer(north,[[203.96,-375.30],[201,-370],[201,-305],[0,-305],[0,-252]],.13)
transfer(north,[[50.99,-384.47],[45,-384],[45,-305],[0,-305],[0,-252]],.13)

for(const side of [-1,1]){
  for(let i=-2;i<=2;i++){
    const x=side*105.5+i*13
    transfer(old,[[x,153],[x,148.3]],.13)
    assert.ok(data.inside(...old(x+3,149)),'arcade counter')
  }
}

// The surveyed streets continue under both parking buildings.
const drives=[
  [[-159.3,-223.7],[-154.8,-274.4]],
  [[-414.7,-255.8],[-413.7,-189.7]],
  [[-344.3,-254.9],[-361.2,-254.4]],
  [[254.3,-251.5],[232,-243.3]]
]
for(const [[x,z],[u,v]] of drives){
  for(let i=0;i<=100;i++){
    const [a,b]=north(x+(u-x)*i/100,z+(v-z)*i/100)
    const foot=data.land(a,b)+.18
    assert.ok(!data.push({x:a,z:b},foot,1.16,4.03,.23),'garage approach')
  }
}

for(const code of ['414','203','401','1410']){
  const gates=data.metro.stops.get(code)
  assert.ok(gates.length)
  for(const gate of gates){
    const {x,z,y,yaw}=gate
    near(space.height(x,z),y)
    walk([x,z],[x+2.5*Math.sin(yaw),z-2.5*Math.cos(yaw)])
  }
}
for(const side of [-1,1]){
  for(const x of [4.9,12.3])assert.ok(data.inside(...old(side*x,164)),'portico column')
  assert.ok(!data.inside(...old(side*6.6,164)),'side entrance')
  assert.ok(data.inside(...old(side*2.76,167.75)),'forecourt bollard')
}
assert.ok(data.inside(...north(4,-260)),'north entrance column')
assert.ok(!data.inside(...old(0,195)),'Jiefangmen forecourt')
assert.ok(!data.inside(...north(0,-334)),'north plaza')
assert.equal(stations.tracks.length,2)
for(const {id,pts} of stations.tracks){
  // At the middle of the simulated stop, the gate on the departures
  // board must lead to the occupied track face on its own island.
  const site=[...stations.tiles.values()].find(t=>t.site.id===id).site
  const n=site.activePlatform
  const [mid,width]=site.islands[Math.floor(n/2)]
  const side=n%2===0?1:-1
  // A closed reader pedestal on either approach can stop the player,
  // even though the stair aisles to each side remain passable.
  for(const sign of [-1,1]){
    const z=mid+sign*site.half*site.slope+(id==='north'?.78:-sign*.89)
    const [x,v]=site.world(sign*(site.half-2.88),z)
    assert.ok(data.push({x,z:v},site.y+9.3,.38,1.78,.2),'missing reader '+[id,sign])
  }
  let length=0,gap
  for(let k=2;k<pts.length;k+=2){
    const [x,z,u,v]=pts.slice(k-2,k+2),d=Math.hypot(u-x,v-z)
    const c=(u-x)/d,s=(v-z)/d
    length+=d
    const a=site.across(x,z),b=site.across(u,v)
    if(a<=0&&b>0){
      const t=-a/(b-a)
      const track=site.along(x+t*(u-x),z+t*(v-z))
      gap=(track-mid)*side-width/2
    }
    for(let i=0;i<d;i+=.27)for(const offset of [-2.1,-1,0,1,2.1]){
      const a=x+i*c-offset*s,b=z+i*s+offset*c,h=data.land(a,b)
      const clearance=(underside(data,a,b,h+.215)??Infinity)-h-.215
      assert.ok(clearance>5.29,'bridge intrusion '+[id,a,b,clearance])
      assert.ok(!data.push({x:a,z:b},h+.215,.05,5.5,.08),'train obstruction '+[id,a,b])
    }
  }
  assert.ok(gap>1.6&&gap<3,'train must stop beside the advertised platform '+[id,n,gap])
  assert.ok(length>440,'service track must span the station')

  // People waiting for each passenger door face the train from
  // behind the tactile strip. Ignore the locomotive and cab ends.
  const run=service(data,{id,pts})
  const queues=stations.paths.filter(p=>p.waiting!=null&&Math.abs(p.y-site.y-1.43)<.02)
  for(const car of run.coaches)if(!car.power)for(const end of [-1,1]){
    if(car.end===end)continue
    const door=run.sample(car.center+end*(car.length*.5-1.74))
    const u=site.across(door.x,door.z)
    assert.ok(queues.some(({from,to,waiting})=>{
      const a=site.across(...from),b=site.across(...to)
      if(u<Math.min(a,b)||u>Math.max(a,b))return false
      const offset=(site.along(...from)-mid-a*site.slope)*side
      const facing=-side*(site.s*Math.sin(waiting)+site.c*Math.cos(waiting))
      return offset>2.5&&offset<width*.5-1.34&&facing>.95
    }),'no safe waiting space by passenger door '+[id,car.number,end])
  }
}

// Keep the crowd routes on the same surfaces a player can traverse.
// Centre lines must clear posts, handrails and the underside of stairs.
for(const route of stations.paths){
  const y=point=>route.y??route.height(...point)
  const p=walk(route.from,route.to,y(route.from)+.2)
  near(p.y,y(route.to),.14)
  if(!route.stairs)continue
  // A route can meet both landings yet float above the intervening
  // treads. The crowd samples the same height limit as each walker.
  const [x,z]=route.from,[a,b]=route.to
  const n=Math.ceil(Math.hypot(a-x,b-z)/.31)
  for(let i=0;i<=n;i++){
    const u=x+(a-x)*i/n,v=z+(b-z)*i/n,h=route.height(u,v)
    near(data.surface(u,v,h+.19),h,.17)
  }
}

// Climb from each foyer to the sheltered upper forecourt, pass
// behind the colonnade, then continue to the elevated waiting room.
for(const side of [-1,1]){
  const front=side>0?251.9:-256.9
  for(const sign of [-1,1]){
    const steps=[[sign*48,side*220],[sign*48,front],[sign*24,front],[sign*24,side*194]]
    transfer(north,steps,9.3)
    transfer(north,steps.reverse(),.13)
  }
  transfer(north,[[-62,front],[62,front]],6.24)
}

// Side entrances serve the 17/18 islands. Check both the broad
// steps and the escalators from the curb and back into the hall.
for(const sign of [-1,1]){
  const turn=sign*85.1
  const curb=sign<0?-95.6:86.02
  transfer(north,[[sign*55,0],[curb,0],[curb,-41],[curb,41]],7.13)
  for(const z of [-3.45,0,3.45]){
    const route=[[sign*55,z],[turn,z],[turn,-37],[turn,37],[turn,z],[sign*55,z]]
    transfer(north,route,9.3)
  }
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
  // Keep the transition off the level apron above grade even when
  // seen from the air. A flat extension buries the paving by v=412.
  for(const v of [411.7,431,484,568,588]){
    const p=north(0,v)
    near(top(p,1.55),space.height(...p),.025)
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
  for(let i=-3;i<=3;i++){
    const p=north(0,396*i/7)
    near(top(p,55)-data.land(...p),43.6,.12)
    if(i===3)continue
    const q=north(0,396*(i+.5)/7)
    near(top(q,55)-data.land(...q),35.22,.12)
  }
  if(level>=0){
    // Alternating pairs of gates with overhead displays, as seen
    // looking south along the 12A, 8A and 4A side of the hall.
    for(const v of [55.9,97.98,141.15]){
      const p=north(25,v)
      near(top(p,24)-data.land(...p),23.11,.1)
    }
  }
  if(level===2){
    // Compare the top of the obstacle with both the raised rim and
    // the lower water level inside it. The plaza floor runs underneath.
    const basin=north(-9,390),rim=north(-2.1,391)
    near(top(basin,1.5)-data.land(...basin),.45)
    near(top(basin,1.5),data.ground(...basin))
    near(top(rim,1.5),data.ground(...rim),.04)
    near(top(north(-20,389),1.5)-data.land(...basin),.149,.01)
    for(const p of [north(-8.57,299.4),north(-4.11,306.52),north(-16.57,299.9)]){
      near(top(p,1.5),data.ground(...p),.08)
    }
    // The lamps beside the two direction signs used to cut across
    // each row of text when approached from the park.
    for(const sign of [-1,1]){
      const [x,z]=north(sign*24.7,343),[u,v]=north(sign*25.5,330.09)
      const eye=new Vector3(x,data.land(x,z)+1.77,z)
      const look=new Vector3(u,data.land(u,v)+4.18,v).sub(eye)
      const distance=look.length()
      const ray=new Raycaster(eye,look.normalize(),0,distance+.1)
      near(ray.intersectObjects(root.children,false)[0]?.distance,distance,.08)
    }
    // At the entrance the help booth must clear both ends of the
    // security sign above the queue, even on the lane beside it.
    for(const [z,side] of [[250,1],[-255,-1]]){
      const [x,v]=north(7.7,z),eye=new Vector3(x,data.land(x,v)+1.77,v)
      for(const u of [6.82,12.86]){
        const [a,b]=north(u,z-9.66*side)
        const look=new Vector3(a,data.land(a,b)+3.75,b).sub(eye)
        const distance=look.length()
        const ray=new Raycaster(eye,look.normalize(),0,distance+.1)
        near(ray.intersectObjects(root.children,false)[0]?.distance,distance,.08)
      }
    }
    // Both open taxi levels carry two enclosed parking storeys.
    // Test the roof against collision on each side of the drainage fall.
    for(const [u,v] of [[-341,-227],[-301,-237],[325,-226],[411,-212]]){
      const p=north(u,v),land=data.land(...p)
      const underside=data.soffit(...p,land+.2)
      const garden=top(p,45)
      near(garden,data.ground(...p),.03)
      assert.ok(garden-underside>7&&garden-underside<8.6,'parking height '+[u,v,garden,underside])
    }
    // Raycast just below the road surfaces and verify the bearings
    // actually meet the deck, including the outer sloped approaches.
    for(const p of [old(142.75,60.28),north(-102,12.15),north(-110.6,-9.42),
      north(92.21,-8.89),north(103.95,-186.73),north(102.02,187.27)]){
      const road=data.road(...p,1,true)
      assert.ok(road?.f.flags&1,'elevated crossing '+p)
      const seat=top(p,road.y-data.land(...p)-.1)
      assert.ok(road.y-seat>.43&&road.y-seat<.622,'unseated pier '+[...p,road.y,seat])
    }
    const [x,z]=old(.5,148)
    near(top([x,z],52)-data.land(x,z),27.7,.08)
    near(data.ground(x,z),top([x,z],52),.02)
    // Beneath the title, the main roof reaches the same height as
    // either side of the clock bay. Keep the short crown behind it.
    for(const u of [-14.7,1.5,14.7]){
      const p=old(u,153.8),surface=top(p,30)
      near(surface-data.land(...p),20.55,.07)
      near(data.ground(...p),surface,.045)
    }
    const oldCrest=old(.35,12.3)
    near(top(oldCrest,52)-data.land(...oldCrest),36.4,.1)
    const [a,b]=old(4,2)
    assert.ok(stations.indoors({x:a,z:b,y:data.land(a,b)+32}))
    assert.ok(!stations.indoors({x:a,z:b,y:data.land(a,b)+37}))
    // Standing on the west half of the 2/3 island, the passenger
    // should see the clock, exit plaque and both transfer lines.
    const here=old(-139.35,58.99)
    const y=data.land(...here)
    const eye=new Vector3(here[0],y+3.07,here[1])
    for(const [u,v,h] of [[-106.68,62.025,6.55],[-92.94,58.275,4.65],
      [-74.49,61.798,12.17],[-74.49,61.798,12.78]]){
      const [x,z]=old(u,v)
      const delta=new Vector3(x,y+h,z).sub(eye),distance=delta.length()
      const ray=new Raycaster(eye,delta.normalize(),0,distance+.08)
      near(ray.intersectObjects(root.children,false)[0]?.distance,distance,.08)
    }
    for(const point of [old(-105,64),old(-78,66)]){
      near(top(point,52),data.ground(...point),.06)
    }
    const canopy=old(51,-141)
    near(top(canopy,50)-data.land(...canopy),24,.12)
    const porch=old(0,164)
    near(top(porch,12),data.ground(...porch),.1)
    for(const [[x,z],[u,v]] of drives){
      for(let i=0;i<=10;i++){
        const [a,b]=north(x+(u-x)*i/10,z+(v-z)*i/10)
        const start=new Vector3(a,data.land(a,b)+.19,b)
        const ray=new Raycaster(start,new Vector3(0,1,0),0,4.03)
        assert.equal(ray.intersectObjects(root.children,false).length,0,'deck intrudes on road')
      }
    }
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
