import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {standingHeight} from '../src/engine/arrivals.js'
import {drawGuodu} from '../cities/xian/guodu/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=scene,space=scene.createSpace(map)
const campus=data.guodu

function walk(name,points,r=.38,h=1.78,stride=.117,height=(x,z)=>data.surface(x,z)){
  for(const path of [points,[...points].reverse()]){
    let [x,z]=path[0]
    const pos={x,z,y:height(x,z)}
    for(const [u,v] of path.slice(1)){
      const count=Math.ceil(Math.hypot(u-x,v-z)/stride)
      for(let i=1;i<=count;i++){
        const a=x+(u-x)*i/count,b=z+(v-z)*i/count
        const y=data.surface(a,b,pos.y+.2)
        const stop=space.move(pos,a-pos.x,b-pos.z,r,h,.2)
        const where=name+' at '+[a,b]
        assert.ok(!stop&&Math.hypot(pos.x-a,pos.z-b)<.01,where)
        assert.ok(Math.abs(y-pos.y)<=.2,where+' excessive rise')
        assert.ok(y>data.water(a,b)+.08,where+' submerged')
        assert.ok((data.soffit(a,b,y)??Infinity)>y+h,where+' clearance')
        pos.y=y
      }
      x=u
      z=v
    }
  }
}

function obstacle(x,z){
  assert.ok(data.push({x,z},data.surface(x,z),.32,1.78,.2),'missing obstacle at '+[x,z])
}

// The camera approaches the library from the north. The desk and book
// aisles must be accessible after climbing either side of the inscription.
for(const sign of [-1,1]){
  const x=-6723.8+sign*17.86
  walk('north gate',[[-6723+sign*1.75,12425],[-6724.57+sign*1.75,12471.9],[-6725+sign*1.75,12484]],1.27,3.88)
  walk('gate turn',[[-6725,12470],[-6725,12480],[-6725+sign*6,12484],[-6725+sign*40,12480.7]],1.23,3.8)
  walk('library',[[x,12723],[x,12792],[x,12812],
    [-6723.54,12813],[-6723.45,12825],[-6723.4+sign*2.7,12826],[-6723.4+sign*2.7,12835.35],
    [-6723.4+sign*21.9,12835.35]])
  walk('tables',[[-6723.35,12831.41],[-6723.35+sign*21,12831.41]])
  const z=12778
  assert.ok(scene.stairs({x,y:data.surface(x,z),z}),'missing staircase')
  obstacle(-6723.37+sign*6.22,12827.71)
  obstacle(-6723.37+sign*8.54,12833.68)
}
assert.ok(data.surface(-6738,12791)-data.surface(-6738,12771)>4)
assert.ok(scene.enclosed({x:-6723.4,y:data.surface(-6723.4,12824)+1.6,z:12824}))
obstacle(-6723.86,12786.49)
obstacle(-6728.33,12797)
obstacle(-6712.42,12816.43)

// Surveyed west and east paths cross eight five-storey buildings.
for(const [x,z,u,v] of [
  [-6816.75,12534.25,-6815,12553],[-6820.125,12585.125,-6825.625,12603],
  [-6846.75,12666.75,-6852.125,12685.375],[-6862.375,12715.75,-6866.375,12733.125],
  [-6620.4,12535.38,-6617.92,12558],[-6608.6,12585.7,-6604.7,12602],
  [-6585.8,12667.48,-6579,12686.79],[-6568.13,12715.75,-6567.25,12734.375]
])walk('teaching passage',[[x,z-2],[x,z],[u,v],[u,v+2]],.88,2.7)
walk('lecture colonnade',[[-6650.11,12732.55],[-6640.14,12732.58],[-6594.81,12732.68]])
walk('classroom',[[-6594.84,12739],[-6594.84,12723.01],[-6599.74,12723.01]])
assert.ok(scene.enclosed({x:-6594.84,z:12726,y:data.surface(-6594.84,12726)+1.4}))
obstacle(-6601.76,12724.91)

// Both OSM footways split around the reservoirs and continue beside
// the lawn. The service road curls around the apron of the library.
walk('west fountain walk',[[-4973.22,11353.36],[-4969.14,11369.47],[-4971.25,11424.04],
  [-4988.73,11461.14],[-4993.59,11587.28]],.53)
walk('east fountain walk',[[-4948.37,11353.96],[-4942.41,11370.88],[-4944.87,11424.6],
  [-4929.98,11463.07],[-4932.22,11589.79]],.53)
