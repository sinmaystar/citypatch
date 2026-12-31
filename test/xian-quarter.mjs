import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {drawQuarter} from '../cities/xian/quarter/view.js'
import {guangji} from '../cities/xian/quarter/print.js'
import {face,position} from '../cities/xian/heritage/layout.js'
import trades from '../cities/xian/quarter/trades.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const world=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=world
const space=world.createSpace(map)

function walk(points,r=.39,h=1.81){
  const p={x:points[0],z:points[1],y:space.height(...points.slice(0,2))}
  for(let i=2;i<points.length;i+=2){
    const x=p.x,z=p.z,dx=points[i]-x,dz=points[i+1]-z
    const n=Math.ceil(Math.hypot(dx,dz)/.33)
    for(let j=1;j<=n;j++){
      const a=x+dx*j/n,b=z+dz*j/n
      const y=space.height(a,b,p.y+.18)
      assert.ok(Math.abs(y-p.y)<.18,'Unexpected step at '+[a,b,p.y,y])
      p.y=y
      assert.equal(space.move(p,a-p.x,b-p.z,r,h,.18),false,'Blocked at '+[a,b])
      assert.ok(Math.hypot(p.x-a,p.z-b)<.01,'Route drift at '+[a,b])
    }
  }
}

walk([-381.3,-117,-377.5,-207.5,-375,-260,-370.25,-369.75,-368,-414,-362.125,-471.75],.64)
const xiyang=[-368,-414,-383.25,-414,-444,-413.25,-474.25,-412,-500.375,-411.75,-593.5,-411.625,-773.875,-413.125,-790.875,-413.75,-861,-416]
walk(xiyang,.82)
walk([-1376.65,-1104,-1377.875,-952.25,-1378.25,-805.75,-1381.625,-715,-1388.25,-563.375,-1393,-492.625,-1391.8,-421],.68)
const dapi=[-431,-562,-527.375,-562.625,-721.625,-563.375,-792,-563]
const shifted=(points,offset)=>points.map((a,i)=>i%2?a+offset:a)
for(const side of [-1,1]){
  for(const road of [xiyang,dapi])walk(shifted(road,side*1.49),1.085,2.19)
  walk(shifted([-477,-284,-556.5,-287.25,-791,-299.25],side*.99),.86,2.19)
}
walk([-474.25,-408.5,-473,-391.75,-474.25,-284,-474.875,-254.25,-471,-164,-404,-127.25,-393.125,-127,-393.375,-113])
walk([-375,-260,-419.125,-261.125,-446.25,-256.625,-454.75,-254.625,-474.875,-254.25,-474.25,-284,-556.5,-287.25,-791,-299.25])
for(const [x,z] of [[-379.2,-203],[-362.8,-346]])walk([x,z-2,x,z+2],.47)

const cargo=[...data.quarter.tiles.values()].flatMap(tile=>tile.carts??[])
assert.ok(cargo.some(s=>s.cab)&&cargo.some(s=>!s.cab))
for(const cart of cargo){
  const frame=face(cart,0)
  for(const [i,[u,v]] of [[-.537,-.452],[-.537,.452],[1.027,0]].entries()){
    const [x,z]=position(frame,u,v)
    const floor=data.surface(x,z,cart.y+.195)
    assert.ok(Math.abs(cart.y+cart.grade[i]-floor)<.014,'Wheel contact at '+[x,z])
  }
  if(cart.cab){
    const [x,z]=position(frame,.58,0)
    assert.ok(data.push({x,z},cart.y+1.593,.12,.2,.03),'Camera entered a closed cab')
  }
}

walk([-378.1,-181.34,-384.69,-181.44,-394.12,-181.71])
for(const side of [-1,1]){
  walk([-391,-181.62,-391,-181.62+side*1.83,-393.62,-181.71+side*1.83])
}
const team=[]
data.quarter.vendors(team,{x:-393,y:space.height(-393,-181.68),z:-181.68},14)
assert.ok(team.some(v=>v.x< -395&&Math.abs(v.z+181)<4),'Empty tea counter during opening hours')
team.length=0
data.quarter.vendors(team,{x:-393,y:space.height(-393,-181.68),z:-181.68},0)
assert.equal(team.length,0,'Vendor still on duty after midnight')

