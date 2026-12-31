import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Survey} from '../src/engine/survey/data.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {Space} from '../src/engine/space.js'
import {lampRow} from '../cities/xian/streets/lamp-rows.js'
import {clearOfRoads,freeOfWalls} from '../cities/xian/streets/verge.js'
import {claimsHeritage,face,installHeritage,position} from '../cities/xian/heritage/layout.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
const original=data.buildings.filter(claimsHeritage)
assert.equal(original.filter(f=>f.flags&2).length,15)
for(const name of ['西安钟楼','西安鼓楼','大雁塔','小雁塔','大雄宝殿','白衣阁']){
 assert.equal(original.filter(f=>f.name===name).length,1,name)
}
for(const name of ['钟楼饭店','大雁塔商厦','Drum Tower Tickets']){
 assert.ok(data.buildings.some(f=>f.name===name&&!claimsHeritage(f)),name)
}
// The ramparts layer replaces the single polygon enclosing the old town.
for(const [id,walls] of data.walls)data.walls.set(id,walls.filter(f=>!claimsHeritage(f)&&f.name!=='西安城墙'))
const base=data.surface.bind(data),layer=installHeritage(data)
data.surface=(x,z,maxY=Infinity)=>layer.surface(x,z,maxY,base(x,z,maxY))
const space=new Space(surveySurface({},data))

// Four service paths enclose the inner courtyards of Ci'en. Their
// survey widths should not trigger the municipal lighting system.
const courts=new Set()
for(const ways of data.lines.values())for(const f of ways){
 if(f.type===18&&[1479.375,1544.25].includes(f.pts[0])&&[4531.625,4747.875].includes(f.pts[1]))courts.add(f)
}
assert.equal(courts.size,4)
for(const f of courts)assert.ok(!lampRow(f,f.pts[0],f.pts[1]),'Street lights across the temple')
const library=data.heritage.find(s=>s.depository)
assert.ok(library)
const pines=layer.trees.filter(p=>p.kind==='tabuliformis'&&Math.abs(p.x-library.x)<library.w&&p.z>library.z+library.d)
assert.ok(pines.some(t=>t.x<library.x)&&pines.some(t=>t.x>library.x),'Missing trees flanking the depository')
for(const {x,z} of layer.trees){
 assert.ok(freeOfWalls(data,x,z,.8)&&clearOfRoads(data,x,z,.55),'Temple tree in a doorway or lane')
}

function walk(label,points,rise){
 const [[x,z]]=points
 const y=data.land(x,z)
 const p={x,z,y:data.surface(x,z,y+.45)}
 for(const [tx,tz] of points.slice(1)){
  const n=Math.ceil(Math.hypot(tx-p.x,tz-p.z)/.16)
  for(let i=n;i>0;i--){
   const blocked=space.move(p,(tx-p.x)/i,(tz-p.z)/i,.34,1.77,.45,'pedestrian')
   assert.ok(!blocked,label+' blocked at '+JSON.stringify(p))
   const next=space.ground(p.x,p.z,p.y+.45)
   assert.ok(Math.abs(next-p.y)<.45,label+' lost footing at '+JSON.stringify(p))
   p.y=next
  }
 }
 assert.ok(Math.abs(p.y-y-rise)<.13,label+' arrived at '+p.y)
}

