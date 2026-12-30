import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import boating from '../cities/xian/plugins/boating.json' with {type:'json'}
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
assert.equal(water(6324,31332),tianchi)
// The mapped river ends at a shared node on the lake outline. A dry
// raster row used to sever it just below the southern boardwalk.
for(let i=0;i<=48;i++){
  const x=6323.5+7.78*i/48,z=31329.36+20.36*i/48
  assert.ok(data.shore.signed(x,z)<-1.5)
  assert.ok(water(x,z)>=tianchi-.001)
}

function walk(name,points){
  for(const route of [points,points.toReversed()]){
    const [[x,z]]=route,p={x,z,y:space.height(x,z)}
    for(const [a,b] of route.slice(1)){
      for(let n=Math.ceil(Math.hypot(a-p.x,b-p.z)/.13);n>0;n--){
        const hit=space.move(p,(a-p.x)/n,(b-p.z)/n,.36,1.8,.34,'pedestrian')
        const y=space.ground(p.x,p.z,p.y+.34)
        const lake=water(p.x,p.z)
        if(hit||Math.abs(y-p.y)>.34||y<=lake)assert.fail(name+' '+JSON.stringify({p,y,lake,hit}))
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
walk('Tianchi north point',[[6115,30665],[6117.7,30662.3],[6130,30663.88],[6132,30669],[6136.6,30673.61]])
walk('Tianchi east and south walk',[[6117.7,30662.3],[6141,30665.3],[6163,30692],[6209,30701],
  [6253,30696],[6286,30684],[6317,30681],[6359,30709],[6362,30743],[6368.4,30766],
  [6387,30785],[6394.6,30806.5],[6412,30801],[6427,30822],[6472,30948],
  [6441,31005],[6427,31077],[6414,31092],[6393,31141],[6398.5,31164],
  [6390,31190],[6391,31218],[6379,31286],[6361,31311],[6324,31332],
  [6278,31317],[6276.7,31271],[6291.5,31220],[6293.6,31088],[6286.4,31063],
  [6276.5,31047],[6269,31042],[6258,31043],[6242,31056],[6228,31057],
  [6218,31053],[6207,31045],[6197,31019.5],[6181,31026],[6154,31012],
  [6138.6,30981],[6136.4,30956],[6136,30955]])
walk('Tianchi west walk and landing',[[6115,30665],[6113.7,30667.5],[6108,30680.4],
  [6106,30692],[6107.5,30704.6],[6111.9,30730.5],[6105.1,30742.1],[6094,30756.4],
  [6092,30760.35],[6133,30760.35],[6133,30759.1]])
walk('Tianchi covered tour launch',[[6133,30759.1],[6135.64,30760.35],[6135.64,30768.8]])
walk('Tianchi inner tour launch',[[6092,30760.35],[6104.72,30760.35],[6104.72,30768.8]])
walk('Tianchi between the two piers',[[6092,30760.35],[6090.4,30763],[6088,30774.3],
  [6089,30802.9],[6096.8,30820.4],[6107.5,30836],[6120.6,30855],[6128.5,30862.3],
  [6134.3,30867.1],[6138.1,30879.8],[6141.1,30894.4],[6141.1,30904.5],[6140.6,30921.1],
  [6137.8,30935.8],[6135.3,30944.5],[6136.7,30955.1]])
walk('Tianchi canopy fleet',[[6141.1,30894.4],[6141.1,30904.5],[6179,30904.5]])
walk('Tianchi south stair',[[6109,30925.2],[6112.51,30929.22],[6134.8,30954.2],[6136,30955]])
walk('Tianchi south pavilion',[[6265.757,31068.972],[6272,31060.5],[6273.51,31058.46]])
walk('Tianchi bridge to the island',[[6398.5,31164],[6390,31190],[6390,31192],[6330,31252],
  [6328,31254],[6312.9,31258.4],[6306,31257.2]])
walk('Bishan approach and dam crest',[[5482.625,29792.5],[5474.34,29806.51],
  [5475,29812],[5481.2,29817.89],[5531.6,29862.38],[5532.1,29865.5]])
walk('Bishan fishing walk',[[5532.1,29865.5],[5518.4,29875.7],[5482,29895.5],[5466,29889.7],
  [5457,29907],[5441.7,29920.7],[5417.4,29925.1],[5395.4,29951.6],[5392,29952],[5388,29952]])
walk('Bishan western arm and return to the dam',[[5388,29952],[5384,29952],[5372.2,29954.2],
  [5331,29996.7],[5274,30054.2],[5228,30071],[5218.8,30064.6],[5236.3,30026],
  [5259.4,30006],[5282.5,29971.5],[5294.3,29958.1],[5310.1,29927],[5319,29913.8],
  [5333.2,29900.5],[5350.1,29880.4],[5354.3,29870.3],[5366.7,29857.3],[5371.4,29838.3],
  [5379.8,29830.6],[5386.3,29815.1],[5404.9,29811.9],[5411.3,29816.7],[5431.1,29820.6],
  [5455.8,29817.7],[5468,29807.5],[5475,29812]])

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
const berth=boating.vehicles.find(v=>v.kind==='boat'&&v.z>30000)
const pier=map.stops.find(s=>s.id==='tianchi-pier')
assert.ok(Math.hypot(berth.x-pier.x,berth.z-pier.z)<4.35)
assert.ok(Math.abs(space.height(pier.x,pier.z)-tianchi-.64)<.01)
assert.ok(Math.cos(berth.yaw-Math.PI/2)>.999)
const boat={p:new Vector3(berth.x,tianchi,berth.z),yaw:berth.yaw}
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
const keel=new Vector3(6354.5,tianchi,31217.5)
for(let i=0;i<64;i++){
  assert.equal(space.move(keel,.15625,.15625,1.28,1.68,.02,'water'),false)
  assert.equal(water(keel.x,keel.z),tianchi)
}
assert.ok(data.soffit(6359.5,31222.5,tianchi)-tianchi>2.83)
console.log('Tianchi island span clearance')

// Keep the narrow channels around both sides of the island navigable.
// Continue from open water, pass under the bridge, round the island
// clockwise and disembark on the same pier with the bow facing west.
const cruise=boat.p.clone()
for(const [x,z] of [[6300,30779],[6356,30834],[6406,30924],[6375,31012],[6335,31103],
  [6336,31198.9],[6359.5,31222.5],[6374,31237],[6374,31255],[6371.5,31279],
  [6369,31286],[6357,31295],[6321,31301],[6292,31299],[6287,31280],[6288,31256],
  [6296,31228],[6321,31177],[6324,31078],[6260,30984],[6207,30936],[6201,30871],
  [6212,30791],[6175,30756.9],[6133,30756.9]]){
  for(let n=Math.ceil(Math.hypot(x-cruise.x,z-cruise.z)/.25);n>0;n--){
    assert.equal(space.move(cruise,(x-cruise.x)/n,(z-cruise.z)/n,1.28,1.68,.02,'water'),false)
    assert.equal(water(cruise.x,cruise.z),tianchi)
    assert.ok(data.land(cruise.x,cruise.z)<tianchi-.62)
  }
}
const back=landingPoint(ctx,{p:cruise,yaw:-Math.PI/2})
assert.ok(back&&Math.abs(back.y-tianchi-.64)<.01&&Math.abs(back.x-6133)<2)
console.log('Tianchi island circuit and landing')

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