walk('library service lane',[[-5070.75,11583.875],[-5040.75,11608.375],[-5015.25,11616.75],
  [-4919.125,11620.75],[-4886.75,11613.875],[-4856.375,11592.625]],1.25,3.01)
walk('central garden',[[-4959,11450],[-4952,11465],[-4950,11483],[-4961.94,11507.38],
  [-4963,11581],[-4963,11634],[-4963.81,11653.25],[-4963.95,11656.87]])
for(const sign of [-1,1]){
  walk('new books',[[-4963.57,11650.75],[-4963.57+sign*13.4,11650.75+sign*.54]])
  walk('loans',[[-4963.95,11656.87],[-4963.95+sign*9,11656.87+sign*.37]])
  obstacle(-4963.63+sign*9,11649.07+sign*.36)
}
obstacle(-4957,11410)
obstacle(-4958.37,11478.37)
obstacle(-4978.11,11399.02)
assert.ok(scene.stairs({x:-4963,z:11628,y:data.surface(-4963,11628)}))
assert.ok(scene.enclosed({x:-4963.81,y:data.surface(-4963.81,11653.25)+1.53,z:11653.25}))

// Approaching from Yingbin Road, the flag court divides the paths.
// Three stairways connect them to the deck under the curved stone bridge.
walk('Yingbin north',[[-6220,13541.75],[-6291.5,13541.5],[-6385.625,13541.375]],1.78,4.31)
walk('Yingbin south',[[-6387.375,13586.625],[-6220,13583.125]],1.78,4.31)
walk('east gate footpath',[[-6291.875,13500.25],[-6291.5,13541.5]],.56)
walk('through north portico',[[-6277.18,13506.8],[-6273.61,13512.8],[-6273.61,13531.25],[-6270.82,13531.25],[-6270.82,13536.25]])
walk('under the cornice',[[-6283.7,13600.3],[-6259.81,13600.3]],1.35,4.03)
walk('fountain square',[[-6280,13564],[-6381.5,13564],[-6381.5,13571.48],[-6407.51,13571.48]])
obstacle(-6267.57,13562.93)
obstacle(-6268.98,13604.33)
walk('east of library',[[-6385.625,13541.375],[-6384.125,13570.375],[-6387.375,13586.625]],1.53,4.2)
for(const z of [13582.02,13564.07,13548.57]){
  walk('international library',[[-6410,z],[-6447,z],[-6447,13563.51],[-6490.19,13563.51]])
  const x=-6432.47
  assert.ok(scene.stairs({x,y:data.surface(x,z),z}),'missing library stair at '+z)
}
walk('coffee shop',[[-6487.49,13576],[-6487.49,13547],[-6487.49,13550.67],[-6476.31,13550.67]])
assert.ok(scene.enclosed({x:-6487.49,z:13561.6,y:data.surface(-6487.49,13561.6)+1.52}))
obstacle(-6491.86,13562.8)
obstacle(-6397.05,13563.18)
obstacle(-6445.41,13555.81)
obstacle(-6434.26,13545.19)
obstacle(-6465.41,13571.42)

// Hanlin South Road passes the west gate. The retractable gate and
// the rows of scooters stay outside the lane and both ring roads.
walk('Luan Tree Avenue',[[-7209.75,13486.875],[-7201.75,13486.625],[-7168.5,13487],[-7090,13487.93]],1.6,4.06)
walk('Hanlin east lane',[[-7204.625,13375],[-7201.75,13486.625],[-7199.91,13569]],1.57,4.2)
walk('Hanlin west lane',[[-7212.75,13375.25],[-7209.75,13486.875],[-7207.88,13569]],1.57,4.2)
walk('campus ring NW',[[-7168.5,13487],[-7170.25,13480.75],[-7175.5,13472.875],
  [-7181.5,13469.125],[-7185.375,13463.875],[-7185.63,13442.375]],1.55,4.21)
walk('campus ring SW',[[-7168.5,13487],[-7168.625,13506.75],[-7171,13513.25],
  [-7177,13515.75],[-7183.5,13519.875]],1.55,4.21)
walk('west entrance',[[-7217.9,13487],[-7183,13487],[-7179.65,13491.67],[-7136,13491.67]])
walk('market north approach',[[-7218.93,13486.84],[-7218.93,13429],[-7237.96,13429],
  [-7237.96,13439],[-7246.8,13439],[-7246.8,13464.5]],.46)
walk('market south approach',[[-7216,13487],[-7216,13526],[-7241.75,13526],[-7241.75,13476]],.46)
walk('passage between shops',[[-7216,13489.986],[-7224,13489.986],[-7231,13490.066],
  [-7238,13490.132],[-7245,13490.13]],.34)
