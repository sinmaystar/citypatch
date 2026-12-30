import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {drawZhonglou} from '../cities/xian/zhonglou/view.js'
import {position} from '../cities/xian/heritage/layout.js'
import {Survey} from '../src/engine/survey/data.js'
import {Space} from '../src/engine/space.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {plain} from '../cities/xian/geo/grade.js'
import {claimsZhonglou,installZhonglou} from '../cities/xian/zhonglou/layout.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
data.grade=plain(data)
data.land=(x,z)=>{
 const y=data.grade(x,z)
 return data.zhonglou?data.zhonglou.land(x,z,y):y
}
for(const name of ['开元商城(钟楼店)','钟楼饭店','陕西文宝斋','富豪大厦','海大实业大厦','外贸国际']){
 assert.equal(data.buildings.filter(f=>f.name===name&&claimsZhonglou(f)).length,1,name)
}
for(const name of ['西安钟楼','西安鼓楼','Drum Tower Tickets']){
 assert.ok(data.buildings.some(f=>f.name===name&&!claimsZhonglou(f)),name)
}
for(const [id,list] of data.walls)data.walls.set(id,list.filter(f=>!claimsZhonglou(f)&&f.name!=='西安城墙'))
const base=data.surface.bind(data)
const layer=installZhonglou(data)
data.surface=(x,z,top=Infinity)=>layer.surface(x,z,top,base(x,z,top))
const space=new Space(surveySurface({},data))
const courtPaths=data.tile(-143,-76).ways.filter(f=>f.type===20&&!(f.flags&2))
const approach=courtPaths.find(f=>f.top===-92.625&&f.right===-113)
assert.ok(approach&&approach.bottom<=-80,'the northern footpath ends at the rim')
assert.ok(!data.road(-141.94,-76.125,.32,true),'no oblique footpath over the court')
function free(x,z){
 const y=space.height(x,z)
 assert.equal(space.move({x,y,z},0,0,.38,1.8,.18),false,[x,z].join())
}
const streets=[...JSON.parse(input('map.json')).stops]
for(const file of ['plugins/cycling.json','plugins/driving.json']){
 if(existsSync(new URL('../cities/xian/'+file,import.meta.url)))streets.push(...JSON.parse(input(file)).vehicles)
}
for(const {x,z} of streets)if(Math.hypot(x+61,z)<360)free(x,z)
for(let i=0;i<144;i++){
 const a=i*Math.PI/72
 for(const r of [46,54,63.676])free(-61.494+r*Math.cos(a),-.272+r*Math.sin(a))
}

