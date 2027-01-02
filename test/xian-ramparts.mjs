import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {Space} from '../src/engine/space.js'
import {Survey} from '../src/engine/survey/data.js'
import {claimsRamparts,installRamparts} from '../cities/xian/ramparts/layout.js'
import {section as walkSection} from '../cities/xian/ramparts/crest.js'
import {drawRamparts} from '../cities/xian/ramparts/view.js'
import {drawPaving} from '../cities/xian/streets/paving.js'
import {laneCount} from '../cities/xian/transit/signals.js'
import {pedestrians} from '../cities/xian/life/flow.js'

const city=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(city('survey.bin.gz'))

function isolatedWall(){
 const data=new Survey(bytes,JSON.parse(city('survey.json')))
 data.readVectors(bytes)
 // Keep all unclaimed building collisions. Use a known gentle grade so changes
 // to the separate terrain filter cannot mask a broken connection.
 data.land=(x,z)=>410+3*Math.sin(x/370)+2*Math.cos(z/270)
 for(const [key,buildings] of data.walls)data.walls.set(key,buildings.filter(f=>!claimsRamparts(f)))
 const wall=installRamparts(data)
 // Reversing a surveyed edge keeps the same local profile. In
 // particular, neither neighbouring bastion inherits this section.
 for(const pieces of wall.tiles.values())for(const edge of pieces){
  if(edge.kind!=='edge')continue
  const {a,b,style,len,crest}=edge
  const reverse=walkSection(b,a,style,len)
  assert.equal(!!reverse,!!crest,'reversed edge changed parapet at '+[a[0],b[0]])
  if(!crest?.merlons)continue
  const other=reverse.merlons.toReversed()
  assert.equal(other.length,crest.merlons.length)
  for(const [i,{l,r}] of crest.merlons.entries()){
   assert.ok(Math.abs(l+other[i].r-len)<.001&&Math.abs(r+other[i].l-len)<.001,
    'pitch restarted on return at '+[a[0],b[0]])
  }
 }
 const surface=(x,z,limit)=>wall.surface(x,z,limit,data.land(x,z)+.065)
 data.surface=surface
 const world=new Space({
  bounds:{west:-3000,east:3000,north:-2500,south:2500},
  water:()=>0,land:data.land,surface,
  ground:data.ground.bind(data),push:data.push.bind(data),trace:data.trace.bind(data)
 })
 verifyWalks(data,world,surface,true)
 checkArrowWindows(data)
 checkWardWindows(data)
 checkCornerHouses(data)
 checkSentries(data)
 checkCornerShops(data)
 checkHall(data)
}

// With the visitor high enough to see the sides, the restored south
// tower shows 48 openings to the south and nine on each flank. Check
// the shutter recesses against the unbroken piers in the same mesh.
function checkArrowWindows(data){
 const root=new Group(),tiles=new Map()
 for(const [key,pieces] of data.ramparts.tiles){
  const south=pieces.filter(p=>p.kind==='tower'&&p.side==='S'&&(p.role==='archers'||p.role==='outerGate'))
  if(south.length)tiles.set(key,south)
 }
 drawRamparts(root,{ramparts:{tiles}},{x:-256,z:768},2,{})
 const opaque=root.children.filter(m=>!m.material.transparent)
 const deck=data.surface(-63,910)
 const cast=(x,h,z,dx,dz)=>{
  const ray=new Raycaster(new Vector3(x,deck+h,z),new Vector3(dx,0,dz),0,5)
  return ray.intersectObjects(opaque)[0]?.distance
 }
 for(const h of [2.969,5.646,8.323,11]){
  const front=x=>cast(x,h,920,0,-1)
  for(let i=0;i<12;i++){
   const x=-63+(i-5.5)*3.519
   assert.ok(front(x)-front(x+1.27)>.42,'filled aperture at '+[x,h])
  }
  for(const s of [-1,1]){
   const side=z=>cast(-63+s*25,h,z,-s,0)
   for(const z of [906.41,909.86,913.315]){
    const reveal=side(z)-side(z+1.42)
    assert.ok(h<3?Math.abs(reveal)<.02:reveal>.42,'side aperture at '+[s,h,z])
   }
  }
 }
 // The nearer tower has two rows of six on the front but just
 // two openings per row on each side, set behind brick reveals.
 for(const height of [3.349,6.341]){
  const h=height+data.surface(-63,971)-deck
  const front=x=>cast(x,h,976.48,0,-1)
  for(let i=0;i<6;i++){
   const x=-63+(i-2.5)*2.84
   assert.ok(front(x)-front(x+1.09)>.16,'outer gate grille '+[x,h])
  }
  for(const s of [-1,1]){
   const side=z=>cast(-63+s*12,h,z,-s,0)
   for(const z of [966.81,970.69]){
    assert.ok(side(z)-side(968.75)>.16,'outer gate side grille '+[z,h])
   }
  }
 }
 for(const m of root.children)m.geometry.dispose()
}

// Two smaller rows in the outer court face the big arrow tower.
// Check for an actual reveal against the masonry on every bay.
function checkWardWindows(data){
 const root=new Group(),tiles=new Map()
 for(const [id,parts] of data.ramparts.tiles){
  const edges=parts.filter(p=>p.kind==='edge'&&p.a[0]>-115&&p.a[0]<-11&&p.a[2]>950)
  if(edges.length)tiles.set(id,edges)
 }
 drawRamparts(root,{ramparts:{tiles},land:data.land},{x:-256,z:768},2,{})
 const opaque=root.children.filter(m=>!m.material.transparent)
 const col=(x,y,z)=>{
  const ray=new Raycaster(new Vector3(x,y,z-1),new Vector3(0,0,1),0,2)
  return ray.intersectObjects(opaque)[0]?.distance
 }
 for(const sign of [-1,1]){
  const outer=sign<0?44:47.625
  for(const [a,b,n] of [[2.5,10,3],[10,24.05,5],[24.05,outer,8]]){
   const face=u=>958.2-4.45*Math.min(1,Math.max(0,(u-10)/14.05))
   for(let i=0;i<n;i++){
    const r=a+(i+.5)*(b-a)/n,x=-63+sign*r,z=face(r)
    for(const drop of [6.12,3.39]){
     const y=data.surface(x,z+.42)-drop
     const depth=col(x,y,z)-col(x+sign*.76,y,face(r+.76))
     assert.ok(depth>.28&&depth<.48,'slot in court '+[x,y,z,depth])
    }
   }
  }
 }
 for(const mesh of root.children)mesh.geometry.dispose()
}

// The surviving square corners have two roofs. Looking towards the
// city, three holes at each level admit light and a short door recess
// on the opposite side opens onto the wall walk.
function checkCornerHouses(data){
 for(const [x,z] of [[-2067.675,-1802.425],[2176.425,-1865.3],[2176.175,796.3]]){
  const tile={x:Math.floor(x/256)*256,z:Math.floor(z/256)*256}
  const root=new Group()
  drawRamparts(root,data,tile,2,{})
  const opaque=root.children.filter(m=>!m.material.transparent)
  const deck=data.surface(x,z),sign=Math.sign(z)
  function cast(u,y,d,dx,dy,dz){
   const ray=new Raycaster(new Vector3(x+u,deck+y,z+sign*d),new Vector3(dx,dy,sign*dz),0,6)
   return ray.intersectObjects(opaque)[0]?.distance
  }
  for(const [h,step] of [[2.36,2.79],[7.36,2.52]]){
   // The flagstaff at eight metres stands in front of one shutter.
   const pier=cast(step*.5,h,6.37,0,0,-1)
   for(const u of [-step,0,step])assert.ok(cast(u,h,6.37,0,0,-1)-pier>.17,'corner aperture '+[x,z,u,h])
   const eave=cast(0,h,5.53,0,1,0)
   assert.ok(eave>1&&eave<4,'lost corner eave '+[x,z,h])
  }
  const door=cast(.757,1.91,-8,0,0,1)-cast(2.17,1.91,-8,0,0,1)
  assert.ok(door>.3&&door<.4,'corner door '+[x,z,door])
  for(const m of root.children)m.geometry.dispose()
 }
}

