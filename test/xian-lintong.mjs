import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {drawLintong} from '../cities/xian/lintong/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=scene
const space=scene.createSpace(plan)

// Fit the hall axes to the mapped corners of Pit One. The height, entrances
// and visitor route must agree with the actual ground and building index.
function pit(x,z){
  const c=.99942,s=.03406
  return [30404.1875+x*c-z*s,-13751.53125+x*s+z*c]
}

function visitor([x,z]){
  return {x,z,y:space.height(x,z)}
}

function walk(points){
  for(const route of [points,[...points].reverse()]){
    const p=visitor(route[0])
    for(const [u,v] of route.slice(1)){
      const {x,z}=p
      const n=Math.ceil(Math.hypot(u-x,v-z)/.147)
      for(let j=1;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n
        assert.equal(space.move(p,a-p.x,b-p.z,.36,1.78,.208,'pedestrian'),false,'blocked at '+[a,b])
        const top=space.ground(a,b,p.y+.47)
        assert.ok(Math.abs(top-p.y)<.195,'step at '+[a,b,top-p.y])
        assert.ok(top>data.water(a,b)+.081,'water at '+[a,b])
        assert.ok(scene.ceiling(p)>p.y+2.112,'low clearance at '+[a,b])
        p.y=top
      }
    }
  }
}

function barrier(from,to){
  const p=visitor(from),start=p.y
  const dx=to[0]-p.x,dz=to[1]-p.z
  const n=Math.ceil(Math.hypot(dx,dz)/.125)
  for(let i=0;i<n;i++){
    if(space.move(p,dx/n,dz/n,.34,1.78,.45,'pedestrian'))return
    p.y=space.ground(p.x,p.z,p.y+.47)
    assert.ok(Math.abs(p.y-start)<.22,'fall at '+[p.x,p.z])
  }
  assert.fail('unprotected edge at '+to)
}

function hall(...points){walk(points.map(([x,z])=>pit(x,z)))}

for(const side of [-1,1]){
  hall([182,side*16],[142,side*16],[142,0],[84,0],[84,side*32],[-91,side*32],[-91,0],[-108,0])
  for(const x of [-86,-22,8,59,82])barrier(pit(x,32*side),pit(x,27*side))
  barrier(pit(120,0),pit(120,15*side))
  barrier(pit(149,9*side),pit(149,0))
  barrier(pit(152,8*side),pit(149,8*side))
  barrier(pit(162,13*side),pit(162,10*side))
  hall([156,14*side],[147,14*side],[147,0],[110,0],[99,6*side],[93,6*side])
}
for(const z of [-23,-16,0,17,23])barrier(pit(86,z),pit(80,z))
for(const z of [-21,0,21])barrier(pit(-92,z),pit(-86,z))
for(const z of [-10,-5,0,5,10])hall([142,z],[94,z])
for(const p of [pit(89,0),pit(118,0),pit(17,-31)])assert.ok(scene.enclosed(visitor(p)))
for(const p of [pit(143,10),pit(-100,0),pit(-10,39)])assert.ok(!scene.enclosed(visitor(p)))
for(const p of [pit(131,3),pit(91,-26),pit(92,25)])assert.ok(scene.stairs(visitor(p)))
const east=visitor([30489.1382,-13748.6362])
assert.ok(!space.move(east,0,0,.36,1.79,.18))
assert.ok(east.y-data.land(...pit(47,0))>6.5)
assert.ok(east.y-space.height(...pit(40,31))>1.42)
assert.ok(data.ground(...pit(2,0))-east.y>16)