function walk(x,z,a,b,upper=0){
 const n=Math.ceil(Math.hypot(a-x,b-z)/.117)
 const p={x,z,y:space.height(x,z,data.land(x,z)+upper+.32)}
 const start=p.y
 for(let i=0;i<n;i++){
  assert.ok(!space.move(p,(a-x)/n,(b-z)/n,.38,1.8,.18),JSON.stringify(p))
  const next=space.ground(p.x,p.z,p.y+.18)
  assert.ok(Math.abs(p.y-next)<=.18,JSON.stringify({p,next}))
  p.y=next
 }
 assert.ok(Math.hypot(p.x-a,p.z-b)<.001)
 return p.y-start
}
for(const [x,z,a,b] of [[-130,-46,-145,-61],[-193,-38,-161,-38],[-155,-86,-155,-60]]){
 const drop=walk(x,z,a,b)
 assert.ok(drop< -1.8&&drop> -3.4)
 assert.ok(Math.abs(drop+walk(a,b,x,z))<.01)
}
// The court links the ring to Drum Tower. Also check the three
// diagonal street frontages in both directions.
const links=[
 [[-100.52,-214.42],[-93,-212],[-91.22,-177],[-91.22,-128],[-88,-107]],
 [[-90.3,-273.8],[-90.3,-112.06]],
 [[-130,-46],[-145,-61],[-164,-38],[-193,-38],[-233,-38],[-240,-45],[-320,-45],[-365,-38]],
 [[-35,99],[4,60],[50,14]],
 [[-33.4,163],[-33.4,223],[-35,236],[-35.3,326]],
 [[-89.2,169],[-89.2,187],[-88.1,225]],
 [[-175,28],[-155,42],[-122,63],[-81,119]],
 [[-120.5,85.75],[-95.7,109.4],[-89.58,115.7],[-89.7,150]],
 [[-26,-113],[-6,-78],[19,-52],[51,-35]],
]
for(const route of links)for(let i=1;i<route.length;i++){
 walk(...route[i-1],...route[i])
 walk(...route[i],...route[i-1])
}
for(const [x,z,a,b] of [[12.7071,65.8787,36.0416,89.2132],[9.8787,68.7071,33.2132,92.0416]]){
 const climb=walk(x,z,a,b)
 assert.ok(climb>5.4&&climb<5.9)
 assert.ok(Math.abs(climb+walk(a,b,x,z,6))<.01)
}
// Facing the street, the left flight leads to a loop around the open well.
const local=(u,v)=>[12+Math.SQRT1_2*(v-u),68+Math.SQRT1_2*(u+v)]
walk(...local(0,-27),...local(0,15))
walk(...local(41,.81),...local(56,.81))
for(const [u,v] of [[45.93,-.86],[51.1,-.86]]){
 const [x,z]=local(u,v)
 assert(space.move({x,y:data.land(x,z),z},0,0,.36,1.8,.18),'missing arcade column')
}
for(const {x,y,z} of layer.trees){
 assert.ok(layer.reserve(x,z),'reserved planting site')
 assert.ok(y>=data.land(x,z),'soil elevation')
}
const loop=[[-2,31],[-15.4,31],[-15.4,5],[15.4,5],[15.4,31],[-2,31]]
for(let i=1;i<loop.length;i++){
 const gain=walk(...local(...loop[i-1]),...local(...loop[i]),6)
 assert.ok(Math.abs(gain)<.01)
}
// From the escalator walk along the upper counter, climb all three
// returns and find the viewing rail. No lifting the player between floors.
const upperMall=[...layer.tiles.values()].flat().find(site=>site.id==='kaiyuan')
const observation=[[2,31],[15.5,31],[15.5,34.2],[21.64,34.2]]
for(let storey=0;storey<3;storey++){
 if(storey)observation.push([21.64,34.2])
 observation.push([32.08,34.2],[32.08,30.43],[21.64,30.43])
}
observation.push([21.64,24.7],[35.4,24.7],[44.22,19],[44.22,4],[46.52,2],[46.52,-.58])
function ascend(route,start,meshes){
 const [a,b]=local(...route[0])
 const p={x:a,z:b,y:space.ground(a,b,upperMall.y+start+.16)}
 for(const target of route.slice(1)){
  const eye=new Vector3(p.x,p.y+1.61,p.z)
  const [x,z]=local(...target)
  const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.117)
  const dx=(x-p.x)/n,dz=(z-p.z)/n
  for(let i=0;i<n;i++){
   assert.ok(!space.move(p,dx,dz,.38,1.8,.18),'blocked on approach to '+target+' '+JSON.stringify(p))
   const next=space.ground(p.x,p.z,p.y+.18)
   assert.ok(Math.abs(next-p.y)<.181,'lost step before '+target+' '+JSON.stringify({p,next}))
   p.y=next
   assert.ok(!(data.soffit(p.x,p.z,p.y)<p.y+1.9),'low ceiling at '+JSON.stringify(p))
  }
  if(meshes){
   const delta=new Vector3(p.x,p.y+1.61,p.z).sub(eye),l=delta.length()
   const ray=new Raycaster(eye,delta.normalize(),0,l)
   const [hit]=ray.intersectObjects(meshes,false)
   assert.ok(!hit,'decoration in aisle to '+target+' '+JSON.stringify(hit?.point))
  }
 }
 return p
}
const rooftop=ascend(observation,5.55)
assert.ok(Math.abs(rooftop.y-upperMall.y-26.054)<.02)
assert.ok(Math.abs(ascend(observation.toReversed(),26.054).y-upperMall.y-5.55)<.02)
assert.ok(!layer.inside(rooftop))
assert.ok(layer.inside({x:local(0,16)[0],z:local(0,16)[1],y:upperMall.y+2}))
const express=[[0,35.39],[0,23.74],[15,23.74],[21.64,24.7],...observation.slice(-5)]
assert.ok(Math.abs(ascend(express,26).y-rooftop.y)<.013)
assert.ok(Math.abs(ascend(express.toReversed(),26.054).y-upperMall.y-26)<.02)
for(const dir of [-1,1]){
 const walkIn=[[dir*2.4,.35],[dir*2.4,3.63],[dir*4.41,4.36],[dir*4.68,30.46],[0,33.23],[0,35.39]]
 assert.ok(Math.abs(ascend(walkIn,0).y-upperMall.y-1.46916)<.016)
}
for(const [u,v] of [[0,2],[0,8],[13.25,17],[-13.25,17],[0,29]]){
 const [x,z]=local(u,v)
 const y=space.height(...local(0,5),data.land(x,z)+7)
 assert.ok(space.move({x,y,z},0,0,.38,1.8,.18),[u,v].join())
}
walk(-365,-38,-365,-61)
walk(-123.86,65.37,-128.34,70.10)
assert.ok(data.inside(-129.82,66.70),'hotel queue stanchions')
assert.ok(data.inside(27,48),'curved shop front')
assert.ok(data.inside(18.647,87.375),'display cabinet')
assert.ok(!data.inside(-130,76),'Open floor in the hotel lobby')
assert.ok(data.inside(-132,91),'Hotel service wing')
for(const z of [137.333,126.92]){
 assert(data.inside(-91.02,z),'missing column on South Street')
 assert(!data.inside(-90.34,z),'column extends onto the footway')
}
assert.ok(data.inside(19,-76),'post office')

