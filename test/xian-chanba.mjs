import {checkLayout} from '../plugins/fishing/build.mjs'
import {Group,Raycaster,Vector3} from 'three'
import {drawChanba} from '../cities/xian/chanba/view.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {bahe} from './support/xian-bahe.mjs'
import {claimsChanba} from '../cities/xian/chanba/layout.js'

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey),space=scene.createSpace(map)
const {data}=scene
for(const f of data.buildings.filter(claimsChanba)){
  assert.ok(scene.reserved(f))
  assert.ok(!data.tile(f.x,f.z).buildings.includes(f))
}

for(const [u,v] of [[7540.25,-12606.75],[7572.625,-12737.875],[6718.75,-12551.5]]){
  const b=data.buildings.find(f=>f.pts[0]===u&&f.pts[1]===v)
  assert.ok(b&&!scene.reserved(b)&&data.tile(b.x,b.z).buildings.includes(b),'Neighbouring tower')
}

function walk(label,points,y){
  const [[x,z]]=points,p={x,z,y:y??space.height(x,z)}
  for(const [a,b] of points.slice(1)){
    for(let j=Math.ceil(Math.hypot(p.x-a,p.z-b)/.13);j>0;j--){
      const hit=space.move(p,(a-p.x)/j,(b-p.z)/j,.37,1.82,.34,'pedestrian')
      assert.ok(!hit,label+' blocked at '+JSON.stringify(p))
      const next=space.ground(p.x,p.z,p.y+.34)
      assert.ok(Math.abs(next-p.y)<.34,label+' drop at '+JSON.stringify(p))
      assert.ok(next>data.water(p.x,p.z),label+' wet feet')
      p.y=next
    }
    assert.ok(Math.hypot(p.x-a,p.z-b)<.001,label)
  }
  console.log(label,p.y.toFixed(2))
  return p
}

function blocked(x,z,y){
  assert.ok(data.push({x,z},y,.37,1.82,.34),'Missing barrier at '+[x,z,y])
}

const stadium=(u,v)=>[6908+u,-12983+v]
for(const sign of [-1,1]){
  const deck=walk('Side gate',[stadium(sign*238,0),stadium(sign*89,0)])
  assert.ok(Math.abs(deck.y-382.14)<.02)
  blocked(...stadium(sign*86.14,0),deck.y)
  walk('Back to the plaza',[stadium(sign*89,0),stadium(sign*238,0)],deck.y)
  walk('End gate',[stadium(0,sign*240),stadium(0,sign*119)])
  blocked(...stadium(sign*3.66,52.5),373.94)
}
walk('Medallion to east gate',[[7192,-12983],stadium(89,0)])
walk('Centre line',[stadium(-63,0),stadium(62,0)])
walk('Equipment tunnel',[stadium(145,124),stadium(104,92),stadium(69,73),stadium(49,60),stadium(0,0)])
blocked(...stadium(66,0),373.94)
blocked(...stadium(101,10),382.14)
assert.ok(data.buildings.some(f=>f.name==='西安奥体中心体育场'&&scene.reserved(f)))
assert.ok(data.buildings.some(f=>f.name==='陕西省体育场'&&!scene.reserved(f)))
walk('North ramp',[stadium(167,-253),stadium(167,-74),stadium(133,-74)])
walk('Under the north ramp',[stadium(142,-135),stadium(189,-135)])
walk('South ramp',[stadium(128,309),stadium(128,124),stadium(104,124)])

function cluster(x,z,r,level){
  const root=new Group(),u={}
  for(const sites of data.chanba.tiles.values()){
    if(!sites.some(a=>Math.hypot(a.x-x,a.z-z)<r))continue
    drawChanba(root,data,data.tile(sites[0].x,sites[0].z),level,u)
  }
  root.updateMatrixWorld()
  for(const mesh of root.children){
    const g=mesh.geometry
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius>0)
  }
  return root
}

function below(group,x,y,z){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0))
  return ray.intersectObject(group)[0]?.point.y
}

for(const level of [-2,-1,0,1,2]){
  const venue=cluster(6908,-12983,220,level)
  const sky=below(venue,6908.3,490,-12982)
  assert.ok(Math.abs(sky-373.94)<.02,'Open field at level '+level)
  const east=below(venue,7013,490,-12972)
  const south=below(venue,6922,490,-12862)
  assert.ok(east>429&&east<433&&south>418&&east-south>7,'Saddle profile at level '+level)
  const gate=below(venue,7014,385,-12983)
  assert.ok(Math.abs(gate-382.14)<.02,'Passage floor at level '+level)
  for(const child of venue.children)child.geometry.dispose()
}

