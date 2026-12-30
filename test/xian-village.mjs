import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {layer} from '../cities/xian/layers/crowd-actors.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import {closest} from '../src/engine/survey/data.js'
import blocks from '../cities/xian/village/blocks.json' with {type:'json'}
import food from '../cities/xian/plugins/street-food.json' with {type:'json'}
import {claimsVillage} from '../cities/xian/village/layout.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(plan)
const {data}=scene
const local=(u,v)=>[-3508.75+.99774*u+.06713*v,4119.375-.06713*u+.99774*v]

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

const old=data.buildings.filter(claimsVillage)
assert.equal(old.length,83)
for(const f of old)assert.ok(scene.reserved(f))

// Sample just inside every outer wall longer than 45 cm. The ceiling
// on the query excludes fixtures on top of the estimated storeys.
for(const [id,a,b,n,edge] of blocks){
  if(edge==='market')continue
  const f=old.find(f=>f.pts[0]===a&&f.pts[1]===b)
  assert.ok(f,id)
  const ring=edge?edge.map((v,i)=>(i%2?b:a)+.01*v):f.pts
  let area=0
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2)area+=ring[j]*ring[i+1]-ring[i]*ring[j+1]
  const y=data.grade(f.x,f.z)+.135+3.84+3.03*(n-1)+.34
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
    const dx=ring[i]-ring[j],dz=ring[i+1]-ring[j+1]
    const d=Math.hypot(dx,dz)
    if(d<.45)continue
    const t=.19*Math.sign(area)/d
    const x=ring[j]+.5*dx-t*dz,z=ring[j+1]+.5*dz+t*dx
    const roof=data.ground(x,z,y+.12)
    assert.ok(Math.abs(roof-y)<.06,'perimeter '+[id,x,z,y,roof])
  }
}

// Each mapped light well has a clear floor and sky above its centre.
// Check a second point in the masonry just beyond its east edge.
for(const [u,v,wall] of [
  [101.63,-81.17,103.63],[143.1,-78,145.98],[179.92,-75.97,182.54],
  [35.87,-182.53,38.82],[-49.93,-182.44,-47.96],[-35.83,-182.12,-33.74],
  [-29.61,-181.52,-27.16],[-18.37,-181.91,-16.02],[-10.25,-183.07,-6.31],
  [-14.52,99.64,-7.56],[-250.91,109.91,-238],[-235.92,93.67,-216.34]
]){
  const [x,z]=local(u,v),[a,b]=local(wall,v)
  assert.equal(data.inside(x,z),null,'well '+[u,v])
  assert.ok(Math.abs(data.ground(x,z)-data.surface(x,z))<.02,'sky '+[u,v])
  assert.ok(data.inside(a,b)&&data.ground(a,b)>data.surface(a,b)+11,'wall '+[wall,v])
}

// The stair rooms and collectors stand on top of each surveyed roof.
for(const [u,v,base,rise] of [
  [-6.57,-198.47,16.30,2.264],[-70.23,-177.87,16.30,1.616],
  [14.98,-54.91,19.35,2.436]
]){
  const [x,z]=local(u,v)
  const top=data.ground(x,z),roof=data.ground(x,z,top-.12)
  assert.ok(Math.abs(top-roof-rise)<.012&&Math.abs(roof-data.land(x,z)-base)<.52,
    JSON.stringify({x,z,roof,top}))
}

// These are the road centre lines through the neighbourhood. All must
// remain passable even where a source footprint reached into the asphalt.
walk([[-3525.375,3855.75],[-3519.625,3957.75],[-3508.75,4119.375],
  [-3500.375,4246.75]],'north gate',1.34,3.96)
walk([[-3714.875,4121.375],[-3648.375,4122.125],[-3631.875,4122.5],[-3583.125,4121.625],
  [-3508.75,4119.375],[-3424.125,4111.25],[-3321.5,4114],[-3278.125,4113]],'east gate',1.34,3.96)
