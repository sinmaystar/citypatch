import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Survey} from '../src/engine/survey/data.js'
import {Space} from '../src/engine/space.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {plain} from '../cities/xian/geo/grade.js'
import {claimsZhonglou,installZhonglou} from '../cities/xian/zhonglou/layout.js'

const input=name=>readFileSync(new URL('../cities/xian/'+name,import.meta.url))
const bytes=gunzipSync(input('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(input('survey.json')))
data.readVectors(bytes)
data.grade=plain(data)
data.land=(x,z)=>{
 const y=data.grade(x,z)
 return data.zhonglou?data.zhonglou.land(x,z,y):y
}
for(const name of ['开元商城(钟楼店)','钟楼饭店','陕西文宝斋']){
 assert.equal(data.buildings.filter(f=>f.name===name&&claimsZhonglou(f)).length,1,name)
}
for(const name of ['西安钟楼','西安鼓楼','Drum Tower Tickets']){
 assert.ok(data.buildings.some(f=>f.name===name&&!claimsZhonglou(f)),name)
}
for(const [id,list] of data.walls)data.walls.set(id,list.filter(f=>!claimsZhonglou(f)&&f.name!=='西安城墙'))
const base=data.surface.bind(data)
const layer=installZhonglou(data)
data.surface=(x,z,top=Infinity)=>layer.surface(x,z,top,base(x,z,top))
const space=new Space(surveySurface({},data))
function free(x,z){
 const y=space.height(x,z)
 assert.equal(space.move({x,y,z},0,0,.38,1.8,.18),false,[x,z].join())
}
for(const {x,z} of [...JSON.parse(input('map.json')).stops,...JSON.parse(input('plugins/cycling.json')).vehicles,
 ...JSON.parse(input('plugins/driving.json')).vehicles])if(Math.hypot(x+61,z)<360)free(x,z)
for(let i=0;i<144;i++){
 const a=i*Math.PI/72
 for(const r of [46,54,63.676])free(-61.494+r*Math.cos(a),-.272+r*Math.sin(a))
}

function walk(x,z,a,b,upper=0){
 const n=Math.ceil(Math.hypot(a-x,b-z)/.117)
 const p={x,z,y:space.height(x,z,data.land(x,z)+upper+.32)}
 const start=p.y
 for(let i=0;i<n;i++){
  assert.ok(!space.move(p,(a-x)/n,(b-z)/n,.38,1.8,.18),JSON.stringify(p))
  const next=space.ground(p.x,p.z,p.y+.18)
  assert.ok(Math.abs(p.y-next)<=.18,JSON.stringify({p,next}))
  p.y=next
 }
 assert.ok(Math.hypot(p.x-a,p.z-b)<.001)
 return p.y-start
}
for(const [x,z,a,b] of [[-130,-46,-145,-61],[-193,-38,-161,-38],[-155,-86,-155,-60]]){
 const drop=walk(x,z,a,b)
 assert.ok(drop< -1.8&&drop> -3.4)
 assert.ok(Math.abs(drop+walk(a,b,x,z))<.01)
}
walk(-320,-45,-240,-45)
for(const [x,z,a,b] of [[12.7071,65.8787,36.0416,89.2132],[9.8787,68.7071,33.2132,92.0416]]){
 const climb=walk(x,z,a,b)
 assert.ok(climb>5.4&&climb<5.9)
 assert.ok(Math.abs(climb+walk(a,b,x,z,6))<.01)
}
// Facing the street, the left flight leads to a loop around the open well.
const local=(u,v)=>[12+Math.SQRT1_2*(v-u),68+Math.SQRT1_2*(u+v)]
const loop=[[-2,31],[-15.4,31],[-15.4,5],[15.4,5],[15.4,31],[-2,31]]
for(let i=1;i<loop.length;i++){
 const gain=walk(...local(...loop[i-1]),...local(...loop[i]),6)
 assert.ok(Math.abs(gain)<.01)
}
for(const [u,v] of [[0,2],[0,8],[13.25,17],[-13.25,17],[0,29]]){
 const [x,z]=local(u,v)
 const y=space.height(...local(0,5),data.land(x,z)+7)
 assert.ok(space.move({x,y,z},0,0,.38,1.8,.18),[u,v].join())
}
walk(-365,-38,-365,-61)
assert.ok(data.inside(27,48),'curved shop front')
assert.ok(data.inside(18.647,87.375),'display cabinet')
assert.ok(data.inside(-130,76),'hotel')
assert.ok(data.inside(19,-76),'post office')
console.log('Clear roundabout, three courtyard approaches, gallery loop, guardrails and both stairs.')
