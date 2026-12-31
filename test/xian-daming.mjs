import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import {claimsDaming} from '../cities/xian/daming/layout.js'
import {claimsStations} from '../cities/xian/stations/layout.js'

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey),space=scene.createSpace(map)
const {data}=scene,park=data.daming
const removed=data.buildings.filter(claimsDaming)
for(const label of ['丹凤门','含元殿遗址','宣政殿遗址','紫宸殿遗址','麟德殿']){
  assert.equal(removed.filter(f=>f.name===label&&scene.reserved(f)).length,1,label)
}
assert.ok(!removed.some(claimsStations))
assert.ok(!removed.some(f=>f.name.includes('游客服务中心')))

// Retrace the route without resetting height. Above a gallery or dig,
// starting the return with height(x,z) would teleport to the roof.
function walk(route,points,indoor=false){
  const step=.19,[[x,z]]=points,start=space.height(x,z),p={x,z,y:start}
  let length=0
  function to([u,v]){
    const distance=Math.hypot(u-p.x,v-p.z)
    length+=distance
    for(let j=Math.ceil(distance/.13);j>0;j--){
      const blocked=space.move(p,(u-p.x)/j,(v-p.z)/j,.37,1.82,step,'pedestrian')
      assert.ok(!blocked,route+' blocked at '+JSON.stringify(p))
      const top=space.ground(p.x,p.z,p.y+step)
      assert.ok(Math.abs(top-p.y)<step,route+' drop at '+JSON.stringify(p))
      p.y=top
      const ceiling=data.soffit(p.x,p.z,top)??Infinity
      assert.ok(ceiling-top>=1.82,route+' clearance at '+JSON.stringify(p))
    }
    assert.ok(Math.hypot(u-p.x,v-p.z)<.001,route)
  }
  for(const point of points.slice(1))to(point)
  assert.equal(park.indoors(p),indoor,route)
  const end={...p}
  for(let i=points.length-2;i>=0;i--)to(points[i])
  assert.ok(Math.abs(p.y-start)<.03,route+' returned on the wrong floor')
  console.log(route,length.toFixed(1)+' m round trip')
  return end
}

// The east-west cycleway is about 29 m south of the separate footpath.
walk('Along the protected cycleway',[[1398,-2360.56],[1493.125,-2361.625],[1546.5,-2362.25],[1665,-2363.58]])
for(const x of [1493.125,1516.75,1522.75,1534.75,1546.5]){
  walk('Station approach '+x,[[x,-2354],[x,-2370]])
}
for(const z of [-2365.94,-2357.58]){
  assert.ok(data.push({x:1505,z},data.land(1505,z)+.21,.34,1.8,.18),'Missing cycleway fence '+z)
}
walk('Unfenced forecourt',[[1505,-2382],[1505,-2399]])

const gate=park.gate
const local=(u,v)=>park.point(gate,u,v)
const intoLobby=[[1522,-2269],[1522,-2396],[1645,-2396],local(121,0),local(91,0)]
const escalator=[local(91,-1.42),local(75,-1.42)]
const island=[local(75,3.5),local(22,3.5),local(22,-13.67)]
const throughWest=[local(-33.76,-13.67),local(-33.76,3.14),local(-90,3.14),local(-90,0),local(-116,0)]
function visit(route,points,height,inside=true){
  const p=walk(route,points,inside)
  assert.ok(Math.abs(p.y-gate.y-height)<.02,route+' level '+(p.y-gate.y))
}
visit('East end to the island and north walk',[...intoLobby,...escalator,...island,local(0,-13.67)],4.2)
visit('Fixed flight to the south walk',[...intoLobby,local(91,2.27),local(75,2.27),
  local(75,3.5),local(32.26,3.5),local(32.26,14.1),local(-20,14.1)],3)
visit('The dig beneath the north walk',[...intoLobby,...escalator,local(75,3.5),
  local(32.26,3.5),local(32.26,14.1),local(14.18,14.1),local(14.18,-13.67),
  local(0,-13.67),local(0,-5)],.057)
// Returning along the apron should never put the visitor beneath the
// sloping paving at the four corners or stop them at a double step.
for(const side of [-1,1])for(const z of [-20.4,20.4]){
  const a=local(side*30,z),b=local(side*50,z)
  walk('Round the podium '+[side,z],[a,b])
}
const crossing=[...intoLobby,...escalator,...island,local(0,-13.67),...throughWest]
walk('Back across the north gallery to the station',crossing.toReversed())
walk('West gallery to the Imperial Way',[local(0,-13.67),...throughWest,
  local(-116,-29.5),[1517,-2451],[1517,-2868]])