const court=space.map.courts.all.find(q=>q.osm===7194)
assert.ok(court&&court.kind==='basketball'&&!court.half)
assert.equal(court.width,15)
assert.equal(court.length,28)
assert.equal(court.hoops.length,2)
assert.ok(Math.abs(court.y-375.047)<.002)
function gymPoint(u,v){
  const p=court.point(u,v)
  return [p.x,p.z]
}
for(const sign of [-1,1]){
  walk('Side portal',[gymPoint(sign*121,0),gymPoint(0,0)])
  walk('End portal',[gymPoint(0,sign*121),gymPoint(0,sign*20),gymPoint(3,sign*17),gymPoint(3,0)])
  blocked(...gymPoint(28,sign*8),court.y)
  walk('Baseline',[gymPoint(-7.5,sign*14),gymPoint(-1,sign*14),gymPoint(-1,sign*13),gymPoint(1,sign*13),gymPoint(1,sign*14),gymPoint(7.5,sign*14)])
  walk('Sideline',[gymPoint(sign*7.5,-14),gymPoint(sign*7.5,14)])
  const {pole,rim}=court.hoops.find(h=>h.side===sign)
  assert.ok(Math.abs(rim.y-378.097)<.002)
  assert.ok(space.move({x:pole.x-.42,z:pole.z,y:court.y},.2,0,.37,1.82,.34,'pedestrian'))
}
assert.ok(data.chanba.indoors(court.spawn))


const poolPoint=(u,v=0)=>[
  7408.344+u*Math.cos(.133)-v*Math.sin(.133),
  -13095.094+v*Math.cos(.133)+u*Math.sin(.133)
]
walk('Aquatics entrance',[poolPoint(-98),poolPoint(-36.1)])
walk('Poolside',[poolPoint(-46),poolPoint(-46,17),poolPoint(52,17)])
walk('Diving tower',[poolPoint(98),poolPoint(42.1)])
blocked(...poolPoint(-36.5,1.25),373.465)
blocked(...poolPoint(-31,13.2),373.465)
for(const [u,v,depth] of [[-36,14,2.5],[20,45,5.5]]){
  for(const sign of [-1,1]){
    const start=sign<0?v:u
    const [a,b]=poolPoint(start-sign*.5),p={x:a,z:b,y:373.465}
    for(let i=0;i<=(v-u)*10+10;i++){
      const off=.1*i-.5,[x,z]=poolPoint(start+sign*off)
      assert.ok(!space.move(p,x-p.x,z-p.z,.34,1.77,.45,'pedestrian'),'Clear swim lane')
      const wet=off>.001&&off<v-u-.001
      if(Math.abs(off)<.001||Math.abs(off-v+u)<.001)continue
      const water=space.map.water(x,z),floor=space.ground(x,z,p.y+.46)
      assert.equal(wet,!space.map.enclosed(p)&&floor<water-.32)
      assert.ok(Math.abs(floor-(wet?373.422-depth:373.465))<.002)
      p.y=Math.max(floor,water)
    }
  }
}
const serviceBuildings=[
  [7255.43,-13062.42,5.4],[7347,-12893.8,4.54],[7406.17,-12666.37,14.9]
]
for(const [x,z] of serviceBuildings)blocked(x,z,data.land(x,z)+.17)
walk('Annex entrance',[[7451,-12663],[7446,-12664],[7443.41,-12664.45]])
for(const level of [-2,0,2]){
  const halls=cluster(7326,-12914,270,level)
  for(const [u,v,height] of serviceBuildings){
    const roof=below(halls,u,475,v)-data.grade(u,v)-.135
    assert.ok(Math.abs(roof-height)<.21,'Service roof at '+[u,v,level,roof])
  }
  const gymRoof=below(halls,7288,480,-12738)
  assert.ok(gymRoof>413&&gymRoof<415)
  const [x,z]=poolPoint(-11,1.2)
  assert.ok(Math.abs(below(halls,x,475,z)-403.45)<.12)
  if(level>=0){
    const doorY=data.grade(7405,-12667)+.135
    const eyeAtDrive=new Vector3(7462,doorY+1.73,-12661.85)
    const approach=Math.atan2(-66.75,8.75),c=Math.cos(approach),s=Math.sin(approach)
    for(const [v,h] of [[.5,2.7],[4.162,4.61],[4.162,5.07]]){
      for(const u of [-1.92,-.74,.74,1.92]){
        const q=new Vector3(7442.125+u*c-v*s,doorY+h,-12664.375+u*s+v*c)
        const ray=new Raycaster(eyeAtDrive,q.clone().sub(eyeAtDrive).normalize())
        const wall=ray.intersectObject(halls)[0]
        assert.ok(wall&&wall.point.distanceTo(q)<.02,'Annex door or sign blocked at '+[u,h])
      }
    }
    assert.ok(Math.abs(below(halls,x,380,z)-373.422)<.003)
    const [a,b]=poolPoint(43.5)
    assert.ok(Math.abs(below(halls,a,389,b)-383.422)<.03)
    const [cx,cz]=poolPoint(7.14)
    const eye=new Vector3(cx,375.23,cz)
    for(const side of [-1,1])for(const offset of [-10.5,0,10.5])for(const h of [12.76,18.64]){
      const [tx,tz]=poolPoint(78,21*side+offset)
      const target=new Vector3(tx,373.32+h,tz)
      const ray=new Raycaster(eye,target.clone().sub(eye).normalize())
      const first=ray.intersectObject(halls)[0]
      assert.ok(first&&first.point.distanceTo(target)<.02,'Screen blocked at level '+level)
    }
    const [u,v]=gymPoint(7,2)
    assert.ok(Math.abs(below(halls,u,382,v)-375.022)<.003)
    for(const [start,end,y] of [[gymPoint(-104,0),gymPoint(0,0),376.7],[poolPoint(-99),poolPoint(27),375.1]]){
      const origin=new Vector3(start[0],y,start[1])
      const d=new Vector3(end[0],y,end[1]).sub(origin)
      const ray=new Raycaster(origin,d.clone().normalize(),0,d.length())
      const wall=ray.intersectObject(halls)[0]
      assert.ok(!wall,'Occlusion inside the entrance at '+wall?.point.toArray())
    }
  }
  for(const child of halls.children)child.geometry.dispose()
}