// The three westward sentries differ from the old brick piers. Look
// both ways through the colonnade and into each window reveal.
function checkSentries(data){
 for(const [x,z] of [[-212.5625,852.975],[-347.75,851.85],[-480.4375,854.225]]){
  const tile={x:Math.floor(x/256)*256,z:Math.floor(z/256)*256}
  const root=new Group()
  drawRamparts(root,data,tile,2,{})
  const solid=root.children.filter(m=>!m.material.transparent)
  const floor=data.surface(x,z-6.8)
  const cast=(u,h,v,a,b,c)=>{
   const ray=new Raycaster(new Vector3(x+u,floor+h,z+v),new Vector3(a,b,c),0,15)
   return ray.intersectObjects(solid)[0]?.distance
  }
  for(const side of [-1,1]){
   for(const h of [2.076,5.149]){
    if(h<3&&side<0)continue
    const pier=cast(2.183,h,side*3.12,0,0,-side)
    const gap=h<3?3.55:9.44/3
    for(const u of [-gap,0,gap]){
     const slot=cast(u,h,side*3.12,0,0,-side)
     assert.ok(slot-pier>.132,'sentry window '+[x,side,h,u,slot,pier])
    }
   }
  }
  const jamb=cast(2.2,1.62,-3.11,0,0,1)
  const leaf=cast(.412,1.62,-3.11,0,0,1)
  const bar=cast(0,1.62,-3.11,0,0,1)
  assert.ok(leaf-jamb>.21&&bar-jamb>.09&&leaf-bar>.11,'lost inner door '+[x,jamb,leaf,bar])
  assert.ok(cast(0,2.5,-2.74,1,0,0)>5.4||!cast(0,2.5,-2.74,1,0,0),'blocked colonnade')
  assert.ok(Math.abs(cast(0,10.4,0,0,-1,0)-1.18)<.13,'sentry ridge height')
  if(x===-212.5625){
   // The much smaller gable at the eastern parapet has a real roof.
   const roof=cast(-202.5-x,8,854.19-z,0,-1,0)
   assert.ok(Math.abs(roof-4.08)<.088,'missing service gable '+roof)
   const slate=cast(-202.5-x,2.856,847.2-z,0,0,1)
   const rim=cast(-202.5-x+.183,2.856,847.2-z,0,0,1)
   assert.ok(slate-rim>.049,'octagonal vent lost its reveal '+[slate,rim])
  }
  for(const m of root.children)m.geometry.dispose()
 }
}

// Measure only the main hall. The skyline behind it and the low
// archers' tower can obscure a missing beam in the assembled view.
function checkHall(data){
 const tiles=new Map()
 for(const [key,pieces] of data.ramparts.tiles){
  const south=pieces.filter(p=>p.kind==='tower'&&p.side==='S'&&p.role==='gatehouse')
  if(south.length)tiles.set(key,south)
 }
 const y=data.surface(-88,839.7625),z=839.7625
 const origin=(u,h,v)=>new Vector3(-61+u,y+h,z+v)
 for(const level of [2,0,-1]){
  const root=new Group()
  drawRamparts(root,{ramparts:{tiles}},{x:-256,z:768},level,{})
  const solid=root.children.filter(m=>!m.material.transparent)
  const cast=(o,a,b,c,len=50)=>new Raycaster(o,new Vector3(a,b,c),0,len).intersectObjects(solid)[0]
  for(const [u,v,h] of [[0,0,16.45],[12,0,16.45],[0,4.73,12.53],[0,7.23,4.55]]){
   const sample=cast(origin(u,21,v),0,-1,0)?.point.y
   const roof=data.ground(u-61,z+v)
   assert.ok(Math.abs(roof-y-h)<.18&&Math.abs(sample-roof)<.19,'roof over hall '+[u,v,level,roof-y,sample-y])
  }
  for(const a of [-1,1]){
   assert.ok(!cast(origin(-24,2.26,a*5.11),1,0,0),'partition across arcade')
   if(level<0)continue
   const post=u=>cast(origin(u,2.281,a*8),0,0,-a)
   for(let i=0;i<8;i++){
    const x=40.26*(i/7-.5)
    assert.ok(post(x)?.distance<1.88,'missing gallery post '+[i,a])
    if(i<7)assert.ok(post(x+2.88)?.distance>3.48,'lost colonnade gap')
   }
   for(const v of [-4.28,0,4.28]){
    const p=cast(origin(a*24,2.277,v),-a,0,0)
    assert.ok(p?.distance<3.8,'missing gable post')
   }
  }
  for(const mesh of root.children)mesh.geometry.dispose()
 }
}

function checkCornerShops(data){
 const plot=data.buildings.find(f=>f.left===-197.375&&f.top===733.375)
 assert.ok(claimsRamparts(plot)&&plot.pts.length===88)
 const base=data.land(-166,810)+.092
 const x=-165.58,z=814.82
 assert.ok(Math.abs(data.soffit(x,z,base)-base-5.085)<.01,'shop canopy clearance')
 for(const level of [2,0,-1]){
  const root=new Group()
  drawRamparts(root,data,{x:-256,z:768},level,{})
  const solid=root.children.filter(m=>!m.material.transparent)
  const hit=(x,z,h,d)=>new Raycaster(new Vector3(x,base+h,z),new Vector3(0,d,0),0,30)
   .intersectObjects(solid)[0]?.point.y
  for(const [x,z] of [[-178,782],[-176,758],[-185,801],[-160,785],[-161,772],[-163,781]]){
   const visible=hit(x,z,27,-1),floor=data.ground(x,z)
   assert.ok(Math.abs(floor-visible)<.073,'garden roof gap '+[x,z,level,visible,floor])
   assert.ok(floor>base+14.83&&floor<base+19.4,'incorrect cornice height')
   if(x<-168)assert.ok(Math.abs(floor-base-19.356)<.03,'missing rooftop terrace')
  }
  if(level>=0)assert.ok(Math.abs(hit(x,z,2,1)-base-5.085)<.057,'missing canopy')
  for(const mesh of root.children)mesh.geometry.dispose()
 }
}