walk([[-3428.5,3950],[-3424.125,4111.25]],'east street',1.34,3.96)
for(const p of data.village.paths){
  walk([p.from,p.to],'footpath')
  for(const t of [0,.25,.5,.75,1]){
    const x=p.from[0]+(p.to[0]-p.from[0])*t,z=p.from[1]+(p.to[1]-p.from[1])*t
    assert.ok(Math.abs(p.height(x,z)-data.surface(x,z))<.06,JSON.stringify({x,z}))
  }
}
function route(name,points,r,h){walk(points.map(p=>local(...p)),name,r,h)}
route('shopping',[[-4.2,-37.3],[12,-37.3],[16,-39.5],[84,-39.5],[84,-34.83],[12,-34.83],[4,-37.3]],.46)
route('neighbours',[[4.36,-58.57],[80.9,-58.57],[84,-58.57]],.47)
route('central lane',[[37.67,-58.51],[37.6,-39.33],[36.95,-34.98],[36.84,-18.45],[36.98,-4.66]])
for(const [u,v] of [[19.11,-37.3],[77.31,-37.3],[13.86,-24.34],[17.14,-49.65],[-14.42,-43.36]]){
  const [x,z]=local(u,v)
  assert.ok(data.push({x,z},data.surface(x,z),.32,1.8,.19),'solid '+[u,v])
}
route('tailor and courtyard',[[46.33,-39.61],[46.33,-51.32],[46.33,-58.61]])
route('shoe stall and courtyard',[[57.63,-39.61],[57.63,-51.45],[57.63,-58.61]])
route('west passage',[[-36.73,-4.35],[-36.74,-8.61],[-36.51,-61.32],[-4.2,-61.71]])
route('washing court',[[46.33,-58.46],[46.33,-54.61],[45.322,-54.61],[45.492,-49.842],[46.33,-48.627]])
route('shoe repair',[[57.74,-58.46],[57.74,-52.313],[58.608,-51.534],[58.585,-49.515]])
for(const [u,v] of [[6.2,-38.11],[10.45,-38.09],[12.406,-33.79],[47.52,-52.27],[59.82,-53.42],[54.94,-51.11],[48.58,-50.12],[-34.23,-8.91]]){
  const [x,z]=local(u,v)
  assert.ok(data.push({x,z},data.surface(x,z),.29,1.78,.19),'furnishing '+[u,v])
}
// The four Keji entrances are angled towards the footbridge. These
// other 24 doors follow the village grid, with one facing east.
function entrance(points){
  route('shop entrance',points)
  const [x,z]=local(...points.at(-1))
  const y=data.surface(x,z,data.land(x,z)+.39)
  const staff=[]
  data.districts.vendors(staff,{x,z,y},13)
  assert.ok(staff.some(a=>Math.hypot(a.x-x,a.z-z)<4.84),'staff '+[x,z])
  assert.ok(scene.enclosed({x,z,y}))
}
for(const [outside,inside,doors] of [
  [-42.19,-45.76,[16.54,24.225,33.469]],
  [-42.05,-45.53,[41.37,46.36,51.365]],
  [-41.9,-45.56,[57.53,64.89,72.4,78.87]],
  [-32.37,-28.62,[9.66,17.555,24.18,31.2]],
  [-32.59,-28.79,[42.33,56.985]],
  [-32.5,-28.77,[67.24,73.495,78.405]],
  [-59.98,-63.56,[9.545,31.805]],
  [-7.25,-11.2,[8.93]],[-7.48,-11.4,[57.255]]
])for(const u of doors)entrance([[u,outside],[u,inside]])
entrance([[-4.53,-42.865],[-8.52,-42.865]])

route('breakfast',[[16.54,-40.23],[16.54,-47.46]])
route('dumplings',[[9.66,-34.83],[9.66,-25.65]])
route('general store',[[17.55,-34.83],[17.55,-28.66]])
route('hotpot',[[33.47,-39.28],[33.47,-45.89],[32.23,-46.12]])
route('fruit',[[51.41,-40.35],[51.41,-45.66]])
route('laundry',[[31.69,-58.61],[31.69,-63.78]])
for(const [u,v] of [[46.33,-45],[57.63,-46.31],[17.55,-30.19],[31.69,-63.1]]){
  const [x,z]=local(u,v)
  const y=data.surface(x,z,data.land(x,z)+.31)
  assert.ok(scene.enclosed({x,z,y}))
  assert.ok(Math.abs(data.soffit(x,z,y)-y-3.27)<.02)
}