visit('Escalator to the wall walk',[...intoLobby,...escalator,local(57,-1.42)],8.55,false)
walk('Footbridge to Hanyuan',[[1517,-2868],[1508,-2868],[1508,-2892],[1518,-2892],
  [1518,-2995],[1459.75,-2995],[1459.75,-3095.57],[1516.25,-3095.57],[1516.25,-3104]])
walk('Eastern flight',[[1572.75,-3040],[1572.75,-3097],[1527,-3097]])
// The survey marks steps only at the top of the two long approaches.
// The visitor should be able to stop on either slope and walk back down.
for(const [x,z] of [[1459.75,-3088.125],[1572.75,-3087.25]]){
  const ramp=[[x,-3053],[x,z+.2],[x,z-.19],[x,-3096.5]]
  walk('Climb and descend '+x,ramp)
  for(const [v,steps] of [[-3069,false],[z+.22,false],[z-.22,true],[-3093,true]]){
    const y=space.height(x,v)
    assert.equal(park.stairs({x,y,z:v}),steps,'Wrong surface on approach '+[x,v])
  }
  const l=space.height(x,-3068),r=space.height(x,-3068.12)
  assert.ok(r-l>.01&&r-l<.04,'Unexpected grade on the lower ramp '+(r-l))
}
for(const x of [1498.875,1531.75]){
  walk('Rear landing '+x,[[x,-3162],[x,-3140]])
}
walk('Rear stairs to conservation terrace',[[1516.25,-3104],[1516.25,-3141],[1499,-3141],
  [1499,-3161],[1470,-3161],[1470,-3175]])
const descentToStudy=[[1470,-3175],[1470,-3161],[1441,-3161],[1441,-3191],[1470,-3191]]
const entry=[...descentToStudy,[1470,-3175]]
const study=walk('West slope to the lower entrance',entry,true)
const upper=space.height(1470,-3175)
assert.ok(Math.abs(upper-study.y-4.41)<.02,'Gallery roof and gallery floor')
assert.equal(park.indoors({x:1470,z:-3175,y:upper}),false)
assert.ok(Math.abs(data.soffit(study.x,study.z,study.y)-study.y-3.77)<.02)
walk('Second rear stair',[[1531.75,-3165],[1531.75,-3140],[1516,-3140]])
const windowStop=map.stops.find(s=>s.id==='xuanzheng')
const front=[windowStop.x,windowStop.z],oblique=[1557.35,-3326.48]
walk('To the interpretation window',[[1470,-3191],[1470,-3175],[1470,-3191],[1515,-3191],
  [1515,-3330],front,oblique])
walk('Museum footpath',[[1522,-3330],[1560,-3330],[1666,-3330]])
const pad=walk('From the east-west path onto the brick pad',[front,[1560.5,-3334.12]])
assert.ok(Math.abs(pad.y-data.land(pad.x,pad.z)-.082)<.005,'Missed raised brick pad')
walk('Xuanzheng to Zichen',[front,[1515,-3330],[1515,-3345],[1513,-3385],
  [1470,-3385],[1470,-3507],[1511,-3507],
  [1511,-3631],[1511,-3665]])
for(const x of [1508.5,1511.2,1513.9]){
  walk('Beneath the Zichen steel ridge '+x,[[x,-3597],[x,-3665]])
}
walk('Across the timber ramps',[[1464,-3615.5],[1559,-3615.5]])
walk('Around the raised stonework',[[1486,-3616.3],[1486,-3646.3],[1536,-3646.3],
  [1536,-3616.3],[1486,-3616.3]])
for(const [x,z] of [[1488.77,-3620],[1506.03,-3631],[1526.83,-3625.5]]){
  assert.ok(data.push({x,z},space.height(x,z),.37,1.82,.19),'Zichen pier or tree '+[x,z])
}
const windowEye=[1653.54,-3471.08]
walk('Wangxian viewing window',[[1663.5,-3471],windowEye])
// Walk through the open grass visible below the picture and across the
// foreground of the long view of the steelwork from the northeast.
walk('Lawn beyond the Wangxian window',[[1652.4,-3476],[1638.4,-3495.9],[1630,-3510]])
walk('Zichen meadow',[[1663,-3791.4],[1651,-3786],[1620.58,-3793.83],[1564.6,-3707.6],[1550.7,-3688.9],[1551,-3660]])
walk('Wangxian terrace',[[1551,-3500],[1551,-3519.8],[1585,-3519.8],
  [1585,-3531.5],[1616.4,-3531.5],[1585,-3531.5],[1585,-3548.2]])
