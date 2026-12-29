import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import {drawTang} from '../cities/xian/tang/view.js'
import {besideTang,tangReflection} from '../cities/xian/tang/reflection.js'

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const layout=layoutSurface(bytes,survey)
const {data}=layout
const space=layout.createSpace(map)
const district=data.tang

function walk([x,z],[u,v],radius){
  const actor={x,z,y:space.height(x,z)}
  const n=Math.ceil(Math.hypot(u-x,v-z)/.229)
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n,y=space.height(a,b)
    assert.equal(space.move(actor,a-actor.x,b-actor.z,radius,1.78,.2),false,'blocked at '+[a,b])
    assert.ok(Math.abs(y-actor.y)<.2,'step at '+[a,b,actor.y,y])
    assert.ok(y>data.water(a,b)+.08,'wet deck at '+[a,b])
    actor.y=y
  }
}

function route(points,radius=.38){
  for(let i=1;i<points.length;i++)walk(points[i-1],points[i],radius)
}

// From the lotus court, climb to the main room and descend to the gate.
// Both vaulted side crossings and the two independent staircases work too.
function palace(){
  route([[2401,5126.87],[2401,5311]])
  route([[2401,5252],[2401,5161]])
  for(const z of [5199,5218.5]){
    route([[2357,z],[2379.64,z]])
    route([[2422.4,z],[2445,z]])
  }
  for(const x of [2369.5625,2432.4375])route([[x,5218.5],[x,5262.4]])
  route([[2348,5154.125],[2455.75,5154.125]],1.12)
  route([[2357.25,5314.75],[2446.375,5314.75]],1.12)
}

// Travel from the lakeside stop onto the jetty, around the first pavilion,
// and out across the other branches. The original angling site stays open.
function easternBank(){
  route([[2746,5130],[2747.875,5134.875],[2746.375,5136.375],[2730.25,5138.25],
    [2727.25,5138.25],[2727.25,5124.75],[2734.75,5124.75]])
  route([[2741.3,5035.25],[2725.625,5035.25],[2725.625,5057.6],[2733.6,5057.6]])
  route([[2546,4958],[2546,4954.75]])
  route([[2615,4924],[2615,4945]])
  route([[2596.79,4975.34],[2591.15,4982]])
  route([[2288.5,5063.125],[2287.625,5052.375]])
  route([[2471.375,5057.9],[2471.375,5055.5]])
}