function towerPoint(u,v){
  return [10315.375+u*Math.cos(.668)-v*Math.sin(.668),-6917.09375+v*Math.cos(.668)+u*Math.sin(.668)]
}
const landing=400.67
for(const sign of [-1,1]){
  walk('Lantern steps',[towerPoint(sign*8,-52),towerPoint(sign*8,-21)])
  walk('Podium side',[towerPoint(sign*52,0),towerPoint(sign*22,0)])
}
walk('Lift approach',[[8,-66],[8,-52],[8,-21],[0,-21],[0,-6.93]].map(a=>towerPoint(...a)))
blocked(...towerPoint(0,-5.32),landing)
const first=towerPoint(-6.1,-1.3)
walk('Stair approach',[towerPoint(0,-6.93),towerPoint(-6.1,-6.93),first],landing)
for(let i=0;i<6;i++){
  const y=landing+i*11.26
  const points=[first,towerPoint(6.1,-1.3),towerPoint(6.1,1.3),towerPoint(-6.1,1.3),first]
  const top=walk('Chang’an Tower ascent '+(i+1),points,y)
  assert.ok(Math.abs(top.y-y-11.26)<.001)
  const bottom=walk('Chang’an Tower descent '+(i+1),points.toReversed(),top.y)
  assert.ok(Math.abs(bottom.y-y)<.001)
}
const lookout=landing+6*11.26
walk('Observation deck',[[0,-6.93],[0,-11.14],[-11.14,-11.14],[-11.14,11.14],[11.14,11.14],[11.14,-11.14],[0,-11.14]].map(a=>towerPoint(...a)),lookout)
blocked(...towerPoint(0,-12.1),lookout)
walk('Top landing to lift',[first,towerPoint(-6.1,-6.93),towerPoint(0,-6.93)],lookout)
for(const level of [-2,0,2]){
  const tower=cluster(10315,-6917,40,level)
  const [x,z]=towerPoint(.01,.002)
  assert.ok(Math.abs(below(tower,x,520,z)-493.45)<.3)
  if(level>=0){
    for(const i of [0,1,6]){
      const y=landing+i*11.26,[u,v]=towerPoint(.1,-6.93)
      assert.ok(Math.abs(below(tower,u,y+3,v)-y)<.006)
      const ray=new Raycaster(new Vector3(u,y+1.64,v),new Vector3(Math.sin(.668),0,-Math.cos(.668)),0,20)
      assert.ok(!ray.intersectObject(tower)[0],'Clear view from lift to balcony at '+i)
    }
  }
  for(const mesh of tower.children)mesh.geometry.dispose()
}

