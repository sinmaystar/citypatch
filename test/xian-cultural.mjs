import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {face,position} from '../cities/xian/heritage/layout.js'
import map from '../cities/xian/map.json' with {type:'json'}
import {claimsCultural} from '../cities/xian/cultural/layout.js'
import {claimsRamparts} from '../cities/xian/ramparts/layout.js'
import survey from '../cities/xian/survey.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey)
const space=scene.createSpace(map)
const {data}=scene,layer=data.cultural
const removed=data.buildings.filter(claimsCultural)
for(const name of ['宝庆寺塔','一室','四室','七室','孝经亭','景云钟','大夏石马','大成门','太和元气坊']){
  assert.equal(removed.filter(f=>f.name===name).length,1,name)
}
for(const name of ['永宁门','西安城墙','陕西省西安师范小学','碑林区少年宫']){
  assert.ok(data.buildings.some(f=>f.name===name&&!claimsCultural(f)),name)
}
assert.ok(!removed.some(claimsRamparts))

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
assert.ok(layer.stairs({x:172.79,z:692.93}))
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

const paper=visible(57.5,719,2)
for(const [x,y] of [[58.19,1.48],[59.99,.72],[60.67,1.68],[56.91,2.78]]){
  assert.ok(paper(x,715.2,y,[0,0,-1],1.7).length,'glass cabinet, pier or lintel missing '+[x,y])
}
assert.equal(paper(59.06,715.2,1.52,[0,0,-1],4.31).length,0,'gap between cabinets')
for(const [x,z] of [[55.124,715.763],[60.289,716.04],[58.19,713.74],[59.99,713.74]]){
  assert.ok(data.push({x,z},space.height(x,z),.35,1.82,.34),'missing street furniture or cabinet '+[x,z])
}
assert.ok(paper(55.927,712.6,1.312,[0,0,-1],1.72).length,'painting propped on work table')
assert.ok(data.push({x:55.927,z:711.24},space.height(55.927,711.24)+1.21,.211,.37,.09),'easel at hand height')
walk('mounting counter',[[59.06,718.1],[59.06,711.31]],true)

function admits(s,offset){
  const f=face(s,0)
  const [x,z]=position(f,offset,s.d+1.29)
  const p={x,z,y:space.height(x,z)}
  const steps=s.kind==='shop'?31:21
  for(let i=0;i<steps;i++){
    if(space.move(p,f.s*.132,-f.c*.132,.37,1.82,.34,'pedestrian'))return false
    const foot=space.ground(p.x,p.z,p.y+.34)
    if(Math.abs(foot-p.y)>.34)return false
    p.y=foot
  }
  return layer.indoors(p)
}
const sites=[...layer.tiles.values()].flat()
const open=sites.filter(s=>s.kind==='shop'&&!s.shut||s.kind==='hall'&&s.style!=='cloister')
assert.ok(open.length>0)
for(const s of open){
  assert.ok([0,-.74,.74,-1.18,1.18].some(x=>admits(s,x)),'blocked '+[s.kind,s.x,s.z])
}
console.log(open.length,'open buildings entered on foot')

function present(x,z,hour){
  const staff=[]
  layer.vendors(staff,{x,z,y:space.height(x,z)},hour)
  return staff.some(p=>Math.hypot(p.x-x,p.z-z)<3)
}
for(const [x,z,start,end] of [[55.52,710.27,8.5,20.5],[-346.76,581.46,12,24],[402.64,790.01,8.5,19]]){
  assert.equal(present(x,z,start-.001),false)
  assert.equal(present(x,z,start),true)
  assert.equal(present(x,z,end-.001),true)
  assert.equal(present(x,z,end),false)
}
const staff=new Set()
for(const s of sites){
  if(s.kind!=='shop'&&s.kind!=='sealBooth')continue
  const local=[]
  layer.vendors(local,s,13)
  for(const p of local)staff.add(p)
}
for(const p of staff)assert.ok(!data.push({...p},p.y,.35,1.82,.23),'clerk blocked at '+[p.x,p.z])
console.log(staff.size,'shopkeepers clear of walls, doors and counters')

walk('market apron',[[397.4,792.43],[405.93,792.37],[437.48,792.78],[439.48,792.8]])
walk('market from street',[[408,801.75],[408,796.4],[409.56,792.8],[437.48,792.78]])
walk('west passage',[[438.84,766.01],[446.09,766.01]])
walk('stone court',[[411.12,580.16],[411.12,577.23],[407.46,577.23],[407.46,562.38],[414.75,562.38],[414.75,577.23]])
for(const [x,z] of [[441,792.81],[402.47,790.98],[406.24,791.31],[406.73,794.94],[405.03,563.71]]){
  assert.ok(data.push({x,z},space.height(x,z),.35,1.82,.34),'missing museum or market obstacle '+[x,z])
}
const apron=visible(418,792,2)
assert.ok(apron(438.92,792.8,1.63,[1,0,0],2.12).length,'closed red doors')
assert.equal(apron(406.91,792.43,1.63,[1,0,0],32).length,0,'market approach')
assert.ok(gallery(405.06,564.73,1.09,[0,0,-1],1.23).length,'sculpture post')

walk('academy gate',[[173.49,716],[173.49,711.29],[173.28,696.61],[173.1,686]])
walk('academy verge',[[172.79,712.7],[175.47,712.7],[175.47,707.46],[172.79,706.14],[171.87,706.14],[171.87,665.5]])
for(const [x,z] of [[178.162,708.624],[168.069,705.954],[174.737,695.959],[174.71,711.616]]){
  assert.ok(data.push({x,z},space.height(x,z),.35,1.82,.34),'missing forecourt obstacle '+[x,z])
}
const college=visible(172.79,716,2)
assert.equal(college(172.79,716,1.62,[0,0,-1],31).length,0,'college axis')
assert.ok(college(172.79,716,5.27,[0,0,-1],19.73).length,'academy inscription')
assert.ok(college(178.162,711.1,2.24,[0,0,-1],2.17).length,'lion')
assert.ok(college(175.17,658.09,1.6,[0,-1,0],.882).length,'writing desk')