obstacle(-7187.77,13495.22)
obstacle(-7190.38,13491.59)
obstacle(-7195.89,13491.66)

walk('between night stalls',[[-7246.94,13441.08],[-7246.94,13464.5],[-7246.8,13464.5],
  [-7246.8,13474.43],[-7265.91,13474.43],[-7265.91,13454.02]])
walk('night market entrance',[[-7241.75,13507],[-7241.75,13487.36],[-7249.13,13487.36],
  [-7249.13,13448.43]])
obstacle(-7244,13459.69)
obstacle(-7253.62,13464.97)
obstacle(-7262.18,13463.37)
walk('Yunfan north path',[[-7172,13520.9],[-7010,13520.9]],.72)
walk('Luan Tree Avenue turnoffs',[[-7060.75,13488.34],[-7060.75,13508.27],
  [-7025.65,13508.27],[-7025.65,13488.77]],1.55,4.16)
walk('north parking bay',[[-7052.65,13508.27],[-7052.65,13514.28]],1.12,2.07)
walk('from the cycle rack',[[-7094.33,13508.27],[-7097.69,13508.27],[-7097.69,13520.67],
  [-7125.79,13520.67]],.51)
walk('northwest parking lane',[[-7168.7,13508.23],[-7154.71,13508.23]],1.37,3.4)
for(const [x,entry,rear] of [[-7052.65,13512.31,13516.25],[-7068.85,13504.23,13500.29]]){
  const rise=z=>data.ground(x,z)-data.surface(x,z)
  assert.ok(rise(entry)<.01&&rise(rear)>.075,'wheel stop belongs behind the vehicle')
}
obstacle(-7094.68,13511.33)
obstacle(-7055.81,13498.27)
walk('Yunfan approach',[[-7125.79,13492],[-7125.79,13529.9]])
for(const sign of [-1,1]){
  const x=-7125.79
  walk('gymnasium side stair',[[x+sign*15.41,13522],[x+sign*15.41,13527.81],
    [x+sign*26,13527.81]])
}
walk('through courts',[[-7004.71,13545.81],[-6894.5,13545.81]],.84)
walk('between nets',[[-7004.71,13584],[-6894.5,13584]],.84)
walk('basketball court',[[-6983.12,13496.62],[-6983.12,13518.31],
  [-6984.5,13520.816],[-6984.5,13540.97],[-6982.61,13543.41],[-6982.61,13545.81]],.47)
const court=space.map.courts.at(-6984.5,13528)
if(court){
  assert.ok(court.hoops.length===2&&court.spawn.y===court.y)
  for(const {pole} of court.hoops){
    const pos={x:pole.x+.52,z:pole.z,y:court.y}
    assert.ok(space.move(pos,-.28,0,.38,1.78,.2),'pole contact')
  }
  for(let i=0;i<=20;i++)for(let j=0;j<=32;j++){
    const x=-6984.5+9.49*(i/10-1),z=13528+15.99*(j/16-1)
    assert.ok(Math.abs(data.surface(x,z)-court.y)<.001,'flat court at '+[x,z])
  }
}
walk('baseline to south gate',[[-6983.1,13540.81],[-6983.1,13545.81],
  [-6950.65,13545.81],[-6950.65,13626.71]],.45)
