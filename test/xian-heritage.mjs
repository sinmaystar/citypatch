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