walk('钟楼 north to south',[[-61,-30],[-61,22]],0)
walk('钟楼 west to east',[[-82,-1],[-39,-1]],0)
walk('鼓楼 tunnel',[[-384,-106],[-384,-64]],0)
walk('钟楼 stairs',[[-61,-23],[-75.8,-23],[-75.8,-20],[-61,-20],[-61,-15]],8.6)
walk('鼓楼 stairs',[[-353.5,-85],[-353.5,-98],[-356.7,-98],[-356.8,-85],[-361,-85]],7.7)
const towers=data.heritage.filter(s=>s.arch)
for(const site of towers){
 const bell=site.id==='bell'
 const access=bell?[[-61,-23],[-75.8,-23],[-75.8,-20],[-61,-20],[-61,-15]]:
  [[-353.5,-85],[-353.5,-98],[-356.7,-98],[-356.8,-85],[-361,-85]]
 const point=(x,z)=>position(site.base,x,z)
 const [u,v]=bell?[4.62,4.62]:[-11.62,4.42]
 const winding=[[-3.89,-2.05],[2.05,-2.05],[2.05,2.05],[-2.05,2.05],[-2.05,-4.12]].map(([x,z])=>point(u+x,v+z))
 const start=bell?[point(0,0)]:[point(19.55,5.02),point(20,9.94),point(0,9.12),point(0,-2.81),point(-14.16,-2.81),point(-14.16,2.37)]
 const stairs=access.concat(start,winding)
 const a=site.colX-1.56,b=site.colZ-1.56
 const ring=[[u-2.05,0],[0,0],[0,-b],[a,-b],[a,b],[-a,b],[-a,-b],[0,-b],[0,0]].map(([x,z])=>point(x,z))
 walk(site.id+' upper gallery',[...stairs,...ring],site.deck+9.01)
 walk(site.id+' return to the avenue',[...stairs,...ring,...ring.slice().reverse(),...stairs.slice().reverse()],0)
}
walk('大雁塔 south steps',[[1513,4601],[1513,4587]],4.2)
walk('小雁塔 north steps',[[-520.4,2223],[-520.4,2233]],3.2)
walk('大慈恩寺 gate',[[1512.7,4765],[1512.7,4752]],0)
assert.ok(data.inside(-67,-7))
assert.ok(data.inside(-384+6,-85))
assert.ok(data.inside(1512.7,4570.7))
assert.ok(data.inside(-520.45,2240.6))
for(const [x,z,height] of [[-60.625,-1.3125,36],[-384.375,-84.5,34],[1512.6875,4570.65625,64.517],[-520.4375,2240.625,43.94]]){
 assert.ok(Math.abs(data.ground(x,z)-data.land(x,z)-height)<.01)
}
console.log('Xi\'an heritage: survey claims, open arches, stairs, landings, walls, roof heights')

const {Box3,Group,Raycaster,Vector3,PerspectiveCamera,OrthographicCamera}=await import('three')
const {drawHeritage}=await import('../cities/xian/heritage/view.js')
const {hangers}=await import('../cities/xian/heritage/festival.js')
const {lightKind,paint,tablet}=await import('../cities/xian/heritage/finishes.js')
const {Masonry}=await import('../cities/xian/heritage/mesh.js')
const {carve,curl}=await import('../cities/xian/render/carve.js')

// Compare two finishes on the same bent shaft and tapered capital.
// The clay has its own 0–1 motif on every face. Gilt can share vertices
// if triangle order, normals and the texture gradients survive at the seam.
{
 const make=layer=>{
  const b=new Masonry(2),p=paint(0xaf7035,.72,layer)
  const g=b.facade({x:127,y:431,z:4621,angle:.531})
  g.box(0,0,0,.42,.23,.42,p)
  curl(g,[[0,.23,0,.13],[.03,.611,.04,.1],[.01,.893,0,.104]],p,8)
  carve(g,[[.893,.01,0,.103,.101],[1.016,0,0,.153,.145],[1.12,0,0,0,0]],p,9)
  g.box(0,1.214,0,.271,.074,.264,p)
  return b.mesh().geometry
 }
 const gilt=make(0),clay=make(4)
 assert.ok(gilt.attributes.position.count<clay.attributes.position.count*.72)
 assert.equal(gilt.index.count,clay.index.count)
 for(let j=0;j<gilt.index.count;j++){
  const k=j-j%3
  const read=g=>{
   const {position,normal,uv}=g.attributes,i=g.index.getX(j),a=g.index.getX(k)
   return [position.getX(i),position.getY(i),position.getZ(i),
    normal.getX(i),normal.getY(i),normal.getZ(i),
    uv.getX(i)-uv.getX(a),uv.getY(i)-uv.getY(a)]
  }
  assert.deepEqual(read(gilt),read(clay))
 }
}
for(const level of [2,1]){
 const {x,y,z,b,sign}=library
 const root=new Group()
 drawHeritage(root,data,data.tile(x,z),level,{})
 const eye=new Vector3(x+.16,y+1.65,z+22)
 const toward=new Vector3(x+.1,y+5.6,z+b).sub(eye).normalize()
 const [plaque]=new Raycaster(eye,toward,0,20).intersectObject(root)
 assert.ok(plaque,'Missing south face of the depository')
 const panel=plaque.object.geometry.attributes.inlay.getX(plaque.face.a)
 assert.equal(panel,tablet(sign).layer,'The lower roof should not cover the depository inscription')
}

