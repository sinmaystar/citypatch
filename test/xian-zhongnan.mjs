import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {wheelStations} from '../plugins/driving/contact.js'
import {driveMotor} from '../plugins/driving/drive.js'
import {roadBlocked} from '../src/engine/hulls.js'
import {onFoot} from '../src/client/on-foot.js'
import {V} from '../src/engine/math.js'
import {kerbSection} from '../src/engine/survey/kerbs.js'
import {profile} from '../cities/xian/geo/ribbon.js'
import {key} from '../src/engine/survey/data.js'
import {utility} from '../plugins/driving/fleet.js'
import {response} from '../plugins/driving/powertrain.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey),space=scene.createSpace(map)
const {data}=scene

function walk(name,points){
  for(const route of [points,points.toReversed()]){
    const [[x,z]]=route,p={x,z,y:space.height(x,z)}
    for(const [a,b] of route.slice(1)){
      for(let n=Math.ceil(Math.hypot(a-p.x,b-p.z)/.13);n>0;n--){
        const hit=space.move(p,(a-p.x)/n,(b-p.z)/n,.36,1.8,.34,'pedestrian')
        const y=space.ground(p.x,p.z,p.y+.34)
        if(hit||!(Math.abs(y-p.y)<=.34))assert.fail(name+' '+JSON.stringify({p,y,hit,a,b}))
        p.y=y
      }
    }
    const [u,v]=route.at(-1)
    assert.ok(Math.hypot(p.x-u,p.z-v)<.001,name)
    assert.ok(Math.abs(p.y-space.height(u,v))<.18,name)
  }
  console.log(name)
  return points
}

function footpath(from,to,count,firstExit){
  const route=[]
  let [x,z]=from
  while(x!==to[0]||z!==to[1]){
    const {pts:p}=data.ways.find(f=>f.type===20&&f.pts[0]===x&&f.pts[1]===z&&
      (route.length||firstExit==null||f.pts.at(-2)===firstExit))
    for(let i=route.length?2:0;i<p.length;i+=2)route.push([p[i],p[i+1]])
    assert.ok(route.length<=count)
    x=p.at(-2)
    z=p.at(-1)
  }
  assert.equal(route.length,count)
  return route
}
const south=[3191.5,30372]
const mainTrail=walk('South trail and northeast ridge',footpath(south,[5168.75,27680.25],335))
walk('East return',footpath([4578.125,29684.375],south,123))
walk('Southern loop',footpath([3293.375,30221.75],south,47))
walk('South spur',footpath([3346.625,30467.25],[3448.875,30541.5],21))
const pagoda=[1452.125,28116.875],forkWest=[1093.375,28099.875]
walk('Shengshou lower approach',footpath(pagoda,[1752.625,28122.75],11))
walk('Shengshou west approach',footpath(forkWest,pagoda,48,1326.375))
walk('Western overlook track',footpath([1442.5,28809],forkWest,44))
walk('Mituo to Shengshou',footpath(forkWest,[1859.75,26648.625],145,1049))
walk('Mituo west spur',footpath([1209,27144.125],[1099.125,26931.75],13))
walk('Fashan and Baiyi',footpath([1808.25,26865],[1727,27857.625],71))
const temple=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
const northWing=temple(1891.88,26636.13,1.998)
walk('Mituo from the west track',[[1859.75,26648.625],northWing(13.24,12.43),northWing(10,10),
  northWing(0,10),northWing(0,4.64)])
const court=temple(1544.42,27176.73,0)
walk('Fashan court and main hall',[[1556.25,27167.25],court(7.73,-9.48),
  court(6.03,-9.48),court(6.03,10.57),court(-7.7,10.57),court(-7.7,-11.74),court(6.03,-11.74)])
walk('Fashan lower and upper wings',[[1538.91,27139.73],[1539.01,27146.27],
  court(-5.41,-28.67),court(-10.78,-26.74),court(-12.79,-11.74),court(6.03,-11.74),
  court(6.03,11.46),court(1.25,14.57),[1543.84,27204.7],[1546.13,27206.74],[1546.13,27224.27]])
const baiyi=temple(1667.46,27659.08,.415)
walk('Baiyi Hall',[[1656.125,27662],baiyi(-7.25,5.37),baiyi(-6.44,4.29),baiyi(6.22,4.29)])
const around=temple(1445.26,28108.05,-.087)
walk('Shengshou pagoda circuit',[pagoda,around(7.16,5.81),around(7.16,-7.85),
  around(-7.14,-7.85),around(-7.14,7.32),around(7.16,7.32)])