for(const [x,z] of [[1617.12,-3531.5],[1602,-3529.33],[1602,-3533.67]]){
  assert.ok(data.push({x,z},space.height(x,z),.37,1.82,.34),'Missing rope rail '+[x,z])
}
walk('Shoreside walk',[[1511,-3665],[1511,-3837],[1480,-3842],[1483.625,-3852.25],[1469,-3851.125],[1459.25,-3856.75],[1456.75,-3862.75],[1456.75,-3877.5],[1434,-3878.5],[1434,-3905]])
walk('Linde Hall',[[960.6,-3900],[960.6,-4063]])
for(const side of [-1,1]){
  const x=1516.25+side*46,w=1516.25+side*77.3
  walk('Side stair '+side,[[x,-3061],[x,-3097],[x,-3109],[w-10*side,-3109],
    [w-10*side,-3095],[w,-3095],[w,-3073]])
}
walk('East lawn',[[1608,-3014],[1608,-3062]])
walk('By the Hanyuan hedge',[[1634.65,-3003],[1639.38,-3044]])
walk('West bridge',[[1499,-2890],[1499,-2955]])
walk('East bridge',[[1536,-2890],[1536,-2955]])
walk('Rear path along Hanyuan',[[1383,-3161.55],[1498.875,-3160.5],[1531.875,-3160.625],
  [1588.875,-3160.25],[1606.25,-3176.75],[1611.375,-3180.375],[1618.5,-3181.125]])
const model=[[1470,-3191],[1470,-3175],[1474,-3175],[1474,-3171.64],[1479.84,-3171.64],[1479.84,-3174.1]]
const platform=walk('Section model viewing platform',model,true)
assert.ok(Math.abs(platform.y-study.y-.68)<.01)
for(const [x,z] of [[1461,-3178.12],[1479.84,-3176.92],[1464.4,-3178.65]]){
  assert.ok(data.push({x,z},study.y,.37,1.82,.34),'Missing case '+[x,z])
}
walk('Kiln stairs',[[1585.5,-3173],[1585.5,-3160.5]])
walk('Chongmingmen Avenue',[[1836.5,-3128.5],[1836.75,-3058.875]])
walk('Miniature courts',[[1759.125,-3273.5],[1759,-3297.875],[1759,-3316.25],
  [1774,-3316.375],[1778.5,-3316.25],[1781.875,-3298.25],[1782.375,-3222.375]])
walk('Upper walkway',[[1678.75,-3228.43],[1777.25,-3228.43]])
walk('Beneath the walkway',[[1738,-3221.25],[1738,-3261.5]])

for(const [x,z] of [[1522.75,-2326.8],[1522.75,-2337],front,oblique,[1517,-2995],[1511,-3568],[1434,-3905],[1468,-3877]]){
  const p={x,z,y:space.height(x,z)}
  assert.equal(space.move(p,0,0,.44,1.93,.18),false,'Blocked arrival '+[x,z])
  assert.equal(park.indoors(p),false)
}
for(const [x,z] of [[1528,-2421],[1452.4,-2419.9],local(45.02,-6.18),local(-24.6,-15.67),[1512,-3452],[1560.1,-3335.12],[1517,-2875],[1434,-3908]]){
  const y=park.surface(x,z,Infinity,data.land(x,z))
  assert.ok(data.push({x,z},y,.37,1.82,.34),'Missing barrier '+[x,z])
}

// Museum entry, the lawn on top of the galleries, and the way back out.
const room=park.museum
walk('Through both kiln shelter doors and back',[[1585.5,-3160.5],[1585.5,-3214]])
const below=(u,v)=>[room.x+u,room.z+v]
const descent=[[1531.75,-3160.5],[1515,-3160.5],[1515,-3211.25],below(0,20),below(0,12),below(0,-14.7)]
const circuit=[below(-3.45,-14.7),below(-3.45,-30.44),below(8.34,-30.44),
  below(8.34,-18.61),below(3.36,-18.61),below(3.36,-14.7),below(0,-14.7)]
const visitor=walk('Down to the collections and around the four galleries',[...descent,...circuit],true)
assert.ok(Math.abs(visitor.y-room.y)<.01)
walk('To the relocation exhibit',[...descent,...circuit.slice(0,3),below(8.34,-17.35),below(6.575,-17.35)],true)
walk('Around the corner to the timber door',[...descent,...circuit.slice(0,3),below(8.34,-18.22),below(10.32,-18.22),
  below(10.32,-18.91)],true)
