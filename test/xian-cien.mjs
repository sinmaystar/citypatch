import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group,Vector3,Raycaster} from 'three'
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
assert.equal(surfaces.filter(f=>f.kind==='flowerbed').length,20)
assert.equal(surfaces.filter(f=>f.kind==='bridge').length,3)
assert.equal(Array.from(cien.paved).filter(f=>f.type===18).length,4)
assert.equal(cien.tiles.size,6)
for(const [x,z] of [[1434.25,4710],[1592.125,4530],[1517,4447.75],[1503,4759.625]]){
  assert.ok(data.inside(x,z),'Wall missing at '+[x,z])
}

const dragon=data.platforms.trees.find(t=>t.kind==='pendula'&&t.x===1519.052)
assert.ok(dragon&&dragon.z===4658.816,'OSM weeping scholar tree')
assert.ok(data.platforms.trees.filter(t=>t.x>1420&&t.kind!=='shrub').length>=220)
const routes=[
  [[1512.75,4780],[1512.75,4666],[1511,4653]],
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
      if(onBridge(p.x,p.z))assert.ok(top>data.water(p.x,p.z)+.9)
      p.y=top
    }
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
  root.traverse(checkVertices)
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
  const pool=[1568,4855]
  assert.ok(inPool(...pool))
  const water=new Raycaster(new Vector3(pool[0],432,pool[1]),new Vector3(0,-1,0))
  const hit=water.intersectObject(root).find(q=>q.object.name==='South Square pond')
  assert.ok(hit&&Math.abs(hit.point.y-data.water(...pool))<.01)
  assert.ok(space.ground(...pool)<hit.point.y-.23)
  const halls=new Group()
  for(const x of [1479,1544])for(const z of [4586,4735])drawHeritage(halls,data,data.tile(x,z),level,u)
  halls.traverse(checkVertices)
}
console.log('Da Ci’en and the South Square',Math.round(metres),'m, three bridges, dry paths and five detail levels')