walk('Shengshou south wing',[around(1,7.62),around(1,10.24),temple(1451.71,28138.59,-.211)(0,-7),
  temple(1451.71,28138.59,-.211)(0,-4.41)])
walk('Shengshou west wing',[around(-8.1,7.52),around(-8.1,10.24),temple(1428.37,28132.21,.014)(4.72,-6),
  temple(1428.37,28132.21,.014)(4.72,4.3)])
walk('Shengshou north wing',[around(8.15,-7.72),around(8.15,-13),[1460.73,28087.74],[1461.04,28076.1],
  temple(1480.58,28060.53,-.125)(-18.07,4.87),temple(1480.58,28060.53,-.125)(16.54,4.87)])
const fork=[2708.5,29884]
const ascent=walk('Upper parking court to Zizhulin',[[2724,29674.625],[2719.4,29682.6],
  [2708,29682.5],[2684.5,29689.4],[2661,29692],[2641,29693],[2637.1,29698.1],
  [2638,29709.6],[2651,29724],[2668.5,29732],[2676,29747],[2674,29764],
  [2676,29788],[2682,29814],[2686,29831.5],[2686.8,29848.25],
  [2681,29857],[2681.5,29865],[2690.5,29866.6],[2700,29868.8],[2701.5,29878],fork])
walk('Zizhulin marker and lotus basins',[fork,[2709.91,29885.56],[2710.96,29886.26],
  [2714.86,29884.38],[2714.86,29883.33],[2708.07,29883.33],fork])
const right=walk('Right ascent to the west ridge',[fork,[2708,29900],[2717,29921],[2715.7,29931],
  [2700,29949],[2694,29962],[2699,29968],[2721,29967.5],[2733,29973],[2737,29986],
  [2728,30006],[2729.5,30021],[2745,30030],[2753,30046],[2764.625,30055]])
const left=walk('Left ascent to the saddle',[fork,[2725,29884],[2745,29874],[2765,29869],[2788,29863],
  [2804,29847],[2817.5,29844],[2858,29855],[2873,29865],[2892,29867],
  [2908,29878],[2925,29872],[2944,29870],[2967,29859],[2997,29856],
  [3022,29844],[3041,29842],[3052,29846],[3067.25,29861.5]])
const summit=walk('Guanyin from the west stairs',[[2866.625,30055.75],[2868.97,30055.8],[2875.904,30056.803],
  [2905.593,30061.109],[2907.6,30061.4],[2909.34,30049.4],[2922.16,30051.39],[2919.36,30062.43]])
const peak=(u,v)=>[2914.5+u*Math.cos(.144)-v*Math.sin(.144),30062.4+u*Math.sin(.144)+v*Math.cos(.144)]
walk('Guanyin parapet',[peak(-7.29,0),peak(-7.29,-11.8),peak(6,-11.8),peak(6,11.8),
  peak(-7.29,11.8),peak(-7.29,0)])
walk('Yuanguang through the open gate',[[2850.875,30074.25],peak(-56,17.5),peak(-53.62,16),
  peak(-53.62,18.7),peak(-53.62,20.12),peak(-53.62,24.1),peak(-53.62,41.2),
  peak(-45,39.4),peak(-38.35,39.4)])
walk('Yuanguang return steps',[peak(-53.62,16),peak(-43.05,14.8),peak(-43.05,12),
  peak(-43.05,3.5),peak(-43.05,0)])
walk('Approach to the south shelf',[peak(-43.05,14.49),peak(-35.28,14.49),peak(-19,16.86),
  peak(-16.1,16.86),peak(.47,16.86)])
const west=(u,v)=>[2721+u*Math.cos(.17)+v*Math.sin(.17),30116-u*Math.sin(.17)+v*Math.cos(.17)]
walk('Western shoulder',[[2775.25,30101.875],west(44.72,-1.5),west(34,2.97),west(24.6,3.65),
  west(17.33,5.37),west(9.19,5.37),west(-7.54,5.37),west(-7.54,-7.43),
  west(7.51,-7.43),west(7.51,5.37)])
const forecourt=walk('Lingying forecourt and gate',[[3144.5,29723.875],[3132.25,29726.66],[3134.43,29738.06]])
const courtyard=(u,v)=>[2970.7+u*Math.cos(.699)+v*Math.sin(.699),29978.9-u*Math.sin(.699)+v*Math.cos(.699)]
const approach=walk('Wenshu from the north bend',[[2972.625,29956.75],courtyard(19.34,-7),courtyard(19.35,-2.02),
  courtyard(19.35,0),courtyard(17.17,0),courtyard(12.37,0)])