const gardenPoint=(u,v)=>[10516.078+u,-6821.738+v]
walk('Conservatory circuit',[
  [-24,-52],[-24,-47],[-19.5,-21.5],[-17,3.5],[-23.5,31.5],[-9,49.5],
  [17,31.5],[30,18],[34,0],[24.5,-27],[22.5,-43],[6,-58.5],[0,-62]
].map(a=>gardenPoint(...a)))
blocked(...gardenPoint(-29,-34),391.555)

const pavilionPoint=(u,v)=>[
  10537.701+u*Math.cos(.914)+v*Math.sin(.914),
  -7176.436-u*Math.sin(.914)+v*Math.cos(.914)
]
walk('Creative pavilion overlook',[pavilionPoint(47,0),pavilionPoint(-52,0)])
blocked(...pavilionPoint(-52.9,0),390.185)
for(const f of ['长安塔','西安奥体中心游泳跳水馆','创意馆','自然馆']){
  assert.ok(data.buildings.some(b=>b.name.startsWith(f)&&scene.reserved(b)),f)
}

walk('Academy east to west arcade',[[5528,-13101],[5344,-13101]])
walk('Academy reading court',[
  [5430,-13274],[5430,-13254],[5446,-13243],[5434,-13207],[5425,-13171],[5418,-13096],[5417,-13027],[5413,-12935]
])
walk('Cloud gallery crossing',[[6291,-13723],[6508,-13723]])
walk('Concert hall forecourt',[[6299,-12430],[6357,-12430],[6382,-12432]])
blocked(5499,-13118,371.45)
blocked(6357,-13681,370.75)
blocked(6323,-12440.2,373.29)

for(const name of ['长安书院','长安云','长安乐']){
  assert.ok(data.buildings.some(f=>f.name.startsWith(name)&&scene.reserved(f)))
}
for(const level of [-2,0,2]){
  const library=cluster(5431,-13107,35,level)
  const h=below(library,5419,490,-13101)
  const top=below(library,5523,490,-13243)
  assert.ok(h>397&&h<401&&top>h+8,'Curled roof at level '+level)
  const cloud=cluster(6419,-13690,35,level)
  assert.ok(below(cloud,6377,490,-13723)>416,'Skybridge at level '+level)
  assert.ok(below(cloud,6377,402,-13723)<371,'Clear below the bridge at level '+level)
  const opera=cluster(6397,-12443,35,level)
  assert.ok(below(opera,6337,490,-12355)>400,'Concert shell at level '+level)
  for(const root of [library,cloud,opera])for(const mesh of root.children)mesh.geometry.dispose()
}

bahe(data,cluster,below)

const bridge=(u,v)=>[
  5905+u*Math.cos(.204)-v*Math.sin(.204),
  -12014.69+u*Math.sin(.204)+v*Math.cos(.204)
]
for(const supports of data.supports.values())for(const p of supports){
  const x=p.x-5905,z=p.z+12014.69
  const along=x*Math.cos(.204)+z*Math.sin(.204)
  const across=z*Math.cos(.204)-x*Math.sin(.204)
  assert.ok(along<=-276||along>=310||Math.abs(across)>=28,'Road pier intrudes into the suspension span')
}
for(const side of [-1,1]){
  walk('Bridge path',[bridge(-270,side<0?-21.4:21.1),bridge(281,side<0?-20.5:21.18)])
  walk('Outer bridge path',[bridge(-270,side*24.34),bridge(278,side*24.42)])
  walk('Road lane',[bridge(-298,side*9.72),bridge(298,side*9.72)])
  for(const t of [-182,182])blocked(...bridge(t,side*17.69),376.64)
}
for(const level of [-2,0,2]){
  const span=cluster(5905,-12015,20,level)
  for(const sign of [-1,1]){
    const x=5905+sign*182*Math.cos(.204),z=-12014.69+sign*182*Math.sin(.204)
    const cap=below(span,x,521,z)
    assert.ok(cap>485&&cap<488,'Twin towers at level '+level)
    for(const lane of [-9.7,9.7]){
      const [u,v]=bridge(182*sign,lane)
      assert.ok(below(span,u,389,v)<377,'Open traffic lane under the pylon')
    }
  }
  for(const mesh of span.children)mesh.geometry.dispose()
}