walk('ceramics',[[62.625,718.6],[62.625,710.58]],true)
assert.ok(data.push({x:63.71,z:713.75},space.height(63.71,713.75),.35,1.82,.34),'missing fixed door leaf')
assert.ok(paper(63.71,714.6,1.51,[0,0,-1],1.03).length,'fixed glazing')
assert.equal(paper(62.625,715.7,1.55,[0,0,-1],4.4).length,0,'open pair of leaves')
walk('jewellery row',[[31.64,721.25],[40.98,721.42],[40.98,724.31]])
assert.ok(data.push({x:35.43,z:723.84},space.height(35.43,723.84),.29,1.82,.34),'low tray between stalls')

walk('Defu at night',[[-340.84,589.32],[-340.27,581.46],[-339.91,573.14],[-338.38,566.48]])
walk('Defu east edge',[[-337.05,600],[-334.75,550]])
walk('Defu west edge',[[-339.68,555],[-342.073,607]])
walk('Defu west doorway',[[-338.59,581.46],[-343.92,581.46],[-346.5,581.46]],true)
walk('Defu east doorway',[[-338.03,569.79],[-333.21,569.79],[-331.12,569.79]],true)
const lane=visible(-338.58,581.46,2)
assert.ok(lane(-342.91,581.56,3.64,[0,0,-1],3.42).length,'vertical bar sign')
assert.ok(lane(-334.26,575.09,3.71,[0,0,-1],3.63).length,'projecting sign under gable')
for(const [x,z] of [[-334.02,568.413],[-342.25,583.014],[-342.63,590.9]]){
  const y=space.height(x,z)
  assert.ok(y>data.land(x,z)+.16,'missing footway '+[x,z])
}
walk('lecture aisle',[[172.79,659.99],[172.79,657.214],[182.147,657.214],[164.11,657.214]],true)
assert.ok(data.push({x:175.23,z:656.63},space.height(175.23,656.63),.37,1.82,.34),'bench')
walk('well porch',[[-314.73,748],[-311.74,747.8],[-309.73,747.08],[-307.29,747.13],[-307.21,745.96]],true)
walk('street wing',[[-317.11,746.1],[-318.04,746.94],[-323.65,746.87],[-328.45,748.61],[-327.48,753.43]],true)
for(const [x,z] of [[-320.537,740.605],[-308.38,745.91],[-312.619,751.82]]){
  assert.ok(data.push({x,z},space.height(x,z),.35,1.82,.34),'missing temple fixture '+[x,z])
}
const temple=visible(-314.73,749,2)
assert.ok(temple(-314.73,751.82,1.38,[1,0,0],2.15).length,'painted leaf')
assert.ok(temple(-314.73,742.94,1.09,[0,0,-1],1.38).length,'bronze rim')
assert.ok(temple(-308.38,745.91,1.64,[0,-1,0],1.94).length,'well water')
assert.equal(temple(-317.1,747.64,1.61,[0,0,-1],12).length,0,'temple footway')
walk('filial passage',[[472.7,593.85],[472.7,589.19],[470.23,589.19],[470.23,584.481],[472.6,584.481],[472.6,580.84]])
for(const a of [-1,1]){
  const x=472.7+a*27.48
  walk('inscriptions '+a,[[x,696.16],[x,702.75]])
  const wall=visible(x,699,2)
  assert.ok(wall(x,699.413,1.28,[a,0,0],2.763).length,'tablet in brick wall')
}
assert.ok(gallery(472.6,589.19,4.892,[0,0,-1],1.489).length,'carved stone crown')
walk('coffee service',[[-220.147,719.44],[-220.101,715.597],[-220.37,712.797],[-219.31,712.603]],true)
walk('tea service',[[-234.49,719.82],[-234.49,716.78],[-234.79,714.11],[-233.94,714.144]],true)
walk('noodle service',[[-214.1,719],[-214.01,714.728],[-214.291,712.034],[-214.987,712.16]],true)
for(const [x,z] of [[-218.335,712.5],[-215.989,712.247],[-232.923,714.073]]){
  assert.ok(data.push({x,z},space.height(x,z),.35,1.82,.34),'missing table '+[x,z])
}
const coffee=visible(-220.057,715.218,2)
for(const [x,z] of [[-218.368,712.452],[-218.311,712.548]]){
  assert.ok(coffee(x,z,1.35,[0,-1,0],.516).length,'latte '+[x,z])
}
assert.equal(coffee(-218.8,716.61,1.56,[-.107,0,-.994],2.44).length,0,'open shop window')
walk('temple footway',[[-332.22,762.546],[-294.95,747.441]])
for(const [x,z] of [[-328.99,761.67],[-314.73,755.91],[-298.97,749.43]]){
  assert.ok(space.height(x,z)>data.land(x,z)+.091,'temple paving '+[x,z])
}
assert.ok(space.height(-314.73,758.27)<data.land(-314.73,758.27)+.091,'street clear of paving')
walk('cafes on the bend',[[-236.02,718.991],[-190.51,713.879]])
walk('outer shop path',[[-231,719.6],[-185,714.4]])
// Keep to the shop side of the existing traffic signal at the junction.
walk('cafes on Xiangzimiao Street',[[-163.76,711.859],[-145.25,711.855],[-133.4,711.568],[-129.98,711.568],[-124.2,711.762],[-101.2,711.649]])