// From the east lane, pass around the screen, follow both sides of
// Shengxin Tower, then cross the pavilion and ascend the moon terrace.
const axis=(west,north=0)=>[-475-.99877*west+.04958*north,-257.72-.04958*west-.99877*north]
walk([-474.76,-254.27,...axis(3,-7.52),...axis(9,-7.52),...axis(14),...axis(84)])
for(const side of [-1,1]){
  walk([...axis(84),...axis(94,5.87*side),...axis(115,5.87*side),...axis(124)])
  walk([...axis(159,12.8*side),...axis(168,12.8*side)])
}
walk([...axis(124),...axis(219)])
const stalls=[...data.quarter.tiles.values()].flatMap(t=>t.shops??[])
const shifts=new Map(stalls.filter(s=>s.hours).map(s=>[s.seed,s.hours]))
const staff=data.quarter.staff.filter(s=>shifts.has(s.seed))
assert.ok(staff.length>30)
assert.ok(new Set(staff.map(s=>s.hours.closing)).size>6,'Closing times collapsed to one shift')
for(const s of staff){
  const {opening,closing}=shifts.get(s.seed)
  const serving=hour=>{
    const people=[]
    data.quarter.vendors(people,s,hour)
    return people.includes(s)
  }
  assert.ok(!serving(opening-.01)&&serving(opening)&&serving(closing-.01)&&!serving(closing),'Missing counter change at '+s.seed)
}
for(const p of data.quarter.paths){
  const h=p.browse&&shifts.get(p.seed)
  if(h)assert.ok(p.open>=h.opening&&p.close<=h.closing&&p.open<p.close)
}
const jia=trades.nearby.findIndex(a=>a[2]==='贾三灌汤包子馆')
assert.ok(jia>=0)
const restaurant=stalls.filter(s=>s.title===trades.dishes.length+jia)
assert.equal(restaurant.length,1)
const [door]=restaurant
assert.equal(door.dish,trades.nearby[jia][3])
assert.ok(door.id==='beiyuan'&&Math.hypot(door.x+365.19,door.z+315)<.25,'Dining room points to the wrong bay')
for(const street of ['beiyuan','yang','sajin']){
  const row=stalls.filter(s=>s.id===street&&s.title!=null)
  assert.ok(row.length>90,'Lost a market frontage along '+street)
  for(const [i,s] of row.entries())for(let j=0;j<i;j++){
    const t=row[j]
    if(t.title!==s.title)continue
    assert.ok(Math.hypot(t.x-s.x,t.z-s.z)>32,'Repeated shop sign on '+street)
  }
}
const scene=new Group(),u={compact:{value:true}}
for(const [x,z] of [[-379,-414],[-381,-203],[-580,-263],[-611,-245]]){
  drawQuarter(scene,data,data.tile(x,z),2,u)
}
scene.updateMatrixWorld(true)
// A customer approaching from either end of the street should see the
// lettering upright and in reading order. Check the actual panel faces.
const location=data.tile(-371,-325)
const signs=data.quarter.tiles.get(location.id).shops.filter(s=>s.flag&&s.id==='beiyuan')
assert.ok(signs.length>10)
const displays=scene.children.filter(m=>m.name==='Hui quarter shopfronts')
// At the gateway there is room to browse on both sides of the through
// route. The angled menu above each wide counter faces down to the buyer.
const entrance=stalls.filter(s=>s.id==='yang'&&Math.abs(s.x+379.2)<2.75)
assert.equal(entrance.length,2)
for(const s of entrance){
  assert.ok(s.counter?.half>2&&staff.some(v=>v.seed===s.seed),'Empty counter under the gateway')
  const {u,d,half}=s.counter,frame=face(s,0)
  for(const a of [u-half+.1,u,u+half-.1]){
    const [x,z]=position(frame,a,d-.11)
    assert.ok(data.push({x,z},s.y,.23,1.84,.17),'Walked through a serving ledge')
    const [b,c]=position(frame,a,d+.54)
    assert.ok(!data.push({x:b,z:c},s.y,.39,1.84,.17),'Cannot approach the menu')
  }
  function panel(a,y){
    const [x,z]=position(frame,u+a,d+.61)
    const ray=new Raycaster(new Vector3(x,s.y+y,z),new Vector3(frame.s,0,-frame.c),0,1.12)
    return ray.intersectObjects(displays)[0]
  }
  const low=panel(.36,2.13),high=panel(.36,2.36)
  assert.ok(low&&high&&low.distance>high.distance+.045,'Overhead menu does not tilt towards pedestrians')
  assert.ok(low.uv.y<high.uv.y&&low.uv.x<panel(.43,2.13).uv.x,'Reversed lettering')
  const shift=low.object.geometry.attributes.shift
  assert.deepEqual([shift.getX(low.face.a),shift.getY(low.face.a)],[s.hours.opening*4,s.hours.closing*4])
}
// Look down from the customer's side. The dry fruit trays should show
// labelled bulk produce during the shift, with a bare worktop after closing.
const dry=stalls.find(s=>s.id==='beiyuan'&&s.x< -379&&Math.abs(s.z+302.94)<.4)
assert.ok(dry?.counter&&dry.kind==='fruit')
const details=[]
scene.traverse(m=>{if(m.name==='Hui quarter counters')details.push(m)})
const stock=new Set()
for(let i=-9;i<=9;i++){
  const {u,d}=dry.counter
  const [x,z]=position(face(dry,0),u+i*.098,d-.266)
  const ray=new Raycaster(new Vector3(x,dry.y+1.628,z),new Vector3(0,-1,0),0,.619)
  for(const hit of ray.intersectObjects(details)){
    const p=hit.object.geometry.attributes.inlay
    if(p.getX(hit.face.a)!==guangji.goods)continue
    assert.equal(p.getW(hit.face.a),3,'Exposed dry produce left in place overnight')
    stock.add(Math.floor(hit.uv.x*4))
  }
}
assert.equal(stock.size,4,'Missing bins at the Beiyuanmen dry goods counter')

