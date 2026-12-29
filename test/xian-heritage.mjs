import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Survey} from '../src/engine/survey/data.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {Space} from '../src/engine/space.js'
import {claimsHeritage,installHeritage} from '../cities/xian/heritage/layout.js'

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

const {Box3,Group,Raycaster,Vector3}=await import('three')
const {drawHeritage}=await import('../cities/xian/heritage/view.js')
for(const [x,z,h] of [[-60.625,-1.3125,36],[-384.375,-84.5,34]]){
 for(const level of [2,1,0,-1,-2]){
  const tile=data.tile(x,z)
  const root=new Group()
  drawHeritage(root,data,tile,level,{})
  const box=new Box3().setFromObject(root)
  const ground=data.land(x,z)
  assert.ok(Math.abs(box.max.y-ground-h)<.02,'Tower height drift on LOD '+level)
  const trace=(u,v)=>new Raycaster(new Vector3(u,ground+1.66,v),new Vector3(0,0,-1),0,54).intersectObject(root)
  assert.equal(trace(x,z+25).length,0,'A rendered surface seals the arch')
  assert.ok(trace(x+7,z+25).length>0,'No masonry by the arch')
  if(h===36){
   const northMouth=new Raycaster(new Vector3(x,ground+1.6,z-19),new Vector3(1,0,0),0,4)
   assert.equal(northMouth.intersectObject(root).length,1,'Overlapping stair cap in north vault')
  }
 }
}
console.log('Bell and drum towers: rendered tunnel clearances and skyline at every level')
for(const [x,z,h] of [[1512.6875,4570.65625,64.517],[-520.4375,2240.625,43.94]]){
 for(const level of [2,1,0,-1,-2]){
  const root=new Group()
  drawHeritage(root,data,data.tile(x,z),level,{})
  const ground=data.land(x,z),bounds=new Box3().setFromObject(root)
  assert.ok(Math.abs(bounds.max.y-ground-h)<.02,'Pagoda crown at level '+level)
  const south=new Raycaster(new Vector3(x,ground+9,z+31),new Vector3(0,0,-1),0,31)
  assert.ok(south.intersectObject(root).length,'Pagoda invisible from the courtyard')
 }
}
console.log('Pagoda heights and south facades at all five distances')

for(const gate of data.heritage.filter(s=>s.gate)){
 const {x,y,z,d}=gate
 walk('Temple gate',[[x,z+d+1],[x,z-d-1]],0)
 for(const level of [2,1,0,-1]){
  const root=new Group()
  drawHeritage(root,data,data.tile(x,z),level,{})
  const through=u=>new Raycaster(new Vector3(u,y+1.8,z+d+1),new Vector3(0,0,-1),0,2*d+2).intersectObject(root)
  assert.equal(through(x).length,0,'Rendered gate is obstructed')
  assert.ok(through(x+2.5).length,'Missing gatehouse wings')
 }
}
console.log('Temple entrances: pedestrian routes and rendered gates')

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