// Follow the stair flights up onto the Keji 2nd Road footbridge,
// then check the separate path to the four shops behind its rail.
const south=(u,v)=>local(-31.822+.85859*u-.51267*v,325.849+.51267*u+.85859*v)
walk([[-3516.875,4450.25],[-3506.5,4455.875],[-3502.75,4458],[-3494,4462.75]],'Keji bridge stairs')
walk([[-3506.5,4455.875],[-3523,4485.5]],'Keji bridge')
{
  const steps=data.ways.find(f=>f.type===20&&f.profile?.ramp&&f.pts[0]===-3494&&f.pts[1]===4462.75)
  assert.ok(steps?.flags&16)
  for(const [x,z] of [[-3514.44,4451.04],[-3499.66,4459.15]]){
    const surface=data.roadY(steps,x,z)
    assert.ok(data.push({x,z},data.land(x,z),.34,1.8,.18),'Foot of stairs must be solid')
    assert.ok(!data.push({x,z},surface,.34,1.8,.18),'Stair treads blocked')
  }
  const x=-3510.94,z=4453.46,y=data.land(x,z)
  assert.ok(!data.push({x,z},y,.36,1.81,.18),'Tall part of the stairs blocks the cut-through')
  const clear=data.soffit(x,z,y),bottom=data.roadY(steps,x,z)-.622
  // The collision strip uses the lowest corner of a single tread.
  assert.ok(clear<=bottom+.001&&clear>=bottom-.19,JSON.stringify({clear,bottom}))
  const landing={x:-3508.81,z:4454.62}
  assert.ok(Math.abs(data.soffit(landing.x,landing.z,y)-data.roadY(steps,landing.x,landing.z)+.622)<.01)
  for(const compact of [true,false]){
    const crowd=pedestrians(data,compact)
    const p={x:-3516,z:4451,y:data.land(-3516,4451)}
    const passing=new Set()
    for(let i=0;i<52;i++){
      crowd.update(20+i*.2,p,15)
      for(const actor of data.life.walkers){
        if(!closest(steps,actor.x,actor.z,1))continue
        const gap=data.roadY(steps,actor.x,actor.z)-actor.y
        assert.ok(gap<=.19||gap>=2.47,'Pedestrian intersects the staircase')
        if(gap<=.19&&actor.y-data.land(actor.x,actor.z)>.65)passing.add(actor.seed)
      }
    }
    assert.ok(passing.size>0,'Staircase has no foot traffic')
  }
}
walk([south(1.09,2.53),south(1.09,.64),south(29.82,.64)],'Keji 2nd Road')
for(const [u,v] of [[3.52,-3.21],[11.21,-6.15],[19.06,-6.13],[26.66,-3.38]]){
  walk([south(u,.64),south(u,v)],'Keji 2nd Road shop')
  const [x,z]=south(u,v)
  const y=data.surface(x,z,data.land(x,z)+.4)
  assert.ok(scene.enclosed({x,z,y}))
  assert.ok(Math.abs(data.soffit(x,z,y)-y-3.27)<.02)
}

// Follow each return flight, cross the first landing into a rental room
// and climb the rest of the way to the clotheslines above the market.
const stair=[[21.144,-58.73]]
for(let floor=1;floor<=5;floor++){
  stair.push([21.144,-66.638],[22.701,-66.638],[22.701,-61.599])
  if(floor===1)stair.push([24.947,-61.599],[24.947,-64.791],[25.228,-65.989],
    [24.926,-63.62],[24.926,-61.599],[22.701,-61.599])
  if(floor<5)stair.push([21.144,-61.599])
}
stair.push([25.636,-61.599],[25.683,-69.426],[25.786,-69.838])
route('rent and roof',stair.concat(stair.slice(0,-1).reverse()))
const [doorX,doorZ]=local(21.144,-61.42)
const home=data.surface(doorX,doorZ,data.land(doorX,doorZ)+.41)
for(const [u,v,dy,inside] of [[24.95,-64.69,3.84,true],[25.68,-69.41,16.32,false]]){
  const [x,z]=local(u,v),y=data.surface(x,z,home+dy+.12)
  assert.ok(Math.abs(y-home-dy)<.01)
  assert.equal(scene.enclosed({x,z,y}),inside)
}