// At Sajinqiao, the wheeled stall stands behind the footway. Its low
// hanging light box and the higher ceiling each have their own clearance.
const pitches=[...data.quarter.tiles.values()].flatMap(t=>t.pitches??[])
const vendor=pitches.find(s=>s.dish===10&&Math.abs(s.z+881.55)<.5)
assert.ok(vendor,'Missing mirror cake vendor at Sajinqiao')
const carts=new Group(),cartFrame=face(vendor,0)
drawQuarter(carts,data,data.tile(vendor.x,vendor.z),2,u)
carts.updateMatrixWorld(true)
for(const v of [1.033,2.044]){
  const [x,z]=position(cartFrame,0,v)
  const beam=new Raycaster(new Vector3(x,vendor.y+1.6,z),new Vector3(0,1,0),0,2)
  const hit=beam.intersectObject(carts).find(h=>h.object.geometry.attributes.inlay?.getW(h.face.a)!==2)
  assert.ok(Math.abs(data.soffit(x,z,vendor.y)-hit?.point.y)<.04,'Sajinqiao cart clearance')
}
const [cx,cz]=position(cartFrame,0,vendor.counter.d-.482)
const tray=new Raycaster(new Vector3(cx,vendor.y+1.6,cz),new Vector3(0,-1,0),0,.7)
const cake=tray.intersectObject(carts)[0]
const height=cake?.point.y-vendor.y
assert.ok(height>1.2&&height<1.39,'Missing upright rolls on the tray')
const {inlay,shift}=cake.object.geometry.attributes
assert.equal(inlay.getW(cake.face.a),3,'Unattended tray after hours')
assert.deepEqual([shift.getX(cake.face.a),shift.getY(cake.face.a)],[vendor.hours.opening*4,vendor.hours.closing*4])