const gallery=walk('Wenshu court and rear gallery',[courtyard(12.37,0),courtyard(10,0),courtyard(.84,0),
  courtyard(.84,-5.05),courtyard(-11.22,-5.05),courtyard(-11.22,5.05),courtyard(.84,5.05),courtyard(.84,0)])
const east=(u,v)=>[3139.2+u*Math.cos(.189)+v*Math.sin(.189),29763-u*Math.sin(.189)+v*Math.cos(.189)]
const spiral=Array.from({length:33},(_,i)=>{
  const a=1.5*Math.PI*i/32
  return east(-3.88+2.03*Math.cos(a),-20.35+2.03*Math.sin(a))
})
const balcony=walk('Lingying spiral and upper balcony',[[3132.25,29726.66],east(0,-31),east(0,-25.4),
  east(0,-23.7),east(-1.85,-22.55),...spiral,east(0,-22.38),east(0,-19.85),
  east(0,-14.25),east(0,-13.45),east(0,-7.1),east(0,-5.84),east(5.77,-5.84),
  east(5.77,5),east(0,5),east(-5.75,5),east(-5.75,-5.84),east(0,-5.84)])
const [entryX,entryZ]=east(0,-23.74)
assert.equal(space.height(entryX,entryZ),1656)
assert.equal(space.ground(entryX,entryZ,1651),1650.4)
assert.ok(data.zhongnan.indoors({x:entryX,z:entryZ,y:1651}))
assert.ok(!data.zhongnan.indoors({x:entryX,z:entryZ,y:1656.5}))
const [railX,railZ]=east(6,-5)
const atRail={x:railX,z:railZ,y:1664.65}
assert.ok(space.move(atRail,.43,-.082,.36,1.8,.34,'pedestrian'))
assert.equal(space.height(2919.36,30062.43),1688)

// Same acceleration, stair assistance, gravity and collision as KeyW
// on foot. Plug-in contacts and effects are inactive in this diagnostic.
function hike(route,sprint){
  const [[x,z]]=route,dt=1/20
  const g={space,t:0,p:V(x,space.height(x,z),z),vel:V(),yaw:0,face:0,casual:true,
    plugins:{movement:()=>({}),contact:(_,state)=>state,emit(){},canFloat:()=>false},
    audio:{play(){}},fx:{plumes:{emit(){}}}}
  const input={keys:new Set(sprint?['KeyW','ShiftLeft']:['KeyW']),taps:new Set()}
  const {p,vel}=g
  let metres=0,frames=0
  for(const [a,b] of route){
    let last=Infinity,stuck=0
    const distance=()=>Math.hypot(p.x-a,p.z-b)
    // Release the current waypoint within a stride so momentum can
    // carry the walker through the spiral and short switchbacks.
    while(distance()>Math.max(.184,Math.hypot(vel.x,vel.z)*dt*.79)){
      const y=p.y
      g.yaw=Math.atan2(a-p.x,p.z-b)
      g.t=frames++*dt
      metres+=onFoot(g,dt,input)
      if(distance()<last-.005){last=distance();stuck=0}else stuck++
      if(stuck*dt>2||Math.abs(p.y-y)>.46||g.swim)assert.fail('Lost trail '+JSON.stringify({p,a,b,sprint}))
    }
  }
  assert.ok(metres>2500&&metres<2700)
  assert.ok(Math.hypot(p.x-x,p.z-z,p.y-space.height(x,z))<.26)
  console.log('Circuit',sprint?'sprint':'walk',frames+' frames,',Math.round(metres)+' m')
}

if(process.argv.includes('--circuit')){
  function ridge(from,to){
    const at=([x,z])=>mainTrail.findIndex(([a,b])=>a===x&&b===z)
    assert.ok(at(from)>=0&&at(to)>at(from))
    return mainTrail.slice(at(from),at(to)+1)
  }
  const back=route=>route.toReversed().slice(1)
  const loop=(...legs)=>[...legs.flat(),...back(legs.flat())]
  const route=[
    ...ascent,...right,...ridge(right.at(-1),summit[0]),
    ...loop(summit),...ridge(summit[0],approach[0]),...loop(approach,gallery),
    ...ridge(approach[0],left.at(-1)),...loop(ridge(left.at(-1),forecourt[0]),forecourt.slice(0,2),balcony),
    ...back(left),...back(ascent)
  ]
  for(const path of [route,route.toReversed()])for(const sprint of [false,true])hike(path,sprint)
}