// The level of the west loop changes by more than five metres between
// the mooring and Silver Bridge. Probe the centre of both approaches.
function westernBank(){
  const basin=[[2028.75,5280.191],[2034.72,5280.191],[2034.72,5292.812],
    [2065,5292.812],[2065,5276.113],[2090.36,5276.113],[2090.36,5303.6875],[2127.88,5303.6875]]
  route(basin)
  route(basin.slice().reverse())
  route([[2056.27,5292.81],[2056.27,5303.6875]])
  route([[2034.72,5267.76],[2034.72,5303.6875],[2090.36,5303.6875]])
  route([[2057.875,5257.375],[2057.875,5262.42]])
  route([[2034.72,5280.2],[2034.72,5262.42],[2062.88,5262.42],[2062.88,5292.81]])
  for(let i=-2;i<=2;i++){
    const x=2049.815,z=5279.19+i*5.06,y=space.height(x,z)
    assert.ok(data.push({x,z},y,.33,1.78,.2),'missing letter frame')
    assert.ok(y>data.water(x,z)+1)
  }
  const kiosks=data.buildings.filter(f=>f.left>2037&&f.right<2076&&f.top>5257&&f.bottom<5275)
  assert.equal(kiosks.length,10)
  const pieces=[...district.tiles.values()].flat().filter(p=>p.kind==='courtHut')
  for(const f of kiosks){
    assert.ok(pieces.some(p=>Math.abs(p.x-(f.left+f.right)*.5)<.001&&Math.abs(p.z-(f.top+f.bottom)*.5)<.001))
  }
  route([[2036,5303.6875],[2255,5303.6875]])
  route([[2255,5303.6875],[2036,5303.6875]])
  for(const z of [5294.1875,5313.1875])route([[2094,z],[2126,z]])
  route([[2095,5279],[2095,5265.5]])
  route([[2154,5307.1],[2249.5,5307.1]])
  route([[2154,5299.99],[2249.5,5299.99]])
  route([[2276,5263],[2276,5333]])
  route([[2276,5333],[2276,5263]])
  route([[2101.86,5108.2],[2103.2,5109.1],[2118,5121.45],[2130.87,5119.47],[2165.6,5113.68]])
  route([[2165.6,5113.68],[2130.87,5119.47],[2118,5121.45],[2103.2,5109.1],[2101.86,5108.2]])
  route([[2091.51,5144],[2095.1,5111.08],[2101.21,5107.52],[2127,5098.68],[2131.92,5074.625]])
  const bends=[[2091.51,5143.55],[2097.12,5143.55],[2108.1,5143.55],[2115.8,5135.85],
    [2130.1,5135.85],[2140.6,5146.35],[2155.4,5146.35],[2166.2,5157.15],[2177,5157.15],
    [2187.75,5167.91],[2195.03,5167.91],[2200.625,5173.5],[2211.13,5184.01],[2226.53,5184.01],
    [2236.52,5194],[2239.62,5194],[2241,5195],[2241,5199.32],[2241,5229],[2236.37,5242.39],
    [2240.5,5256.7],[2247.06,5275.42],[2247.3,5295.08],[2250.85,5297.25],[2250.85,5303.6875]]
  route(bends)
  route(bends.reverse())
  route([[2241,5194],[2241,5177.63]])
  route([[2131.92,5074.625],[2131.125,5064.87],[2131.125,5034],[2133,5015.125]])
  route([[2103.41,5030.44],[2114,5030.44],[2131.125,5030.44],
    [2133,5022.8125],[2177,5022.8125]])
  route([[2113.75,5046.55],[2153.12,5046.55]])
  route([[2155.28,5022.8125],[2155.28,4997.32],[2162.7,4973.66],
    [2169.6,4962.22],[2172.6,4956.06],[2195,4956.06]])
  route([[2110.82,5021.98],[2110.82,5030.44]])
  route([[2142.769,5010.61],[2142.769,5022.8125]])
}

// Through Chunming Gate and the two axial doors of Xingyuan, then
// clockwise around the open pool and onto the curved star-wall path.
function northernBank(){
  route([[2133.26,4763.37],[2165.1875,4778.125],[2184.48,4787.03],[2193,4805.89],
    [2181.29,4824.88],[2180.59,4842.45],[2176.19,4854.32],[2174.65,4869.89],[2171.61,4873.68],
    [2166.83,4873.68],[2113.37,4873.75],[2109.18,4873.75],[2109.18,4897.11],[2121.69,4897.11],
    [2121.71,4909.05],[2121.71,4918.19],[2115.73,4927.76]])
  route([[2132.415,4873.75],[2132.415,4897.81],[2121.69,4897.81]])
  route([[2121.69,4851],[2121.69,4831.86]])
  const curve=Array.from({length:21},(_,i)=>{
    const turn=.18+.191*i
    return [2108.291+19.37*Math.cos(turn),4914.642+19.37*Math.sin(turn)]
  })
  route([[2121.71,4918.19],[2123.54,4918.19],...curve,[2094.93,4889.2],[2096.61,4876.56],
    [2100.31,4856.23],[2100.31,4833.12],[2121.81,4832.51]])
  route([[2142.03,4891.5],[2142.03,4906.06]])
  route([[2208.63,4873.88],[2225,4878.1],[2236.57,4880.31],[2254.06,4880.15],[2264.71,4878.39],
    [2266.59,4878.39],[2292.4,4877.4],[2308.32,4877.36],[2322.14,4873.42],[2337.56,4865.85],
    [2344.36,4857.43]])
  route([[2254.06,4880.15],[2254.06,4902.61]])
  route([[2308.32,4877.36],[2308.32,4899.16]])
}