walk('Across the roof lawn',[below(-15,-32),below(20,-32)])
walk('Public path beside the sunken entrance',[below(0,20),below(-4.25,20),below(-4.25,-14.5),below(0,-14.5),below(0,-21)])
const [xroom,zroom]=below(0,-30.44)
assert.ok(Math.abs(data.soffit(xroom,zroom,room.y)-room.y-room.ceiling)<.01)
assert.ok(data.land(xroom,zroom)>room.y+room.ceiling+.1)
assert.ok(Math.abs(space.ground(xroom,zroom,room.y+.4)-room.y)<.01)
assert.ok(space.height(xroom,zroom)>=data.land(xroom,zroom))
for(const [a,b,level] of [[0,9,3.98],[0,3,2.4],[0,-2.5,.96],[0,-11,0],[-3.4,-23,0]]){
  const [x,z]=below(a,b),h=room.y+level
  assert.equal(room.occluded(x,h+.23,z),false)
  assert.equal(room.occluded(x,h-.23,z),true)
}
for(const [u,v,h] of [[2.68,3,4.8],[0,-5,4.8],[3.54,-11,0],[3.2,-33,0],[-6,-32,0]]){
  const [x,z]=below(u,v)
  assert.ok(data.push({x,z},room.y+h,.37,1.82,.34),'Missing collection barrier '+[u,v])
}

// The free standing label, utility pole and doorway around the corner.
for(const [u,v] of [[9.061,-20.37],[9.37,-21.27],[10.32,-19.55]]){
  const [x,z]=below(u,v)
  assert.ok(data.push({x,z},room.y,.37,1.82,.19),'Missing lane barrier '+[u,v])
}

for(const {side,end} of gate.wings){
  const at=(u,v)=>park.point(gate,side*u,v)
  const wall=[at(end+1.33,-9),at(48.7,-9),at(48.7,-4),at(end-3,-4)]
  visit('Wall walk '+side,wall,8.55,false)
  visit('Balcony '+side,[at(end+1.33,-9),at(48.7,-9),at(48.7,-4),at(53,-4),at(53,0),at(35.58,0),
    at(35.58,17.56),at(0,17.56)],14.81,false)
}
assert.ok(park.indoors({x:1557,z:-2421,y:gate.y}))
assert.ok(!park.indoors({x:1557,z:-2421,y:gate.y+31}))
// One point has the archaeological floor, the viewing deck and its roof.
assert.ok(Math.abs(data.soffit(1557,-2421,gate.y)-gate.y-3.89)<.01)
assert.ok(Math.abs(data.soffit(1557,-2421,gate.y+4.2)-gate.y-10.85)<.01)
for(const k of [-1,1]){
  const at=(x,z)=>park.point(gate,x,k*z)
  for(const u of [-24.4,0,24.4]){
    const visitor=walk('Recessed door '+[k,u],[at(u,35),at(u,17.87)])
    assert.ok(Math.abs(visitor.y-gate.y)<.01)
    assert.ok(Math.abs(data.soffit(visitor.x,visitor.z,visitor.y)-gate.y-8.18)<.01)
    const [x,z]=at(u,17.5)
    assert.ok(data.push({x,z},gate.y,.37,1.82,.34),'Missing door '+[k,u])
  }
}

const {Group,Raycaster,Vector3}=await import('three')
const {drawDaming}=await import('../cities/xian/daming/view.js')
// At the foot of each bank, a horizontal camera can cross the edge.
// The sloping soil itself should still hide the camera below it.
for(const [x,z,k] of [[1441,-3193,1],[1515,-3193,1],[1608,-3022,-1]]){
  const eye=new Vector3(x,space.height(x,z)+1.61,z)
  assert.equal(space.trace(eye,new Vector3(0,0,k),5),5,'Camera blocked by the bank '+x)
  const v=z+k*13,y=space.height(x,v)
  assert.ok(space.map.occluded(x,y-.08,v),'Below bank '+x)
  assert.ok(!space.map.occluded(x,y+.08,v),'Above bank '+x)
}
// Camera rays should go under the lawn and under the stairwell guard,
// hit the opaque wall and stop below the overhead slab.
for(const [u,v,h,dir,length] of [[0,-7,1.62,[0,0,-1],9.59],[0,-8,1.5,[0,1,0],2.38],
  [0,-3,2.45,[0,.29,1],12]]){
  const [x,z]=below(u,v)
  const start=new Vector3(x,room.y+h,z),direction=new Vector3(...dir).normalize()
  assert.ok(Math.abs(space.trace(start,direction,12)-length)<.05,'Collection camera '+[u,v])
}
// The banks to the south must not open up the lawn beside the stair
// or cap the stairwell at the height of the lawn.
for(const v of [-4.9,1.57,3,4.43,9]){
  for(const u of [-2.1,0,2.1]){
    const [x,z]=below(u,v),y=space.height(x,z)
    assert.ok(space.map.occluded(x,y-.05,z),'Below the stair '+[u,v])
    assert.ok(!space.map.occluded(x,y+.05,z),'Above the stair '+[u,v])
  }
  for(const u of [-3.4,3.4]){
    const [x,z]=below(u,v)
    assert.equal(room.occluded(x,room.y+1.6,z),undefined)
    assert.ok(space.map.occluded(x,room.y+1.6,z),'Outside the terrain cut '+[u,v])
  }
}
assert.equal(space.map.occluded(xroom,room.y+1.62,zroom),false)
assert.equal(space.map.occluded(xroom,room.y-.11,zroom),true)
const outside=below(17,-28)
assert.equal(space.map.occluded(outside[0],room.y+1.62,outside[1]),true)