const {min,hypot,cos,sin,abs,atan,atan2,ceil,floor}=Math
function alignment(x,z,end,service,live){
  const type=service?19:18,width=service?4:5.7
  const line=[],edges=[]
  for(let j=0;x!==end&&j<40;j++){
    const ways=live?data.lines.get(key(floor(x/64),floor(z/64))):data.ways
    const way=ways.find(f=>f.type===type&&f.pts[0]===x&&f.pts[1]===z)
    assert.ok(way&&Math.abs(way.h-width)<.001)
    const p=way.pts
    if(live)for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,d=hypot(dx,dz)
      const step=d/ceil(d/kerbSection)
      const at=profile(data,way,{x,z,i,d,step,ux:dx/d,uz:dz/d})
      const side=width*.5+.59
      for(const [k,edge] of [-side,side].entries()){
        const [a,b,c]=at(0,edge)
        if(edges[k]){
          const [u,v,w]=edges[k]
          assert.ok(hypot(a-u,b-v,c-w)<.001,'Open road seam at '+x+','+z)
        }
        edges[k]=at(d,edge)
      }
    }
    for(let i=line.length?2:0;i<p.length;i+=2)line.push([p[i],p[i+1]])
    x=p.at(-2)
    z=p.at(-1)
  }
  assert.equal(x,end)
  return line
}

function checkedRoad(x,z,end,metres,service=false){
  const line=alignment(x,z,end,service,true)
  const survey=alignment(x,z,end,service,false)
  let source=0,length=0
  for(const [a,b] of line){
    if(a!==survey[source][0]||b!==survey[source][1])continue
    if(source)length+=hypot(a-survey[source-1][0],b-survey[source-1][1])
    source++
  }
  assert.equal(source,survey.length,'The live road must pass each surveyed vertex in order')
  assert.ok(abs(length-metres)<.005)
  return line
}

function stations(points){
  const [[x,z]]=points
  const path=[{x,z,s:0}]
  let s=0
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i]
    const d=hypot(a-x,b-z),n=ceil(d/.64)
    for(let j=1;j<=n;j++){
      s+=d/n
      path.push({x:x+(a-x)*j/n,z:z+(b-z)*j/n,s})
    }
  }
  // Compare bearings over about 3 m on each side. This also detects
  // tight arcs represented by a series of small steering increments.
  for(let i=5;i<path.length-5;i++){
    const a=path[i-5],b=path[i],c=path[i+5]
    const diff=atan2(c.z-b.z,c.x-b.x)-atan2(b.z-a.z,b.x-a.x)
    b.slow=abs(atan2(sin(diff),cos(diff)))>.162
  }
  return path
}

// North of the Shengshou fork the centre lines are only 5.7 m apart.
// The SUV needs nearly 8 m to turn. Use the level Y for a three-point
// turn. The driver stops on two bearings measured from due south.
function turnAround(enter){
  const side=enter?1:-1
  const start=27974.25-(enter?2.62:4.35)
  const stops=enter?[.58,1.016,2.89]:[1.638,1.976,2.89]
  let leg=0
  return (car,a,b,steer)=>{
    if(leg===3||hypot(a-1777.125,b-27974.25)>13.2)return null
    const {speed,yaw}=car
    if(!leg&&b<start)return {x:steer,z:speed<1.23?.48:0,brake:speed>1.48}
    const heading=side*atan2(-sin(yaw),-cos(yaw))
    const brake=(heading<-.7?heading+Math.PI*2:heading)>=stops[leg]
    const back=leg===1
    if(brake&&!speed)leg++
    return {x:back?-side:side,z:brake||abs(speed)>1.08?0:back?-.54:.47,brake,rejoin:leg===3}
  }
}