// Both bridge landings were originally several metres above the adjacent
// paths. Traverse the forks on the island, the open gallery and the quay.
function island(){
  const toIsland=[[3596.375,6625.875],[3583.75,6625],[3570,6619.875],
    [3533.875,6622],[3532.25,6622]]
  const toGallery=[[3532.25,6622],[3532.25,6624.2],[3522.375,6669.625],
    [3512.875,6679],[3509.25,6679.125],[3500,6679.5],[3482.375,6672.625],
    [3464.625,6654.625],[3456.125,6632.25],[3452.625,6617.75],[3446.125,6616.25],
    [3439.625,6615.375],[3433.8125,6608.375],[3427.854,6608.375]]
  route(toIsland)
  route(toIsland.slice().reverse())
  route([[3532.25,6622],[3532.25,6619.8],[3523.625,6612.5],[3513.75,6603.625],[3501.625,6591]])
  route(toGallery)
  route(toGallery.slice().reverse())
  route([[3506.6875,6679.25],[3506.6875,6727.21]])
  const ring=Array.from({length:9},(_,i)=>{
    const a=Math.PI*(i+.5)/4
    return [3414.9375+13.984*Math.sin(a),6608.375+13.984*Math.cos(a)]
  })
  route(ring)
  route(ring.slice().reverse())
}

function westInlet(){
  route([[3254,6760],[3253.24,6764.66]])
  route([[3221.75,6725.75],[3239.75,6754.375],[3277.125,6782.75],
    [3335.625,6820.875],[3355.5,6841.375],[3367,6858.5],[3369.625,6869.875]])
  route([[3216.5,6821.25],[3219.125,6843.5],[3228.125,6869.625]])
  route([[3224.5,6731],[3225,6730.92],[3258.7668,6717.9736],[3261.8125,6716.8125]])
  route([[3266.22,6728.36],[3257.41,6705.31]])
}

// Carry the actor's current floor through each turn. Querying without
// the height limit would teleport a visitor onto the gallery overhead.
function underDeck(points,x0=0,z0=0,r=.38){
  const p={x:x0+points[0][0],z:z0+points[0][1]}
  p.y=space.height(p.x,p.z)
  for(let j=1;j<points.length;j++){
    const [u,v]=points[j-1],[a,b]=points[j]
    const n=Math.ceil(Math.hypot(a-u,b-v)/.217)
    for(let i=0;i<=n;i++){
      const x=x0+u+(a-u)*i/n,z=z0+v+(b-v)*i/n
      assert.equal(space.move(p,x-p.x,z-p.z,r,1.78,.2),false,'obstruction at '+[x,z])
      const y=space.height(x,z,p.y+.2)
      assert.ok(Math.abs(y-p.y)<.2,'step at '+[x,z,p.y,y])
      p.y=y
      assert.ok(y>data.water(x,z)+.08,'wet deck at '+[x,z])
      const above=data.soffit(x,z,y)
      assert.ok(above==null||above>y+1.78,'low beam at '+[x,z,y])
    }
  }
  assert.ok(Math.abs(p.y-space.height(p.x,p.z))<.001)
}

function yuejiang(){
  const throughTower=points=>underDeck(points,3463.125,7077.25)
  for(const s of [-1,1]){
    const path=[[0,39.731],[0,21],[0,10.31],[10.3*s,10.31],[10.3*s,-10.21],
      [0,-10.21],[0,-13.21],[11.7*s,-13.21],[14.945*s,-13.21],[14.945*s,13.423],
      [0,13.423],[0,7.61],[-6.783*s,7.61],[-6.783*s,-7.61],[-6.783*s,-10.23],
      [-10.3*s,-10.23],[-10.3*s,10.362],[0,10.362],[0,-33]]
    throughTower(path)
    throughTower(path.slice().reverse())
  }
  throughTower([[0,39.731],[0,-32]])
  const x=3463.125,z=7068.25,y=space.height(x,z)
  const lower=space.height(x,z,y-.3)
  assert.ok(Math.abs(y-lower-7.23)<.01)
  assert.ok(district.indoors({x,y,z})&&district.indoors({x,y:lower,z}))
  route([[3441.5,7116.5],[3491.375,7117.375],[3516.75,7110.875],[3556.75,7094.625],[3589.125,7067.625]])
}