const stop=layer.coach
const gate=(u,v)=>position(stop.frame,u,v)
const apron=stop.frame.site.y
for(const [u,v,a,b] of [[0,6,0,.3],[0,.3,0,-2.25],[0,-2.25,2.49,-2.25],
 [2.49,-2.25,-3.56,-2.25],[-3.56,-2.25,0,-2.25],[0,-2.25,0,6]]){
 walk(...gate(u,v),...gate(a,b))
}
assert.ok(!layer.inside({x:-186.375,z:188.625,y:apron}))
assert.ok(layer.inside({x:-186.1,z:195.25,y:apron}))
for(const [u,v] of [[-2,0],[2.53,-3.56],[2.78,3.86],[-2,-4.67],[-2.61,1.03]]){
 const [x,z]=gate(u,v)
 assert.ok(data.push({x,z},apron,.32,1.81,.18),'ticket hall obstruction missing at '+[u,v])
}
const onDuty=[]
stop.vendors(onDuty,{x:-186,z:195,y:apron},1)
assert.equal(onDuty.length,0)
stop.vendors(onDuty,{x:-186,z:195,y:apron},8)
assert.equal(onDuty.length,1)
assert.ok(!data.push({...onDuty[0]},apron,.38,1.81,.18))
assert.ok(layer.inside(onDuty[0]))
// Tile evictions can rebuild these meshes at any viewing distance.
const totals=[],uniforms={},near=[],lamps=[]
for(const level of [2,1,0,-1,-2]){
 let total=0
 for(const id of layer.tiles.keys()){
  const root=new Group()
  drawZhonglou(root,data,{id},level,uniforms)
  assert.ok(root.children.length)
  const meshes=[]
  root.traverse(o=>{if(o.isMesh)meshes.push(o)})
  if(level===2){
   root.traverseVisible(o=>{if(o.isMesh)near.push(o)})
   lamps.push(...(root.userData.emitters??[]))
  }
  for(const {geometry} of meshes){
   const points=geometry.getAttribute('position')
   assert.ok(points.count>0)
   for(let i=0;i<points.count;i++){
    if(!Number.isFinite(points.getX(i)+points.getY(i)+points.getZ(i)))throw Error('Invalid geometry in '+id)
   }
   total+=geometry.index.count/3
   if(level!==2)geometry.dispose()
  }
 }
 totals.push(total)
}
assert.ok(totals.at(-1)<totals[0])
for(const [u,v] of [[-3,-2],[0,0],[0,3.86],[0,4.11],[0,4.42],[0,4.731]]){
 const [x,z]=gate(u,v)
 const ray=new Raycaster(new Vector3(x,apron+.47,z),new Vector3(0,-1,0),.001,.76)
 const y=ray.intersectObjects(near,false)[0]?.point.y
 assert.ok(Math.abs(space.ground(x,z,apron+.14)-y)<.009,'ticket hall floor at '+[u,v])
}
// A landing can touch the ridge, tiles, an overhanging corner or a fan.
// Cast from above both storeys so a missing collision cannot hide the mesh.
for(const [x,z,tolerance=.047] of [
 [-11.37,193.1],[-24.6,183.1],[-31.13,201.09,.16],
 [-122.18,210.02],[-127.79,216.12,.16],[-112.9,187.2],[-101.24,200.57],
 [9.42,279.8],[-18.9,250.4],[-151,-219],[73,79],[-137,-294],[-115,-361],
 [.12,-303],[-4,-181],[-324.09,-89.18,.16],[-213.46,-88.93,.16]
]){
 const ray=new Raycaster(new Vector3(x,511,z),new Vector3(0,-1,0),0,120)
 const height=ray.intersectObjects(near,false)[0]?.point.y
 const floor=space.ground(x,z,511)
 assert.ok(Math.abs(height-floor)<tolerance,JSON.stringify({x,z,height,floor}))
}
for(const [x,z,dir] of [[-100,-312,-1],[-98,-349,-1],[-19,-209,1],[-17,-289,1]]){
 const y=data.land(x,z)+1.51
 const ray=new Raycaster(new Vector3(x,y,z),new Vector3(dir,0,0),0,9)
 const pane=ray.intersectObjects(near,false)[0]?.point
 assert.ok(pane&&data.inside(pane.x+dir*.46,z),'Missing solid on the shop window at '+[x,z])
 assert.ok(!data.inside(x,z),'Footway blocked at '+[x,z])
}
// A smooth stair collider may differ from a visible tread by one riser.
function footing(x,z,above=0,tolerance=.04){
 const y=space.height(x,z,data.land(x,z)+above+.32)
 const ray=new Raycaster(new Vector3(x,y+.45,z),new Vector3(0,-1,0),0,.8)
 const hit=ray.intersectObjects(near,false)[0]
 assert.ok(hit&&Math.abs(hit.point.y-y)<tolerance,JSON.stringify({x,y,z,meshY:hit?.point.y}))
}
for(const pt of [[-133,-54],[-152,-57],[-154,-76],[-171,-38],[-246,-45],[-127,68.7]])footing(...pt)
for(let z=-272;z< -112;z+=4.25)footing(-90.3,z)
// The eastern edge of the hotel runs north with a slight eastward drift.
// Follow each shop from the paved footway through its doors to the counter.
const eastEdge=(run,out)=>{
 const a=1.375/Math.hypot(100.25,1.375),b=Math.sqrt(1-a*a)
 return [-104.875+a*run+b*out,-173.875-b*run+a*out]
}
for(const mid of [6,19.25,31.65]){
 const [u,v]=eastEdge(mid,1.17)
 assert.ok(lamps.some(p=>Math.hypot(p.x-u,p.z-v)<2.4&&Math.abs(p.y-data.land(u,v))<1&&p.k===(mid===19.25?1:2)))
 walk(...eastEdge(mid,3.6),...eastEdge(mid,-4.32))
 walk(...eastEdge(mid,-4.32),...eastEdge(mid,3.6))
 walk(...eastEdge(mid-2.3,-4.18),...eastEdge(mid+2.3,-4.18))
 for(const d of [-.95,-2.6,-4.32]){
  const [x,z]=eastEdge(mid,d)
  footing(x,z)
  const floor=space.height(x,z,data.land(x,z)+.32)
  const ceiling=data.soffit(x,z,floor)
  assert.ok(ceiling-floor>2.92&&ceiling-floor<3.92)
  assert.ok(layer.inside({x,y:floor,z}))
  assert.ok(!layer.inside({x,y:ceiling+1,z}))
  assert.ok(space.ground(x,z)>ceiling+9)
 }
 const [x,z]=eastEdge(mid-2.87,.21)
 assert.ok(data.push({x,z},data.land(x,z)+.14,.32,1.81,.18),'glass wall needs a collider')
 const eye=new Vector3(x,data.land(x,z)+1.57,z)
 const hit=new Raycaster(eye,new Vector3(-1,0,0),0,.61).intersectObjects(near,false)
 assert.ok(hit.length,'glass collider should have visible glazing')
 const [cx,cz]=eastEdge(mid,-5.24)
 assert.ok(data.push({x:cx,z:cz},data.land(cx,cz)+.14,.32,1.81,.18),'counter needs a collider')
}
const clerks=[],nearby={x:-102,y:412,z:-193}
layer.retail.vendors(clerks,nearby,8.8)
assert.equal(clerks.length,0)
layer.retail.vendors(clerks,nearby,10)
assert.equal(clerks.length,3)
for(const {x,y,z} of clerks){
 assert.ok(!data.push({x,z},y,.383,1.81,.18))
 assert.ok(layer.inside({x,y,z}))
 footing(x,z)
}
for(const pt of [[0,-8],[1,6],[-4,17],[8,20],[0,-25],[-20,-17],[8,-11]])footing(...local(...pt))
// From the ring, walk through each gap and along both sides of the seats.
assert.equal(upperMall.seats.length,4)
for(const v of [-24.3,-17.1])walk(...local(-24,v),...local(8,v))
for(const {u,v} of upperMall.seats){
 const [x,z]=local(u,-v)
 assert.ok(data.push({x,z},data.land(x,z)+.119,.36,1.8,.18))
 walk(...local(u-3.42,-25),...local(u-3.42,-15))
 footing(...local(u-3.42,-v))
}
for(const [u,v] of loop)footing(...local(u,v),6)
for(const u of [-2,2])for(const v of [18.04,22.53,28.24])footing(...local(u,v),6,.18)
ascend(observation,5.55,near)
ascend(express,26,near)
for(let i=0;i<6;i++){
 for(const advance of [.074,.43,.88]){
  const u=23.28+7.28*(i%2?1-advance:advance)
  const d=i%2?30.4:34.43
  footing(...local(u,d),5.55+(i+advance)*20.45/6,.18)
 }
}
const sight=new Vector3(rooftop.x,rooftop.y+1.61,rooftop.z)
for(const height of [416.3,431.9,449.1]){
 const ray=new Raycaster(sight,new Vector3(-60.625,height,-1.3125).sub(sight).normalize(),.025,81)
 assert.ok(!ray.intersectObjects(near,false).length,'parapet obscures Bell Tower')
}
const hotel=layer.foyer
const insideHotel=(u,v)=>position(hotel.frame,u,v)
const hotelY=hotel.frame.site.y
for(const [u,v,y] of [
 [0,-.67,.084],[0,-2.24,.196],[0,-12.49,.356],[16,-11.49,.356],[36.86,-11.41,.356],
 [42.62,-11.41,26.578],[46.24,-11.51,26.713],[46.78,-11.51,26.848],
 [47.27,-11.51,26.983],[47.82,-11.51,27.118],[51.2,-8.276,27.118]
]){
 const [x,z]=insideHotel(u,v)
 const ray=new Raycaster(new Vector3(x,hotelY+y+.38,z),new Vector3(0,-1,0),.01,.72)
 const surface=ray.intersectObjects(near,false)[0]?.point.y
 const ground=space.ground(x,z,hotelY+y+.15)
 assert.ok(Math.abs(surface-ground)<.01&&Math.abs(ground-hotelY-y)<.004,
   JSON.stringify({u,v,y,ground,surface}))
}
const [sx,sz]=insideHotel(51.2,-8.276)
const southwest=new Vector3(sx,space.ground(sx,sz,hotelY+27.29)+1.58,sz)
for(const x of [-79.7,-60.625,-41.55]){
 for(const y of [414.52,426.39,448.86]){
  const target=new Vector3(x,y,-1.3125).sub(southwest)
  const ray=new Raycaster(southwest,target.clone().normalize(),.02,target.length()-1)
  assert.ok(!ray.intersectObjects(near,false).length,'hotel rail obscures the tower at '+[x,y])
 }
}
for(const mesh of near)mesh.geometry.dispose()
console.log('Clear roundabout, three courtyard approaches, gallery loop, guardrails and both stairs.')
console.log('Triangles by distance',totals)