function verifyWalks(data,world,surface,isolated=false){
 const foot=[.34,1.77,.45,'pedestrian']
 const cycle=[.302,1.82,.47,'ground']
 const car=[.96,2.16,.28,'ground']

 function travel(path,body,check,street=false){
  const [[x,z]]=path,limit=!street&&body!==car?Infinity:data.land(x,z)+.28
  const p={x,z,y:surface(x,z,limit)}
  let distance=0
  for(const [u,v] of path.slice(1)){
   const dx=u-p.x,dz=v-p.z,length=Math.hypot(dx,dz),n=Math.ceil(length/.23)
   distance+=length
   for(let i=0;i<n;i++){
    assert.ok(!world.move(p,dx/n,dz/n,...body),'obstruction at '+JSON.stringify(p))
    const y=world.ground(p.x,p.z,p.y+body[2])
    assert.ok(Math.abs(y-p.y)<.21,'disconnected grade at '+JSON.stringify(p))
    p.y=y
    check?.(p.y-data.land(p.x,p.z),p)
   }
   assert.ok(Math.hypot(p.x-u,p.z-v)<.001,'missed '+[u,v])
  }
  return {distance,p}
 }

 // Both side passages must keep their paving through the wall and
 // join the first surveyed footway on each side of the bridge.
 for(const path of [
  [[-801.2,829],[-801.2,844],[-799.125,851.625],[-798.875,868.75],[-799.5,876]],
  [[-765.5,829],[-765.5,844],[-766.125,854.75],[-773.25,868.75],[-775.875,876]]
 ]){
  for(const direction of [path,path.toReversed()])for(const body of [foot,cycle]){
   const ride=body===cycle,dir=direction===path?-1:1
   const orbit=ride?new Vector3(0,.86,5.9*dir):new Vector3(0,.13,dir)
   const reach=ride?orbit.length():4.53
   orbit.normalize()
   travel(direction,body,(rise,p)=>{
    assert.ok(rise<.31,'climbed the wall at Zhuque')
    if(p.z<=831||p.z>=851)return
    assert.ok(rise>.03,'missing Zhuque paving at '+[p.x,p.z])
    if(!isolated){
     const base=new Vector3(p.x,p.y+(ride?1.46:1.56),p.z)
     assert.ok(world.cameraClearance(base,orbit,reach)>reach-.013,'caught the side vault at '+[p.x,p.z])
    }
   },true)
  }
 }

 // The eastern shoulder is open on foot up to the start of the
 // avenue trees farther along Shuncheng Road.
 travel([[-745,832.03],[-635,831.68]],foot,h=>assert.ok(h<.29,'climbed a wall on Shuncheng Road'),true)
 const plate={x:-808.36,z:831.25}
 plate.y=surface(plate.x,plate.z,data.land(plate.x,plate.z)+.3)
 assert.ok(world.move(plate,0,0,...foot),'walked through street sign')
 for(const x of [-807,-795.3,-783.3,-771.2]){
  const land=data.land(x,831.8)
  assert.ok(surface(x,831.8,land+.3)>land+.05,'bare ground beside pier at '+x)
 }

 // Cross each open bastion west of the third sentry. Check the
 // centre of the walk as well as the two rows of street furniture.
 for(const [x,z] of [[-611.375,858],[-741.1875,860]]){
  const path=[[x,842],[x,z],[x+7,z],[x+7,842]]
  travel(path,foot,h=>assert.ok(h>10&&h<14,'off the bastion'))
  travel(path.toReversed(),cycle)
 }
 // Walk beside the bins and ride below the hanging lanterns.
 for(const z of [837.94,847.51]){
  const path=[[-554,z],[-631,z]]
  travel(path,foot)
  travel(path.toReversed(),cycle)
 }
 for(const [x,z] of [[-571.77,848.27],[-612.5,837.08]]){
  assert.ok(world.move({x,z,y:surface(x,z)},0,0,...foot),'missed walk fixture '+[x,z])
 }

 // Follow the southern chamfer under the canopy at 2 South Street.
 const shopWalk=[[-167.15,816.49],[-164.12,813.34]]
 for(const path of [shopWalk,shopWalk.toReversed()]){
  travel(path,foot,h=>assert.ok(h<.4,'walked onto a shop canopy'))
 }
 const recess=[[-192.71,818.46],[-180,818.22]]
 for(const path of [recess,recess.toReversed()]){
  travel(path,foot,h=>assert.ok(h<.31,'stepped through the shop window'),true)
 }
 assert.ok(world.move({x:-166.23,z:814.14,y:surface(-165.53,814.84)},0,0,...foot),'entered jewellery shop')
 // Enter the gatehouse gallery from either end. Turn behind the
 // pillars, walk through all seven bays and return to the main deck.
 const hallWalk=surface(-88,839.76)
 // In both photographs the lanterns span the joins over the road.
 // Access to the gallery remains open at the end of the new screen.
 const gap=[[-116.45,841],[-116.45,851],[-108.3,851],[-105.4,851],[-105.4,841]]
 travel(gap,foot)
 travel(gap.toReversed(),cycle)
 for(const [x,z] of [[-109.76,846.52],[-124.72,846],[-138.91,846.28],[-154.79,846.74],
  [-170.74,847.56],[-187.74,848.414],[-112.34,846.423],[-121.35,845.775],[-113,847.02]]){
  assert.ok(world.move({x,z,y:surface(x,z)},0,0,...foot),'missed west fixture '+[x,z])
 }
 const railPath=[[-144,839.5],[-144,834.54],[-97,834.54],[-97,839.5]]
 travel(railPath,foot)
 travel(railPath.toReversed(),cycle)
 for(const [x,z] of [[-106,835.81],[-114.46,837.01],[-111.31,836.72],[-135.23,836.23]]){
  assert.ok(world.move({x,z,y:hallWalk},0,0,...foot),'missed approach fixture '+[x,z])
 }
 for(const side of [-1,1]){
  const z=839.7625+side*2.121,v=839.7625+side*5.11
  const aisle=[[-86,z],[-80.25,z],[-80.25,v],[-41.75,v],[-41.75,z],[-36,z]]
  for(const path of [aisle,aisle.toReversed()]){
   let top=-Infinity
   const {p}=travel(path,foot,(_,q)=>top=Math.max(top,q.y))
   assert.ok(Math.abs(top-hallWalk-1.148)<.04&&Math.abs(p.y-hallWalk)<.05,'broken gallery stairs')
  }
  travel([[-61,839.7625+side*9.75],[-61,v]],foot)
  assert.ok(world.move({x:-61+side*20.13,z:839.7625,y:hallWalk+1.148},0,0,...foot),'passed through gallery post')
  assert.ok(world.move({x:-61,z:839.7625+side*4.05,y:hallWalk+1.148},0,0,...foot),'entered sealed main hall')
 }
 // The three western sentry houses have stairs up to a sheltered
 // public colonnade. The brick room and its posts are solid.
 for(const [x,z] of [[-212.5625,852.975],[-347.75,851.85],[-480.4375,854.225]]){
  const walk=[[x,z-7],[x,z-2.704],[x+3.711,z-2.704]]
  const deck=surface(x,z-6.8)
  const out=travel(walk,foot)
  assert.ok(Math.abs(out.p.y-deck-.55)<.04,'missed sentry platform')
  travel(walk.toReversed(),foot)
  const stand=(u,v)=>({x:x+u,z:z+v,y:deck+.55})
  assert.ok(world.move(stand(0,-1.736),0,0,...foot),'entered masonry room')
  assert.ok(world.move(stand(-1.458,-3.746),0,0,...foot),'unprotected sentry pillar')
 }
 // The first tower's east side leaves room to walk to the two
 // entrance bays. Its lantern post and the bins are solid.
 const lane=[[-205.94,846],[-205.94,857.88]]
 for(const path of [lane,lane.toReversed()])travel(path,foot)
 for(const [x,z] of [[-200.8,849.26],[-210.14,847.87],[-204.89,849.19],[-204,854.6]]){
  const p={x,z,y:surface(-205.94,z)}
  assert.ok(world.move(p,0,0,...foot),'missed tower side fixture '+[x,z])
 }
 // The grade changes on the way to the level platform at Yongning.
 // Follow both transitions to catch a vertical seam at the abutments.
 if(!isolated){
  const base=data.grade(-63,918.36)
  assert.ok(Math.abs(surface(-63,910)-base-12)<.02,'arrow tower platform')
  for(const x of [-111,-10.96]){
   let previous=surface(x,855)
   for(let i=1;i<=440;i++){
    const z=855+i*.15,y=surface(x,z)
    assert.ok(Math.abs(previous-y)<.012,'disconnected gallery slope '+[x,z,y])
    previous=y
   }
   assert.ok(Math.abs(previous-base-12)<.02,'uneven south apron at '+x)
  }
  for(const start of [-251,-5]){
   let previous=surface(start,841)
   for(let i=1;i<=720;i++){
    const x=start+i*.15625,y=surface(x,841)
    assert.ok(Math.abs(previous-y)<.028,'steep curtain joint at '+[x,y])
    previous=y
   }
  }
 }
 // The west and east galleries continue towards the river. An old
 // building footprint used to cut through the east walk at Z 945.
 for(const x of [-111.3,-11.6]){
  const walk=[[x,927.5],[x,951.5]]
  travel(walk,foot)
  travel(walk.toReversed(),cycle)
 }
 // Independent waypoints on the surveyed parapet, using the outer apron to
 // pass the four cardinal gatehouses. Close the circuit back at the bike.
 const path=[
  [-166,840.5],[-108,840],[-94,850],[-28,850],[-15,840],
  [810,840],[955,846],[1220,832],[1650,814],[2167,787],
  [2167,54],[2176,44],[2176,-14],[2164,-24],
  [2164,-1100],[2168,-1420],[2168,-1856],
  [700,-1835],[4,-1829],[-8,-1836],[-68,-1836],[-77,-1823],
  [-2059,-1794],[-2051,-1100],[-2051,-38],[-2060,-26],[-2060,36],[-2049,46],
  [-2046,844],[-1700,846],[-780,841],[-166,840.5]
 ]
 const loop=travel(path,cycle,(rise,p)=>assert.ok(rise>10&&rise<14,'off deck at '+JSON.stringify(p)))
 assert.ok(loop.distance>13600&&loop.distance<13900)
 travel(path.toReversed(),foot,(rise,p)=>assert.ok(rise>10&&rise<14,'off deck at '+JSON.stringify(p)))

 // The two marked flights used to be flat routes into the curtain.
 // Walk from street level to the wall, across the joint and down again.
 const approach=[[-2034.5,784],[-2034.5,786],[-2033.5,821],[-2038.25,837.25],
  [-2019.75,834],[-1982.875,831.875],[-1980.75,829.25]]
 for(const path of [approach,approach.toReversed()]){
  let highest=-Infinity
  const {p}=travel(path,foot,rise=>highest=Math.max(highest,rise))
  assert.ok(highest>11.3&&highest<12.7,'missed southwest access')
  assert.ok(p.y-data.land(p.x,p.z)<.27,'southwest descent missed ground')
 }
 const turn=[[-2046.125,825.625],[-2038.25,837.25],[-2021,844.125],[-1950,843.97]]
 for(const path of [turn,turn.toReversed()])travel(path,cycle,h=>assert.ok(h>10&&h<14))
 const step=[[-2042.42,841.55],[-2055.31,854.44],[-2063,854.44]]
 travel(step,foot)
 travel(step.toReversed(),foot)
 const pedestal=surface(-2055.31,854.44)
 assert.ok(Math.abs(pedestal-surface(-2042.42,841.55)-1.9)<.04,'southwest landing')
 assert.ok(!world.move({x:-2055.31,z:854.44,y:pedestal},0,0,...foot),'tower on open angle')
 assert.ok(world.move({x:-2065.42,z:854.44,y:pedestal},0,0,...foot),'missing round parapet')

 // The lower walk follows the outer edge of the park. Keep a clear
 // passage between the red railing and each of the two saplings.
 if(!isolated){
  const bank=[[-2100.8,774.9],[-2106.79,784.96],[-2111.87,794.11],
   [-2116.04,804.69],[-2116.25,838.92],[-2117.05,846.69],[-2118.86,855.99],
   [-2117.14,864.46],[-2115.04,872.8],[-2109.86,881.85],[-2105.14,887.79],
   [-2097.4,895.75],[-2088.84,900.2],[-2080.88,900.48],[-2073.6,898.23],
   [-2065.42,896.06],[-2019.71,896.05],[-2007.22,891.91],[-1997,886.81],[-1986.94,880.77]]
  for(const direction of [bank,bank.toReversed()]){
   let low=Infinity
   travel(direction,foot,(_,p)=>{
    low=Math.min(low,p.y-data.water(p.x,p.z))
    assert.notEqual(world.impact(p).kind,'water','submerged promenade')
   })
   assert.ok(low>.29&&low<.46,'walk at waterline '+low)
  }
  for(const [x,z] of [[-2117.9,838.85],[-2106.4,888.9],[-2080.65,902.15],[-2050,897.76]]){
   assert.ok(world.move({x,z,y:surface(x,z)},0,0,...foot),'missing red rail at '+[x,z])
  }
  for(const route of [
   [[-2075.4,841.97],[-2076.71,846.61],[-2078.24,852.04],[-2076.51,861.39],
    [-2071.94,866.93],[-2061.32,872.83],[-2053.54,871.48],[-2043.29,870.61]],
   [[-2076.71,846.61],[-2087.51,846.52],[-2090.59,848.12],[-2090.97,854.63],
    [-2088.87,861.39],[-2083.8,868.4],[-2076.64,873.94],[-2065.27,875.42],[-2061.32,872.83]],
   [[-2076.51,861.39],[-2083.8,868.4]]
  ]){
   travel(route,foot,h=>assert.ok(h<.18,'covered park path'))
   travel(route.toReversed(),cycle)
  }
 }

 function under(rise,p){assert.ok(rise<.2,'teleported above street at '+JSON.stringify(p))}
 if(isolated){
  const south=[-1477,-1469,-1357,-1350,-1069,-790,-777,-137.5,8,579,589,1430,1442,1451,1775]
  const north=[-1351,-1343,-107.6,21.9,1185,1617.5,1772]
  const west=[-1152,-1140,-1131,-1118,-72.5,74]
  const east=[-1181,-1168,-556,-511,-62.8,82.8]
  for(const x of south)travel([[x,788],[x,870]],car,under)
  for(const x of north)travel([[x,-1790],[x,-1870]],car,under)
  for(const z of west)travel([[-2030,z],[-2080,z]],car,under)
  for(const z of east)travel([[2150,z],[2190,z]],car,under)
 }
 // On each side of the visitor bridge a street, two walks and the
 // east shoulder all crest over the same single arch. Start and end
 // on dry ground to catch the old abrupt drop at the bridgeheads.
 if(!isolated){
  const crossing=(rise,p)=>{
   const grade=p.y-data.grade(p.x,p.z)
   assert.ok(grade>=-.03&&grade<.9,'lost roadway over moat at '+JSON.stringify(p))
  }
  for(const x of [-137.5,6.125]){
   for(const dx of [-3.27,0,3.27]){
    const route=[[x+dx,952],[x+dx,1021]]
    travel(x<0?route:route.toReversed(),car,crossing)
   }
   travel([[x+6.96,956],[x+6.96,1019]],cycle,crossing)
  }
  for(const path of [
   [[-143.875,952],[-143.875,966.25],[-144.625,1003.875],[-144.75,1017]],
   [[19.5,955],[19.5,960.125],[17.125,968.875],[16.875,1007.25],[17.375,1014.125],[17.8,1021]]
  ]){
   travel(path,foot,crossing)
   travel(path.toReversed(),cycle,crossing)
  }
  for(const [x,z] of [[-147.14,985],[-122.43,985],[-3.876,988],[21.04,988]]){
   const y=surface(x,z)
   assert.ok(world.move({x,y,z},0,0,...foot),'missing stone rail at '+[x,z])
  }
 }
 // The footbridge ends on the north tip of the lawn terrace. Both
 // sloping quays rise over the moat bed, independently of the road deck.
 assert.ok(Math.abs(surface(-63,999.44)-surface(-63,999.46))<.03,'ledge at bridge approach')
 if(!isolated){
  for(const [x,z] of [[-96,970.8],[-34,971],[-89,1009],[-37,1010.5]]){
   const y=surface(x,z)
   assert.ok(y-data.water(x,z)>2.62,'flooded quay at '+[x,z])
   assert.ok(Math.abs(y-data.grade(x,z))<.2,'quay misses street level at '+[x,z])
  }
 }
 for(const [x,z] of [[-96,972.08],[-30,972.33],[-100,1006.22],[-26,1007.58]]){
  const p={x,z,y:surface(x,z)}
  assert.ok(world.move(p,0,0,...foot),'missing riverside rail at '+[x,z])
 }
 for(const x of [-65.3,-63,-60.7]){
  for(let z=999.45;z<999.85;z+=.025){
   assert.ok(!world.move({x,z,y:surface(x,z)},0,0,.347,1.7,.14),'snag beside the last plank at '+[x,z])
  }
 }
 travel([[-63,1028],[-63,1001],[-63,981]],cycle)
 // The two outer walks rejoin the central aisle on the stone landing,
 // just clear of the chain housings. No invisible post blocks either.
 for(const s of [-1,1]){
  const x=-63+4.73*s
  const path=[[x,1002],[x,990.55],[x,989.32],[-63,989.32],[-63,977]]
  travel(path,foot)
  travel(path.toReversed(),foot)
  const rail=-63+s*2.829
  assert.ok(world.move({x:rail,z:993,y:surface(rail,993)},0,0,...foot),'missing central rail')
  assert.ok(!world.move({x:-63+5*s,z:993,y:surface(x,993)},0,0,...foot),'post in side walk')
 }
 const headroom=data.soffit(-63,984.79,surface(-63,984.79))-surface(-63,984.79)
 assert.ok(headroom>8.3&&headroom<8.9,'height of drawbridge crossbeam')
 // The open centre, four lanes under the west canopy and three
 // lanes to the east pass between the scanners and the kiosks.
 for(const x of [-75,-73,-71,-69,-63,-57,-55,-53]){
  travel([[x,1014],[x,1007],[-63,1005.1],[-63,994]],foot)
 }
 for(const x of [-78.92,-70,-68,-58,-56,-47.16]){
  const p={x,y:surface(x,1010.42),z:1010.42}
  assert.ok(world.move(p,0,0,...foot),'Missing ticket check at '+x)
 }
 for(const x of [-81.23,-44.82]){
  const y=surface(x,1010.42)
  const roof=data.soffit(x,1010.42,y)-y
  assert.ok(roof>3.09&&roof<3.26,'ticket kiosk roof '+[x,roof])
  const path=[[x,1013],[x,1009.16]]
  travel(path,foot)
  travel(path.toReversed(),foot)
  assert.ok(world.move({x,y,z:1007.98},0,0,...foot),'missing rail behind kiosk '+x)
 }
 // The square has two short flights beside the bridgeheads, a
 // three-step central platform and a level path past all six plinths.
 for(const x of [-119.625,-7.16]){
  const path=[[x,1026],[x,1013.42]]
  const {p}=travel(path,foot)
  assert.ok(p.y-data.land(p.x,p.z)>1.16,'missing side steps')
  travel(path.toReversed(),foot)
 }
 for(const x of [-71,-63,-55]){
  const {p}=travel([[x,1016.23],[x,1030]],foot)
  assert.ok(p.y-data.land(p.x,p.z)>.44,'missing podium at '+x)
  travel([[x,1030],[x,1046]],cycle)
 }
 // The shallow stone carving continues over the stair edges. Its
 // centre should have no step between the first and last riser.
 for(const x of [-64.81,-63,-61.19]){
  const path=[[x,1045],[x,1042]]
  travel(path,foot)
  travel(path.toReversed(),cycle)
  for(let z=1042.95;z<1044.29;z+=.05){
   const change=surface(x,z-.05)-surface(x,z)
   assert.ok(change>.007&&change<.019,'step on central carving')
  }
 }
 travel([[-118,1031],[-11,1031]],foot)
 for(const [x,z] of [[-107,1021.4],[-98,1021.5],[-89,1021.7],[-37.8,1022.6],[-28.7,1022.8],[-20.3,1022.9]]){
  const base=data.land(x,z)
  assert.ok(world.move({x,z,y:base+.065},0,0,...foot),'missing stone plinth at '+x)
  assert.ok(world.move({x,z,y:base+5.33},0,0,...foot),'missing bronze column at '+x)
 }
 if(!isolated){
  assert.ok(surface(-23,1040)-data.grade(-23,1040)<.27)
  assert.ok(!world.move({x:-23,z:1040,y:surface(-23,1040)},0,0,...foot),'house on east lawn')
 }
 // The two wings leave the city axis and both subway paths open.
 for(const x of [-65,-63,-61])travel([[x,1181.4],[x,1165]],cycle,under)
 travel([[-92.25,1161],[-92.25,1167.25],[-40.625,1166.75],[-40.625,1161]],foot,under)
 for(const [x,z] of [[-70,1180.04],[-82,1178.49],[-54,1180.04],[-45,1178.5],[-72,1178.91]]){
  const p={x,z,y:surface(x,z)}
  assert.ok(world.move(p,0,0,...foot),'walked through south square furniture at '+[x,z])
 }
 travel([[-63,1174],[-62.729,1066.81],[-63,1032],[-63,924],[-11,924],[-11,858],[-17,858],[-17,892],[-61,892],[-61,821]],foot)
 // There is space to step back and walk around the stone drum on
 // the east side of the court without crossing a shop wall.
 travel([[-63,938],[-56,933],[-56,926],[-51,926],[-51,931]],foot,under)
 for(const [x,z] of [[-63,919.86],[-69,919.86],[-60,919.86],[-43.29,920.91],[-82,922.57]]){
  assert.ok(world.move({x,z,y:data.land(x,z)+.11},0,0,...foot),'missing court obstacle at '+[x,z])
 }
 travel([[-53,923.94],[-53,919.39]],foot)
 for(const [x,z,u,v] of [[-39,-1920,-39,-1805],[-2140,2,-2028,2],[2266,13,2146,13]])
  travel([[x,z],[u,v]],foot,under)
 // A repeated stride can reach either side of this east ramp join within
 // micrometres. Mismatched bounds used to drop the walker through it.
 const seam=2210+1/3
 for(const dx of [-.00001,.00001]){
  assert.ok(Math.abs(surface(seam,-9)-surface(seam+dx,-9))<.01,'gap on east ramp')
 }
 // Enter each of the other barbicans from outside. Ascend the cart ramp,
 // cross the gatehouse apron and return to the court on the steps.
 for(const circuit of [
  [[-39,-1920],[-39,-1887],[-76,-1887],[-76,-1827],[3,-1827],[3,-1887],[-39,-1887],[-39,-1874]],
  [[2266,13],[2227,13],[2227,-9],[2176,-9],[2176,39],[2214,39]],
  [[-2140,2],[-2110,2],[-2110,-23],[-2060,-23],[-2060,32],[-2098,32]]
 ]){
  let highest=0
  const {p}=travel(circuit,foot,rise=>highest=Math.max(highest,rise))
  assert.ok(highest>11,'missed ascent at '+circuit[0])
  assert.ok(p.y-data.land(p.x,p.z)<.2,'missed return to court at '+circuit.at(-1))
 }
 // The rampart passage widens to five metres on the inside.
 for(const dir of [-1,1]){
  const x=-63+dir*2.104
  const p={x,y:data.land(x,971)+.105,z:971}
  assert.ok(world.move(p,0,0,...foot),'outer gate throat too wide')
  const v={x,y:data.land(x,966)+.105,z:966}
  assert.ok(!world.move(v,0,0,...foot),'inner gate throat too narrow')
 }
 // Follow the surveyed path from the bridge. Between the gate
 // leaves the walking and cycling cameras must clear the timber
 // transom. A steeper look down should pull in the camera instead.
 const tunnel=[[-63,982.1],[-63,953.7]]
 for(const path of [tunnel,tunnel.toReversed()]){
  const direction=Math.sign(path[0][1]-path[1][1])
  for(const body of [foot,cycle]){
   const ride=body===cycle
   const orbit=ride?new Vector3(0,.86,5.9*direction):new Vector3(0,.13,direction)
   const reach=ride?orbit.length():4.53
   orbit.normalize()
   travel(path,body,(_,p)=>{
    if(isolated)return
    const base=new Vector3(p.x,p.y+(ride?1.46:1.56),p.z)
    const room=world.cameraClearance(base,orbit,reach)
    assert.ok(room>reach-.013,'camera caught the lintel at '+p.z)
   })
  }
  if(!isolated){
   const base=new Vector3(-63,data.land(-63,973.32)+1.65,973.32-direction*2)
   const high=new Vector3(0,.84,direction).normalize()
   const stop=world.cameraClearance(base,high,5)
   assert.ok(stop>2.18&&stop<2.56,'camera passed through the wooden transom')
  }
 }
 // The original opening beneath Yongning gatehouse goes to South
 // Street. Stay on the mapped path and repeat at the edges of the
 // narrower arch. The chase camera must clear the change of section.
 for(const x of [-63,-61,-59])for(const dir of [-1,1]){
  const path=[[x,818.8],[x,860.15]]
  for(const body of [foot,cycle]){
   const ride=body===cycle
   const orbit=ride?new Vector3(0,.86,5.9*dir):new Vector3(0,.13,dir)
   const reach=ride?orbit.length():4.53
   orbit.normalize()
   travel(dir>0?path.toReversed():path,body,(_,p)=>{
    assert.ok(p.y-data.land(p.x,p.z)<.21,'entered the wall walk from the gate')
    if(isolated)return
    const base=new Vector3(p.x,p.y+(ride?1.46:1.56),p.z)
    const room=world.cameraClearance(base,orbit,reach)
    assert.ok(room>reach-.013,'camera caught gate rebate at '+[x,p.z,room])
   })
  }
 }
 for(const dir of [-1,1]){
  const x=-61+dir*2.44
  for(const z of [825,841,844,850]){
   const p={x,y:data.land(x,z)+.105,z}
   assert.equal(!!world.move(p,0,0,...foot),z>843.68,'wrong passage width at '+[x,z])
  }
 }
 const cityApron=[[-94,850],[-28,850]]
 for(const path of [cityApron,cityApron.toReversed()]){
  for(const body of [foot,cycle])travel(path,body,h=>assert.ok(h>11&&h<13,'lost upper apron'))
 }
 // Cross the top of the moon gate, including both sloped wings.
 const crest=[[-112,916],[-112,940],[-112,957],[-87,957],
  [-73,960.6],[-53,960.6],[-39,957],[-9,957],[-9,940],[-9,916]]
 for(const path of [crest,crest.toReversed()]){
  travel(path,foot,dy=>assert.ok(dy>9.36&&dy<13.4,'break in moon gate walk '+dy))
  travel(path,cycle,dy=>assert.ok(dy>9.36&&dy<13.4,'break in moon gate cycle path '+dy))
 }
 // The apron is narrowest in front of the arrow tower. Both ends
 // open onto the gallery where the crenels flank the plain screen.
 const apron=[[-101,916.35],[-25,916.35]]
 travel(apron,foot,dy=>assert.ok(dy>10&&dy<14,'arrow tower apron'))
 travel(apron.toReversed(),foot)
 // There is a level path behind the arrow tower. Walk the full
 // width of the rear gallery and ride back past the three doors.
 const gallery=[[-101,899.25],[-63,899.25],[-23,899.25]]
 travel(gallery,foot,h=>assert.ok(h>10&&h<14,'missed rear platform'))
 travel(gallery.toReversed(),cycle,h=>assert.ok(h>10&&h<14,'missed rear cycle path'))
 const climb=travel([[-63,1000],[-63,924],[-110,924],[-110,858],[-104,858],[-104,897],[-97,897],[-97,842]],foot)
 assert.ok(climb.p.y-data.land(-97,842)>11)
 const descent=travel([[-25,842],[-25,890],[-62,890]],foot)
 assert.ok(descent.p.y-data.land(-62,890)<.2)
 for(const [x,z] of [[8,840],[-166,841]]){
  const base=data.land(x,z),down={x:0,y:-1,z:0}
  assert.ok(world.trace({x,y:base+15,z},down,6,false)<4,'camera passed through deck')
 }
 const arch=data.land(-63,971)
 assert.ok(data.soffit(-63,971,arch)>arch+4,'low arch')
 assert.ok(world.move({x:-167,z:848,y:surface(-167,841)},0,0,...cycle),'no parapet at deck height')
 assert.ok(world.move({x:-167,z:848,y:data.land(-167,847)},0,0,...foot),'no wall at street height')
 assert.ok(!world.move({x:-166,z:840.5,y:surface(-166,840.5)},0,0,...cycle))
 // Raycast the actual streamed meshes separately. An uncut decorative face
 // across a portal would be invisible to the movement checks.
 const uniforms={}
 for(const level of [-2,0,2]){
  const root=new Group()
  for(const x of [-256,0])for(const z of [768,1024])drawRamparts(root,data,{x,z},level,uniforms)
  if(level===2)for(const x of [-2304,-2048])for(const z of [-256,0])
   drawRamparts(root,data,{x,z},level,uniforms)
  if(level===2)for(const x of [-256,0])drawRamparts(root,data,{x,z:-2048},level,uniforms)
  for(const x of [-2304,-2048])drawRamparts(root,data,{x,z:768},level,uniforms)
  for(const x of [-1024,-768])drawRamparts(root,data,{x,z:768},level,uniforms)
  const opaque=root.children.filter(m=>!m.material.transparent)
  for(const mesh of opaque){
   const {attributes}=mesh.geometry
   for(const a of Object.values(attributes)){
    assert.equal(a.count,attributes.position.count)
    assert.ok(a.array.every(Number.isFinite))
   }
  }
  function hit(x,y,z,dx,dy,dz,len){
   const ray=new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,len)
   return ray.intersectObjects(opaque)[0]
  }
  const ray=(...args)=>hit(...args)?.point
  // The four visible crowns and the collision ceiling must agree at
  // both ends and midway. Check the side passages below the vault too.
  for(const [x,r] of [[-801.2,4],[-789.4,4.2],[-777.38,4.2],[-765.5,4]]){
   const ground=data.land(x,841),deck=surface(x,841)
   for(const z of [835,841,847]){
    const y=ray(x,ground+2,z,0,1,0,11)?.y
    assert.ok(Math.abs(deck-y-3.25)<.13,'Zhuque crown '+[x,z,y,level])
    assert.ok(Math.abs(data.soffit(x,z,ground)-y)<.18,'Zhuque soffit '+[x,z,y])
   }
   for(const s of [-1,1]){
    assert.ok(!ray(x,ground+2.12,841,0,0,s,12),'blocked Zhuque portal '+[x,s])
    const inside=ray(x,ground+1.5,841,s,0,0,6)
    assert.ok(Math.abs(inside?.x-x-s*r)<.09,'span '+x)
   }
  }
  for(const side of [-1,1]){
   const x=-795.32,deck=surface(x,841)
   const face=h=>ray(x,deck-h,841+side*15,0,0,-side,13)?.z
   const toe=face(8.5),lip=face(2.5)
   assert.ok(Math.abs((toe-lip)*side-.624)<.04,'Zhuque wall slope '+[toe,lip,level])
   assert.ok(Math.abs(surface(x,toe)-(deck-8.5))<.05,'Zhuque face collision')
   assert.ok(world.move({x,z:toe,y:data.land(x,toe)},0,0,...foot),'hollow Zhuque pier')
  }
  // The old curtain has a straight skyline behind the bastion.
  // Bracket the visible face on its incline with two contact samples.
  for(const x of [-745,-731,-687,-646,-639]){
   const y=surface(x,841)
   const face=h=>ray(x,y-h,829,0,0,1,10)?.z
   const lip=face(1),mid=face(6),toe=face(11)
   const coping=lip+(lip-toe)/10
   const edge=830.4-(x+777.875)/320.375
   assert.ok(Math.abs(coping-(833.875+(x+752.25)*2.625/129))<.044,'stepped curtain '+[x,coping])
   assert.ok(Math.abs(toe+(toe-lip)/10-edge-2.2)<.05,'lost shoulder '+[x,toe])
   assert.ok(surface(x,mid-.031)<y-6&&surface(x,mid+.031)>y-6,'slope contact '+[level,x,mid])
  }
  if(level===2)for(const [x,z] of [[-801.2,841],[-799.5,850],[-765.5,841],[-766,853]]){
   const h=data.land(x,z)
   const top=ray(x,h+1,z,0,-1,0,1)?.y
   assert.ok(Math.abs(top-surface(x,z,h+.3))<.025,'paving level '+[x,z])
  }

  for(const [x,z] of [[-611.375,854.85],[-741.1875,857.1]]){
   assert.ok(!ray(x,surface(x,z)+.09,z,0,1,0,16),'unexpected roof on open bastion')
  }
  // Meet the rendered park path on both sides of each oblique
  // joint. A small vertical mismatch shows grass across the seam.
  for(const [x,z] of [[-799.125,851.625],[-766.125,854.75]]){
   const land=data.land(x,z)
   const y=ray(x,land+1,z-.006,0,-1,0,1)?.y
   assert.ok(Math.abs(y-land-.046)<.003,'open paving joint at '+[x,z,y])
  }
  // Compare the clear edge of the first two poles with the lanterns
  // suspended towards the path. There must be space to ride beneath.
  if(level===2)for(const x of [-571.77,-586.86]){
   const deck=surface(x,847.51)
   const post=ray(x,deck+2,847,0,0,1,1.5)
   const lantern=ray(x,deck+3.86,847,0,0,1,1.5)
   assert.ok(Math.abs(post?.z-848.22)<.04,'pole missing from collision point '+x)
   assert.ok(Math.abs(lantern?.z-847.47)<.04,'lantern reach over walk '+x)
   assert.ok(!ray(x,deck+.08,847.69,0,1,0,1.82),'lantern below riding height '+x)
  }
  // The lens can peer through a crenel but must hit the neighbouring
  // merlon. Compare their tops and the low inner parapet to the walk.
  if(level===2)for(const [x,h] of [[-540.61,1.09],[-539.27,1.76]]){
   const deck=surface(x,842)
   for(const [z,height] of [[849.02,h],[835.5,.88]]){
    const y=ray(x,deck+2.1,z,0,-1,0,2.29)?.y
    assert.ok(Math.abs(y-deck-height)<.035,'parapet height '+[x,z,y])
    assert.ok(Math.abs(y-data.ground(x,z))<.035,'parapet contact '+[x,z])
   }
   for(const rise of [.74,1.14,1.42,1.8]){
    const y=deck+rise,z=849.62
    const hit=ray(x,y,z,0,0,-1,1.03)
    assert.equal(!!hit,h>rise,'misplaced crenel '+x)
    const stop=data.trace({x,y,z},{x:0,y:0,z:-1},1.03)
    assert.ok(Math.abs(stop-(hit?z-hit.z:1.03))<.003,'parapet face mismatch '+[x,rise,stop])
   }
  }

  // The top of the old octagonal footprint is almost flush. A
  // roof over the round platform cannot stand in for the lost tower.
  assert.ok(!ray(-2055.31,pedestal+.11,854.44,0,1,0,18),'roof on southwest corner')
  for(const [x,z] of [[-2034.23,795],[-2033.76,811.84],[-1997,832.71],[-2016.125,833.79]]){
   const deck=surface(x,z)
   const foot=hit(x,deck+.6,z,0,-1,0,1)
   assert.ok(Math.abs(foot?.point.y-deck)<.17,'missing stair '+[x,z,level])
   assert.ok(foot?.face.normal.y>.87,'inverted stair '+[x,z,level])
  }
  // On the south-west face the upper courses step back towards
  // the walk. The ground contact must follow the same taper.
  const bearing=139*Math.PI/180,dx=Math.cos(bearing),dz=Math.sin(bearing)
  const x=-2055.31+dx*15,z=854.44+dz*15
  const sample=h=>hit(x,pedestal-h,z,-dx,0,-dz,8)?.distance
  for(const depth of [2.7,10.7]){
   const distance=sample(depth)
   const y=surface(x-dx*distance,z-dz*distance)
   assert.ok(Math.abs(y-pedestal+depth)<.04,'open taper '+[depth,y,pedestal])
  }
  assert.ok(Math.abs(sample(2.7)-sample(10.7)-.88)<.034,'vertical southwest wall')
  const trace=ray(-2055.31,pedestal+.61,854.44,0,-1,0,1)
  assert.ok(Math.abs(trace?.y-pedestal)<.052,'missing southwest platform')
  for(const [x,z] of [[-166,840.5],[8,840],[-63,1000],[-63,1028],[-97,874],[-96,970.8],[-34,971],[-89,1009],[-37,1010.5]]){
   const y=surface(x,z)
   const deck=hit(x,y+1.1,z,0,-1,0,2)
   assert.ok(Math.abs(deck?.point.y-y)<.055,'missing tread at '+[x,z,level])
   assert.ok(deck.face.normal.y>.9,'paving receives sun on its underside at '+[x,z,level])
  }
  for(const [x,z] of [[-107,1021.38],[-97.86,1021.54],[-89.06,1021.7],[-37.77,1022.61],[-28.7,1022.77],[-20.34,1022.92]]){
   const y=data.land(x,z)
   assert.ok(ray(x,y+5,z+1.84,0,0,-1,2),'missing column at '+[x,z,level])
   assert.ok(ray(x,y+12.05,z+1.84,0,0,-1,2),'missing finial at '+[x,z,level])
  }
  for(const [x,z] of [[-119.625,1022.26],[-7.16,1013.41],[-69,1020.51],[-64,1041.76],[-64,1043.23],[-62.11,1043.82],[-86,1030]]){
   const y=surface(x,z)
   assert.ok(Math.abs(y-ray(x,y+1.42,z,0,-1,0,2.1)?.y)<.042,'missing terrace at '+[x,z,level])
  }
  if(!isolated){
   for(const [x,z] of [[-2116.01,814.55],[-2111.39,878.93],[-2102.61,890.27],[-2086,900.27],[-2041.42,896.07]]){
    const y=surface(x,z)
    const paving=hit(x,y+.73,z,0,-1,0,1.1)
    assert.ok(Math.abs(paving?.point.y-y)<.051,'invisible waterside paving '+[x,z,level])
    assert.ok(paving.face.normal.y>.94,'inverted promenade '+[x,z,level])
   }
   // The lighter stone band, west joint and lower masonry share
   // the battered surface. Test both sides of its diagonals.
   for(const [x,z] of [[-2110.272,876.045],[-2108.777,878.675],[-2108.269,878.823],
    [-2107.87,880.423],[-2104.668,883.844],[-2100.356,887.684],[-2090.742,895.463]]){
    const y=surface(x,z),face=hit(x,y+.65,z,0,-1,0,1.1)
    assert.ok(Math.abs(face?.point.y-y)<.07,'misaligned embankment '+[x,z,level])
    assert.ok(face.face.normal.y>.2,'inverted embankment '+[x,z,level])
   }
   for(const [x,z] of [[-144.2,985],[-125.1,985],[-1.7,988],[17,988]]){
    const y=surface(x,z),water=data.water(x,z)
    const seen=ray(x,y+.5,z,0,-1,0,1)?.y
    assert.ok(Math.abs(y-seen)<.045,'invisible walk over water at '+[x,z,level])
    const vault=ray(x,water+.26,z,0,1,0,4)?.y
    assert.ok(vault>water+2.09,'blocked moat at '+[x,z,level])
    assert.ok(Math.abs(vault-data.soffit(x,z,water))<.13,'clearance at '+[x,z,level])
   }
  }
  for(const [x,low,high] of [[-63,4.26,4.59],[-59.93,2,2.3],[-68.97,3.1,3.34]]){
   const z=919.86,y=data.land(x,z)
   const h=ray(x,y+5.4,z,0,-1,0,5.5)?.y-y
   assert.ok(h>low&&h<high,'outer court silhouette '+[x,h,level])
  }
  for(const x of [-65.829,-60.171]){
   const y=surface(x,993)
   assert.ok(ray(x-.82,y+.91,993,1,0,0,1.36),'missing central top rail')
  }
  if(level>=0){
   const y0=surface(-63,984.79)
   const lintel=ray(-63,y0+1.6,984.79,0,1,0,13)
   assert.ok(Math.abs(lintel?.y-y0-headroom)<.067,'mismatched drawbridge clearance')
   for(const x of [-70,-54]){
    const y=surface(x,1180.04)
    const post=ray(x,y+1.29,1180.04,0,-1,0,.4)
    assert.ok(post,'south square folding rail has no visible top at '+x)
   }
   // Across the Yongning court two gallery eaves project over the rear
   // path. Over the outer brick face only the crown roof projects.
   const y=surface(-63,910)
   const canopy=(z,above)=>ray(-57.62,y+above,z,0,1,0,17)?.y-y
   const low=canopy(902.56,1.1),high=canopy(902.56,6.8)
   assert.ok(low>4.1&&low<5.4,'missing gallery roof above the timber doors')
   assert.ok(high>9.7&&high<11.2,'missing eaves above the lattice')
   // At 30.3 degrees from the court path a sliver of the hip
   // is visible between the lower eave and the 20.1 m ridge.
   const slope=.584,unit=1/Math.hypot(1,slope)
   const hip=ray(-61.1,y-10.4,858.4,0,slope*unit,unit,68)
   assert.ok(hip?.z>904&&hip.z<909.8,'main roof hidden behind the eave from the courtyard')
   const longer=canopy(901.84,1.1)
   assert.ok(longer>3.63&&longer<4.13,'missing lower overhang '+longer)
   const front=canopy(917.16,1.1)
   assert.ok(front>14.3&&front<16,'gallery on the arrow slit face')
  }
  if(level===2){
   // Look through a low opening in the south parapet, then turn
   // towards the jamb. There should still be solid brick above it.
   const deck=surface(-164.59,841)
   const slit=(x,h,dx=0)=>ray(x,deck+h,847.05,dx,0,Math.sqrt(1-dx*dx),1.45)
   assert.equal(slit(-164.59,.145),undefined,'filled lower opening')
   const jamb=slit(-164.7,.145,.252)
   assert.ok(jamb?.z>847.55&&jamb.z<848.1,'missing inside return')
   assert.ok(slit(-164.28,.145)&&slit(-164.59,.52)&&slit(-164.59,1.51),'missing solid brick')

   // The arch ring projects beyond the spandrel at Yongning. Above
   // the court the arrow shutters sit well behind the brick piers.
   const crown=ray(-63,data.land(-63,971)+2,971,0,1,0,8).y
   const recess=h=>ray(-63,crown+h,977.5,0,0,-1,6)?.z
   assert.ok(recess(.69)-recess(1.22)>.016,'missing outer ring at the crown')
   // The covered screen has shallow crenels on the two wings.
   const cap=x=>ray(x,surface(-63,910)+.857,919,0,0,-1,2.13)
   for(const [gap,merlon] of [[-89.23,-90.72],[-37.02,-38.38]]){
    assert.ok(!cap(gap)&&cap(merlon),'missing low battlement '+gap)
   }
   assert.ok(!cap(-63),'merlon in front of arrow tower')
   const gallery=surface(-63,910)+2.7
   const arrow=x=>ray(x,gallery,922,0,0,-1,9)?.z
   const reveal=arrow(-63)-arrow(-61.24)
   assert.ok(reveal>.26&&reveal<1,'flat archery opening at Yongning')

   assert.equal(ray(-2016,data.land(-2048,2)+2,2,-1,0,0,124),undefined)
   for(const [x,z] of [[-1999,2],[-2023,16],[-2150,4]]){
    const y=surface(x,z)
    assert.ok(Math.abs(ray(x,y+1,z,0,-1,0,2)?.y-y)<.03,'missing forecourt paving at '+[x,z])
   }
   const y=surface(-39,-1826)
   assert.equal(ray(-39,y+.82,-1826,0,1,0,26),undefined,'lost gatehouse blocks north wall')
   assert.ok(!world.move({x:-39,z:-1826,y},0,0,...foot),'lost gatehouse has collision')
   const rear=ray(-39,y+7,-1826,0,0,-1,90)
   assert.ok(rear?.z<-1888&&rear.z>-1902,'expected view to north archers’ gallery')
   // Check the headroom in the middle and near both haunches. The
   // survey collision must follow the vault, including the camera arc.
   for(const [x,z] of [[-63,971],[-64.75,971],[-61.25,971],[-63,972.91]]){
    const base=data.land(x,z)
    const soffit=ray(x,base+1.6,z,0,1,0,12)
    assert.ok(soffit?.y>base+4.1,'blocked outer gate')
    assert.ok(Math.abs(data.soffit(x,z,base)-soffit.y)<.29,'southern arch clearance '+[x,z])
   }
   const invert=data.land(-63,973.32)
   const gate=ray(-63,invert+1.6,973.32,0,1,0,12)
   const clear=gate?.y-invert-.105
   assert.ok(clear>3.1&&clear<3.4,'wooden transom height '+clear)
   assert.ok(Math.abs(data.soffit(-63,973.32,invert)-gate.y)<.01,'transom collider')
   for(const z of [959.3,964.45,969.4,969.57,971.81]){
    for(const x of [-63,-61.49,-64.51]){
     const y=data.land(x,z)
     const h=ray(x,y+1.5,z,0,1,0,12)?.y
     assert.ok(Math.abs(data.soffit(x,z,y)-h)<.29,'gate throat '+[x,z])
     if(x===-63)assert.ok(Math.abs(h-y-(z<969.47?6.61:5.046))<.22,'gate barrel '+[z,h-y])
    }
   }
   // The 6.1 by 8.8 m arch comes from the city, the 5.1 by
   // 5 m arch from the courtyard. Probe the seam and both mouths.
   for(const z of [822.34,835,843.56,843.82,847,851.08]){
    const expected=z<843.68?8.8:5
    for(const x of [-62.93,-61,-59.07]){
     const ground=data.land(x,z),eye=ground+1.643
     const hit=ray(x,eye,z,0,1,0,10)?.y
     const clear=data.soffit(x,z,ground)
     assert.ok(Math.abs(clear-hit)<.362,'invisible gate ceiling '+[x,z,hit,clear])
     if(x===-61)assert.ok(Math.abs(hit-ground-.105-expected)<.48,'gate height '+[z,hit-ground])
    }
   }
   const entrance=data.land(-61,838)
   assert.ok(Math.abs(ray(-61,entrance+6.8,838,0,0,1,9)?.z-843.68)<.06,'missing rebate')
   assert.equal(ray(-61,entrance+1.63,819,0,0,1,44),undefined,'sealed South Street passage')
   // Both passage roofs meet their level extension at Z 897.88.
   for(const mid of [-110.5,-11.875])for(const z of [864,883,897.38,898.38,899.86,901.36,916]){
    for(const x of [mid-1.48,mid,mid+1.48]){
     const base=data.land(x,z)
     const soffit=ray(x,base+1.73,z,0,1,0,10)
     const clearance=data.soffit(x,z,base)
     assert.ok(soffit?.y>base+5.63,'blocked side passage '+[x,z])
     assert.ok(Math.abs(soffit.y-clearance)<.423,'side vault section '+[x,z,clearance,soffit.y])
    }
   }
   for(const x of [-41.46,-39,-36.54]){
    const start=data.land(x,-1896)+2
    const ceiling=ray(x,start,-1896,0,1,0,15)
    const clear=data.soffit(x,-1896,start)
    assert.ok(ceiling?.y-start>(x===-39?6.45:4.8),'low gate vault')
    assert.ok(Math.abs(clear-ceiling.y)<.31,'collision does not match the visible arch')
   }
  }
  assert.equal(ray(8,data.land(8,841)+2,866,0,0,-1,52),undefined)
  assert.equal(ray(-63,surface(-63,1028)+1.8,1028,0,0,-1,104),undefined)
  assert.equal(ray(-110,data.land(-110,885)+2,923,0,0,-1,65),undefined)
  for(const x of [-65.66,-60.34]){
   const y=data.land(-63,971)+2
   assert.ok(ray(x,y,982,0,0,-1,8),'gap in bridge portal')
   assert.ok(Math.abs(ray(x,y,942,0,0,1,17)?.z-958.2)<.071,'gap behind bridge portal')
  }
  const eye=data.land(-63,973.32)+1.73
  assert.equal(ray(-63,eye,981,0,0,-1,47),undefined,'closed view into the moon court')
  assert.ok(ray(-63,surface(-63,971)-7.21,998,0,0,-1,28),'missing transom')
  for(const side of [-1,1]){
   const z=968.75,x=-63+side*(side<0?16:16.5)
   const high=surface(-63,971)
   const hits=[1.8,6.3,9.8].map(drop=>ray(x+side*3,high-drop,z,-side,0,0,4))
   assert.ok(hits.every(h=>h&&Math.abs(data.ground(h.x,z)-h.y)<.14),'outer gate batter')
   assert.ok(Math.abs(hits[0].x-hits[2].x)>.8,'vertical gate buttress')
  }
  assert.ok(ray(-165,data.land(-165,840)+2,864,0,0,-1,34),'missing curtain wall')
 }
 console.log(isolated?'Isolated wall':'City wall',Math.round(loop.distance),'m cycle loop, four ascents and descents')
}

