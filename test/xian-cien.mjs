import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Vector3,Raycaster,PerspectiveCamera} from 'three'
import {onFoot} from '../src/client/on-foot.js'
import {create as swimming} from '../plugins/swimming/index.js'
import settings from '../cities/xian/plugins/swimming.json' with {type:'json'}
import {layoutSurface} from '../cities/xian/bundle.mjs'
import description from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}
import {surfaces,inPool,onBridge} from '../cities/xian/geo/precinct.js'
import {drawHeritage} from '../cities/xian/heritage/view.js'
import {lightKind} from '../cities/xian/heritage/finishes.js'
import {drawPrecinct} from '../cities/xian/cien/view.js'

const bytes=gunzipSync(readFileSync('cities/xian/survey.bin.gz'))
const scene=layoutSurface(bytes,description),space=scene.createSpace(plan)
const {data}=scene,{cien}=data
const guest=data.heritage.find(s=>s.sign==='客堂')
assert.ok(guest?.pitched&&guest.h<9,'Supplemental guest hall')
assert.ok(!data.tile(guest.x,guest.z).buildings.some(f=>f.name==='客堂'))
const flowerbeds=surfaces.filter(f=>f.kind==='flowerbed')
assert.equal(flowerbeds.length,20)
for(const [x,z,foot] of [[1512.63,4822.625,.99],[1512.72,4828.375,.88],[1518.3,4837.375,.55]]){
  const p={x,z:z+1.32,y:space.height(x,z+1.32)}
  for(let i=0;i<19;i++)space.move(p,0,-.084,.34,1.74,.21,'pedestrian')
  assert.ok(Math.abs(p.z-z-.34)<.008,'Planting edge '+[x,z,p.z])
  const inside=space.ground(x,z-.431,432)
  assert.ok(inside>p.y+foot,'Low hedge '+[x,z,p.y,inside])
}
for(const x of [1505,1520.43])assert.ok(!data.inside(x,4832.8),'Around the side beds')
assert.equal(surfaces.filter(f=>f.kind==='bridge').length,3)
assert.equal(Array.from(cien.paved).filter(f=>f.type===18).length,4)
assert.equal(cien.tiles.size,6)
for(const [x,z] of [[1434.25,4710],[1592.125,4530],[1517,4447.75],[1503,4759.625]]){
  assert.ok(data.inside(x,z),'Wall missing at '+[x,z])
}