walk('free throw line',[[-6991.82,13519.81],[-6977.18,13519.81]],.47)
for(const x of [-6994,-6975])for(const z of [13512,13544]){
  assert.ok(Math.abs(data.grade(x,z)-data.grade(-6984.5,13528))<.01,'level basketball pad')
}
obstacle(-6998.91,13522.11)
obstacle(-6962.1,13526.71)
// A map arrival at the mat uses its recorded height inside the vault.
// Walk from the door, past either side of the net and up both galleries.
const centre=-7125.79,mid=13571.68
const gym=data.surface(centre,mid)
const badminton=space.map.courts.at(centre,mid)
if(badminton){
  const {spawn}=badminton
  assert.ok(badminton.net&&Math.abs(gym-badminton.y)<.001)
  assert.ok(Math.abs(standingHeight(space,spawn)-gym)<.001,'badminton arrival')
  assert.ok(!space.move({...spawn},0,0,.34,1.8,.19),'clear landing')
  for(const sign of [-1,1]){
    const post={x:centre+sign*3.58,y:gym,z:mid}
    assert.ok(space.move(post,-.28*sign,0,.38,1.78,.2),'post contact')
  }
  const pos={x:centre,y:gym,z:mid+.53}
  assert.ok(space.move(pos,0,-.28,.38,1.78,.2),'badminton net')
}
assert.ok(scene.enclosed({x:centre,y:gym+1.48,z:mid}))
walk('entry to the mat',[[centre,13523],[centre,13541],[centre,13565.94]],.68,2.31)
for(const sign of [-1,1]){
  const x=centre+sign*4.31,top=centre+sign*27.86
  walk('around the net',[[centre,13565.94],[x,13565.94],[x,13575.95],[centre,13575.95]],.54)
  walk('team bench to spectator gallery',[[x,mid],[centre+sign*15.49,mid],[top,mid],[top,mid+21.14]])
  obstacle(centre+sign*2.73,13531.52)
  obstacle(centre+sign*10.23,mid+7.25)
  obstacle(centre+sign*20.11,mid+7.25)
  assert.ok(data.surface(top,mid)-gym>2.9,'gallery rise')
}
for(let u=-48;u<=48;u+=3)for(let v=-120;v<=120;v+=4){
  const x=centre+u/10,z=mid+v/10
  assert.ok(Math.abs(data.surface(x,z)-gym)<.001,'even floor at '+[x,z])
  assert.ok(!data.inside(x,z)&&data.soffit(x,z,gym)>gym+15,'camera or shuttle blocked at '+[x,z])
}
obstacle(-7119.22,13522.3)

function sellers(x,z,hour){
  const people=[]
  campus.vendors(people,{x,z,y:data.surface(x,z)},hour)
  assert.ok(people.every(p=>p.role==='vendor'&&Number.isFinite(p.yaw)))
  return people.length
}
assert.ok(sellers(-7248,13466,14)===0&&sellers(-7248,13466,20)>=9&&sellers(-7248,13466,23.7)===0)
assert.ok(sellers(-6491,13562,9)===2&&sellers(-6491,13562,22)===0)

// The northern entrance descends into the arcade. The eastern stairs
// climb back to Lixing Road. A second route passes overhead on the track.
const lower=(x,z)=>data.surface(x,z,431.65)
walk('Stadium North Road',[[-7016.25,13623],[-7012,13624.625],[-7006.375,13629.625],
  [-7002.375,13631.375],[-6997.375,13632.25],[-6892.5,13632]],1.78,4.21)
walk('Lixing junction',[[-6892.5,13632],[-6892.375,13675.75],[-6891.875,13741.25],
  [-6892.125,13817.875],[-7027.875,13818.5]],1.74,4.1)
walk('Shiguang Street',[[-6950.65,13626.71],[-6957.2,13631.98],[-6957.2,13675.79],
  [-6892.38,13675.79]],.44,1.91,.11,lower)
walk('coffee to post office',[[-6965.72,13679.98],[-6965.72,13692.11],
  [-6965.72,13687.26],[-6942.41,13687.26],[-6935.52,13692.09],
  [-6942.37,13692.09],[-6942.37,13702.71]],.43,1.84,.113,lower)
const shop=lower(-6965.72,13679.98)
assert.ok(sellers(-6952.1,13687.26,12)===8&&sellers(-6952.1,13687.26,23)===0,'street opening hours')
assert.ok(scene.enclosed({x:-6965.72,z:13679.98,y:shop+1.62}))
assert.ok(data.surface(-6965.72,13679.98)>shop+4.4)
assert.ok(data.push({x:-6967.59,z:13679.98},shop,.33,1.79,.2),'coffee counter')
assert.ok(data.push({x:-6933.13,z:13692.09},shop,.33,1.79,.2),'postal counter')
walk('west stand stairs',[[-7014,13639.09],[-6992.63,13639.09],[-6992.63,13667.42]])
walk('east stand stairs',[[-6899,13639.09],[-6921.25,13639.09],[-6921.25,13667.42]])
walk('between tennis courts',[[-6995.16,13726.09],[-6924.61,13726.09]])
obstacle(-6959.52,13707.63)
obstacle(-6971.89,13673.21)
obstacle(-6984.78,13637.25)
const loop=[]
for(const sign of [-1,1])for(let i=0;i<=32;i++){
  const a=i*Math.PI/32
  loop.push([-6959.52+sign*40.31*Math.cos(a),13726.09-sign*(38.11+40.31*Math.sin(a))])
}
walk('running track',[...loop,loop[0]],.67)