// The mapped path on the crest belongs to the wall walk. Its generic
// ground ribbon crossed the side passages and showed through the paving
// at grazing angles. Keep both park paths and the traffic lanes below it.
function checkPaving(data){
 const root=new Group(),uniforms={}
 for(const x of [-801.2,-765.5])drawPaving(root,data,data.tile(x,841),2,uniforms)
 function street(x,z){
  const ray=new Raycaster(new Vector3(x,data.land(x,z)+1,z),new Vector3(0,-1,0),0,1.2)
  return ray.intersectObject(root,true)[0]
 }
 for(const [x,z] of [[-755.63,852.24],[-864.52,851.38]]){
  const stand=data.plants.stand(data.tile(x,z))
  assert.ok(!stand.some(p=>p.h>12&&Math.hypot(p.x-x,p.z-z)<1.5),'tree through the bastion '+[x,z])
 }
 const verge=data.plants.stand(data.tile(-637,832))
 assert.ok(verge.some(p=>Math.hypot(p.x+627.73,p.z-831.66)<1&&p.h>5),'lost avenue east of the shoulder')
 const way=data.ways.find(f=>f.type===20&&f.pts[0]===-484.25&&f.pts[1]===840.875)
 assert.ok(data.junctions.ways(data.tile(-801,841)).has(way),'lost mapped wall path')
 for(const x of [-801.2,-765.5])assert.ok(!street(x,841.4),'wall path drawn on street '+x)
 for(const [x,z] of [[-799,858],[-769,860],[-789.6,841.4],[-777.4,841.4]]){
  assert.ok(street(x,z),'missing street or park paving at '+[x,z])
 }
}