function southTerrace(){
  for(const x of [3457.425,3463.125,3468.825]){
    route([[x,7058.6],[x,7012.4],[x,7058.6]])
  }
  route([[3442.14,7014.251],[3484.19,7014.251]])
  route([[3350.061,7002.137],[3364.51,7002.137]])
  route([[3361.125,7027.375],[3369.125,7060.875],[3372.875,7086.875],
    [3406.625,7107],[3441.5,7116.5]])
  for(const sites of district.tiles.values())for(const p of sites){
    if(p.kind!=='chamber'||p.z<7030||!p.h)continue
    const {x,z,d}=p
    route([[x,z+d*.5+3.5],[x,z-d*.5-6.8],[x,z+d*.5+3.5]])
  }
}

function northPool(){
  const stones=[[3170,6343.75],[3187.75,6348],[3250.75,6355],[3315.25,6341.75],[3324.5,6363.625],[3341.5,6373.5]]
  route(stones)
  route(stones.slice().reverse())
  const bridge=data.ways.find(f=>f.type===20&&f.pts[0]===3187.75&&f.pts[1]===6348)
  assert.ok(bridge?.civicY)
  const y=space.height(3250.75,6355)
  assert.ok(y>data.water(3250.75,6355)+3.5)
  assert.ok(Math.abs(y-data.roadY(bridge,3250.75,6355))<.02)
  assert.ok(space.height(3250.75,6355,y-1)<data.water(3250.75,6355))
  const cafe=[[3452.625,6367.981],[3452.625,6312.41]]
  route(cafe)
  route(cafe.slice().reverse())
  const at=id=>{
    const {x,z}=map.stops.find(q=>q.id===id)
    return [x,z]
  }
  const bank=[at('north-pool'),...stones.slice(1),[3372,6376.25],[3452.625,6368.38],
    at('changguan'),cafe[1]]
  route(bank)
  route(bank.slice().reverse())
  route([[3435.02,6334.25],[3470.59,6334.25]])
  route([[3354.063,6374.712],[3354.063,6408.19]])
  for(const x of [3338.035,3370.091])route([[x,6388.147],[x,6408.127]])
  route([[3326.34,6407.82],[3382.433,6407.82]])
  route([[3537,6417.875],[3494.317,6435.176]])
  route([[3362,6134],[3360.32,6136.947]])
  for(const [x,z] of [[3415.125,6269],[3212.625,6608.625]]){
    const f=data.ways.find(f=>f.type===20&&f.pts[0]===x&&f.pts[1]===z)
    const points=[]
    for(let i=0;i<f.pts.length;i+=2)points.push([f.pts[i],f.pts[i+1]])
    route(points)
    route(points.slice().reverse())
  }
}

const lobby=[...district.tiles.values()].flat().find(p=>p.kind==='atrium')
const room=(x,z)=>district.point(lobby,x,z)
const arcade=[...district.tiles.values()].flat().find(p=>p.kind==='arcade')
const gallery=(x,z)=>district.point(arcade,x,z)
function vanzhong(){
  for(const f of district.trees){
    const dx=f.x-lobby.x,dz=f.z-lobby.z
    const u=dx*Math.cos(lobby.angle)+dz*Math.sin(lobby.angle)
    const v=dz*Math.cos(lobby.angle)-dx*Math.sin(lobby.angle)
    assert.ok(Math.abs(u)>lobby.r||v>0||v< -lobby.d,'tree inside the hotel')
  }
  const display=[gallery(-9.017,15.01),gallery(-9.017,-6.187),gallery(7.562,-6.187),[3777.375,7033.875]]
  route(display)
  route(display.slice().reverse())
  route([gallery(-21.7,-6.21),gallery(21.7,-6.21)])
  route([gallery(-21.7,-10.63),gallery(21.7,-10.63)])
  route([[3738.317,7031.12],[3764.944,7031.12],[3777.375,7033.875]])
  for(const x of [-21,-9.017,0,7.562,21]){
    const [u,v]=gallery(x,-6.187),p={x:u,z:v,y:space.height(u,v)}
    assert.ok(district.indoors(p))
    assert.ok(Math.abs(data.soffit(u,v,p.y)-p.y-5.72)<.01)
  }
  const hotel=data.buildings.filter(f=>f.pts[0]===3706.375&&f.pts[1]===7179)
  assert.equal(hotel.length,1)
  for(const tile of data.blocks.values())assert.ok(!tile.buildings.includes(hotel[0]))
  for(const walls of data.walls.values())assert.ok(!walls.includes(hotel[0]))
  assert.equal(district.towers.length,4)
  const {x:gateX,z:gateZ}=map.stops.find(q=>q.id==='w-hotel')
  const entry=[[3685.72,6999.595],room(0,51),[gateX,gateZ],room(0,16.277),room(0,-27.1)]
  route(entry)
  route(entry.slice().reverse())
  for(const x of [-2.9,2.9])route([room(x,15.875),room(x,-27.152)])
  route([room(-20,-17.97),room(20,-17.97)])
  route([[3760.125,6933.5],room(0,-17.97)])
  for(const [x,z] of [room(0,-13),[3760.125,6933.5]]){
    const y=space.height(x,z)
    assert.ok(Math.abs(y-lobby.y)<.001)
    assert.ok(district.indoors({x,y,z}))
    assert.ok(Math.abs(data.soffit(x,z,y)-y-17)<.001)
    assert.ok(data.ground(x,z)>y+17)
  }
  const [x,z]=room(0,9)
  assert.ok(!district.indoors({x,y:space.height(x,z),z}))
  for(const [x,z] of [[3777.375,7033.875],[3674.23,6999.79],[3749.93,6888.91],[3773.12,7202]]){
    assert.ok(!data.push({x,z},space.height(x,z),.46,1.86,.18),'street clearance at '+[x,z])
  }
}