// The lake, its floating crossing and the imperial baths share a local
// axis 11½ degrees west of south. Follow the visitor route in both senses.
function lake(u,v){
  const c=Math.cos(.201),s=Math.sin(.201)
  return [24334+c*u-s*v,-11531+s*u+c*v]
}
function palace(...points){walk(points.map(([u,v])=>lake(u,v)))}
// The water stage ends in the lake. Follow either transverse arm, then
// use the matching side stair to reach the raised stone revetment.
palace([-4,-77],[-4,-32.3],[-4,18.81])
for(const u of [-6.17,-6,-2,-1.83])palace([u,-35],[u,-34.54],[u,-32.55],[u,-17.76],[u,7])
for(const u of [-6.26,-1.74]){
  const bank=lake(u,-29)
  assert.ok(space.height(...bank)<data.water(...bank),'water outside the stage')
}
for(const [side,onDeck] of [[-31,-23.79],[28,15.81]]){
  for(const z of [-18.65,17.8])palace([-4,z],[side,z],[side,33.49],[onDeck,33.49],
    [onDeck,31.04],[-4,31.04],[-4,35],[-4,48.8])
  barrier(lake(onDeck,31.48),lake(onDeck,29.51))
}
barrier(lake(-4,31.4),lake(-4,28))
assert.ok(space.height(...lake(-4,25))<data.water(...lake(-4,25))-.51)
palace([-31,17.8],[28,17.8])
palace([-31,17.8],[-31,18.85],[-36.96,18.85],[-36.96,27.28])
barrier(lake(-36.96,27.28),lake(-36.96,30))
barrier(lake(-31,22.23),lake(-29.2,22.23))
for(const x of [-13.29,5.29])barrier(lake(x,31.04),lake(x,33.21))
palace([-31,-34.12],[28,-34.12],[28,35.6],[22.64,35.6],[22.64,50.99],[31.41,50.99],[31.41,65.17])
palace([-31,-34.12],[-31,35.6],[-27.32,35.6],[-27.32,48.17])
palace([31.41,65.17],[49,65.17],[49,78.94])
palace([49,65.17],[75.5,65.17],[75.5,61.54])
palace([75.5,65.17],[75.5,70.18],[88.16,70.18])
palace([75.5,70.18],[75.5,84.13],[43.05,84.13],[43.05,95.32])
palace([59.28,84.13],[59.28,97.49])
palace([75.5,84.13],[79,84.13],[79,92.92],[94,92.92],[94,99.39],[115.3,99.39],[115.3,110.42])
palace([115.3,99.39],[151.4,99.39],[151.4,85.39],[144,85.39])
barrier(lake(121,96.33),lake(121,90))
assert.ok(data.water(...lake(125,90))>space.height(...lake(125,90))+.35)
for(const [u,v,a,b] of [[75.5,61.54,75.5,57.29],[88.16,70.18,94.49,70.18],
  [43.05,95.32,43.05,99.29],[59.28,97.49,59.28,102.51]]){
  const pos=lake(u,v)
  assert.ok(scene.enclosed(visitor(pos)),'missing bath roof at '+pos)
  barrier(pos,lake(a,b))
}
for(const [u,v] of [[-4,-32.34],[28,17],[-31,15],[49,78.94],[115.3,100]]){
  const p=visitor(lake(u,v))
  assert.ok(!scene.enclosed(p),'false enclosure at '+[u,v])
}
for(const [u,v] of [[-4,41],[31.4,59],[59,89]])assert.ok(scene.stairs(visitor(lake(u,v))))
assert.ok(space.height(...lake(-4,18))-data.water(...lake(1,9))>.28)
assert.ok(space.height(...lake(3,5))<data.water(...lake(3,5))-.51)

// Start in Huanyuan, cross the two gates, rest on the circular platform
// beneath Bingjian Pavilion, then climb to the west and east ridges.
const lower=[
  lake(151.94,99.39),lake(158.33,99.39),lake(158.33,86.41),lake(171.65,86.41),
  [24482,-11397.625],lake(179.86,111.5),[24494,-11367.25],[24498.125,-11352.375],
  [24521,-11337],[24544,-11316],[24566,-11289],[24596,-11275],[24620,-11253],
  [24640,-11245],[24665.75,-11229.875],[24683,-11210],[24659,-11182],[24634,-11169],
  [24607,-11156],[24576,-11141],[24605,-11124],[24636,-11111],[24674,-11091],
  [24691,-11074],[24664,-11059],[24630,-11044],[24597,-11031],[24569,-11018],
  [24545,-11004],[24513,-10984],[24532,-10960],[24516,-10936],[24494,-10914],
  [24496,-10891],[24493.48,-10862.91],[24510.26868,-10865.49471]
]
const upper=[
  [24579.45096,-10876.163],[24598,-10879],[24619,-10863],[24654,-10846],[24673,-10820],
  [24692,-10795],[24718,-10770],[24748,-10753],[24765,-10732],[24777,-10707],
  [24800,-10691],[24831,-10668],[24807,-10640],[24782,-10616],[24796,-10594],
  [24825,-10580],[24850,-10554],[24874,-10540],[24885,-10517],[24889,-10504]
]
const tower=[
  [-7,-10],[0,-10],[0,-4.01],[-3.27,-4.01],[-3.27,4.01],[-1.09,4.01],
  [-1.09,-4.01],[1.09,-4.01],[1.09,4.01],[3.94,4.01],[3.94,-3.92]
].map(([x,z])=>[24896+x,-10483+z])
walk([lake(115.3,99.39),...lower,...upper,...tower])
assert.ok(scene.stairs(visitor([24896,-10490.44])))
barrier([24898,-10491.727],[24900.95,-10491.727])
assert.ok(scene.enclosed(visitor(lower[14])))
assert.ok(!scene.enclosed(visitor(lower[13])))
assert.ok(space.height(...lower[14])>space.height(...lower[0])+100)
assert.ok(space.height(...lower.at(-1))>space.height(...lower[14])+173)
assert.ok(space.height(...upper.at(-1))>space.height(...lower.at(-1))+135)
assert.ok(space.height(...tower.at(-1))>space.height(...tower[0])+10)
for(const path of data.lintong.paths){
  for(const point of [path.from,path.to])assert.ok(Number.isFinite(path.height(...point)))
}