// Two adjoining shops in the west row at Beiyuanmen. A low
// upstairs window fits above the first sign but not its neighbour.
for(const level of [0,1,2]){
  const block=new Group()
  drawQuarter(block,data,location,level,u)
  block.updateMatrixWorld(true)
  const row=block.children.filter(m=>m.name==='Hui quarter shopfronts')
  function facadeAt(z){
    const shop=data.quarter.tiles.get(location.id).shops.find(s=>s.x<-379&&Math.abs(s.z-z)<.4)
    const local=face(shop,0)
    const [x,b]=position(local,.319,1.32)
    const eye=new Vector3(x,shop.y+5.46,b)
    return new Raycaster(eye,new Vector3(local.s,0,-local.c),0,1.31).intersectObjects(row)
  }
  const hits=facadeAt(-297.4)
  const target=hits[0]
  const slot=target?.object.geometry.attributes.shift
  assert.ok(slot)
  const tenant=data.quarter.tiles.get(location.id).shops.find(s=>s.x<-379&&Math.abs(s.z+297.4)<.4)
  assert.deepEqual([slot.getX(target.face.a),slot.getY(target.face.a)],[tenant.hours.opening*4,tenant.hours.closing*4])
  assert.ok(hits[0]?.distance>1&&hits[0].distance<1.22,'Missing first-floor window at level '+level)
  assert.equal(facadeAt(-286.1).length,0,'False second storey over the single-storey shop')
}
for(const site of signs.slice(0,12)){
  const {x,y,a,b,l}=site.flag
  const f=face(site,0)
  const [u,v]=position(f,x,(a+b)*.5+.08)
  const clear=data.soffit(u,v,site.y)-site.y
  assert.ok(clear>1.9&&clear<=y+.01,'Sign or overlapping awning clearance '+[u,v,y,clear])
  for(const d of [-1,1]){
    const view=new Vector3(-d*f.c,0,-d*f.s)
    const read=(right,up)=>{
      const p=new Vector3(u-right*view.z,site.y+y+l*.5+up,v+right*view.x).addScaledVector(view,-.39)
      const hit=new Raycaster(p,view,0,.47).intersectObjects(displays)[0]
      assert.ok(Math.abs(hit?.distance-.315)<.002,'Missing folded sign face')
      return hit.uv
    }
    assert.ok(read(-.1,0).x<read(.1,0).x,'Backwards lettering')
    assert.ok(read(0,-.09).y<read(0,.09).y,'Upside down lettering')
  }
}
const upward=(x,z)=>new Raycaster(new Vector3(x,space.height(x,z)+1.6,z),new Vector3(0,1,0),0,20)
const tea=upward(-391,-181.63).intersectObject(scene)[0]?.point.y
assert.ok(tea-space.height(-391,-181.63)>3.1&&tea-space.height(-391,-181.63)<3.63,'Missing tea room ceiling')
for(const [x,z] of [[-403.05,-260.67],[-436.17,-258.3],[-458.47,-254.55]]){
  const height=upward(x,z).intersectObject(scene)[0]?.point.y
  const floor=data.surface(x,z)
  assert.ok(height-floor>2.48&&height-floor<3.12,'Missing overhead cloth at '+[x,z])
  assert.ok(Math.abs(data.soffit(x,z,floor)-height)<.05,'Cloth does not match physical clearance')
}
const top=upward(-379.2,-414.45).intersectObject(scene)[0]?.point.y
const ground=data.surface(-379.2,-414.45)
assert.ok(top-ground>3.42&&top-ground<4.4,'Missing Xiyangshi gate over the street')
assert.ok(Math.abs(data.soffit(-379.2,-414.45,ground)-top)<.04,'Ceiling clearance differs from visible eaves')
for(const [x,z] of [[-382,-203],[-360,-346]]){
  const y=data.surface(x,z)
  for(const dx of [-.64,.64])for(const dz of [-1.061,1.061]){
    const ray=upward(x+dx,z+dz)
    ray.ray.direction.y=-1
    const floor=ray.intersectObject(scene)[0]?.point.y
    assert.ok(Math.abs(y-floor)<.02,'Uneven paving beneath market wheels at '+[x,z,dx,dz])
  }
}
const below=upward(-379,-203)
below.ray.direction.y=-1
const stone=below.intersectObject(scene)[0]?.point.y
assert.ok(Math.abs(stone-space.height(-379,-203))<.013,'Stone pavement lost contact with the kiosk approach')
for(const [v,expected] of [[4,false],[5.78,true],[105,true],[122,false],[141,false],[216,false]]){
  const [x,z]=axis(v)
  assert.equal(data.push({x,z},space.height(x,z),.36,1.82,.18),expected,'Courtyard wall at '+v)
}
for(const v of [24,63,133,161.35,162.21,163.18,176,194,217]){
  const [x,z]=axis(v)
  const down=upward(x,z)
  down.ray.direction.y=-1
  const floor=down.intersectObject(scene)[0]?.point.y
  assert.ok(Math.abs(floor-space.height(x,z))<.038,'Courtyard floor at '+[v,floor,space.height(x,z)])
}
console.log('Hui quarter streets, covered gateway, market approaches and courtyard walk')
