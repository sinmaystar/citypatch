import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {closest,Survey} from '../src/engine/survey/data.js'
import {Space} from '../src/engine/space.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {plain} from '../cities/xian/geo/grade.js'
import {region} from '../cities/xian/geo/region.js'
import {waterways} from '../cities/xian/geo/water.js'
import {species,view} from '../cities/xian/canopy/model.js'
import {estimateBlocks} from '../cities/xian/blocks/layout.js'
import {claimsModern,installModern} from '../cities/xian/modern/layout.js'
import {drawModern} from '../cities/xian/modern/view.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
const area=region(gunzipSync(input('geo/region.gz')),plain(data))
data.readVectors(area.blocks.routes,0)
data.shore=waterways(area)
data.grade=area.grade
data.land=data.shore.land
data.water=data.shore.height
// Replacing one address must not change the inferred heights of
// unmodelled neighbours in the same rows at Shengshi Chang'an.
const estate=data.buildings.filter(f=>Math.abs(f.x+6425)<325&&Math.abs(f.z-10050)<350)
function heights(reserved){
  const result=new Map()
  estimateBlocks({buildings:estate,zone:area.zone},reserved,(f,m,h)=>result.set(f,h))
  return result
}
const retained=heights(claimsModern)
for(const [f,h] of heights(()=>false)){
  if(claimsModern(f))assert.ok(!retained.has(f),'no duplicate roof at '+[f.x,f.z])
  else assert.equal(retained.get(f),h,'neighbouring roof at '+[f.x,f.z])
}

for(const [id,list] of data.walls)data.walls.set(id,list.filter(f=>!claimsModern(f)))
const modern=installModern(data)
assert.equal(modern.mirrors.length,8,'Jinye Road reflection volumes')
const natural=data.surface.bind(data)
data.surface=(x,z,top=Infinity)=>modern.surface(x,z,top,natural(x,z,top))
const space=new Space(surveySurface({},data))

function walk(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.26)
  const actor={x,z,y:space.height(x,z)}
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n
    assert.equal(space.move(actor,a-actor.x,b-actor.z,.38,1.78,.2),false,'blocked at '+[a,b])
    const y=space.height(actor.x,actor.z)
    assert.ok(Math.abs(y-actor.y)<.2,'step limit at '+[a,b])
    actor.y=y
  }
}

const path=(u,v)=>[-7234+u*Math.cos(.647)+v*Math.sin(.647),10266-u*Math.sin(.647)+v*Math.cos(.647)]
walk(...path(-87,0),...path(87,0))
walk(...path(0,-59),...path(0,59))
assert.ok(!data.inside(-7241,10270),'Shidai Guangchang is an open square')
const square=modern.trees.filter(t=>Math.hypot(t.x+7234,t.z-10266)<90)
const canopy=square.filter(t=>t.h>19)
const routes=data.ways.filter(f=>f.left< -7100&&f.right> -7370&&f.top<10400&&f.bottom>10130)
assert.ok(canopy.some(t=>t.kind==='pine')&&canopy.some(t=>t.kind==='plane'),'mixed skyline over the square')
for(const {x,z,h,kind,width} of square){
  if(!width&&h<=19)continue
  assert.ok(!data.inside(x,z),'plant clear of structures')
  // Include the distant canopy's transparent margins for every
  // individually sized tree and shrub on the two lawns.
  const r=width?h*.108*width*species[kind].spread*view.padding*Math.SQRT2:h*.5
  assert.ok(!routes.some(f=>closest(f,x,z,(r+.5*f.h)**2)),'crown clear of tracks and streets')
}
assert.ok(data.inside(-6794,10226),'Hotel inside Chongli Wanhui Centre')
walk(-6804.96,10186.81,-6791.81,10201.64)
walk(-6761.33,10162.6,-6813.71,10209.04)
// From the Xifeng service road to J12, J11 and the larger eastern office.
for(const [x,z,u,v] of [
  [-7038.51,10203.83,-7050.6,10183.91],
  [-6994.72,10169.98,-7007.61,10150.56],
  [-6531.19,9860.1,-6544.34,9840.86]
]){
  walk(x,z,u,v)
  assert.ok(Math.abs(space.height(x,z)-data.land(x,z)-.1)<.02,'paved park approach')
  assert.ok(data.soffit(u,v,data.land(u,v))>data.land(u,v)+3,'park entrance clearance')
}
walk(-6501,10063,-6482,10063)
walk(-6637.16,10081.55,-6616.85,10065.24)
assert.ok(!data.inside(-6616.85,10065.24),'open under residential canopy')
assert.ok(data.inside(-6614.1,10068.65),'lift core on the diagonal wing')
assert.ok(!data.inside(-6563,10066),'retain notch between the wings of block 38')