// The first pitch lies west of the rooftop track. From its north gate
// pass between the two surveyed buildings and run a lap on the ground.
walk('Stadium North Road west',[[-7183.625,13622.125],[-7029.5,13622.375],[-7016.25,13623]],1.61,4.14)
walk('southwest ring',[[-7183.625,13622.125],[-7181.875,13674.375],[-7175.375,13714.25],
  [-7173.125,13795.625],[-7171.125,13804.5],[-7166.25,13810.375],[-7159.25,13816.375],
  [-7148.75,13818.875],[-7027.875,13818.5]],1.55,4.13)
walk('football approach',[[-7070.64,13623],[-7070.64,13660],[-7082,13676],[-7105.65,13680]])
walk('goal line to goal line',[[-7105.65,13670],[-7105.65,13778]],.44,1.88)
for(const iz of [13671.5,13776.5]){
  obstacle(-7101.93,iz)
  obstacle(-7105.65,iz+(iz<13724?-2.28:2.28))
}
walk('outdoor stands',[[-7105.65,13724],[-7050.3,13724],[-7050.3,13736.5]])
walk('bar stations',[[-7038.11,13685.05],[-7029.94,13685.05],[-7029.94,13698.37]])
obstacle(-7028.97,13688.75)
obstacle(-7037.947,13688.75)
obstacle(-7048.54,13725.77)
const laps=[]
for(const sign of [-1,1])for(let i=0;i<=36;i++){
  const a=i*Math.PI/36
  laps.push([-7105.65+sign*38.22*Math.cos(a),13724-sign*(41.095+38.22*Math.sin(a))])
}
walk('grass field inside lane',[...laps,laps[0]],.68)

// From the activity centre's forecourt one may either climb or take
// the eastbound ramp. Both lead to the passage and the south footpath.
walk('Koelreuteria Avenue',[[-6892.75,13490],[-6832.875,13489.375],[-6798.375,13489],[-6770.875,13488.625]],1.52,4.13)
walk('Chinaberry Avenue',[[-6892.75,13490],[-6892.625,13573.125],[-6892.5,13632]],1.52,4.13)
walk('student centre',[[-6827.25,13489.4],[-6827.25,13580.36]],.49)
walk('student passage',[[-6827.25,13513.8],[-6827.25,13574.3]],.77)
walk('step free approach',[[-6850.06,13512.06],[-6835.17,13512.06],[-6835.17,13515.27],[-6828.14,13515.27]],.49)
walk('campus card',[[-6827.25,13531.71],[-6833.19,13531.71]])
walk('south counter',[[-6827.25,13563.22],[-6820.17,13563.22]])
walk('service hall path',[[-6892.57,13573.12],[-6880.72,13573.45],[-6873.97,13579.85],[-6864.75,13583.79],
  [-6853.38,13584.45],[-6842.99,13582.07],[-6834.74,13580.28],[-6824.84,13580.39],[-6802.06,13580.64],
  [-6797.75,13590.56],[-6792.63,13595.78],[-6784.27,13598.78],[-6772.04,13599.27],
  [-6761.43,13600.02],[-6752.32,13600.88],[-6743.31,13601.35]],.52)
const landing=data.surface(-6827.25,13531.7)
assert.ok(scene.enclosed({x:-6827.25,y:landing+1.61,z:13531.7}))
assert.ok(scene.stairs({x:-6827.25,y:data.surface(-6827.25,13512.15),z:13512.15}))
assert.ok(!scene.stairs({x:-6843,y:data.surface(-6843,13512.06),z:13512.06}))
obstacle(-6823.35,13513.95)
obstacle(-6824.65,13518.062)
obstacle(-6834.45,13531.71)
obstacle(-6818.74,13563.22)
obstacle(-6840.01,13511.02)

// The four surveyed footpaths cross the grove between the centre
// and the west side of the library. Follow all their bends in the survey.
function wayPoints(way){
  const points=[]
  for(let i=0;i<way.pts.length;i+=2)points.push([way.pts[i],way.pts[i+1]])
  return points
}
function walkWay(x,z,r=.51,h=1.78){
  const way=data.ways.find(f=>f.pts[0]===x&&f.pts[1]===z)
  assert.ok(way,'survey starts at '+[x,z])
  walk('way '+[x,z],wayPoints(way),r,h)
}
walkWay(-6753.75,13558.625)
walkWay(-6715.125,13488.375)
walkWay(-6696.875,13524.25)
walkWay(-6569,13609.125,1.51,4.13)
walkWay(-6770.875,13488.625,.77)