function hanyao(){
  const gate=data.metro.stops.get('834').find(q=>q.ref==='B2')
  assert.ok(gate)
  const x=3686.68
  const path=[[gate.x,gate.z],[x,gate.z],[x,6899.11],[3685.604,6902.33],[3685.604,6999.595],
    [3741.112,6999.595],room(0,0),room(0,-27.12)]
  for(const r of [.38,.49]){
    underDeck(path,0,0,r)
    underDeck(path.slice().reverse(),0,0,r)
  }
  for(const s of [-.817,.817]){
    const a=x+s
    underDeck([[a,6689.06],[a,6899.11],[3685.604+s,6902.33],[3685.604+s,6942]])
  }
  // Two streets and a disused elevated line (crossed twice) run below.
  // The final approach passes underneath a vehicle ramp before the court.
  for(const [z,start,type] of [[6704,3644.875,18],[6875,3824.625,18],[6719.75,3693.875,22],[6859,3477.125,22]]){
    const way=data.ways.find(f=>f.type===type&&f.pts[0]===start&&f.top<z&&f.bottom>z)
    const y=data.roadY(way,x,z)
    assert.ok(data.soffit(x,z,y)>y+5,'bridge clearance at '+[x,z])
    assert.ok(!data.push({x,z},y,.48,2.31,.18))
  }
  const y=space.height(3685.604,6904.133,454)
  assert.ok(data.soffit(3685.604,6904.133,y)>y+5)
}

function actors(){
  const position=(x,z)=>({x,z,y:space.height(x,z)})
  for(const [x,z] of [[1476,5502.25],[1468,5044],[1550,5835],[2401,5205],[2725.625,5048],
    [2115.1875,5303.6875],[2149.85,5116.31],[2131.125,5046.55],[2241,5187],
    [2165.1875,4778.125],[2149.94,4873.75],[2121.69,4873.75],[2132.415,4886],[2254.06,4886.32],
    [3427.854,6608.375],[3506.6875,6719.875],[3222.75,6847.125],[3452.625,6334.25],[3338.035,6398.21]]){
    const p=position(x,z)
    assert.ok(district.indoors(p),'missing canopy at '+[x,z])
    assert.ok(!district.indoors({...p,y:p.y+45}))
  }
  for(const [x,z] of [[2401,5158],[2546,4958],[2746,5130],[2401,5177],[1501,5430],[2592,4981],
    [2276,5303],[2177,5157.15],[2241,5177.63],[2131.13,5030],
    [2111.4,4933.66],[2254.06,4902.47],[3414.9375,6608.375],[3261.8125,6716.8125]]){
    assert.ok(!district.indoors(position(x,z)),'phantom canopy at '+[x,z])
  }
  for(const [x,z] of [[1510.75,5000.6],[2401,5179],[2369.56,5241],[3473.425,7077.25],[3452.825,7077.25],
    [3686.68,6691.811],[3686.68,6712.918],[3686.68,6884.143]]){
    const p=position(x,z)
    assert.ok(district.stairs(p),'missing stairs at '+[x,z])
    assert.ok(!district.stairs({...p,y:p.y+16}))
  }
  for(const {from:[x,z],to:[a,b],y} of district.paths){
    if(x<1900)continue
    assert.ok(Math.hypot(x-a,z-b)>=6)
    for(let i=0;i<=10;i++){
      const u=x+(a-x)*i/10,v=z+(b-z)*i/10
      const floor=data.surface(u,v,y+.19)
      assert.ok(Math.abs(y-floor)<.17,'visitor floor at '+[u,v])
      assert.ok(!data.push({x:u,z:v},floor,.39,1.86,.17),'visitor obstruction at '+[u,v])
    }
  }
}