for(const [x,z,h] of [[-60.625,-1.3125,36],[-384.375,-84.5,34]]){
 for(const level of [2,1,0,-1,-2]){
  const tile=data.tile(x,z)
  const root=new Group()
  const raster={value:328}
  const month={value:9}
  const visitor={value:new Vector3(x,data.land(x,z),z+80)}
  drawHeritage(root,data,tile,level,{xaRaster:raster,xaMonth:month,xaVisitor:visitor})
  const leaves=root.getObjectByName('Bell Tower gallery doors')
  assert.equal(!!leaves,h===36&&level>=0)
  const surfaces=()=>{
   const active=[]
   root.traverseVisible(o=>{if(o.isMesh)active.push(o)})
   return active
  }
  if(level===2){
   const camera=new PerspectiveCamera(59,16/9,.094,22000)
   function inspect(eye){
    eye.updateMatrixWorld()
    root.traverse(o=>{if(o.isLOD)o.update(eye)})
    const active=surfaces().filter(o=>o!==leaves)
    assert.equal(active.length,1,'Each tower shows just one shell')
    return active[0].geometry.index.count
   }
   camera.position.set(x,data.land(x,z)+1.5,z+80)
   const distant=inspect(camera)
   raster.value=1080
   const close=inspect(camera)
   assert.ok(close>2*distant,'The HD view should resolve the wooden joints')
   assert.equal(inspect(new OrthographicCamera()),distant,'Keep district shadows simple')
   assert.equal(inspect(camera),close)
   raster.value=328
   assert.equal(inspect(camera),distant)
   camera.fov=18
   camera.updateProjectionMatrix()
   assert.equal(inspect(camera),close,'A long lens needs the carved detail')
   camera.fov=59
   camera.updateProjectionMatrix()
   camera.position.z=z+28
   assert.equal(inspect(camera),close,'Do not simplify an entrance at walking distance')
  }
  const visible=surfaces()
  if(h===36&&level===2){
   const stories=new Set()
   for(const {geometry} of visible){
    const {inlay,uv}=geometry.attributes
    for(let i=0;i<inlay.count;i+=4){
     if((inlay.getW(i)&127)!==lightKind.carving)continue
     const left=uv.getX(i)>.5?1:0,lower=uv.getY(i)<-.5?2:0
     stories.add(4*inlay.getX(i)+left+lower)
    }
   }
   assert.equal(stories.size,64,'Inner doors and fixed side panels must not share reliefs')
  }
  const eye=new PerspectiveCamera()
  eye.position.set(x,data.land(x,z)+2,z+25)
  eye.updateMatrixWorld()
  for(const [m,add] of [[10,2],[2,1],[9,0]]){
   month.value=m
   root.traverse(o=>{if(o.isLOD)o.update(eye)})
   const extra=h===36&&level>=1?add:0
   assert.equal(surfaces().length,visible.length+extra,'Seasonal decoration by tower and month')
   assert.ok(visible.every(shell=>surfaces().includes(shell)),'Keep the tower when decorations switch')
  }
  const box=new Box3().setFromObject(root)
  const ground=data.land(x,z)
  assert.ok(Math.abs(box.max.y-ground-h)<.02,'Tower height drift on LOD '+level)
  const trace=(u,v)=>new Raycaster(new Vector3(u,ground+1.66,v),new Vector3(0,0,-1),0,54).intersectObjects(visible,false)
  assert.equal(trace(x,z+25).length,0,'A rendered surface seals the arch')
  assert.ok(trace(x+7,z+25).length>0,'No masonry by the arch')
  const site=towers.find(s=>s.x===x),{deck,base}=site
  if(level>=0){
   const probe=(a,b,y,dx,dy,dz,length)=>{
    const [px,pz]=position(base,a,b)
    const axis=new Vector3(base.c*dx-base.s*dz,dy,base.c*dz+base.s*dx)
    return new Raycaster(new Vector3(px,site.y+y,pz),axis,0,length).intersectObjects(visible,false)
   }
   if(level>=1&&h===36){
    // From the street and the air all three exposed strips should
    // follow the fitted section. Allow for the raised tile rolls.
    for(const [z,height] of [[12.9,13.83],[11.65,20.84],[11.08,24.12]]){
     const [tile]=probe(.016,z,37,0,-1,0,27)
     assert.ok(tile&&Math.abs(tile.point.y-site.y-height)<.147,'Exposed roof at '+z)
    }
    // Look along the painted fascias directly in front of the brackets.
    for(const x of [-8.54,-.776,.776,8.54]){
     const [band]=probe(x,12,17.436,0,0,-1,3)
     assert.ok(band&&Math.abs(band.distance-2.327)<.008,'Balcony face interrupted at '+x)
    }
    for(const {height,z,r,drop,reach} of hangers){
     if(reach){
      for(const u of [0,3.12,6.22]){
       assert.ok(probe(u,z,deck+height+drop,0,0,-1,reach).length,'Hanger misses beam')
      }
     }else{
      const [point]=probe(z-.01,z,deck+height,0,1,0,drop)
      assert.ok(point&&point.distance>r,'Corner lantern misses the hip')
      assert.ok(drop-point.distance<.18,'Suspension rod runs through the tiles')
     }
    }
   }
   if(level===2&&h===36){
    const bellAt=y=>probe(-17,-14.1,deck+y,1,0,0,4)
    assert.equal(bellAt(.46).length,0,'Suspended bell should leave the gallery floor open')
    const [waist]=bellAt(1.3)
    assert.ok(waist&&Math.abs(waist.distance-2.125)<.008,'Missing west skirt of the bell')
    for(const u of [-15.41,-12.79]){
     const [post]=probe(-17,u,deck+1.6,1,0,0,4)
     assert.ok(post&&Math.abs(post.distance-2.18)<.018,'West trestle missing at '+u)
    }
    for(let mark=0;mark<=46;mark++){
     const u=(mark/23-1)*17.57,v=17.57
     const [px,pz]=position(base,u,v)
     const [hit]=probe(u,v,deck+1.4,0,-1,0,1.5)
     const at=site.y+deck+(mark%2?.677:1.146)
     assert.ok(hit&&Math.abs(hit.point.y-at)<.008,'South rail or coping missing at mark '+mark)
     assert.ok(Math.abs(data.ground(px,pz)-at)<.01,'Gallery railing and collision heights differ at '+mark)
    }
   }
   for(const y of [deck+1.6,deck+10.61]){
    if(leaves){
     const a=leaves.geometry.attributes.position
     const closed=a.array.slice()
     const facingDoor=u=>probe(u,5,y,0,0,1,3.7).some(hit=>hit.object===leaves)
     assert.ok(facingDoor(.31)&&facingDoor(-.31),'Both shutters close behind the departing visitor')
     for(const v of [5.81,6.6,7.91,8.7,9.1]){
      const [px,pz]=position(base,0,v)
      visitor.value.set(px,site.y+y-1.6,pz)
      leaves.parent.update(eye)
      for(const u of [-1.08,-.62,.43,1.08])assert.ok(!facingDoor(u),'Door swung into passage')
     }
     visitor.value.set(x,data.land(x,z),z+80)
     leaves.parent.update(eye)
     assert.deepEqual(a.array,closed,'Repeat visits should not displace the hinges')
    }
    assert.equal(probe(0,0,y,0,0,1,8.91).length,0,'south door '+level)
    assert.equal(probe(0,0,y,0,0,-1,8.91).length,0,'north door '+level)
    if(h===36)assert.equal(probe(0,0,y,1,0,0,9.13).length,0,'east door '+level)
    assert.ok(probe(.23,.29,y,0,1,0,10).length,'missing ceiling')
   }
   if(level>=1){
    for(const run of site.rooms.runs){
     for(let i=0;i<run.count;i++){
      const u=run.core*((i+.5)*2/run.count-1)
      const [a,b]=run.point(u)
      const step=run.height(u)
      const hits=probe(a,b,step+1.57,0,-1,0,1.65)
      assert.ok(hits.length&&Math.abs(hits[0].distance-1.57)<.017,'Missing timber tread at '+[level,a,b,step])
      assert.equal(probe(a,b,step+.093,0,1,0,1.92).length,0,'headroom at '+[level,a,b,step])
      const [wx,wz]=position(base,a,b)
      assert.ok(Math.abs(space.ground(wx,wz,site.y+step+.13)-site.y-step)<.001)
      assert.ok(layer.stairs({x:wx,z:wz,y:site.y+step}))
      assert.ok(layer.enclosed({x:wx,z:wz,y:site.y+step}))
     }
    }
   }
  }
  if(h===36){
   const northMouth=new Raycaster(new Vector3(x,ground+1.6,z-19),new Vector3(1,0,0),0,4)
   assert.equal(northMouth.intersectObjects(visible,false).length,1,'Overlapping stair cap in north vault')
  }
 }
}
console.log('Bell and drum towers: rendered tunnel clearances and skyline at every level')
for(const [x,z,h] of [[1512.6875,4570.65625,64.517],[-520.4375,2240.625,43.94]]){
 const site=data.heritage.find(s=>s.x===x),large=site.id==='great'
 const radius=large?12.75:5.69
 assert.equal(site.tiers.length,large?7:13)
 for(const sign of [-1,1]){
  const entry=v=>position(site.base,0,sign*v)
  const [px,pz]=entry(radius-1.04)
  walk(site.id+' to door',[entry(large?30.5:16.85),[px,pz]],site.deck)
  const p={x:px,z:pz,y:site.y+site.deck}
  const blocked=space.move(p,sign*.4*site.base.s,-sign*.4*site.base.c,.34,1.77,.45,'pedestrian')
  assert.ok(blocked,'A closed door must stop the visitor')
 }
 for(const level of [2,1,0,-1,-2]){
  const root=new Group()
  drawHeritage(root,data,data.tile(x,z),level,{})
  const ground=data.land(x,z),bounds=new Box3().setFromObject(root)
  assert.ok(Math.abs(bounds.max.y-ground-h)<.02,'Pagoda crown at level '+level)
  const south=new Raycaster(new Vector3(x,ground+9,z+31),new Vector3(0,0,-1),0,31)
  assert.ok(south.intersectObject(root).length,'Pagoda invisible from the courtyard')
  for(let side=0;side<4;side++){
   const frame=face(site,side)
   const [a,b]=position(frame,.29,radius+2)
   const eye=new Vector3(a,ground+site.deck+1.63,b),inward=new Vector3(frame.s,0,-frame.c)
   const [door]=new Raycaster(eye,inward,0,5).intersectObject(root)
   assert.ok(door,site.id+' missing face '+side)
   if(large||side%2===0){
    assert.ok(door.distance>3.2,'Walk-in recess missing at '+[site.id,side,level])
    assert.ok(Math.abs(data.trace(eye,inward,5)-door.distance)<.16,'Invisible barrier in front of the door')
   }else assert.ok(Math.abs(door.distance-2)<.12,'Unexpected side door')
  }
  if(level<1)continue
  // A flyer can land on the shoulder of the finial or on a broken
  // course. A rectangular cap leaves them hovering above the masonry.
  const landings=large?[[.32,0],[.84,0],[1.18,0]]:[[-1.96,2.31],[.23,2.32],[1.32,2.22],[.6,.2]]
  for(const [x,z] of landings){
   const [a,b]=position(site.base,x,z)
   const down=new Raycaster(new Vector3(a,ground+h+1,b),new Vector3(0,-1,0),0,8)
   const [hit]=down.intersectObject(root)
   assert.ok(hit&&Math.abs(hit.point.y-data.ground(a,b))<.06,'Landing floats above crown at '+[site.id,x,z])
  }
  // Check the vertical scale of the brick course below the coping.
  // Squeezing a full repeat on the thin projection leaves a visible grid.
  const [cx,cz]=position(site.base,4.27,site.d+1)
  const course=drop=>{
   const x=new Vector3(cx,ground+site.deck-drop,cz)
   const ray=new Raycaster(x,new Vector3(site.base.s,0,-site.base.c),0,1.1)
   const [hit]=ray.intersectObject(root)
   assert.ok(hit,'Missing brick course below coping at '+site.id)
   return hit.uv.y
  }
  const pitch=drop=>Math.abs(course(drop)-course(drop+.043))
  assert.ok(Math.abs(pitch(.39)-pitch(.81))<.001,'Compressed brick joints at '+site.id)
  for(const {frame,start,end,n} of site.stairs){
   for(const i of [0,Math.floor(n/2),n-1]){
    const [a,b]=position(frame,start+(end-start)*(i+.5)/n,0)
    const y=data.ground(a,b)
    const down=new Raycaster(new Vector3(a,y+.3,b),new Vector3(0,-1,0),0,.5)
    const [tread]=down.intersectObject(root)
    assert.ok(tread&&Math.abs(tread.point.y-y)<.01,'Stair and footing differ at '+[site.id,start,i])
   }
  }
  const [u,v]=position(site.base,site.w-.17,site.d-.156)
  const corner=new Raycaster(new Vector3(u,ground+site.deck+1.35,v),new Vector3(0,-1,0),0,.347)
  const [post,extra]=corner.intersectObject(root)
  assert.ok(post&&(!extra||extra.distance-post.distance>.003),'Overlapping or missing stone cap at the corner')
  const [ax,az]=position(site.base,4.12,site.d-.18)
  const rail=new Raycaster(new Vector3(ax,ground+site.deck+1.35,az),new Vector3(0,-1,0),0,.62)
  const [handhold]=rail.intersectObject(root)
  assert.ok(handhold&&Math.abs(handhold.point.y-data.ground(ax,az))<.072,'Handrail and barrier heights differ')
  for(const [i,[base,r]] of site.tiers.entries()){
   if(i>0){
    const [u,v]=position(site.base,.14,r+1)
    const eye=new Vector3(u,ground+base+(large?1.19:.28),v)
    const inward=new Vector3(site.base.s,0,-site.base.c)
    const [recess]=new Raycaster(eye,inward,0,2.2).intersectObject(root)
    assert.ok(recess&&recess.distance>1.25,'Upper opening missing its reveal at '+[site.id,i])
   }
   // Walk out over the roof pitch, beyond the walls of this storey.
   const [a,b]=position(site.base,1.49,r+.23)
   const above=ground+(site.tiers[i+1]?.[0]??h)
   const ray=new Raycaster(new Vector3(a,above,b),new Vector3(0,-1,0),0,above-ground-base)
   const [ledge]=ray.intersectObject(root)
   assert.ok(ledge,'Missing projecting eave at '+[site.id,i])
   assert.ok(Math.abs(data.ground(a,b,above)-ledge.point.y)<.05,'Roof and footing differ at '+[site.id,i])
  }
 }
}
console.log('Pagoda heights, recessed entrances, closed side walls and projecting roofs')