// Two north-south lanes pass under four elevated links. The narrower
// east-west footways pass through all six ends of G, H and I.
for(const [x,z] of [[-6732.5,13625.75],[-6576.75,13608.875],[-6797.875,13694.625],
  [-6842.625,13674.75],[-6706.75,13697.125],[-6699.875,13697],[-6698.625,13650.375],
  [-6706.125,13652.5],[-6589.875,13696.875],[-6576.75,13657.25],[-6658.25,13697],
  [-6649.125,13697],[-6598.125,13696.875],[-6581.375,13634],[-6597.875,13634],
  [-6648.625,13638.625],[-6656.375,13640.125]])walkWay(x,z,.71,2.45)
walkWay(-6891.875,13741.25,1.42,4.16)
// The junction moves with the lane fit. Use the outer endpoints and
// require the two surveyed halves to meet before walking the full road.
const lixing=data.ways.filter(f=>f.name==='力行路')
const westEnd=lixing.find(f=>f.pts[0]===-6892.375&&f.pts[1]===13675.75)
const eastEnd=lixing.find(f=>f.pts.at(-2)===-6402.25&&f.pts.at(-1)===13640.5)
assert.ok(westEnd&&eastEnd&&westEnd.pts.at(-2)===eastEnd.pts[0]&&westEnd.pts.at(-1)===eastEnd.pts[1],'Lixing Road junction')
walk('Lixing Road',[...wayPoints(westEnd),...wayPoints(eastEnd).slice(1)],1.42,4.16)
const arcades=[[-6576.75,13624],[-6728.41,13646],[-6725.12,13714],[-6576.625,13714],
  [-6703,13697],[-6654,13697],[-6594,13697],[-6588,13634],[-6653,13639.47],[-6702,13651.43]]
for(const [x,z] of arcades){
  const y=data.surface(x,z)
  assert.ok(scene.enclosed({x,z,y:y+1.55}),'shelter beneath link at '+[x,z])
  assert.ok(data.soffit(x,z,y)-y>4.1,'underpass at '+[x,z])
}
const bDoor=Math.atan2(7.625,2.5),cB=Math.cos(bDoor),sB=Math.sin(bDoor)
const lab=(x,z)=>[-6716.75+x*cB-z*sB,13643.0625+x*sB+z*cB]
walk('teaching block B',[lab(0,10.87),lab(0,-6.419),lab(2.061,-6.419),lab(2.061,-22.217),
  lab(-5.344,-22.217),lab(-5.344,-6.419),lab(0,-6.419)])
obstacle(...lab(-.56,-12.11))
obstacle(...lab(1.932,-23.172))
obstacle(...lab(2.21,-.072))
assert.ok(scene.enclosed({x:lab(2,-17)[0],z:lab(2,-17)[1],y:data.surface(...lab(2,-17))+1.61}))

const palm=(u,v)=>[-6732.82+v,13714.6875-u]
const entry=data.surface(...palm(0,-5.9))
for(const sign of [-1,1]){
  walk('teaching block D',[palm(0,7.4),palm(0,-23.717),palm(sign*8.601,-23.717),
    palm(sign*8.601,-1.921),palm(0,-1.921)],.47)
  walk('ground floor notices',[palm(0,-4.873),palm(sign*5.46,-4.873),palm(sign*5.46,-19.92)])
  walk('below the mezzanine',[palm(sign*9.136,-5.34),palm(sign*9.136,-19.91)],.49,2.198,.121,()=>entry)
  obstacle(...palm(sign*7.541,-10.914))
  obstacle(...palm(sign*3.31,-8.904))
  obstacle(...palm(sign*2.17,.121))
}
walk('below the entrance gallery',[palm(-6.843,-2.062),palm(6.843,-2.062)],.42,2.035,.117,()=>entry)
assert.ok(scene.stairs({x:-6749,y:data.surface(...palm(0,-16.18)),z:13714.6875}))
assert.ok(Math.abs(data.surface(...palm(0,-25.81))-entry-4.32)<.01)
assert.ok(scene.enclosed({x:-6747,z:13714.6875,y:entry+3.691}))

for(const route of campus.paths){
  walk('student path '+route.from,[route.from,route.to],.32,1.78,.245,route.height)
}

