import {lookout} from './lookout.js'
import {willowPoint} from './point.js'
import {crossing} from './crossing.js'
import {apron,tailwater} from './reservoir.js'
import {shoreline} from './shoreline.js'
import {cottages} from './cottages.js'
import {outcrops} from './outcrops.js'
import {collapse} from './collapse.js'
import {thickets} from './woods.js'
import {climbs} from './climbs.js'
import {retainRoads,verges} from './retaining.js'
import {TrailSystem} from './trails.js'

export {claimsCuihua} from './cottages.js'

const {hypot}=Math

function descent(area,[x,z,y],[a,b,h],d,flights){
  const length=hypot(a-x,b-z),landing=1.28
  const flight=(length-landing*(flights-1))/flights
  const line=[[x,z,y]]
  function point(u,i){
    line.push([x+(a-x)*u/length,z+(b-z)*u/length,y+(h-y)*i/flights])
  }
  for(let i=1;i<=flights;i++){
    const station=i*flight+(i-1)*landing
    point(station,i)
    if(i<flights)point(station+landing,i)
  }
  area.path(line,d,'steps',2)
}

// The western walk follows OSM way 408666180. Preserve the two road
// connections, including the sharp hairpin where the trail returns uphill.
function tianchi(area){
  const {data}=area,water=data.shore.level(6214,30714),y=water+1.46
  const top=(x,z)=>data.grade(x,z)+.105
  // Both heads have short paved aprons that end clear of the asphalt.
  // The south descent turns obliquely across the kerb at the hairpin.
  const a=[6078.55,30651.32,top(6078.55,30651.32)]
  area.path([[6076.85,30650.65,top(6076.85,30650.65)],a],3.28,'stone')
  descent(area,a,[6110,30663.67,y],3.28,5)
  const north=[[6110,30664],[6118,30664]]
  const flat=(points,w,style,rail,space)=>area.path(points.map(([a,b,side])=>[a,b,y,0,side]),w,style,rail,space)
  flat(north,5.94,'stone')
  flat([[6113.93,30666.75],[6113.18,30668.46]],3.36,'wood')
  flat([[6113.18,30668.46],[6108,30680.4],[6106,30692],[6107.5,30704.6],
    [6110,30719.3],[6111.9,30730.5],[6105.1,30742.1],[6096.8,30752.4],[6093.6,30757]],3.36,'wood',-1,8)
  flat([[6094,30756.4],[6089.6,30764.5]],6.2,'stone')
  flat([[6090.4,30763],[6088,30774.3],[6089,30802.9],[6096.8,30820.4],
    [6107.5,30836],[6120.6,30855],[6128.5,30862.3],[6134.3,30867.1],
    [6138.1,30879.8],[6141.1,30894.4],[6141.1,30902.45]],3.28,'wood',-1,13)
  flat([[6141.1,30902.45],[6141.1,30906.55]],3.28,'wood')
  flat([[6141.1,30906.55],[6140.6,30921.1],
    [6137.8,30935.8],[6135.3,30944.5],[6136.7,30955.1]],3.28,'wood',-1,13)
  flat([[6133.95,30955],[6137.5,30955]],6.35,'stone')
  const b=[6114.05,30930.95,top(6114.05,30930.95)]
  area.path([[6112.51,30929.22,top(6112.51,30929.22)],b],2.31,'stone')
  descent(area,b,[6133.92,30953.24,y],2.31,4)
  flat([[6133.92,30953.24],[6134.95,30954.35]],2.31,'stone')

  // The thin band visible across the water continues under the eastern
  // bluffs. Only the west side has a surveyed pedestrian centreline.
  flat([[6117.7,30662.3],[6141,30665.3,0],[6163,30692],[6209,30701],[6253,30696],
    [6286,30684],[6317,30681],[6359,30709],[6362,30743],[6368.4,30766],
    [6387,30785],[6394.6,30806.5],[6412,30801],[6427,30822],[6472,30948],
    [6441,31005],[6427,31077],[6414,31092],[6393,31141],[6398.5,31164],
    [6390,31190],[6390,31192,0],[6390.2,31197.2,0],[6391,31218],[6379,31286],[6361,31311],[6324,31332],
    [6278,31317],[6276.7,31271],[6291.5,31220],[6293.6,31088],[6286.4,31063],
    [6276.5,31047],[6269,31042],[6258,31043],[6242,31056],[6228,31057],
    [6218,31053],[6207,31045],[6197,31019.5],[6181,31026],[6154,31012],
    [6138.6,30981],[6136.4,30956]],2.44,'plank',1)
  marina(area,water,y)
  crossing(area,y)
  willowPoint(area,y)
  for(const [x,z,h] of [[6107.8,30673.1,11.3],
    [6104,30721,11.6],[6084.4,30796,12.4],[6132,30886,11.9],[6131,30940,12.6],
    [6163,30688,9.2],[6257,30689,10.8],[6268,31050.8,9.4]])area.tree(x,z,h,'willow')
}

