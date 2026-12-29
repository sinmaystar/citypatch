import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Space} from '../src/engine/space.js'
import {Survey} from '../src/engine/survey/data.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {claimsCultural,installCultural} from '../cities/xian/cultural/layout.js'
import {region} from '../cities/xian/geo/region.js'
import {waterways} from '../cities/xian/geo/water.js'
import {bridges} from '../cities/xian/geo/bridges.js'
import {plain} from '../cities/xian/geo/grade.js'
import {installLife} from '../cities/xian/life/layout.js'
import {claimsRamparts} from '../cities/xian/ramparts/layout.js'
import survey from '../cities/xian/survey.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const data=new Survey(bytes,survey)
data.readVectors(bytes)
const extra=gunzipSync(readFileSync(new URL('../cities/xian/geo/region.gz',import.meta.url)))
const area=region(extra,plain(data)),shore=waterways(area)
data.grade=area.grade
data.land=shore.land
data.water=shore.height
bridges(data)
const removed=data.buildings.filter(claimsCultural)
for(const name of ['宝庆寺塔','一室','四室','七室','孝经亭','景云钟','大夏石马','大成门','太和元气坊']){
  assert.equal(removed.filter(f=>f.name===name).length,1,name)
}
for(const name of ['永宁门','西安城墙','陕西省西安师范小学','碑林区少年宫']){
  assert.ok(data.buildings.some(f=>f.name===name&&!claimsCultural(f)),name)
}
assert.ok(!removed.some(claimsRamparts))
for(const [id,walls] of data.walls){
  data.walls.set(id,walls.filter(f=>!claimsCultural(f)&&!claimsRamparts(f)))
}
const layer=installCultural(data),terrain=data.surface.bind(data)
data.surface=(x,z,m=Infinity)=>layer.surface(x,z,m,terrain(x,z,m))
installLife(data)
const space=new Space(surveySurface({},data))

function walk(label,points,indoor=false){
  const [[x,z]]=points,p={x,z,y:space.height(x,z)}
  let length=0
  for(const [tx,tz] of points.slice(1)){
    const distance=Math.hypot(tx-p.x,tz-p.z),n=Math.ceil(distance/.135)
    length+=distance
    for(let i=n;i>0;i--){
      const dx=(tx-p.x)/i,dz=(tz-p.z)/i
      const blocked=space.move(p,dx,dz,.37,1.82,.34,'pedestrian')
      assert.ok(!blocked,label+' blocked '+JSON.stringify(p))
      const y=space.ground(p.x,p.z,p.y+.34)
      assert.ok(Math.abs(y-p.y)<.34,label+' lost footing '+JSON.stringify(p))
      p.y=y
    }
    assert.ok(Math.hypot(tx-p.x,tz-p.z)<.001,label)
  }
  assert.equal(layer.indoors(p),indoor,label)
  console.log(label,length.toFixed(1)+' m')
}
walk('Shuyuan',[[-27,719.66],[21,719.84],[173,719.65],[224.63,720.88],[294,722.38]])
walk('Baoqing',[[27,720],[27,699],[43,699]])
walk('shop',[[56.91,720],[56.91,711]],true)
walk('academy',[[172.79,720],[172.79,656.2]],true)
walk('garden',[[172.79,664],[180.27,664],[184.58,663.5],[184.58,646],[172.79,646],[169.21,643],[169.21,633],[172.79,626],[172.79,611]],true)
walk('connector',[[294,722],[294.75,780.625],[309.625,785.375],[360.625,785.5],[408,801.75],[433.25,809.75],[461.67,810.5],[461.67,797.35],[472.7,797.35]])
walk('beilin',[[472.7,797.35],[472.7,591.18],[476.95,591.18],[476.95,580.58],[472.7,580.58],[472.7,401]])
walk('rooms',[[472.7,560],[447.69,560],[447.69,499]])
walk('east',[[472.7,610],[511.31,610],[511.31,581.41],[543,581.41]],true)
walk('west',[[472.7,609],[433,609],[433,580.16],[399,580.16]],true)
walk('horse',[[472.7,695.8],[446.79,695.8],[446.79,692.92]],true)
walk('bell',[[472.7,695.8],[498.61,695.8],[498.61,692.92]],true)
walk('temple',[[-95,718],[-160,718.25],[-180,719.125],[-244.5,726.375],[-251.25,736.625],[-314.5,762.25],[-314.73,748.31],[-317.11,745.6],[-317.11,736.38],[-314.73,736.38],[-314.73,732.13]],true)
walk('bars',[[-244.5,726.375],[-253.125,723.75],[-270.625,720.375],[-328.25,717],[-344.875,700.75],[-340.625,627.375],[-336.75,543.125],[-347.5,514.5],[-358.125,503.375],[-364.875,459.5]])