const dragon=data.platforms.trees.find(t=>t.kind==='pendula'&&t.x===1519.052)
assert.ok(dragon&&dragon.z===4658.816,'OSM weeping scholar tree')
assert.ok(data.platforms.trees.filter(t=>t.x>1420&&t.kind!=='shrub').length>=220)
// At the south views the finial and seven roof edges are visible beyond
// the bronze figure. Test the sightline through the forecourt planting.
for(const [x,y,z] of [[1515.012,428.72,4855.36],[1509.749,428.936,4867.93]]){
  for(const tree of data.platforms.trees){
    if(tree.z<4750||tree.z>=z||tree.kind==='shrub')continue
    const t=(z-tree.z)/(z-4570.656)
    if(tree.y+tree.h<y+(449.23-y)*t)continue
    const run=Math.abs(tree.x-x-(1512.6875-x)*t)
    assert.ok(run>tree.h*.36,'Crown blocking the pagoda '+[tree.x,tree.z])
  }
}
const belfries=data.heritage.filter(s=>s.belfry)
assert.deepEqual(belfries.map(s=>s.sign).sort(),['鐘樓','鼓樓'])
for(const {x,z,b} of belfries){
  const dir=Math.sign(x-1512.6875)
  const p={x:x-dir*4,z:z+.985,y:space.height(x-dir*4,z+.985)}
  for(let i=0;i<22;i++)space.move(p,.084*dir,0,.34,1.74,.21,'pedestrian')
  assert.ok(Math.abs(Math.abs(p.x-x)-b-.34)<.013,'Instrument room '+[x,p.x])
}
const burner=Array.from(cien.tiles.values()).flat().find(s=>s.kind==='censer').item
assert.ok(Math.hypot(burner.x-1512.68,burner.z-4695)<.11)
for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const {x,z}=burner
  const p={x:x+dx*2.6,z:z+dz*2.6}
  p.y=space.height(p.x,p.z)
  for(let i=0;i<23;i++)space.move(p,-.084*dx,-.084*dz,.34,1.74,.21,'pedestrian')
  assert.ok(Math.abs(Math.hypot(p.x-x,p.z-z)-1.46)<.006,'Cannot walk through stone plinth')
}
for(const {from:[x,z],to:[u,v],height} of cien.paths){
  const length=Math.hypot(u-x,v-z)
  for(let j=.7;j<length-.7;j+=.18)for(const lane of [-.812,0,.812]){
    const p={x:x+((u-x)*j-lane*(v-z))/length,z:z+((v-z)*j+lane*(u-x))/length}
    assert.ok(!data.push(p,height(p.x,p.z),.375,1.86,.17),'Worshipper meets obstacle at '+[p.x,p.z])
  }
}
const gates=data.heritage.filter(s=>s.portal)
assert.equal(gates.length,3)
const stones=gates.find(s=>s.portal.main).portal.guardians
assert.equal(stones.length,4)
for(const {x,z,d,angle} of stones){
  const c=Math.cos(angle),a=Math.sin(angle)
  const p={x:x-1.7*a,z:z+1.7*c,y:space.height(x,z)}
  for(let i=0;i<18;i++)space.move(p,.085*a,-.085*c,.34,1.74,.21,'pedestrian')
  assert.ok(Math.abs(Math.hypot(p.x-x,p.z-z)-d-.34)<.014,'Foot of guardian '+[x,z,p.x,p.z])
}
const sanctuaries=data.heritage.filter(s=>s.sanctuary)
assert.equal(sanctuaries.length,2)
const routes=[
  ...sanctuaries.flatMap(({x,z})=>[-1.326,0,1.326].map(u=>[
    [x+u,z+12.4],[x+u,z+1.56],[x+4.675,z+1.56],[x+4.675,z-3.91],
    [x-4.675,z-3.91],[x-4.675,z+1.56],[x+u,z+1.56],[x+u,z+12.4]
  ])),
  ...gates.flatMap(({x,z,portal})=>{
    const outer=portal.approach.d+1.5
    return [-.43,0,.43].map(u=>[[x+u,z+outer],[x+u,z-outer]])
  }),
  ...[1500.25,1512.75,1525.125].map(x=>[[x,4799.5],[x,4779.75]]),
  ...[-2.589,2.589].map(u=>[[1512.75,4780],[1512.75,4706.26],
    [1512.68+u,4700.49],[1512.68+u,4689.8],[1512.75,4682.1],[1512.75,4666],[1511,4653]]),
  [[1544.25,4747.8],[1544.25,4531.75]],
  [[1479.375,4531.75],[1479.375,4747.8]],
  [[1452,4633],[1463,4633]],
  [[1456,4722.1],[1468,4722.1]],
  [[1584,4509.4],[1601,4509.4]],
  [[1566.3,4832.82],[1581,4832.82]],
  [[1569,4804],[1579,4798.58]],
  [[1554.4,4856.17],[1562.7,4860.69],[1561.98,4862],[1576,4869.62]],
  [[1512.75,4841],[1521,4841],[1521,4825],[1504.2,4825],[1504.2,4841],[1512.75,4841],[1512.75,4835]]
]
const rails=Array.from(cien.tiles.values()).flat().filter(s=>s.kind==='balustrade')
assert.equal(rails.length,10)
const fence={x:1572.1,z:4830.5}
const walking={x:fence.x,z:4832.8,y:space.height(fence.x,4832.8)}
assert.ok(data.inside(fence.x,fence.z))
for(let i=0;i<30;i++)space.move(walking,0,-.1,.34,1.74,.21,'pedestrian')
assert.ok(Math.abs(walking.z-fence.z-.448)<.005)
const railY=space.ground(fence.x,fence.z,431)
assert.ok(Math.abs(railY-cien.top(fence.x,fence.z)-.917)<.002)
let metres=0
for(const route of routes)for(const points of [route,route.slice().reverse()]){
  const [[x,z]]=points
  const p={x,z,y:space.height(x,z)}
  for(const [a,b] of points.slice(1)){
    const length=Math.hypot(a-p.x,b-p.z)
    metres+=length
    for(let k=Math.ceil(length/.16);k>0;k--){
      const stop=space.move(p,(a-p.x)/k,(b-p.z)/k,.34,1.74,.21,'pedestrian')
      const top=space.ground(p.x,p.z,p.y+.21)
      assert.ok(!stop&&Math.abs(top-p.y)<.19&&!inPool(p.x,p.z),'Blocked or wet '+[p.x,p.z,top])
      if(onBridge(p.x,p.z)){
        const depth=top-data.water(p.x,p.z)
        assert.ok(depth>.135&&depth<.42,'Bridge freeboard '+depth)
      }
      p.y=top
    }
  }
}