const probes=[[2401,5126.87],[2401,5145],[2401,5173.78],[2401,5202.7],[2401,5236.16],[2401,5301],
  [2369.56,5199],[2432.44,5218.5],[2615,4934],[2725.625,5035.25],[2727.25,5124.75],
  [2592,4981],[2471.375,5057.9],[2051.61,5303.6875],[2115.1875,5303.6875],[2276,5303.15],
  [2033.67,5279.19],[2034.604,5279.41],[2035.532,5279.19],[2035.95,5279.19],
  [2033.27,5280.191],[2034.72,5262.42],[2050,5262.42],[2038.83,5279.19],[2058,5289.17],
  [2056.27,5292.81],[2065,5276.113],[2065,5292.812],[2084.25,5262.9375],
  [2149.85,5116.31],[2156,5115.08],[2131.125,5046.55],[2135.52,5051.73],[2241,5187],
  [2241,5177.63],[2241,5197.24],[2176.43,5022.8125],[2195,4956.06],
  [2165.1875,4778.125],[2183.8,4846.75],[2149.94,4873.75],[2121.69,4896.79],
  [2132.415,4886],[2254.06,4886.32],[2308.32,4882.94],[2308.32,4899.16],
  [3222.75,6847.125],[3261.8125,6716.8125],[3427.854,6608.375],[3414.9375,6595.459],
  [3402.021,6608.375],[3414.9375,6621.29],[3506.6875,6719.875],[3532.25,6622],
  [3463.125,7077.25],[3463.125,7068.25,455],[3463.125,7068.25],[3463.125,7063.99],
  [3452.825,7077.25],[3473.425,7077.25],[3463.125,7052.21],[3463.125,7099.47],
  [3463.125,7014.251],[3463.125,7028.01],[3463.125,7037.89],[3463.125,7044.17],
  [3411.969,7072.219],[3385.531,7058.969],[3491.563,7078.75],[3555.188,7064.688],
  [3452.625,6334.25],[3452.625,6347.53],[3452.625,6320.3],[3354.063,6398.219],
  [3338.035,6398.219],[3370.091,6398.219],[3494.317,6435.176],[3250.75,6355],[3760.125,6933.5],
  [3686.68,6691.811],[3686.68,6704.115],[3686.68,6712.918],[3686.68,6726.682],
  [3686.68,6801.144],[3686.68,6873.631],[3686.68,6884.143],[3685.604,6904.133,454],
  gallery(-9.017,0),gallery(-9.017,6.1),gallery(7.562,12.3),gallery(7.562,0),
  gallery(21.71,-6.187),gallery(-21.71,-6.187),gallery(0,-6.187),gallery(15,-10.63),
  room(0,0),room(0,16.25),room(-3.853,15.82),room(3.853,15.82),room(0,-8.42),room(0,-17.97),room(0,-27.1),room(-17,-17.97),room(17,-17.97)]