isolatedWall()
const scene=layoutSurface(bytes,JSON.parse(city('survey.json')))
const world=scene.createSpace(JSON.parse(city('map.json')))
const {data}=scene
verifyWalks(data,world,data.surface.bind(data))
checkPaving(data)
for(const compact of [true,false]){
 const people=pedestrians(data,compact)
 const eye={x:-63,z:1028,y:world.height(-63,1028)}
 const crossing=a=>a.z>978&&a.z<1030&&Math.abs(a.x+63)<6
 let looking=0,walking=0
 for(let i=0;i<112;i++){
  people.update(i*.178,eye,15.6)
  const deck=data.life.walkers.filter(crossing)
  assert.ok(deck.length>=10,'empty bridge in visiting hours')
  for(const a of deck){
   const {x,y,z}=a
   assert.ok(Math.abs(x+63)>1.1)
   assert.ok(Math.abs(world.height(x,z,y+.22)-y)<.023,'visitor left the bridge')
   assert.ok(!world.move({x,y,z},0,0,.347,1.7,.14))
   if(a.photo)looking++
   if(a.speed>.41)walking++
  }
 }
 assert.ok(looking&&walking>500)
 people.update(21,eye,23.75)
 assert.equal(data.life.walkers.filter(crossing).length,0)
}
// Start each view independently. Approaching another tunnel within
// the same block keeps the existing crowd close to the camera.
for(const centre of [-801.2,-765.5]){
 const people=pedestrians(data,true)
 const eye={x:centre-2.1,z:832,y:data.land(centre,832)+.15}
 const tracks=new Map()
 for(let i=0;i<128;i++){
  people.update(i*.16,eye,15.6)
  for(const a of data.life.walkers){
   const {x,y,z}=a
   if(Math.abs(x-centre)>4||z<831||z>855||y>eye.y+4)continue
   assert.ok(Math.abs(world.height(x,z,y+.22)-y)<.023,'floating pedestrian at Zhuque')
   assert.ok(!world.move({x,y,z},0,0,.347,1.7,.14),'pedestrian in masonry')
   const [l,r]=tracks.get(a)??[z,z]
   tracks.set(a,[Math.min(l,z),Math.max(r,z)])
  }
 }
 assert.ok([...tracks.values()].some(([l,r])=>r-l>10),'empty Zhuque passage at '+centre)
}