for(const {x,y,z,sanctuary:{deck}} of sanctuaries){
  for(const hz of [30,60])for(const u of [-1.246,1.246]){
    const p=new Vector3(x+u,space.height(x+u,z+12),z+12)
    const g={space,p,vel:new Vector3(),yaw:0,face:0,t:0,plugins:{
      movement:()=>({}),emit(){},contact:(_,q)=>q
    }}
    const input={keys:new Set(['KeyW']),taps:new Set()}
    for(const side of [-1,1]){
      for(let i=0;i<hz*5;i++){
        g.t+=1/hz
        onFoot(g,1/hz,input,{speed:3.2})
        const floor=space.ground(p.x,p.z,p.y+.31)
        assert.ok(Math.abs(floor-p.y)<.039&&!g.air,'Temple tread '+[x,z,hz,side,p.z,p.y,floor])
        if(side<0?p.z<z+2:p.z>z+12)break
      }
      if(side<0){
        assert.ok(space.map.enclosed(p)&&p.z<z+2&&Math.abs(p.y-y-deck)<.006,'Hall entrance')
        g.yaw=Math.PI
      }else assert.ok(!space.map.enclosed(p)&&p.z>z+12,'Temple exit')
    }
  }
}

// Use the actual walking and swim controllers to cross from dry land
// and climb out again. A height query alone misses the vertical step back.
function crossPond(x,z,hz,route='swim'){
  const trough=route==='trough'
  const p=new Vector3(x,space.height(x,z),z),vel=new Vector3()
  const g={space,p,vel,yaw:Math.PI/2,face:Math.PI/2,t:0,fx:{plumes:{emit(){}}},audio:{play(){}}}
  const swim=swimming({config:settings.config,focus:{},available:true,get time(){return g.t},
    avatar:{locomotion:()=>Symbol()},save:{read:()=>({})},sound(){}})
  g.plugins={movement:(intent,dt)=>swim.movement({...p,velocity:vel},intent,dt)??{},
    emit(){},canFloat:swim.buoyancy,contact:(_,q)=>q}
  const input={keys:new Set(['KeyW']),taps:new Set()}
  let wet=false,shallow=false,above=0
  assert.ok(!inPool(p.x,p.z))
  for(let j=0;j<(trough?2.5:2)*hz;j++){
    g.t+=1/hz
    onFoot(g,1/hz,input,{speed:3.2})
    if(g.swim)wet=true
    if(route==='deck')assert.ok(!inPool(p.x,p.z)&&!g.swim&&!g.air)
    if(trough){
      const floor=space.ground(p.x,p.z),level=data.water(p.x,p.z)
      if(level>floor+.035)shallow=true
      const step=p.y-Math.max(floor,level)
      assert.ok(step<.193&&step>-.012,'Forecourt step '+step)
      above=g.air?above+1:0
      assert.ok(above/hz<.17)
    }
  }
  if(trough)assert.ok(shallow&&data.water(p.x,p.z)<p.y)
  assert.equal(wet,route==='swim')
  assert.ok(!inPool(p.x,p.z)&&!g.air&&!g.swim&&p.x>x+6,'Stuck on the bank at '+[x,z,hz])
}
for(const hz of [30,60]){
  crossPond(1492.31,4789,hz,'trough')
  crossPond(1518,4789,hz,'trough')
  crossPond(1567,4832.81,hz,'deck')
  for(const [x,z] of [[1550,4794],[1564.26,4819],[1571.83,4819],[1567.65,4824],[1566.91,4840],[1565.16,4844]]){
    crossPond(x,z,hz)
  }
}