const piers=[
  ['ba-bank',[[5711,-12652],[5738,-12652]],[5739,-12652],1.571],
  ['library',[[5581,-13112],[5603,-13112],[5617,-13108],[5631,-13108]],[5632,-13108],1.571],
  ['aoti',[[6202,-12962],[6169,-12962],[6157,-12970],[6130,-12970]],[6129,-12970],-1.571],
  ['cloud',[[5695,-13727],[5714,-13727],[5738,-13727]],[5739,-13727],1.571],
  ['bridge',[[5695,-12243],[5721,-12243],[5733,-12237],[5748,-12237]],[5749,-12237],1.571]
]
const sites=[]
for(const [id,points,rail,yaw] of piers){
  const p=walk(id+' pier',points)
  blocked(...rail,p.y)
  walk(id+' pier return',points.toReversed(),p.y)
  sites.push({id,name:id,x:p.x,z:p.z,yaw})
}
checkLayout({space,sites})

walk('Wetland southern boardwalk',[
  [5312,-17433],[5337,-17433],[5376,-17458],[5408,-17458],[5437,-17440],
  [5472,-17440],[5509,-17465],[5542,-17465],[5587,-17441],[5627,-17441],[5659,-17455]
])
walk('Wetland northern boardwalk',[
  [5336,-17767],[5350,-17764],[5389,-17764],[5417,-17739],[5443,-17705],
  [5484,-17705],[5529,-17736],[5576,-17736],[5617,-17771],[5659,-17771],[5701,-17765],[5728,-17748]
])
walk('Wetland western boardwalk',[
  [5336,-17767],[5330,-17763],[5303,-17746],[5291,-17679],[5298,-17603],[5303,-17546],[5318,-17476],[5308,-17439],[5308,-17433],[5312,-17433]
])
const landings=[
  [5324,-17371.4],[5340,-17371.4],[5354.6,-17371.4],[5354.6,-17368.6],[5345.4,-17368.6],[5345.4,-17371.4],
  [5354.6,-17371.4],[5354.6,-17368.6],[5345.4,-17368.6],[5345.4,-17373],[5357,-17373]
]
const hide=walk('Bird hide',landings)
assert.ok(hide.y>data.grade(5350,-17370)+11.8)
blocked(5358.55,-17373,hide.y)
walk('Bird hide descent',landings.toReversed(),hide.y)
for(const level of [-2,0,2]){
  const boardwalk=cluster(5613,-13111,42,level)
  const floor=space.ground(5628,-13108)
  assert.ok(Math.abs(below(boardwalk,5628,422,-13108)-floor)<.031)
  assert.ok(data.water(5628,-13108)<floor-.66)
  for(const mesh of boardwalk.children)mesh.geometry.dispose()
}

const trails=[...data.chanba.tiles.values()].flat().filter(p=>
  p.kind==='trail'&&p.finish!=='lawn'&&p.z< -12050)
const station=data.metro.stops.get('1414').find(g=>g.ref==='A1')
const walkIn=trails.find(p=>Math.hypot(p.points[0].x-station.x,p.points[0].z-station.z)<.32)
const arrival=walk('Olympic Sports Centre A1 to south stand',[
  [station.x,station.z],...walkIn.points.map(p=>[p.x,p.z]),stadium(0,119)
],station.y)
assert.ok(Math.abs(arrival.y-382.14)<.02)
walk('Aoti Avenue to medallion',[[7752,-12930],[7710,-12912],[7633,-12892],[7548,-12901],[7205,-12942]])

// Cross every join between the separately streamed banks in both directions.
const greenway=trails.filter(s=>s.finish==='greenway').sort((a,b)=>a.points[0].z-b.points[0].z)
const stations=greenway.flatMap((s,i)=>s.points.slice(i?1:0))
assert.ok(stations[0].z===-14000&&stations.at(-1).z===-12006)
for(const [name,offset] of [['Ba River south',2.39],['Ba River north',-3.22]]){
  const points=stations.map(p=>[p.x+offset*p.dx,p.z+offset*p.dz])
  if(offset<0)points.reverse()
  walk(name,points,greenway[0].height(...points[0]))
}

// A path can meet a lamp, tree trunk, barrier or bridge support far from
// any of the tested arrivals. Sample the centre and both greenway lanes.
for(const trail of trails){
  const offsets=trail.finish==='greenway'?[-3.22,-1.11,0,1.31,3.19]:[0]
  for(let i=1;i<trail.points.length;i++){
    const a=trail.points[i-1],b=trail.points[i]
    const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.32)
    for(const v of offsets)for(let j=0;j<n;j++){
      const t=j/n
      const x=(a.x+v*a.dx)*(1-t)+(b.x+v*b.dx)*t
      const z=(a.z+v*a.dz)*(1-t)+(b.z+v*b.dz)*t
      if(data.push({x,z},trail.height(x,z),.37,1.82,.34))assert.fail('Path blocked at '+[x,z])
    }
  }
}