const tiles=[]
for(const [id,sites] of district.tiles){
  if(!sites.some(p=>p.x>1900))continue
  const tile=data.blocks.get(id)
  assert.ok(tile,'missing anchor tile '+id)
  tiles.push(tile)
  for(const p of sites){
    if(p.kind==='landing'){
      for(const side of [-1.319,1.319]){
        // Sample either side of the seam where the diagonal ramp joins.
        for(const step of [-.017,.017])probes.push(district.point(p,side,-p.d*.5+step))
      }
    }
    if(p.kind!=='walkway')continue
    const a=Math.sin(p.angle)*p.d*.5,b=Math.cos(p.angle)*p.d*.5
    route([[p.x+a,p.z-b],[p.x-a,p.z+b]])
    probes.push([p.x,p.z])
  }
}

function meshes(level){
  const root=new Group()
  const uniforms={}
  for(const tile of tiles)drawTang(root,data,tile,level,uniforms)
  let count=0
  for(const mesh of root.children){
    const g=mesh.geometry
    g.computeBoundingBox()
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius))
    count+=g.index.count/3
  }
  const down=new Vector3(0,-1,0)
  if(level>=0)for(const [x,z,limit] of probes){
    const y=space.height(x,z,limit)
    const ray=new Raycaster(new Vector3(x,y+.19,z),down,0,.38)
    const hit=ray.intersectObjects(root.children)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'floor at '+[level,x,z,y,hit?.point.y])
  }
  for(const [x,z] of [[3799.011,6911.57],[3796.65,6921.47],[3740.11,6919.38],[3727.33,7103.16],
    [3761.61,7152.26],[3822.07,7131.73],[3817.21,7032.15]]){
    const y=data.ground(x,z)
    const ray=new Raycaster(new Vector3(x,y+.046,z),down,0,.1)
    const got=ray.intersectObjects(root.children)
    assert.ok(got.some(hit=>Math.abs(hit.point.y-y)<.017),'roof at '+[level,x,z,y])
  }
  for(const mesh of root.children)mesh.geometry.dispose()
  root.clear()
  return count
}

function water(id,point){
  const layer=besideTang([...point,...point])
  assert.equal(layer,id)
  const result=tangReflection(district,layer)
  assert.ok(result.uniforms.tgPlots.value.length>0)
  if(id===2){
    const shore=result.uniforms.tgShore.value
    const {data:bytes,width}=shore.image
    const {x,z:cell,w:level,y:north}=result.uniforms.tgAtlas.value
    const offset=(a,b)=>4*(Math.floor((a-x)/cell)+width*Math.floor((b-north)/cell))
    assert.ok(Math.abs(level-point[1])<.01)
    const hotel=offset(3800,6912)
    assert.ok(bytes[hotel]>147,'missing hotel in lake')
    const nose=offset(3720,6916)
    assert.ok(bytes[nose]>54&&bytes[nose]<bytes[hotel]-41,'hotel wedge')
    const grove=offset(3250.945,6757.48)
    assert.ok(bytes[grove+2]>7,'missing planted willow in reflection')
    assert.equal(bytes[grove+1],0)
    const lake=offset(3414.94,6608.38)
    assert.equal(bytes[lake],0)
    assert.equal(bytes[lake+2],0)
    assert.ok(bytes[lake+1]>1&&bytes[lake+3]>bytes[lake+1])
    const at=bytes.findIndex((v,i)=>i%4===0&&v>105)
    assert.ok(at>=0,'missing towers in reflection')
    assert.equal(bytes[at+1],0)
    assert.equal(bytes[at+3],0)
    shore.dispose()
  }else assert.ok(!result.uniforms.tgShore)
  result.uniforms.tgLights?.value.dispose()
}

palace()
easternBank()
westernBank()
northernBank()
island()
westInlet()
yuejiang()
southTerrace()
northPool()
vanzhong()
hanyao()
actors()
assert.equal(besideTang([0,0,0,256,0,256]),0)
water(1,[2400,428.564,5037])
water(2,[3414.94,443.55,6608.38])
const tris=[-2,0,1,2].map(meshes)
assert.ok(tris.every((n,i)=>i===0||n>tris[i-1]))
palace()
easternBank()
westernBank()
northernBank()
island()
westInlet()
yuejiang()
southTerrace()
northPool()
vanzhong()
hanyao()
console.log('Lake walks',tiles.length,'tiles,',probes.length,'floor probes, triangles by level',tris)