for(const gate of data.heritage.filter(s=>s.gate)){
 const {x,y,z,d}=gate
 const approach=gate.portal?.approach.d??d
 walk('Temple gate',[[x,z+approach+1],[x,z-approach-1]],0)
 if(gate.portal){
  walk('Temple gate return',[[x,z-approach-1],[x,z+approach+1]],0)
  assert.ok(Math.abs(space.ground(x,z,y+1)-y-.179)<.005)
 }
 for(const level of [2,1,0,-1]){
  const root=new Group()
  drawHeritage(root,data,data.tile(x,z),level,{})
  const through=u=>new Raycaster(new Vector3(u,y+1.8,z+d+1),new Vector3(0,0,-1),0,2*d+2).intersectObject(root)
  assert.equal(through(x).length,0,'Rendered gate is obstructed')
  assert.ok(through(x+2.5).length,'Missing gatehouse wings')
 }
}
console.log('Temple entrances: pedestrian routes and rendered gates')

for(const name of ['方丈院','东僧院','西僧院','牡丹亭','文宝阁']){
 assert.ok(original.some(f=>f.name===name),name+' must not receive storefronts')
}
const wings=data.heritage.filter(s=>s.id==='quarter')
const doors=wings.filter(s=>s.kind==='gate')
assert.equal(doors.length,3)
for(const site of doors){
 const frame=face(site,0),{d,x,y,z}=site
 walk('Side entrance',[position(frame,0,d+.62),position(frame,0,-d-.62)],0)
 for(const level of [2,0,-1]){
  const root=new Group()
  drawHeritage(root,data,data.tile(x,z),level,{})
  const through=u=>{
   const [sx,sz]=position(frame,u,d+.62)
   return new Raycaster(new Vector3(sx,y+1.72,sz),new Vector3(frame.s,0,-frame.c),0,2*d+1.24).intersectObject(root)
  }
  assert.equal(through(0).length,0)
  assert.ok(through(2.24).length)
 }
}
walk('West dormitory',[[1449,4652.6],[1449,4698.8],[1451,4698.8]],0)
assert.ok(!data.inside(1577,4724),'Keep the Wenbao courtyard open')
assert.ok(data.inside(1577,4710),'Keep its north wing')
const peony=wings.find(s=>s.kind==='peony')
assert.equal(peony.posts.length,8)
assert.ok(!data.inside(peony.x,peony.z))
console.log('Da Ci’en: octagonal pavilion, western yard, Wenbao court and all three side gates')

walk('Xuanzang plaza',[[1512.75,4841],[1521,4841],[1521,4825],[1504.2,4825],[1504.2,4841],[1512.75,4841],[1512.75,4835]],0)
assert.ok(data.inside(1512.75,4832.875),'Stone pedestal missing')
for(const level of [2,1,0,-1,-2]){
 const x=1512.75,z=4832.875,y=data.land(x,z)
 const root=new Group()
 drawHeritage(root,data,data.tile(x,z),level,{})
 const head=new Raycaster(new Vector3(x,y+6.53,z+4),new Vector3(0,0,-1),0,5)
 assert.ok(head.intersectObject(root).length,'Statue missing at level '+level)
 const shoes=new Raycaster(new Vector3(x,y+1.62,z+4),new Vector3(0,0,-1),0,5)
 assert.ok(shoes.intersectObject(root).length,'Pedestal missing at level '+level)
}
console.log('South plaza: clear approach, perimeter route and intact statue')
