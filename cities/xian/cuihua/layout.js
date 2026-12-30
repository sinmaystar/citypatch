import {retainRoads} from './retaining.js'
import {TrailSystem} from './trails.js'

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
  const flat=(points,w,style,rail,space)=>area.path(points.map(p=>[...p,y]),w,style,rail,space)
  flat(north,5.94,'stone')
  flat([[6113.93,30666.75],[6108,30680.4],[6106,30692],[6107.5,30704.6],
    [6110,30719.3],[6111.9,30730.5],[6105.1,30742.1],[6096.8,30752.4],[6093.6,30757]],3.36,'wood',-1,8)
  flat([[6094,30756.4],[6089.6,30764.5]],6.2,'stone')
  flat([[6090.4,30763],[6088,30774.3],[6089,30802.9],[6096.8,30820.4],
    [6107.5,30836],[6120.6,30855],[6128.5,30862.3],[6134.3,30867.1],
    [6138.1,30879.8],[6141.1,30894.4],[6141.1,30907],[6140.6,30921.1],
    [6137.8,30935.8],[6135.3,30944.5],[6136.7,30955.1]],3.28,'wood',-1,13)
  flat([[6134.2,30955],[6137.5,30955]],6.35,'stone')
  const b=[6114.05,30930.95,top(6114.05,30930.95)]
  area.path([[6112.51,30929.22,top(6112.51,30929.22)],b],2.31,'stone')
  descent(area,b,[6134.8,30954.2,y],2.31,4)

  // The thin band visible across the water continues under the eastern
  // bluffs. Only the west side has a surveyed pedestrian centreline.
  flat([[6117.7,30662.3],[6141,30665.3],[6163,30692],[6209,30701],[6253,30696],
    [6286,30684],[6317,30681],[6359,30709],[6362,30743],[6368.4,30766],
    [6387,30785],[6394.6,30806.5],[6412,30801],[6427,30822],[6472,30948],
    [6441,31005],[6427,31077],[6414,31092],[6393,31141],[6398.5,31164],
    [6390,31190],[6391,31218],[6379,31286],[6361,31311],[6324,31332],
    [6278,31317],[6276.7,31271],[6291.5,31220],[6293.6,31088],[6286.4,31063],
    [6276.5,31047],[6269,31042],[6258,31043],[6242,31056],[6228,31057],
    [6218,31053],[6207,31045],[6197,31019.5],[6181,31026],[6154,31012],
    [6138.6,30981],[6136.4,30956]],2.44,'plank',1)
  marina(area,water,y)
  for(const [x,z,h] of [[6128.5,30667.3,10.8],[6137,30671.8,8.7],[6107.8,30673.1,11.3],
    [6104,30721,11.6],[6084.4,30796,12.4],[6132,30886,11.9],[6131,30940,12.6],
    [6163,30688,9.2],[6257,30689,10.8],[6268,31050.8,9.4]])area.tree(x,z,h,'willow')
}

function marina(area,water,y){
  const deck=water+.64,z=30760.35
  area.path([[6094.9,z,y],[6097,z,y],[6099.45,z,deck],[6102,z,deck]],3.68,'pontoon',2)
  // Leave the north face clear for a motor launch. The rental pedal
  // boats face out from the other side, away from the bathing stairs.
  area.path([[6102,z,deck],[6128.5,z,deck]],3.72,'pontoon',-1,6.5)
  area.path([[6128.5,z,deck],[6137.5,z,deck]],3.72,'pontoon')
  area.path([[6137.5,z,deck],[6143,z,deck]],3.72,'pontoon',-1)
  area.path([[6143,z,deck],[6146.4,z,water-1.1]],2.7,'plunge',2)
  for(let j=0;j<10;j++){
    const boat=area.add('boat',6104.6+j*3.48,30764.53,{y:water,angle:1.549+.038*Math.sin(j*7),j})
    area.block(boat,0,0,3.34,1.69,.48)
  }
}

function bishan(area){
  const water=area.data.shore.level(5400,29855),y=water+1.43
  const flat=(points,d,style,guard,space)=>area.path(points.map(p=>[...p,y]),d,style,guard,space)
  // Align the walk with the dam (835713692). The fishing station sits
  // on the shoulder at its north end, in the opening before the parapet.
  flat([[5467.5,29805.8],[5481.2,29817.89]],8,'stone')
  flat([[5481.2,29817.89],[5531.6,29862.38]],8,'dam',2,11)
  flat([[5529.9,29860.8],[5534.1,29864.5]],8.1,'stone')
  // The lower face of the dam steepens below the landing. A straight
  // diagonal cuts below the water datum even on the dry side.
  const toe=[5482.625,29792.5,area.data.shore.height(5482.625,29792.5)+.94]
  area.path([[5474.34,29806.51,y],[5476.75,29802.42,water+.46],
    [5477.52,29801.1,water+.46],toe],2.52,'steps',2)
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
    [5455.8,29817.7],[5468,29807.5]],2.46,'plank',1)
  for(const [x,z,h] of [[5379,29955.5,12.6],[5400.2,29951,11.3],[5451,29814.2,11.2],
    [5483.5,29813.2,8.6],[5370,29834.4,10.5],[5343.7,29879.5,12]])area.tree(x,z,h,'willow')
}

export function installCuihua(data){
  if(data.cuihua)return data.cuihua
  const area=new TrailSystem(data)
  tianchi(area)
  bishan(area)
  retainRoads(area)
  return data.cuihua=area
}