// A tile edge runs through the underground museum. At either level
// of detail its vertical border skirt must end above the ceiling.
const {gridGeometry}=await import('../src/models/survey/surface.js')
const {joinBorders}=await import('../cities/xian/terrain/ground.js')
const {Uint8BufferAttribute}=await import('three')
for(const [left,step] of [[1472,8],[1536,4],[1536,16]]){
  const n=64/step+1,coords=new Float32Array(n*n*3),indices=[]
  for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++,i++){
    const x=left+k*step,z=-3280+j*step
    coords.set([x,data.land(x,z),z],3*i)
    if(k<n-1&&j<n-1)indices.push(i,i+n,i+1,i+1,i+n,i+n+1)
  }
  const g=gridGeometry(coords,new Float32Array(coords.length),indices,n,step)
  const p=g.attributes.position
  g.setAttribute('landUse',new Uint8BufferAttribute(p.count*4,4,true))
  joinBorders(g,data,n)
  for(let i=n*n;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    if(x===1536&&z>=-3268&&z<=-3236){
      assert.ok(y>=room.y+room.ceiling&&y<=data.land(x,z)+.001,'Grass seam in the collection '+[step,z,y])
    }else if(Math.abs(x-1536)>32){
      assert.ok(Math.abs(y-data.land(x,z)+step*1.38)<.001,'Changed unrelated border depth')
    }
  }
  g.dispose()
}

// A half-kilometre tile edge crosses each lawn. Equal samples on
// either side must agree, including when the adjacent tile is coarser.
function lawn(x,z,step){
  const n=512/step+1
  const colors=new Float32Array(n*n*3).fill(1),usage=new Uint8Array(n*n*4)
  const index=(a,b)=>(b-z)/step*n+(a-x)/step
  if(z===-3584){
    usage[4*index(1632,-3520)]=255 // pavement
    usage[4*index(1664,-3520)+3]=255 // cultivated land
  }
  park.tintLawns(x,z,n,step,colors,usage)
  return (a,b)=>colors.slice(3*index(a,b),3*index(a,b)+3)
}
for(const step of [4,8,16]){
  const neutral=new Float32Array([1,1,1])
  const east=lawn(1536,-4096,step),west=lawn(1024,-4096,step*2)
  const south=lawn(1536,-3584,step*2)
  assert.deepEqual(east(1536,-3712),west(1536,-3712))
  assert.deepEqual(east(1600,-3584),south(1600,-3584))
  assert.deepEqual(west(1504,-3712),neutral)
  assert.deepEqual(south(1632,-3520),neutral)
  assert.deepEqual(south(1664,-3520),neutral)
  assert.ok(east(1600,-3712)[1]<south(1600,-3520)[1])
  assert.ok(south(1600,-3520)[1]<south(1600,-3456)[1])
  assert.deepEqual(south(1664,-3424),neutral)
  assert.deepEqual(south(1568,-3328),neutral)
  assert.ok(south(1568,-3392)[1]<1)
}

