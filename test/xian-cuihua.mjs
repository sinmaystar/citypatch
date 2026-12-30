import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {landingPoint} from '../plugins/boating/waterfront.js'
import {checkLayout} from '../plugins/fishing/build.mjs'
import fishing from '../cities/xian/plugins/fishing.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey),space=scene.createSpace(map)
const {data}=scene
const water=(x,z)=>data.water(x,z)
const tianchi=water(6214,30714),bishan=water(5400,29855)
assert.ok(tianchi>bishan+200)
assert.equal(water(5388,29798),bishan)

function walk(name,points){
  for(const route of [points,points.toReversed()]){
    const [[x,z]]=route,p={x,z,y:space.height(x,z)}
    for(const [a,b] of route.slice(1)){
      for(let n=Math.ceil(Math.hypot(a-p.x,b-p.z)/.13);n>0;n--){
        const hit=space.move(p,(a-p.x)/n,(b-p.z)/n,.36,1.8,.34,'pedestrian')
        const y=space.ground(p.x,p.z,p.y+.34)
        if(hit||Math.abs(y-p.y)>.34||y<=water(p.x,p.z))assert.fail(name+' '+JSON.stringify({p,y,hit}))
        p.y=y
      }
    }
    assert.ok(Math.hypot(p.x-route.at(-1)[0],p.z-route.at(-1)[1])<.001,name)
  }
  console.log(name)
}

// Approach on foot, including the two places where the old stair
// centreline ran through the road or behind the dam.
walk('Tianchi north stair',[[6074,30649.5],[6110,30663.67],[6115,30665]])
walk('Tianchi west walk and landing',[[6115,30665],[6113.7,30667.5],[6108,30680.4],
  [6106,30692],[6107.5,30704.6],[6111.9,30730.5],[6105.1,30742.1],[6094,30756.4],
  [6092,30760.35],[6133,30760.35],[6133,30759.1]])
walk('Tianchi covered tour launch',[[6133,30759.1],[6135.64,30760.35],[6135.64,30768.8]])
walk('Tianchi canopy fleet',[[6141.1,30894.4],[6141.1,30904.5],[6179,30904.5]])
walk('Tianchi south stair',[[6109,30925.2],[6112.51,30929.22],[6134.8,30954.2],[6136,30955]])
walk('Bishan approach and dam crest',[[5482.625,29792.5],[5474.34,29806.51],
  [5475,29812],[5481.2,29817.89],[5531.6,29862.38],[5532.1,29865.5]])
walk('Bishan fishing walk',[[5532.1,29865.5],[5518.4,29875.7],[5482,29895.5],[5466,29889.7],
  [5457,29907],[5441.7,29920.7],[5417.4,29925.1],[5395.4,29951.6],[5392,29952],[5388,29952]])

// Use the original survey split points. Both climbs share the same
// last seven steps and must work in either direction, including the Y.
function trail(...starts){
  const points=[]
  for(const [x,z] of starts){
    const {pts}=data.ways.find(f=>f.type===20&&f.pts[0]===x&&f.pts[1]===z)
    if(points.length)assert.deepEqual(points.at(-1),[x,z])
    for(let i=points.length?2:0;i<pts.length;i+=2)points.push([pts[i],pts[i+1]])
  }
  return points
}
walk('Bishan stair to the trailhead',[[5532.1,29865.5],[5535.09,29862.36],[5541.78,29854.91],[5543.5,29853.25]])
walk('Cuihua ridge traverse',trail([5543.5,29853.25],[5540.75,30147.75],
  [5571.75,30390.5],[5505,30751.875],[5490.875,31010.625]))
walk('Cuihua summit',trail([5486.5,30811.75]))
assert.ok(Math.abs(space.height(5490.375,30817.625)-1414)<.01)
walk('Cuihua ledges',trail([5495.25,30802.5]))
walk('Dragon ridge lookout',trail([5644.5,30296.5]))
walk('Lookout spur',trail([5661.75,30277.625]))
walk('Bishan lower approach',trail([5571.25,29812.875]))
walk('Dam outlet',trail([5550.75,29787.625]))
walk('Bishan lower loop',trail([5455.375,29712.25]))
walk('Bishan weir overlook',[[5482.625,29792.5],[5473.375,29795.375],[5453.375,29794.875],
  [5425.625,29796.875],[5402.75,29794.875],[5400.41,29794.68]])
walk('Bishan dam bypass',[[5482.625,29792.5],[5543.5,29853.25]])
walk('Eighteen Coils',trail([6091,30252.5],[5910.125,30216],[5831.625,30005]))
walk('Mountain gully',trail([5828.125,30558],[5804.125,30251.875]))
walk('Landslide circuit',trail([5774.875,30964.875]))
walk('Eastern path to the road',trail([5833.25,30971.75]))
walk('Northwestern trail',trail([5910.75,30975.75],[5923.875,30647.875],[5717,30666.25]))
walk('Lower and upper cottage terraces',[[5877.94,31029.92],[5877.94,31055],[5877.94,31068]])
for(const [x,z] of [[5821.885,30961.905],[5790.5,30991.356]]){
  const y=space.height(x,z),clearance=data.soffit(x,z,y)-y
  assert.ok(clearance>2.02&&clearance<3.2)
  assert.ok(data.cuihua.indoors({x,z,y}))
  assert.ok(data.ground(x,z)>y+clearance)
}
console.log('Both cave floors clear below the collapsed blocks')

const sites=fishing.sites.filter(f=>f.z>29500&&f.z<31400&&f.x>5100&&f.x<6590)
assert.ok(sites.length)
checkLayout({space,sites})

// The starboard dismount is on dry boards. The bow clears the end of
// the platform and the swimmer access before reaching open water.
const boat={p:new Vector3(6133,tianchi,30756.9),yaw:Math.PI/2}
const ctx={
  terrain:{bounds:data.bounds,ground:space.ground.bind(space)},water:{level:water,canFloat:()=>true},
  physics:{move:space.move.bind(space)},vehicles:{nearby:()=>[]}
}
const foot=landingPoint(ctx,boat)
assert.ok(foot&&Math.abs(foot.y-tianchi-.64)<.01&&Math.abs(foot.x-6133)<2)
for(let i=0;i<400;i++){
  assert.equal(space.move(boat.p,.25,0,1.28,1.68,.02,'water'),false)
  assert.equal(water(boat.p.x,boat.p.z),tianchi)
}
console.log('Tianchi boarding and departure')

// At these road bends a plain bilinear sample used to pitch one lane
// several metres below the other. A turn must support the full axle.
for(const [x,z] of [[5140.25,30063.3],[5280.125,29960.25],[5310,29911.25],
  [6229.375,31064],[6233.75,31064.375],[6285.625,31199.75]]){
  const road=data.road(x,z,1)
  assert.ok(road)
  const dx=3.2*Math.cos(road.yaw),dz=3.2*Math.sin(road.yaw)
  const y=space.height(x,z)
  for(const k of [-1,1]){
    const a=x+dx*k,b=z+dz*k
    assert.ok(Math.abs(space.height(a,b)-y)<.23,'Road crossfall at '+[x,z])
    assert.equal(data.push({x:a,z:b},y,.38,1.86,.4),false)
  }
}
console.log('Road shoulders clear on both shores')