const checkVertices=obj=>{
  if(!obj.isMesh)return
  const p=obj.geometry.attributes.position
  for(let j=0;j<p.count;j++){
    if(!Number.isFinite(p.getX(j)+p.getY(j)+p.getZ(j)))assert.fail(obj.name+' vertex '+j)
  }
}

const u={}
for(const level of [2,1,0,-1,-2]){
  const root=new Group()
  for(const id of cien.tiles.keys())drawPrecinct(root,data,{id},level,u)
  if(level===2){
    const camera=new PerspectiveCamera()
    root.updateMatrixWorld(true)
    const plots=root.children.filter(obj=>obj.isLOD)
    assert.equal(plots.length,flowerbeds.length)
    for(const plot of plots){
      camera.position.copy(plot.position)
      camera.updateMatrixWorld(true)
      plot.update(camera)
      const plant=plot.getObjectByName('Ci’en seasonal flowers')
      assert.ok(plant?.geometry.index.count>72,'Empty flowerbed at '+plot.position.toArray())
      const petals=plant.geometry.attributes.position
      for(let j=0;j<petals.count;j++){
        const px=petals.getX(j),pz=petals.getZ(j)
        assert.ok(!data.inside(px,pz),'Flower through wall '+[px,pz])
      }
      const {x,y,z}=plot.position
      assert.ok(plant.parent.visible)
      camera.position.z+=100
      camera.updateMatrixWorld(true)
      plot.update(camera)
      assert.ok(!plant.parent.visible,'Plant detail far from '+[x,z])
      if(x>1480&&z>4662){
        const top=space.ground(x,z,y+.26)
        assert.ok(Math.abs(top-y-.091)<.004,'Flowerbed footing '+[x,z,y,top])
      }
    }
  }
  root.traverse(checkVertices)
  for(const [u,y] of [[0,3.4],[1.015,.4]]){
    const {x,y:base,z}=burner
    const ray=new Raycaster(new Vector3(x+u,base+5,z),new Vector3(0,-1,0),0,5)
    const [hit]=ray.intersectObject(root)
    const solid=space.ground(x+u,z,base+5)
    assert.ok(hit&&Math.abs(hit.point.y-base-y)<.004&&Math.abs(hit.point.y-solid)<.004,'Censer '+[level,u,hit?.point.y,solid])
  }
  const down=new Raycaster(new Vector3(fence.x,431,fence.z),new Vector3(0,-1,0))
  const [rail]=down.intersectObject(root)
  assert.ok(rail&&Math.abs(rail.point.y-railY)<(level<0?.105:.005),'Bridge rail '+level)
  const stories=new Set()
  for(let i=0;i<17;i++){
    const x=1457.375+109.875*(i+.5)/17+.374
    const z=4443.625+.25*(i+.5)/17
    const y=data.land(x,z)
    const front=new Raycaster(new Vector3(x,y+1.62,z-1),new Vector3(0,0,1),0,.83)
    const [hit]=front.intersectObject(root)
    assert.ok(hit&&Math.abs(hit.point.z-z+.248)<.012,'Missing granite face at '+[x,z,level])
    const {inlay}=hit.object.geometry.attributes
    assert.equal(inlay.getW(hit.face.a),lightKind.carving)
    stories.add(inlay.getX(hit.face.a)*2+Math.floor(-2*hit.uv.y))
    const above=new Raycaster(new Vector3(x,y+5,z),new Vector3(0,-1,0),0,1.6)
    const [top]=above.intersectObject(root)
    assert.ok(top&&Math.abs(top.point.y-y-3.6)<.036,'Wrong height above relief')
  }
  assert.equal(stories.size,17)
  for(const [x,z] of [[1570,4832.8],[1574,4801.31],[1567,4864.63],[1512.7,4768],[1449,4686]]){
    const ray=new Raycaster(new Vector3(x,432,z),new Vector3(0,-1,0))
    const floor=ray.intersectObject(root).find(hit=>hit.object.name==='Ci’en walks and yards')
    assert.ok(floor&&Math.abs(floor.point.y-space.height(x,z))<.085,'Ground missing '+[x,z,level])
  }
  for(const f of surfaces.filter(p=>p.kind==='basin')){
    const x=(f.left+f.right)/2,z=(f.top+f.bottom)/2
    const surface=data.water(x,z)
    const depth=surface-space.ground(x,z)
    assert.ok(depth>.04&&depth<.104,'Shallow water '+[x,z,depth])
    for(const u of [x,f.left+.104,f.right-.104]){
      const ray=new Raycaster(new Vector3(u,432,z),new Vector3(0,-1,0))
      const [hit]=ray.intersectObject(root)
      const h=u===x?surface:space.ground(u,z)
      assert.ok(hit&&Math.abs(hit.point.y-h)<.004,'Forecourt pool '+[u,z,h,hit?.point.y])
      if(u!==x)assert.ok(h>surface+.066&&data.water(u,z)===0)
    }
  }
  const pool=[1568,4855]
  assert.ok(inPool(...pool))
  const water=new Raycaster(new Vector3(pool[0],432,pool[1]),new Vector3(0,-1,0))
  const hit=water.intersectObject(root).find(q=>q.object.name==='South Square pond')
  assert.ok(hit&&Math.abs(hit.point.y-data.water(...pool))<.01)
  assert.ok(space.ground(...pool)<hit.point.y-.23)
  const halls=new Group()
  for(const x of [1479,1544])for(const z of [4586,4735])drawHeritage(halls,data,data.tile(x,z),level,u)
  halls.traverse(checkVertices)
  if(level===2){
    const camera=new PerspectiveCamera(60,1.5)
    const rooms=halls.children.filter(s=>s.isLOD)
    assert.equal(rooms.length,2)
    // Pass both shrines, pause inside the hysteresis band and back away.
    for(const [z,n] of [[4751,0],[4701,0],[4691,1],[4701,1],[4646,2]]){
      camera.position.set(1512.69,429.12,z)
      camera.updateMatrixWorld(true)
      let close=0
      for(const lod of rooms){
        lod.update(camera)
        const visible=lod.children.filter(child=>child.visible)
        assert.equal(visible.length,1)
        const triangles=lod.children.map(child=>child.geometry.index.count/3)
        assert.ok(Math.max(...triangles)>2*Math.min(...triangles))
        if(visible[0].geometry.index.count===Math.max(...triangles)*3)close++
      }
      assert.equal(close,n,'Temple detail at '+z)
    }
  }
  for(const {x,y,z,w,d,b,sanctuary:{deck,stair,main}} of sanctuaries){
    const points=[b+.36,b-.41,2.015]
    for(let n=0;n<stair.risers;n++)points.push(stair.entrance-(n+.5)*stair.going)
    for(const v of points){
      const foot=space.ground(x+1.224,z+v,y+deck+.281)
      const down=new Raycaster(new Vector3(x+1.224,y+deck+.32,z+v),new Vector3(0,-1,0),0,1.371)
      const [hit]=down.intersectObject(halls)
      assert.ok(hit&&Math.abs(foot-hit.point.y)<.004,'Treads and gallery '+[level,v,foot,hit?.point.y])
    }
    const start=new Vector3(x,y+deck+1.58,z+b+1)
    const eye=new Vector3(x,y+deck+(main?3.761:3.57),z-1.72)
    const front=new Raycaster(start,eye.sub(start).normalize(),0,11)
    const [face]=front.intersectObject(halls)
    assert.ok(face&&face.point.z<z-1.114&&face.point.z>z-2,'Plaque across sightline '+[main,level,face?.point.z])
    if(level>0){
      for(const [u,v] of [[.101,.134],[.328,.44],[.435,.865],[.913,.218]]){
        const X=x+u*w,Z=z-v*d
        const top=space.ground(X,Z,y+13)
        const ray=new Raycaster(new Vector3(X,y+14,Z),new Vector3(0,-1,0),0,9)
        const [tile]=ray.intersectObject(halls)
        assert.ok(tile&&Math.abs(tile.point.y-top)<.121,'Roof above hall '+[x,u,v,level,top,tile?.point.y])
      }
    }
  }
  if(level>0)for(const {x,y,z,b} of belfries){
    const dir=Math.sign(x-1512.6875)
    for(const [dx,dz] of [[.37,1.914],[.627,2.983],[2.975,.902],[1.737,.693]]){
      const down=new Raycaster(new Vector3(x+dx,y+8,z+dz),new Vector3(0,-1,0),0,5)
      const [hit]=down.intersectObject(halls)
      const top=space.ground(x+dx,z+dz,y+8)
      assert.ok(hit&&Math.abs(hit.point.y-top)<.116,'Tower roof '+[x,dx,dz,top,hit?.point.y])
    }
    const forward=new Vector3(dir,0,0)
    for(const [offset,near,far] of [[.985,b-.207,b-.115],[.477,.15,1]]){
      const ray=new Raycaster(new Vector3(x-dir*4,y+1.43,z+offset),forward,0,4.5)
      const [hit]=ray.intersectObject(halls)
      assert.ok(hit&&4-hit.distance>=near&&4-hit.distance<=far,'Bars and instrument '+[x,offset,hit?.distance])
    }
  }
  for(const {x,y,z,s} of stones){
    const ray=new Raycaster(new Vector3(x,y+3,z),new Vector3(0,-1,0),0,3)
    const [hit]=ray.intersectObject(halls)
    const top=space.ground(x,z,y+3)
    assert.ok(top-y>2.31*s&&hit&&Math.abs(hit.point.y-top)<.094,'Stone guardian '+[x,z,level,hit?.point.y,top])
  }
  for(const site of gates){
    const {x,y,z,d}=site
    const step=new Raycaster(new Vector3(x,y+1,z),new Vector3(0,-1,0),0,1)
    const [threshold]=step.intersectObject(halls)
    assert.ok(threshold&&Math.abs(space.ground(x,z,y+1)-threshold.point.y)<.003)
    if(level>0){
      const checks=site.sign?[[.82,0],[-.81,.115],[.34,.431],[.68,.51],[0,.73]]:[[.72,.17],[-.71,.34],[.54,.81]]
      for(const [fx,fz] of checks){
        const px=x+site.w*fx,pz=z+d*fz
        const top=space.ground(px,pz,y+9)
        const ray=new Raycaster(new Vector3(px,y+10,pz),new Vector3(0,-1,0),0,10)
        const [tile]=ray.intersectObject(halls)
        assert.ok(tile&&Math.abs(tile.point.y-top)<.076,'Gate landing '+[x,fx,fz,level,top,tile?.point.y])
      }
    }
    for(const u of [-.68,0,.68]){
      const r=new Raycaster(new Vector3(x+u,y+1.885,z+d+1),new Vector3(0,0,-1),0,2*d+2)
      assert.equal(r.intersectObject(halls).length,0,'Blocked gate '+[x,u,level])
    }
    for(const sign of [-1,1]){
      const u=x+sign*(site.sign?3.31:1.536)
      assert.ok(data.inside(u,z),'Missing door '+x)
      const r=new Raycaster(new Vector3(u,y+1.56,z+d+1),new Vector3(0,0,-1),0,2*d+2)
      assert.ok(r.intersectObject(halls).length>0,'Missing panel '+[x,u,level])
    }
  }
}
console.log('Da Ci’en and the South Square',Math.round(metres),'m, three bridges, dry paths and five detail levels')