function rendered(level){
  const root=new Group(),u={}
  for(const id of data.lintong.tiles.keys())drawLintong(root,data,{id},level,u)
  root.updateMatrixWorld(true)
  const staticMeshes=[],sculptures=[],palaces=[]
  root.traverse(node=>{
    if(!node.isMesh)return
    const g=node.geometry
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius),'invalid streamed geometry')
    if(node.isInstancedMesh){
      // Match one distance level of each group when probing the floor.
      if(node.parent.children.at(-1)===node)sculptures.push(node)
    }else if(g.boundingSphere.center.x<27000)palaces.push(node)
    else staticMeshes.push(node)
  })
  const down=new Vector3(0,-1,0)
  const cast=(origin,direction,range,objects=staticMeshes)=>
    new Raycaster(origin,direction,0,range).intersectObjects(objects,false)[0]
  if(level>=1){
    // From the upper public rail, the brass stanchions and tilted labels
    // on the lower conservation walk must both be visible over the guard.
    const [x,z]=pit(83.977,0)
    const visitorAtRail=visitor([x,z])
    assert.ok(!space.move(visitorAtRail,0,0,.36,1.78,.208,'pedestrian'))
    const eye=new Vector3(x,visitorAtRail.y+1.63,z)
    for(const [u,v,h] of [[80.681,0,.261],[80.053,3.2,-.159],[80.053,-3.2,-.159]]){
      const [a,b]=pit(u,v)
      const line=new Vector3(a,487.45+h,b).sub(eye)
      const range=line.length()
      const hit=cast(eye,line.normalize(),range+.08)
      assert.ok(hit&&Math.abs(hit.distance-range)<.113,'blocked exhibit at '+[u,v,h,range,hit?.distance])
    }
    for(const [x,z] of [[85,0],[89,13],[91,-26.35],[88,24.55],[110,-6],[132,0],
      [137.91,7],[143,15],[31,31.7],[-12,-33],[-92,4],[-99,0]].map(p=>pit(...p))){
      const y=space.height(x,z)
      const hit=cast(new Vector3(x,y+.37,z),down,.68)
      assert.ok(hit&&Math.abs(hit.point.y-y)<.041,'floor at '+[x,z,y,hit?.point.y])
    }
    for(const [u,v] of [[-4,-32.3],[-4,12],[-26.32,33.49],[18.46,33.49],[-4,31.04],[11,-18.65],[-4,40.8],[-4,48.7],[13.2,17.8],[-36.96,20.12],[-36.96,27.28],[22,43.7],[49,78.94],
      [75.5,61.54],[88.16,70.18],[43.05,95.32],[59.28,97.49],[115.3,110.42],[151.4,89.1],[151.4,93.39]]){
      const [x,z]=lake(u,v),y=space.height(x,z)
      const hit=cast(new Vector3(x,y+.365,z),down,.73,palaces)
      assert.ok(hit&&Math.abs(hit.point.y-y)<.043,'palace floor at '+[u,v,y,hit?.point.y])
    }
    // A walker can step across the coping and each narrow drainage slot.
    // Shoe-width samples on both rims must still land on actual stone.
    for(const [u,v] of [[-4,-32.81],[-6,7],[-2,7],[-6.17,-30],[-1.83,-30],[-4.13,-34.54],[-3.87,-34.54],[-14,-20.4]]){
      const [x,z]=lake(u,v),y=space.height(x,z)
      const hit=cast(new Vector3(x,y+.28,z),down,.55,palaces)
      assert.ok(hit&&Math.abs(hit.point.y-y)<.018,'stage edge at '+[u,v,y,hit?.point.y])
    }
    const [dx,dz]=lake(-4,-34.54),dy=space.height(dx,dz)
    const recess=cast(new Vector3(dx,dy+.14,dz),down,.4,palaces)
    assert.ok(recess&&recess.point.y<dy-.046,'drain lies below paving')
    const [wx,wz]=lake(-28.71,22.23),bank=space.height(...lake(-31,22.23))
    const carving=cast(new Vector3(wx,bank+2.6,wz),down,2.3,palaces)
    assert.ok(carving&&carving.point.y>bank+1.12,'missing west bank carving')
    const probes=[lower[4],lower[14],lower[24],[24533,-10869],upper[11],tower[0],tower.at(-1)]
    for(const path of [lower,upper])for(let i=3;i<path.length;i+=4){
      const [x,z]=path[i-1],[u,v]=path[i]
      probes.push([x*.69+u*.31,z*.69+v*.31])
    }
    for(const [x,z] of probes){
      const y=space.height(x,z)
      const hit=cast(new Vector3(x,y+.29,z),down,.65,palaces)
      assert.ok(hit&&Math.abs(hit.point.y-y)<.055,'mountain deck at '+[x,z,y,hit?.point.y])
    }
    for(const [u,v] of [[75.5,57.29],[94.49,70.18],[43.05,99.29],[59.28,102.51]]){
      const [x,z]=lake(u,v),y=space.height(x,z)
      const hit=cast(new Vector3(x,y+.17,z),down,3.9,palaces)
      assert.ok(hit&&hit.distance>1.5,'buried spring at '+[u,v,y,hit?.point.y])
    }
    // Cross the full inner opening beside the hanging direction sign.
    for(const z of [-6,-2.5,2.5,6]){
      const [x,b]=pit(99,z)
      assert.ok(!cast(new Vector3(x,east.y+1.74,b),new Vector3(-.99942,0,-.03406),5),'inner lintel obstructs route')
    }
    const [sx,sz]=pit(97.187,0)
    const wayfinding=cast(new Vector3(sx,east.y+1.78,sz),new Vector3(0,1,0),1.82)
    assert.ok(wayfinding&&wayfinding.distance>.64,'suspended sign clearance')
    for(const z of [-10,-5,0,5,10]){
      const [x,b]=pit(132,z)
      assert.ok(!cast(new Vector3(x,east.y+1.64,b),new Vector3(-.99942,0,-.03406),39),'closed doorway')
    }
  }
  if(level===2){
    const eye=new Vector3(east.x,east.y+1.62,east.z)
    const axis=new Vector3(-.99942,0,-.03406)
    assert.ok(!cast(eye,axis,158),'blocked hall')
    const back=cast(eye.clone().add(new Vector3(0,0,13)),axis,200)
    assert.ok(back&&Math.abs(back.point.x-30307.1)<2,'missing west wall '+back?.point.x)
    assert.ok(data.trace(eye,axis,160)>157,'blocked sightline')
    for(const z of [-20,-13,-8,0,7,13,20]){
      const [x,b]=pit(4,z)
      const roof=cast(new Vector3(x,515,b),down,35)
      assert.ok(roof&&Math.abs(roof.point.y-data.ground(x,b))<.13,'roof at '+[x,b])
    }
    // First and last lanes of the central formation as well as the middle.
    for(const z of [-21.68,0,21.68]){
      let count=0
      for(let i=-6;i<=6;i++){
        const [x,b]=pit(76,z+i*.21)
        const hit=cast(new Vector3(x,483.77,b),axis,9,sculptures)
        if(hit&&hit.distance>0)count++
      }
      assert.ok(count>=7,'missing warrior ranks at '+z)
    }
  }
  const size=staticMeshes.reduce((n,m)=>n+m.geometry.index.count,0)
  root.traverse(m=>{
    if(m.isInstancedMesh)m.dispose()
    if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()
  })
  return size
}
const [far,near,full]=[-2,1,2].map(rendered)
assert.ok(far<near&&near<full)
console.log('Verified Lintong visitor routes, protected archaeology and streamed geometry.')