// The framed evergreen rows have solid trunks. Neither row invades
// the bridge or the two river walks along the stone wall.
for(const x of [-99,-26]){
 const trunks=data.plants.trunks(x,967,18).filter(p=>p.z>964&&p.z<971&&Math.abs(x-p.x)<16)
 assert.ok(trunks.length>=5,'bare bank at '+x)
 for(const p of trunks){
  assert.ok(Math.abs(p.x+63)>17,'tree at portal')
  assert.ok(Math.abs(data.surface(p.x,p.z)-p.y)<.04,'floating river tree')
  assert.ok(world.move({x:p.x,z:p.z,y:p.y},0,0,.36,1.77,.45,'pedestrian'))
 }
}
for(const tree of data.plants.trunks(-39,-1864,42)){
 assert.ok(!data.ramparts.reserve(tree.x,tree.z),'tree growing from the paved north barbican')
}

for(const p of data.plants.trunks(-783,841,28)){
 assert.ok(p.x< -805.2||p.x> -761.5||p.z<831||p.z>852,'tree in Zhuque passage '+[p.x,p.z])
}

// Follow the surveyed turns on both approaches, far enough to cross the
// first bridge joint. A straight extension can run into trees on the verge.
const {hypot,min,abs}=Math
const gates=data.ways.filter(f=>f.rampart)
for(const x of [-789.625,-777.4375]){
 const way=gates.find(f=>f.x===x)
 assert.equal(laneCount(way),2,'through lanes at Zhuque')
}
const idAt=(x,z)=> (x+2**20*z)
const joints=new Map()
function add(x,z,u,v){
 const k=idAt(x,z)
 if(!joints.has(k))joints.set(k,[])
 joints.get(k).push({x:u,z:v})
}
for(const way of data.ways){
 if(way.type>19||way.flags&2||Math.abs(way.x)>2600||Math.abs(way.z)>2300)continue
 const p=way.pts
 for(let i=2;i<p.length;i+=2){
   add(p[i-2],p[i-1],p[i],p[i+1])
   add(p[i],p[i+1],p[i-2],p[i-1])
 }
}
function roadPath(f){
 const points=[]
 for(let i=0;i<f.pts.length;i+=2)points.push({x:f.pts[i],z:f.pts[i+1],gate:true})
 function extend(){
  points.reverse()
  let length=0
  while(length<41){
   const a=points.at(-2),b=points.at(-1)
   let best=.28,chosen
   const d=hypot(b.x-a.x,b.z-a.z)
   const edges=joints.get(idAt(b.x,b.z))
   for(const c of edges??[]){
    if(c.x===a.x&&c.z===a.z)continue
    const dot=((b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z))/(d*hypot(c.x-b.x,c.z-b.z))
    if(dot>best){best=dot;chosen=c}
   }
   if(!chosen)break
   const step=hypot(chosen.x-b.x,chosen.z-b.z)
   const t=min(1,(41-length)/step)
   points.push({x:b.x+(chosen.x-b.x)*t,z:b.z+(chosen.z-b.z)*t})
   length+=step
  }
 }
 extend()
 extend()
 return points
}
function checkWay(f,offset){
 const raw=roadPath(f)
 const mid=raw.findIndex(p=>p.gate)
 const path=raw.map((p,i)=>{
   const a=raw[i-1]||p,b=raw[i+1]||p
   const d=hypot(b.x-a.x,b.z-a.z)
   return {x:p.x-offset*(b.z-a.z)/d,z:p.z+offset*(b.x-a.x)/d}
 })
 const {x,z}=path[mid]
 const p={x,z,y:world.ground(x,z,data.roadY(f,x,z)+.28)}
 // First reach the inside of the approach from beneath the arch.
 // Then cross the gate all the way from each end.
 for(const b of [...path.slice(0,mid).reverse(),...path,...path.toReversed()]){
  const dx=b.x-p.x,dz=b.z-p.z,n=Math.ceil(hypot(dx,dz)/.18)
  for(let i=0;i<n;i++){
   const obstruction=world.move(p,dx/n,dz/n,.973,2.456,.28,'ground')
   if(obstruction)assert.fail('gate approach blocked at '+JSON.stringify(p))
   const y=world.ground(p.x,p.z,p.y+.28)
   if(abs(y-p.y)>.12)assert.fail('gate grade disconnected at '+JSON.stringify(p))
   p.y=y
  }
  assert.ok(hypot(p.x-b.x,p.z-b.z)<.001)
 }
}
assert.equal(gates.length,38)
for(const f of gates){
 const lane=f.x===-789.625||f.x===-777.4375?f.h/4:1.25
 for(const offset of [0,-lane,lane])checkWay(f,offset)
}
console.log(gates.length,'surveyed links, both directions at three offsets')