// An empty road with the game's tyres, chassis, terrain and drive motor.
// Pure pursuit steers towards a point ahead of the rear axle. The test
// only sets the initial heading. Every change after that needs grip.
function drive(points,wet,service=false,maneuver=null){
  const path=stations(points),[start,next]=path,end=path.at(-1),dt=1/20
  const p=V(start.x,space.height(start.x,start.z),start.z)
  const car={p,spec:utility,yaw:atan2(next.x-start.x,start.z-next.z),speed:0,turn:0,
    view:0,mileage:0,impacts:0,model:{position:p.clone(),rotation:{},userData:{pose(){}}}}
  car.body={blocked:(step,h)=>roadBlocked(space,car,step,h),update(){}}
  const ctx={
    terrain:{ground:space.ground.bind(space),height:space.height,land:space.land,
      cover:data.cover.bind(data),soffit:data.soffit.bind(data)},
    physics:{move:space.move.bind(space),contact:()=>null},
    settings:{},stage:{burst(){},plume(){}},avatar:{pose(){}},player:{yaw:0,pitch:0},
    weather:()=>({wet,rain:wet}),sound(){},time:0
  }
  const cover={cover:()=>0,parking:()=>false}
  const {wheelbase,lock}=response(utility)
  let j=0,brakes=0,radius=Infinity,margin=Infinity,rejoined=false
  for(let frame=0;frame<100000;frame++){
    const c=cos(car.yaw),u=sin(car.yaw)
    const a=p.x-u*utility.rearZ,b=p.z+c*utility.rearZ
    const distance=q=>hypot(q.x-a,q.z-b)
    while(j+1<path.length&&distance(path[j+1])<=distance(path[j]))j++
    const s=path[j].s
    if(end.s-s<utility.rearZ+.35)break
    const look=service?3.08+car.speed*.219:3.91+car.speed*.273
    let target=end,limit=7.4
    for(let k=j;k<path.length&&path[k].s-s<15;k++){
      if(path[k].slow)limit=service?2.4:2.68
      if(path[k].s-s>=look&&target===end)target=path[k]
    }
    if(end.s-s<4)limit=1.18
    const side=c*(target.x-a)+u*(target.z-b)
    const steer=atan(2*wheelbase*side/distance(target)**2)
    const input=maneuver?.(car,a,b,steer/lock)??{x:steer/lock,z:car.speed<limit?.78:0,brake:car.speed>limit+.56}
    if(input.brake)brakes++
    if(input.rejoin){
      for(let k=j+1;k<path.length;k++)if(distance(path[k])<distance(path[j]))j=k
      rejoined=true
    }
    ctx.time=frame*dt
    driveMotor(ctx,car,dt,input,cover)
    if(car.impacts||distance(path[j])>(maneuver?12:service?2.3:3))assert.fail('Blocked on the pass '+JSON.stringify({p,s,wet}))
    const cx=cos(car.yaw),cz=sin(car.yaw)
    for(const [x,z] of wheelStations(utility)){
      const lane=data.road(p.x+x*cx-z*cz,p.z+x*cz+z*cx,4)
      if(!lane||lane.d>lane.f.h*.5)assert.fail('Tyre off pavement '+JSON.stringify({p,s,x,z,wet}))
      margin=min(margin,lane.f.h*.5-lane.d)
    }
    // Chord of the rear axle centre, including the braking and reverse phases.
    const chord=hypot(p.x-cz*utility.rearZ-a,p.z+cx*utility.rearZ-b)
    const turn=hypot(cx-c,cz-u)
    if(chord>.03&&turn>.001)radius=min(radius,chord/turn)
  }
  if(maneuver)assert.ok(rejoined)
  assert.ok(brakes>0&&radius>3.6&&radius<(service?15:6.8))
  assert.ok(hypot(p.x-end.x,p.z-end.z)<.85&&car.mileage>end.s*.98)
  console.log(wet?'Wet return':'Dry run',Math.round(car.mileage)+' m, minimum radius',
    radius.toFixed(2)+' m, tyre margin',margin.toFixed(2)+' m')
}

const road=checkedRoad(2208.5,26702.875,2724,9284.965)
drive(road,0)
drive(road.toReversed(),.8)

const lanes=[]
for(const [x,z,end,d] of [
  [2518.125,29485.875,2540.25,243.249],
  [1752.625,28122.75,1837.625,449.131],
  [1777.125,27974.25,1727,219.506],
  [1808.25,26865,1897.625,297.18]
]){
  const service=checkedRoad(x,z,end,d,true)
  lanes.push(service)
  walk('Service lane at '+x+','+z,service)
  drive(service,0,true)
  drive(service.toReversed(),.8,true)
}

function junction(from,branch){
  const [[x,z]]=branch
  const at=from.findIndex(([a,b])=>a===x&&b===z)
  assert.ok(at>0)
  let i=at
  while(i>0&&hypot(from[i][0]-x,from[i][1]-z)<46)i--
  return from.slice(i,at).concat(branch)
}

const [parking,access,spur]=lanes
for(const route of [junction(road,parking),junction(road,access.toReversed())]){
  drive(route,0,true)
  drive(route.toReversed(),.8,true)
}
const turn=junction(access.toReversed(),spur)
drive(turn,0,true,turnAround(true))
drive(turn.toReversed(),.8,true,turnAround(false))