for(const [x,z] of [[20.4,716.3],[43.45,694.2],[472.6,586.84],[498.61,691.49],[-314.73,741.5]]){
  const y=space.height(x,z)
  assert.ok(data.push({x,z},y,.35,1.82,.34),'Missing obstacle '+[x,z])
}
assert.ok(layer.stairs({x:172.79,z:713.91}))
assert.ok(!layer.stairs({x:172.79,z:719.91}))
const entry={x:41,z:716.8,y:space.height(41,716.8)}
assert.equal(space.move(entry,0,0,.44,1.93,.18),false)
assert.ok(data.trace({...entry,y:entry.y+.82},{x:0,y:0,z:-1},4)<2)
const clerks=[]
layer.vendors(clerks,entry,3)
assert.equal(clerks.length,0)
layer.vendors(clerks,entry,15)
assert.ok(clerks.length>0&&clerks.length<=layer.vendorLimit)
for(const p of clerks)assert.ok(!data.push({...p},p.y,.35,1.82,.23))
console.log('Xi’an craft shops, stele galleries, temple, cafe strip and existing street-food stall')

const {Group,PerspectiveCamera,Raycaster,Vector3}=await import('three')
const {drawCultural}=await import('../cities/xian/cultural/view.js')
const camera=new PerspectiveCamera()
function visible(x,z,level){
  const tile=data.tile(x,z),root=new Group(),surfaces=[]
  drawCultural(root,data,tile,level,{})
  camera.position.set(x,space.height(x,z)+1.56,z)
  camera.updateMatrixWorld()
  root.updateMatrixWorld()
  root.traverse(o=>{if(o.isLOD)o.update(camera)})
  root.traverseVisible(o=>{if(o.isMesh)surfaces.push(o)})
  return (x,z,y,direction,depth)=>{
    const ray=new Raycaster(new Vector3(x,space.height(x,z)+y,z),new Vector3(...direction),0,depth)
    return ray.intersectObjects(surfaces,false)
  }
}
for(const level of [2,1,0,-1,-2]){
  const gate=visible(20,720,level)
  assert.equal(gate(17,719.87,1.63,[1,0,0],7).length,0,'open gate')
  assert.ok(gate(17,716.3,1.63,[1,0,0],7).length,'solid support')
  assert.ok(gate(20.4,719.87,1.63,[0,1,0],11).length,'gate roof')
}
const pond=visible(472.7,781,2)
assert.ok(space.height(472.7,781)>data.water(472.7,781)+1)
assert.ok(Math.abs(pond(472.7,781,1.62,[0,-1,0],3)[0].distance-1.62)<.02)
const gallery=visible(472.7,569,2)
assert.equal(gallery(472.7,575,1.64,[0,0,-1],14).length,0,'gallery aisle')
assert.ok(gallery(470.69,572,1.32,[0,0,-1],3).length,'inscribed stone')
for(const [x,z,d] of [[172.79,715,11],[-314.73,755.1,7],[56.91,715.8,4.7]]){
  const entry=visible(x,z,2)
  assert.equal(entry(x,z,1.64,[0,0,-1],d).length,0,'entry sightline '+[x,z])
}
console.log('Passable gate, bridge height, gallery aisle, tablet and entrance sightlines')