assert.ok(data.inside(-106,7027),'TV tower base')
assert.ok(!data.inside(-102,7164),'museum courtyard')
walk(-106,7060,-106,7179)
walk(-77,7008,-77,7043)
// The two towers straddle a public court. The tall cadastral envelope
// formerly filled this space all the way to the pavement.
const local=(u,v)=>[-6155+u*Math.cos(2.6)-v*Math.sin(2.6),7397+u*Math.sin(2.6)+v*Math.cos(2.6)]
walk(...local(0,58),...local(0,-39))
walk(...local(-4.24,56),...local(-4.24,27))
assert.ok(data.inside(...local(-2.92,46.5)),'canopy support')
assert.ok(!data.inside(-6155,7397),'open square below bridge')
const clear=data.land(-6155,7397)
assert.ok(Math.abs(data.soffit(-6155,7397,clear)-clear-100)<.25,'bridge soffit')
walk(-6005,7296,-6005,7328.8)
walk(-6050,7363,-6050,7416)
walk(-5872,7317,-5872,7334)
walk(-6160,7549,-6160,7567)
walk(-6141,7498,-6124,7498)
walk(-6195,7219,-6195,7185)
assert.ok(data.inside(-6132,7494.24),'cafe table')
walk(-5611,7017,-5508,7017)
walk(-5428,7017,-5327,7017)
walk(-5467,6896,-5467,6949)
walk(-5467,7145,-5467,7087)
const a=Math.PI+.5106
const hotel=(u,v)=>[-4581+u*Math.cos(a)-v*Math.sin(a),3985+u*Math.sin(a)+v*Math.cos(a)]
walk(...hotel(-2,58),...hotel(-2,25))
walk(...hotel(-68,48.97),...hotel(73,48.97))
walk(...hotel(-72,45),...hotel(-72,-5))
assert.ok(data.inside(...hotel(3.3,44.7)),'sculpture')
assert.ok(data.inside(...hotel(-2,21.9)),'revolving door')
walk(-5287,5950,-5269.4,5950)
walk(-5104,5988,-5104,5981.4)
walk(-10404,5841,-10404,5983)
walk(-10493,6036,-10249,6036)
walk(-10463,6038,-10463,6026.5)
assert.ok(data.inside(-10463,6022),'A8 lobby')
assert.ok(data.inside(-10264,5967),'A9 annex')
walk(-10444,4773,-10444,4810)
walk(-10492,4801,-10392,4801)
walk(-10443,4923,-10443,4912)
assert.ok(data.inside(-10444,4815),'conference centre')
walk(-16252,65,-16096,65)
walk(-16168,38,-16168,68.8)
assert.ok(data.inside(-16170,70),'construction gate')
const deck=data.ground(-16165,107,data.land(-16165,107)+76)
const fly=(above)=>({x:-16165,y:deck+above,z:88})
assert.ok(Math.abs(deck-data.land(-16165,107)-73.7)<.18,'glass section')
assert.ok(Math.abs(data.trace(fly(2.3),{x:0,y:0,z:1},40)-27.26)<.025,'exposed floor bay')
assert.ok(Math.abs(data.trace(fly(4.51),{x:0,y:0,z:1},40)-12.1)<.24,'steel floor slab')
// Four ramps feed the west bank of Future Eye Lake. Cross both sides
// of the central pier and continue under the concert hall canopy.
const lake=(u,v)=>[u-11190,v+13377]
for(const waypoints of [
 [[5,105],[30,105],[80,116],[127,131],[173,144],[187,149.7],[193,150],[200,150.4],[252,149],[254,155],[242,158],[231,158]],
 [[7,112],[24,112],[33,136],[80,151],[134,165],[196,170],[208,168],[253,167],[254,154]],
 [[73,7],[67,24],[48,18],[40,20],[42,28],[42,39],[46,42],[85,56],[135,77.7],[171,94.7],[177,97],[190,100],[220,106]],
 [[166,255],[156,227],[151,217],[140,217],[104,218],[81,220],[69,222],[62,216],[53,201],[47,190],[44,182],[38,157],[34,135]],
 [[35,212],[46,206],[51,202],[48,190],[42,173],[37,158],[34,135],[35,125],[30,107],[30,93],[33,82],[29,70],[31,55]]
]){
  for(let i=1;i<waypoints.length;i++)walk(...lake(...waypoints[i-1]),...lake(...waypoints[i]))
}
const pier=lake(241,158),walkway=space.height(...pier)
assert.ok(data.shore.signed(...pier)<-20)
assert.ok(walkway>data.water(...pier)+1)
assert.ok(Math.abs(data.soffit(...pier,walkway)-walkway-3.86)<.01)
assert.ok(data.inside(...lake(132,122)),'theatre wall')
const totals=[],uniforms={}
for(const level of [2,1,0,-1,-2]){
  const group=new Group()
  for(const id of modern.tiles.keys())drawModern(group,data,{id},level,uniforms)
  let triangles=0
  for(const {geometry} of group.children){
    const positions=geometry.getAttribute('position')
    assert.ok(positions.count>0)
    for(const value of positions.array)if(!Number.isFinite(value))throw Error('Non-finite vertex')
    triangles+=geometry.index.count/3
  }
  function height(x,z,start=420){
    const ray=new Raycaster(new Vector3(x,data.land(x,z)+start,z),new Vector3(0,-1,0))
    return ray.intersectObjects(group.children,false)[0]?.point.y
  }
  function skyline(x,z,h,tolerance=.18){
    const rendered=height(x,z),physical=data.ground(x,z)
    assert.ok(Math.abs(physical-data.land(x,z)-h)<tolerance,'incorrect height at '+[x,z,physical])
    assert.ok(Math.abs(physical-rendered)<tolerance,'roof mismatch at '+[level,x,z,physical,rendered])
  }
  skyline(-6766.90625,10208.65625,57.68)
  skyline(-6794,10226,54.34)
  const lobby=[-6791.81,10201.64]
  const grade=data.land(...lobby)
  assert.ok(data.soffit(...lobby,grade)-grade>4)
  assert.ok(Math.abs(height(...lobby,10)-data.ground(...lobby,grade+10))<.02,'hotel canopy')
  const east=new Vector3(1,0,0)
  const corner=[10217.1,10220.24,10222.37].map(z=>{
    const eye=new Vector3(-6815,grade+26,z)
    const wall=data.trace(eye,east,20)
    const pane=new Raycaster(eye,east).intersectObjects(group.children,false)[0]?.distance
    assert.ok(Math.abs(wall-pane)<.04,'Chongli curved glazing '+[level,z])
    return wall
  })
  assert.ok(corner[1]+.3<Math.min(corner[0],corner[2]),'rounded western corner')

  if(level>=0){
    // Look across the east jamb of J12 from the service road.
    const eye=new Vector3(-7040.23,data.land(-7040.23,10207.19)+14,10207.19)
    for(const x of [-7033.36,-7033.16,-7032.96]){
      const aim=new Vector3(x-eye.x,0,10171.7-eye.z).normalize()
      const pane=new Raycaster(eye,aim).intersectObjects(group.children,false)[0]
      assert.ok(pane?.distance<37,'gap between J12 glazing and corner pier')
    }
  }
  skyline(-7058,10172,18.97,.32)
  skyline(-7069,10171,16.9,.32)
  skyline(-6543,9828,20.8,.32)
  skyline(-6614.1,10068.65,97.55,.3)
  skyline(-6483.1,10067.95,58.25,.3)
  skyline(-6720.55,10226.8,79.45,.3)
  skyline(-6629,10095,94.7,.22)
  const door=[-6616.85,10065.24]
  const floor=data.land(...door),eye=floor+1.67
  const ceiling=data.soffit(...door,floor)
  const ray=new Raycaster(new Vector3(door[0],eye,door[1]),new Vector3(0,1,0))
  const hood=ray.intersectObjects(group.children,false)[0]?.point.y
  assert.ok(ceiling>eye+1&&Math.abs(ceiling-hood)<.025,'residential entrance canopy '+[level,ceiling,hood])
  const sight=new Vector3(.6262,0,.7797).normalize()
  const origin=new Vector3(door[0],eye+44,door[1])
  const bay=data.trace(origin,sight,4)
  const facade=new Raycaster(origin,sight).intersectObjects(group.children,false)[0]?.distance
  assert.ok(bay<1.6&&Math.abs(bay-facade)<.025,'projecting stairwell on block 39')
  for(const [u,v] of [[-51,0],[27,0],[0,40],[0,-33]]){
    const [x,z]=path(u,v)
    assert.ok(Math.abs(height(x,z,1)-space.height(x,z))<.045,'Square surface at '+[u,v,level])
  }
  const roofPoints=[
    [180.333,51.333,23.333],[113.333,60.333,18.667],[118.333,84,22],[109.667,109.333,19.333],
    [116.333,150.333,21.333],[121.333,176.667,22.333],[124,206.667,21.333],[118,241.667,19.667]
  ]
  for(const [u,v,y] of roofPoints){
    const [x,z]=lake(u,v),roof=data.ground(x,z)
    assert.ok(Math.abs(roof-walkway+.82-y)<.025,'ridge height at '+[x,z])
    assert.ok(Math.abs(height(x,z)-roof)<.12,'ridge profile at '+[x,z])
  }
  for(const [u,v] of [[11,105],[117,132],[241,158],[154,231]]){
    const [x,z]=lake(u,v),floor=space.height(x,z)
    const ray=new Raycaster(new Vector3(x,floor+1.7,z),new Vector3(0,-1,0))
    const surface=ray.intersectObjects(group.children,false)[0]?.point.y
    assert.ok(Math.abs(floor-surface)<.025,'promenade at '+[x,z])
  }
  skyline(-106,7027,249)
  skyline(-5229.4,5950.21,208.49,.38)
  skyline(-5259,5950,216.39,.56)
  skyline(-5118,5972,36,.3)
  skyline(-16170.7,130,300,.24)
  skyline(-16175,106,203.3,.23)
  skyline(-16170,70,7.44,.24)
  for(const above of [2.3,4.51]){
    const {x,y,z}=fly(above)
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,0,1))
    const distance=ray.intersectObjects(group.children,false)[0]?.distance
    assert.ok(Math.abs(data.trace(fly(above),{x:0,y:0,z:1},40)-distance)<.02,'rendered steel floor bay')
  }
  skyline(-10444,4859,20.34,.22)
  skyline(-10444,4800,23.7,.22)
  skyline(-10444,4918,16.98,.22)
  skyline(-10311,5811,47.67,.26)
  skyline(-10442,5821,47.67,.26)
  skyline(-10380,5823,81.69,.26)
  skyline(-10538,5983,40.6,.26)
  skyline(-10477,5924,17.43,.26)
  skyline(-10464,5995,21.21,.26)
  skyline(-10264,5967,5.45,.26)
  skyline(-102.1,6853.6,45)
  skyline(...hotel(1,9),88.6)
  skyline(...hotel(-33,6),75.08,.29)
  skyline(...hotel(43,22),20.5,.31)
  skyline(-5467,7017,74.39)
  for(const [x,z] of [[-5544,6950],[-5392,6951],[-5389,7082],[-5542,7083]])skyline(x+14,z,72.6,.26)
  skyline(-6005,7359,350)
  skyline(-5872,7357,225)
  skyline(-6160,7602,212)
  skyline(-5894,7496,211.78,.28)
  skyline(-5856,7490,33.6,.23)
  skyline(-6168,7156,270)
  skyline(-6293,7183,270)
  skyline(-6182,7162,263.6,.26)
  skyline(-6190,7170,105.86,.22)
  skyline(-6274,7195,156.2,.18)
  skyline(-6155,7397,110,.25)
  skyline(-6133,7384,216,.26)
  skyline(-6172,7423,155.4,.35)
  if(level>=0)for(const [x,z] of [[-106,7064],[-77,7033],[-10404,5919],[-10447,4797],[-6155,7397],local(-4.24,38)]){
    assert.ok(Math.abs(height(x,z,1)-space.height(x,z))<.04,'uneven path '+[x,z])
  }
  totals.push(triangles)
  for(const mesh of group.children)mesh.geometry.dispose()
}
assert.ok(totals[0]>totals.at(-1))
console.log('Xi’an modern landmarks, plaza crossings and roof heights. Triangles by distance',totals)