function marina(area,water,y){
  const deck=water+.64,z=30760.35
  const sign=area.add('boatSign',6096.27,30758.83,{angle:Math.PI*.5,y})
  area.block(sign,0,0,.98,.141,1.838)
  area.path([[6094.9,z,y],[6097,z,y],[6099.45,z,deck],[6102,z,deck]],3.68,'pontoon',2)
  // Leave the north face clear for a motor launch. The rental pedal
  // boats face out from the other side, away from the bathing stairs.
  area.path([[6102,z,deck],[6128.5,z,deck]],3.72,'pontoon',-1,6.5)
  area.path([[6128.5,z,deck],[6137.5,z,deck]],3.72,'pontoon')
  area.path([[6137.5,z,deck],[6143,z,deck]],3.72,'pontoon',-1)
  area.path([[6143,z,deck],[6146.4,z,water-1.1]],2.7,'plunge',2)
  for(let i=0;i<10;i++){
    const boat=area.add('pedal',6108.6+i*2.5,30764.4+.12*Math.sin(i*4.7),
      {y:water,angle:Math.PI*.5+.039*Math.sin(i*7),i,w:3.77,d:1.97})
    area.block(boat,0,0,boat.w,boat.d,1.76)
  }
  passenger(area,6104.72,30766.35,water,0)
  passenger(area,6135.64,30766.35,water,1)

  // The larger white canopy fleet is visible behind the yellow boats
  // when looking along the valley. Its pier joins the next bend.
  const v=30904.5
  area.path([[6142.72,v,y],[6145.62,v,deck]],3.07,'pontoon',2)
  area.path([[6145.62,v,deck],[6183.4,v,deck]],3.31,'pontoon',1,9)
  for(let i=0;i<9;i++){
    const boat=area.add('launch',6148.27+i*4.06,30898.75+.17*Math.cos(i*6.9),
      {y:water,angle:-Math.PI*.5+.021*Math.sin(i*2.14),i,w:7.7,d:3.19})
    area.block(boat,0,0,boat.w,boat.d,2.67)
  }
}

function passenger(area,x,z,y,i){
  const boat=area.add('passenger',x,z,{y,angle:Math.PI*.5,i,w:8.24,d:3.46})
  // The aft opening is level with the pier. Two rows of benches
  // leave a passage through the cabin, clear of the roof posts.
  area.plot(boat,8.24,3.16,()=>y+.64)
  area.block(boat,0,0,8.24,3.16,.64).platform=true
  area.roof(boat,0,0,6.46,3.14,3.61,2.88)
  for(const k of [-1,1]){
    area.block(boat,-.19,k*1.53,7.72,.128,1.42)
    area.block(boat,-.09,k*1.17,4.72,.55,1.14)
    for(const u of [-2.76,0,2.76])area.block(boat,u,k*1.37,.13,.13,2.89)
  }
  area.block(boat,3.48,0,.45,2.98,1.46)
  area.paths.push({kind:'park',from:area.point(boat,-3.45,0),to:area.point(boat,2.81,0),
    y:y+.64,spacing:6,open:9,close:17.5})
}

function bishan(area){
  const water=area.data.shore.level(5400,29855),y=water+1.43
  const flat=(points,d,style,guard,space)=>area.path(points.map(([a,b,side])=>[a,b,y,0,side]),d,style,guard,space)
  // Align the walk with the dam (835713692). The fishing station sits
  // on the shoulder at its north end, in the opening before the parapet.
  flat([[5467.5,29805.8],[5481.2,29817.89]],8,'stone')
  const [crest]=flat([[5481.2,29817.89],[5531.6,29862.38]],8,'dam',2,11)
  flat([[5529.9,29860.8],[5534.1,29864.5]],8.1,'stone')
  // The lower face of the dam steepens below the landing. A straight
  // diagonal cuts below the water datum even on the dry side.
  const toe=[5482.625,29792.5,area.data.shore.height(5482.625,29792.5)+.94]
  area.path([[5474.34,29806.51,y],[5476.75,29802.42,water+.46],
    [5477.52,29801.1,water+.46],[5481.65,29794.14,toe[2]+1.056],[...toe,6,0]],2.52,'steps',2)
  area.path([[5473.55,29816.48,y],[5470.89,29819.49,water-1.05]],3.8,'plunge')
  flat([[5532.1,29865.5],[5518.4,29875.7],[5482,29895.5],[5466,29889.7],
    [5457,29907],[5441.7,29920.7],[5417.4,29925.1],[5395.4,29951.6],
    [5392,29952]],3.1,'wood',1,11)
  flat([[5392.6,29952],[5383.4,29952]],6.38,'stone')
  area.path([[5387.95,29949,y],[5387.95,29944.5,water-1.14]],3.75,'plunge',2)
  flat([[5384,29952],[5372.2,29954.2],[5331,29996.7],[5274,30054.2],[5228,30071],
    [5218.8,30064.6],[5236.3,30026],[5259.4,30006],[5282.5,29971.5],[5294.3,29958.1],
    [5310.1,29927],[5319,29913.8],[5333.2,29900.5],[5350.1,29880.4],
    [5354.3,29870.3],[5366.7,29857.3],[5371.4,29838.3],[5379.8,29830.6],
    [5386.3,29815.1],[5404.9,29811.9],[5411.3,29816.7],[5431.1,29820.6],
    [5455.8,29817.7],[5464.3,29810.6],[5468,29807.5,0]],2.46,'plank',1)
  for(const [x,z,h] of [[5379,29955.5,12.6],[5400.2,29951,11.3],[5451,29814.2,11.2],
    [5483.5,29813.2,8.6],[5370,29834.4,10.5],[5343.7,29879.5,12]])area.tree(x,z,h,'willow')
  apron(area,crest)
}

export function installCuihua(data){
  if(data.cuihua)return data.cuihua
  const area=new TrailSystem(data)
  tianchi(area)
  bishan(area)
  const loop=climbs(area)
  tailwater(area)
  retainRoads(area)
  cottages(area)
  lookout(area)
  collapse(area,loop)
  thickets(area)
  outcrops(area)
  verges(area)
  shoreline(area)
  return data.cuihua=area
}