let previous=0
for(const level of [-2,-1,0,1,2]){
  const root=new Group(),uniforms={sgTime:{value:1},sgNight:{value:0},sgWet:{value:0},sgRain:{value:0}}
  for(const id of park.tiles.keys())drawDaming(root,data,{id},level,uniforms)
  let triangles=0
  for(const mesh of root.children){
    const g=mesh.geometry
    assert.ok(g.getAttribute('position').data.array.every(Number.isFinite))
    assert.ok(g.getIndex().count%3===0)
    triangles+=g.getIndex().count/3
  }
  assert.ok(triangles>previous,'Levels should add finer visible details')
  previous=triangles
  function hit(x,y,z,direction,distance){
    const ray=new Raycaster(new Vector3(x,y,z),new Vector3(...direction),0,distance)
    return ray.intersectObjects(root.children)[0]
  }
  if(level>=0){
    const steel=space.height(1511.2,-3631)
    const ridge=hit(1511.2,steel+23,-3631,[0,-1,0],6)
    assert.ok(ridge&&Math.abs(ridge.point.y-steel-19.91)<.1,'Zichen steel ridge')
    assert.ok(!hit(1511.2,steel+1,-3623,[0,1,0],24),'The open roof must stay open')
    // Look across the square along the June sightline. At t=1 the
    // two-colour sail crosses the frame. At t=7 the ray is clear.
    const ray=new Vector3(-.64,4.59,40.46).normalize().toArray()
    const look=()=>hit(1521.12,gate.y+1.59,-2594.84,ray,59)
    const flyer=(t,x=1536)=>{
      uniforms.sgTime.value=t
      const group=[]
      park.vendors(group,{x,z:-2576},10)
      return group[0]
    }
    const person=flyer(1)
    assert.ok(person&&Math.abs(space.height(person.x,person.z)-person.y)<.04,'Kite flyer on the plaza')
    const sail=look()
    assert.ok(sail&&sail.distance>35&&sail.distance<45,'Kite over the square')
    const [a,b]=park.point({...person,angle:person.yaw},.245,-.37)
    const {geometry:g}=sail.object
    const tip=()=>{
      const pos=g.attributes.position,v=new Vector3(),far=new Vector3()
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i)
        if(v.lengthSq()>far.lengthSq())far.copy(v)
      }
      return far
    }
    const span=()=>tip().length()
    const grip=()=>{
      const shaft=hit(a,person.y+1.34,b+.15,[0,0,-1],.19)
      const drum=hit(a,person.y+1.46,b+.15,[0,0,-1],.19)
      assert.ok(shaft&&Math.abs(shaft.distance-.135)<.003,'Kite handle in the raised fist')
      assert.ok(drum&&Math.abs(drum.distance-.111)<.005,'Reel above the hand')
    }
    grip()
    assert.ok(flyer(1,a+95).opacity>.8&&flyer(1,a+121).opacity<.4)
    assert.ok(!flyer(1,a+150)&&!look(),'Both disappear beyond the plaza')
    flyer(7)
    assert.ok(!look(),'Kite must travel')
    grip()
    // Check the full control line against scene obstacles as it sweeps.
    let t=7
    for(;t<45;t+=2){
      flyer(t)
      const line=tip(),d=line.length()
      assert.ok(space.trace(sail.object.position,line.normalize(),d)>=d-.01,'Obstruction on the control line')
    }
    flyer(t)
    for(const state of [uniforms.sgNight,uniforms.sgWet,uniforms.sgRain]){
      state.value=1
      assert.ok(flyer(t)&&span()>26,'No jump on a weather change')
      assert.ok(flyer(t+3)&&span()>8&&span()<15,'Winding in both lines')
      grip()
      const opacity=flyer(t+5.4).opacity
      assert.ok(span()<2&&opacity>0&&opacity<1,'Fade after retrieval')
      assert.ok(!flyer(t+6.1)&&!g.drawRange.count,'No kite in rain or after dark')
      state.value=0
      assert.ok(flyer(t+9)&&span()>8&&span()<15,'Unwind again')
      t+=12.5
      assert.ok(flyer(t)&&span()>26,'Full extension')
    }
  }
  for(const u of [-24.4,-12.2,0,12.2,24.4]){
    const [x,z]=park.point(gate,u,23)
    const door=hit(x,gate.y+1.64,z,[0,0,-1],7)
    const physical=data.trace({x,y:gate.y+1.64,z},{x:0,y:0,z:-1},7)
    assert.ok(door&&Math.abs(door.distance-physical)<.24,'Recessed door '+[u,level])
  }
  // The steel trusses should terminate behind the battered facade.
  for(const u of [-19.29,-6.43,6.43,19.29]){
    const [x,z]=park.point(gate,u,23)
    const panel=hit(x,gate.y+9.76,z,[0,0,-1],6)
    assert.ok(panel&&Math.abs(panel.distance-4.64)<.09,'Exposed beam '+[u,level])
  }
  // All three characters remain clear of the eave from the plaza and the lane.
  if(level>=0){
    const [x,z]=park.point(gate,0,20.75)
    for(const back of [94.7,29.83]){
      const [u,v]=park.point(gate,0,back)
      const eye=space.height(u,v)+1.56
      for(const y of [19.37,20.8,22.3]){
        const ray=new Vector3(x-u,gate.y+y-eye,z-v),distance=ray.length()
        const plaque=hit(u,eye,v,ray.normalize().toArray(),distance+.14)
        assert.ok(plaque&&Math.abs(plaque.distance-distance)<.075,'Plaque blocked '+[back,y,level])
      }
    }
  }
  // The three remote roof strips interpolate the curve more coarsely than the eight near strips.
  const tolerance=level>0?.135:level===0?.23:.63
  for(const [u,v] of [[0,0],[4.1,12.3],[27.7,1.18],[-31.2,-16.3],[18.13,0],[-18.13,0]]){
    const [x,z]=park.point(gate,u,v),y=space.ground(x,z,gate.y+42)
    const roof=hit(x,gate.y+42,z,[0,-1,0],22)
    assert.ok(roof&&Math.abs(roof.point.y-y)<tolerance,'Roof contact '+[u,v,level,roof?.point.y,y])
  }
  if(level>=0){
    for(const [u,v,h,step] of [[0,12,4.8,false],[0,7.11,3.45,true],[0,3,2.4,false],
      [0,-2.04,1.08,true],[0,-7,0,false],[-3.4,-20.1,0,false],[8.3,-23,0,false]]){
      const [x,z]=below(u,v)
      const y=space.ground(x,z,room.y+h+.32)
      assert.ok(Math.abs(y-room.y-h)<.18,'Collection level '+[u,v,h,y-room.y])
      assert.equal(park.stairs({x,z,y}),step,'Collection steps '+[u,v])
      const contact=hit(x,y+.29,z,[0,-1,0],.44)
      assert.ok(contact&&Math.abs(contact.point.y-y)<.015,'Collection contact '+[u,v,level])
    }

    // Check the walking contact on both sides of each change of level,
    // including the viewing platform above a second, accessible floor.
    for(const [u,v,h,stair=false] of [[84,-1.42,2,true],[66,-1.39,6.5,true],
      [0,-13.67,4.2],[0,-13.67,0],[0,14.1,3],[-43,3.1,3],[0,-5,.057],
      [-64,0,8.55],[0,17.5,14.81],[45,0,11.1,true]]){
      const [x,z]=local(u,v),y=space.ground(x,z,gate.y+h+.32)
      assert.ok(Math.abs(y-gate.y-h)<.18,'Unexpected gallery level '+[u,v,h,y-gate.y])
      assert.equal(park.stairs({x,z,y}),stair,'Stair in gallery '+[u,v,h])
      const contact=hit(x,y+.31,z,[0,-1,0],.54)
      assert.ok(contact&&Math.abs(contact.point.y-y)<.026,'Gallery contact '+[u,v,h,level])
    }
    // Stone runs right across the crest before each approach turns
    // downhill. The grass below it is only 21 mm lower.
    for(const x of [1441,1515])for(const z of [-3163.7,-3164.4,-3164.86]){
      const y=space.height(x,z)
      const stone=hit(x,y+.31,z,[0,-1,0],.43)
      assert.ok(stone&&Math.abs(stone.point.y-y)<.009,'Buried ramp crest '+[x,z,level,stone?.point.y-y])
    }
    if(level>0){
      // The title on the back wall must clear both long display cases
      // for a visitor entering the west room.
      const titleRay=new Vector3(1.62,3.1-1.53,14.637).normalize()
      const title=hit(1470,study.y+1.53,-3184.65,titleRay.toArray(),15)
      assert.ok(title&&Math.abs(title.point.z+3170.013)<.005,'Title behind a case')
      // A real model fits inside the case, each tread under the runner
      // rises toward the back, and the lid remains between it and the hall.
      const [cx,cz]=below(3.2,-34.14)
      const lid=hit(cx,room.y+2.31,cz,[0,-1,0],.37)
      assert.ok(lid?.object.material.transparent&&Math.abs(lid.distance-.27)<.01,'Audience case lid')
      let before=room.y+.858
      for(let i=0;i<9;i++){
        const tread=hit(cx+.207,room.y+1.95,cz+.006-i*.132,[0,-1,0],1.22)
        assert.ok(tread&&Math.abs(tread.point.y-before-.0574)<.005,'Audience stairs '+i)
        before=tread.point.y
      }
      const [u,v]=below(10.31,-18.3)
      const door=hit(u,room.y+1.45,v,[0,0,-1],1.34)
      assert.ok(door&&Math.abs(door.distance-1.16)<.025,'Door around the corner')
      // The support cannot cut across the text of the tilted plaque.
      const [ex,ez]=below(6.575,-17.35)
      const reader=new Vector3(ex,room.y+1.65,ez)
      for(const t of [.08,.41,.9]){
        const [x,z]=below(11.25-(2.346-.309*t),-21.87+1.498)
        const point=new Vector3(x,room.y+.646+.131*t,z)
        const dir=point.clone().sub(reader).normalize()
        const plaque=hit(ex,reader.y,ez,dir.toArray(),5)
        assert.ok(plaque&&plaque.point.distanceTo(point)<.001,'Covered lane plaque '+t)
      }
      const roof=hit(1470,upper+.35,-3175,[0,-1,0],.62)
      const floor=hit(1470,study.y+.35,-3175,[0,-1,0],.62)
      assert.ok(roof&&Math.abs(roof.point.y-upper)<.025,'Study roof')
      assert.ok(floor&&Math.abs(floor.point.y-study.y)<.025,'Study floor')
      const casePane=hit(1461,study.y+1.32,-3175.7,[0,0,-1],1.2)
      assert.ok(casePane?.object.material.transparent,'Glass over the scale model')
      // At the Xuanzheng frame the glazing sits behind a sloping sill.
      // Check the clear lower pane and the opaque print higher up.
      const x=1560.1,z=-3335.12,y=data.land(x,z)+.08
      const dx=Math.sin(.35),dz=Math.cos(.35)
      const pane=hit(x+dx,y+1.55,z+dz,[-dx,0,-dz],1.32)
      const image=hit(x-dx,y+1.87,z-dz,[dx,0,dz],1.32)
      assert.ok(pane?.object.material.transparent&&Math.abs(pane.distance-1.141)<.01)
      assert.ok(image&&!image.object.material.transparent&&Math.abs(image.distance-.843)<.01)
      // Visitors arriving via the map should face the centre of the pane.
      const {yaw,pitch}=windowStop
      const glance=new Vector3(Math.sin(yaw),Math.tan(pitch),-Math.cos(yaw)).normalize()
      const arrival=hit(front[0],space.height(...front)+1.56,front[1],glance.toArray(),7)
      assert.ok(arrival?.object.material.transparent&&Math.hypot(arrival.point.x-x,arrival.point.z-z)<.36,
        'Map arrival missed the aperture')
      // A low viewpoint leaves the printed hall floating clear of the
      // earth behind it. At 5.05 m and a fitted focal length of 861
      // pixels, a 6.6 cm discrepancy would offset the print by 11 pixels.
      const rise=y+1.611-space.height(...front)-1.56
      assert.ok(Math.abs(rise)<.066,'Low viewpoint at the Xuanzheng stop '+rise)
      // In 131022 the end of the steel ridge appears just to the
      // right of the print. The shoulder of Wangxian comes into view
      // in 131019 when the visitor steps to the left.
      for(const [[u,v],h,point] of [[front,1.61,[1517.92,space.height(1511.2,-3631)+19.3,-3631]],
        [oblique,1.53,[1636.05,data.land(1625.4,-3547)+5,-3536]]]){
        const here=new Vector3(u,y+h,v)
        const dir=new Vector3(...point).sub(here),distance=dir.length()
        const ray=new Raycaster(here,dir.normalize(),0,distance+.6)
        const hits=ray.intersectObjects(root.children)
        const feature=hits.find(t=>!t.object.material.transparent)
        assert.ok(hits[0]?.object.material.transparent&&hits[0].distance<11,'Missed pane '+[u,v])
        assert.ok(feature&&Math.abs(feature.distance-distance)<.6,'Obscured landmark '+[u,v])
      }
      // Both the mound and the distant ridge must appear through the
      // aperture from the path. A reversed viewpoint loses the ridge.
      const [a,b]=windowEye
      const eye=new Vector3(a,space.height(a,b)+1.5,b)
      for(const point of [[1625.4,data.land(1625.4,-3547)+4,-3547],[1517.92,space.height(1511.2,-3631)+19.3,-3631]]){
        const dir=new Vector3(...point).sub(eye).normalize()
        const glass=hit(a,eye.y,b,dir.toArray(),3)
        assert.ok(glass?.object.material.transparent,'Wangxian sightline '+point)
      }
      const top=hit(1624.42,data.land(1625.4,-3547)+9,-3546.54,[0,-1,0],3)
      assert.ok(top&&Math.abs(top.point.y-space.ground(1624.42,-3546.54))<.08,'Wangxian crest')
    }
    for(const [x,z,flight] of [[1459.75,-3069.1,false],[1572.75,-3092,true],[1532.75,-3153.2,true],
      [1516.25,-3098.3,true],[1517,-3112,false],[1608,-3056,false],
      [1481.25,-3140.05,false],[1498.875,-3145.02,true],[...front,false],[...oblique,false],
      [1511.2,-3631,false],
      [1511.2,-3618.28,true],[1511.2,-3606.7,false],[1511.2,-3656.1,false],
      [1545.2,-3615.5,false],[1477.23,-3615.5,false],
      [1738,-3228.43,false],[1470,-3175,false],[1441,-3177.6,false],[1585.5,-3170.7,true],
      [1590.73,-3531.5,true],[1603.25,-3531.5,false],[1434,-3885.43,true],[1434,-3905,false]]){
      const y=park.surface(x,z,Infinity,-Infinity)
      assert.ok(Number.isFinite(y))
      assert.equal(park.stairs({x,y,z}),flight)
      const ground=hit(x,y+.71,z,[0,-1,0],1.25)
      assert.ok(ground&&Math.abs(ground.point.y-y)<.026,'Surface disagreement '+[x,z,level])
    }
  }
  for(const mesh of root.children)mesh.geometry.dispose()
}