const camera=new PerspectiveCamera(59,16/9,.094,22000)
const up=new Vector3(0,1,0),down=new Vector3(0,-1,0)
function geometry(level){
  const root=new Group(),uniforms={xaMonth:{value:4}}
  for(const id of campus.tiles.keys())drawGuodu(root,data,{id},level,uniforms)
  root.updateMatrixWorld()
  let triangles=0
  root.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.computeBoundingSphere()
    assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
    triangles+=o.geometry.index.count/3
  })
  function ray(x,z,height,dir,max){
    const visible=[]
    camera.position.set(x,height,z)
    camera.updateMatrixWorld()
    root.traverse(o=>{if(o.isLOD)o.update(camera)})
    root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)visible.push(o)})
    return new Raycaster(camera.position,dir,0,max).intersectObjects(visible,false)[0]
  }
  const rooftop=ray(-6781,12822,500,down,50)
  const grade=data.grade(-6781,12822)
  assert.ok(rooftop&&rooftop.point.y-grade>44&&rooftop.point.y-grade<48,'seven storeys at NWU')
  const ridge=ray(-4963.8,11653.25,520,down,120)
  const stone=data.grade(-4963.8,11653.25)
  assert.ok(ridge&&ridge.point.y-stone>48&&ridge.point.y-stone<51,'normal university hip roof')
  for(const [x,z] of [[-4796.3,11616.88],[-5121.99,11601.88]]){
    const top=ray(x,z,510,down,80)
    assert.ok(top&&top.point.y-data.grade(x,z)>29,'academic roof at '+[x,z])
  }
  const field=ray(-6959.52,13726.09,500,down,120)
  assert.ok(field&&Math.abs(field.point.y-data.surface(-6959.52,13726.09))<.03,'stadium deck')
  const roof=ray(-7125.79,13564.72,500,down,88)
  assert.ok(roof&&roof.point.y-data.grade(-7125.79,13526.12)>24,'main gym vault')
  const pool=ray(-7039.79,13565.16,500,down,88)
  assert.ok(pool&&pool.point.y-data.grade(-7039.79,13565.16)>21.5,'pool vault')
  const gate=ray(-6272.36,13604.33,500,down,100)
  assert.ok(gate&&gate.point.y-data.grade(-6272.36,13604.33)>16,'east gate entablature')
  const arch=ray(-6437.12,13561.6,510,down,120)
  assert.ok(arch&&arch.point.y-data.grade(-6437.12,13561.6)>37,'international studies portal')
  if(level>=0){
    for(const [x,z] of [[-6738,12772],[-6738,12775],[-6738,12781],[-6738,12787],
      [-6430,13564.07],[-6435,13582.02],[-6438,13548.57],[-6451.45,13559.38],
      [-6738,12791],[-6723.4,12821],[-6723.45,12826],[-6594.84,12729],
      [-7006.48,13639.09],[-6921.44,13639.09],[-6959.52,13720.83],
      [-7105.65,13724],[-7081.11,13673.33],[-7147.06,13751.82],
      [-7054.59,13723.22],[-7050.27,13732.81],[-7034.13,13691.45],
      palm(0,3.512),palm(0,-4.72),palm(0,-15.54),palm(0,-20.81),palm(0,-23.33),palm(8.61,-11.43),
      lab(0,2.88),lab(0,1.24),lab(0,-6.419),lab(2.061,-9.319),lab(2.061,-17.64),lab(-5.344,-22.217),
      [-6714.625,13500.125],[-6753.75,13558.625],[-6673.62,13569.83],[-6651.73,13523.61],
      [-6827.25,13512.15],[-6827.25,13531.7],[-6827.25,13563.22],[-6827.25,13576.37],
      [-6844.49,13512.06],[-6840.62,13512.06],[-6835.17,13512.06],[-6833.19,13531.71],
      [-7052.65,13514.28],[-7060.75,13508.27],[-7094.33,13508.27],
      [centre,13533.71],[centre,13575.95],[centre-27.84,mid],[centre+22.17,mid],
      [-7125.79,13525.43],[-7125.79,13528.19],[-6960.71,13529.05],
      [-4963,11625],[-4963,11631],[-4963,11637],[-4963.6,11649],[-6475.93,13560.93]]){
      const y=data.surface(x,z)
      const floor=ray(x,z,y+.27,down,.52)
      assert.ok(floor&&Math.abs(floor.point.y-y)<.032,'floor mismatch at '+[x,z,level])
    }
    for(const [x,z] of [...arcades,lab(2.061,-17.64),[-6827.25,13531.7],[-6721,12821],[-6594.84,12729],[-4963.6,11649],[-6475.93,13560.93]]){
      const y=data.surface(x,z)
      const ceiling=ray(x,z,y+1.4,up,6)
      assert.ok(ceiling&&Math.abs(ceiling.point.y-data.soffit(x,z,y))<.12,'ceiling mismatch at '+[x,z,level,ceiling?.point.y,data.soffit(x,z,y)])
    }
  }
  if(level>=1){
    for(const [x,z] of [[-6957.2,13645.33],[-6965.72,13679.98],[-6911.26,13675.79]]){
      const y=lower(x,z)
      const floor=ray(x,z,y+.31,down,.47)
      const soffit=ray(x,z,y+1.44,up,4)
      assert.ok(floor&&Math.abs(floor.point.y-y)<.031,'lower level at '+[x,z])
      assert.ok(soffit&&Math.abs(soffit.point.y-data.soffit(x,z,y))<.21,'slab above '+[x,z])
    }
    const intoD=new Vector3(-1,0,0)
    assert.ok(!ray(...palm(0,2.41),entry+1.577,intoD,13.31),'through the doors of D')
    const palmTop=ray(...palm(0,-7.1),entry+1.51,up,11.13)
    assert.ok(palmTop&&palmTop.point.y-entry>10,'two-storey palm court')
    const side=ray(...palm(-9.135,-14.03),entry+1.65,up,3)
    assert.ok(side&&Math.abs(side.point.y-entry-4.009)<.17,'lower corridor')
    const north=new Vector3(0,0,-1)
    assert.ok(!ray(-6827.25,13578.41,landing+1.66,north,84),'open through the student centre')
    if(level===2){
      for(const month of [9,10,4]){
        uniforms.xaMonth.value=month
        const y=landing+(month===9?.016:0)
        const walk=ray(-6827.25,13517.92,landing+.19,down,.27)
        assert.ok(walk&&Math.abs(walk.point.y-y)<.004,'student welcome carpet in month '+month)
      }
    }
    const lintel=ray(-6827.25,13515.68,landing+1.64,up,12)
    assert.ok(lintel&&Math.abs(lintel.point.y-landing-10.706)<.08,'height of portal')
    const goal=data.surface(-7105.65,13671.5)
    const barHeight=ray(-7105.65,13671.5,goal+.23,up,2.81)
    assert.ok(barHeight&&Math.abs(barHeight.point.y-goal-2.44)<.03,'goal crossbar height')
    assert.ok(!ray(-7105.65,13674,goal+1.54,north,4.2),'goal mouth')
    assert.ok(!ray(centre,13541.16,gym+1.61,north,17.44),'clear way out of the gym')
    assert.ok(ray(centre+2.17,13541.16,gym+1.61,north,11.71),'glass beside the entry')
    for(const x of [centre-.79,centre,centre+2.69]){
      assert.ok(!ray(x,mid+10.82,gym+3.87,north,20.13),'view across the net')
      assert.ok(!ray(x,mid,gym+.1,up,13),'clear of roof structure')
    }
    const street=data.surface(-7248.33,13489)+1.71
    assert.ok(!ray(-7248.33,13489,street,north,37),'visible market aisle')
    const south=new Vector3(0,0,1)
    assert.ok(!ray(-6957.2,13634,432.31,south,26.75),'sightline under the sign')
    assert.ok(!ray(-6957.2,13675.79,shop+1.58,new Vector3(1,0,0),42),'under the running track')
    const y=data.surface(-6723,12815)+1.57
    assert.ok(!ray(-6723,12815,y,south,3),'reading room opening')
    const wall=ray(-6649,12732.55,data.surface(-6649,12732.55)+1.6,new Vector3(1,0,0),12)
    assert.ok(!wall,'open west end of lecture arcade')
    assert.ok(ray(-6712,12815,y,south,3),'missing glass beside door')
    const entrance=data.surface(-4963.23,11637)+1.64
    assert.ok(!ray(-4963.23,11637,entrance,south,6),'open lobby')
    assert.ok(!ray(-4975.17,11632,entrance,south,4),'open colonnade')
    assert.ok(ray(-4957.32,11637,entrance,south,6),'glass lobby enclosure')
    const west=new Vector3(-1,0,0),bar=data.surface(-6452,13562.6)+1.6
    assert.ok(!ray(-6452,13562.6,bar,west,33),'atrium to cafe')
    assert.ok(ray(-6461,13568.16,bar,west,6),'atrium glass')
    const cup=ray(-6491.86,13562.83,bar,down,.61)
    assert.ok(cup&&cup.point.y-bar>-.53,'counter height')
    const desk=ray(-6717.12,12827.67,y,down,1.07)
    assert.ok(desk&&desk.point.y-y>-.89,'desk contact')
  }
  root.traverse(o=>o.geometry?.dispose())
  return triangles
}

const counts=[-2,-1,0,1,2].map(geometry)
assert.ok(counts[0]<counts[2]&&counts[2]<counts[3]&&counts[3]<counts[4])
console.log('Guodu university walks, indoor floors, courts and roads, mesh triangles',counts)