// The drinks cart faces the gate. Both sides stay open to pedestrians.
route('drinks cart',[[8,-37.4],[14.41,-37.51],[15.4,-35.13],[20.37,-35.22],[20.4,-38.93],[16,-39.74]])
route('food stall',[[30.71,-39.7],[31.55,-38.75],[33.72,-39.59]])
const baiji=food.sites.find(s=>s.id==='shajing')
const cart=data.life.stalls.find(s=>s.id===baiji.id)
assert.equal(baiji.hours,'06:00–23:00')
assert.deepEqual([cart.start,cart.end],[6,23])
assert.ok(Math.abs(Math.cos(baiji.yaw-cart.yaw)+1)<1e-6)
assert.ok(Math.hypot(baiji.x-cart.x-2.8*Math.sin(cart.yaw),baiji.z-cart.z+2.8*Math.cos(cart.yaw))<1e-4)
const entry=plan.stops.find(s=>s.id==='shajing')
walk([[entry.x,entry.z],local(12,-37.3),local(16,-39.5),local(30.6,-39.5),[baiji.x,baiji.z]],
  'market entrance to the baiji counter')
const [x,z]=local(16.13,-37.72)
const y=data.surface(x,z)
assert.ok(data.push({x,z},y,.21,1.82,.17))
const staff=[]
data.districts.vendors(staff,{x,y,z},3)
assert.equal(staff.length,0)
data.districts.vendors(staff,{x,y,z},13)
const [a,b]=local(16.88,-37.775)
assert.ok(staff.some(p=>Math.hypot(p.x-a,p.z-b)<.04&&Math.sin(p.yaw)<-.95))
for(const p of staff){
  assert.ok(Math.abs(data.surface(p.x,p.z,p.y+.18)-p.y)<.02)
  assert.ok(!data.push({x:p.x,z:p.z},p.y,.276,1.81,.17))
}
// Step directly across both drip lines. The open-sided arcade ends at
// the roof edge, leaving the outer parts of the footpaths uncovered.
for(const [side,covered] of [[-2.53,false],[-2.12,true],[2.12,true],[2.53,false]]){
  const [x,z]=local(20.53,-37.3+side)
  const p={x,z,y:data.surface(x,z)}
  assert.equal(!!scene.enclosed(p),covered)
  if(covered)assert.ok(scene.ceiling(p)>p.y+3.64)
}
const [u,v]=local(20.5,-37.3)
assert.ok(data.soffit(u,v,y)>y+3.52)
assert.ok(Math.abs(data.ground(u,v)-y-4.54)<.19)
// Approach the public food counter from the arcade. The vendor should
// answer from behind the counter only while it is open.
const [kx,kz]=local(31.55,-38.75)
const visitor={x:kx,z:kz,y:data.surface(kx,kz)}
const crowd=layer({data})
let previous
for(const [hour,open] of [[5.99,false],[6,true],[12,true],[22.99,true],[23,false]]){
  data.life.trading(visitor,hour)
  const trader=crowd.nearby('vendors',visitor,3.6).find(o=>o.read().traits.counter==='shajing')
  assert.equal(!!trader,open,'counter at '+hour)
  if(!trader)continue
  const vendor=trader.read()
  assert.ok(Math.abs(vendor.y-visitor.y)<.05)
  const dx=visitor.x-vendor.x,dz=visitor.z-vendor.z,d=Math.hypot(dx,dz)
  assert.ok(Math.abs(d-2.91)<.014)
  assert.ok((dx*Math.sin(vendor.yaw)-dz*Math.cos(vendor.yaw))/d>.999)
  assert.ok(trader.respond({kind:'speak',time:hour*3600,seconds:4}))
  previous=trader
}
assert.equal(previous.respond({kind:'speak',time:23*3600,seconds:4}),false)
console.log('Shajingcun streets, market, lodging, footbridge and public food counter passed')
