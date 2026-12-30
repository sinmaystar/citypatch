import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {drawPaving} from '../cities/xian/streets/paving.js'
import {drawWei} from '../cities/xian/wei/view.js'
import {checkLayout} from '../plugins/fishing/build.mjs'
import {cycles} from '../plugins/cycling/motion.js'

const packed=readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url))
const layout=layoutSurface(gunzipSync(packed),survey)
const {data}=layout,space=layout.createSpace(map)
const foot={step:.31,radius:.36,headroom:1.82}

function travel(label,points,body=foot){
  const [[x,z]]=points,{step,radius,headroom}=body
  const p={x,z,y:space.ground(x,z,data.land(x,z)+.3)}
  let distance=0
  for(const [u,v] of points.slice(1)){
    const d=Math.hypot(p.x-u,p.z-v)
    distance+=d
    for(let i=Math.ceil(d/.19);i>0;i--){
      const hit=space.move(p,(u-p.x)/i,(v-p.z)/i,radius,headroom,step,body===foot?'pedestrian':'ground')
      assert.ok(!hit,label+' blocked at '+JSON.stringify(p))
      const h=space.ground(p.x,p.z,p.y+step)
      assert.ok(Math.abs(h-p.y)<=step,label+' drop at '+JSON.stringify(p))
      assert.ok(h>data.water(p.x,p.z),label+' flooded at '+JSON.stringify(p))
      p.y=h
    }
    assert.ok(Math.hypot(p.x-u,p.z-v)<.001)
  }
  console.log(label,Math.round(distance),'m')
}

const wetland={left:-5488,right:-2261,top:-16516,bottom:-15616}
const paths=data.ways.filter(f=>f.type===20&&f.left>=wetland.left&&f.right<=wetland.right&&
  f.top>=wetland.top&&f.bottom<=wetland.bottom)
function vertices(f){
  return Array.from({length:f.pts.length/2},(_,i)=>[f.pts[i*2],f.pts[i*2+1]])
}
const bike=paths.filter(f=>f.name==='渭河绿道').flatMap(vertices)
bike.push([-3307.375,-16316.5],[-3275.625,-16321.5])
bike.sort((a,b)=>a[0]-b[0])
assert.deepEqual(bike[0],[-5487.5,-15670.125])
assert.deepEqual(bike.at(-1),[-2261.875,-16515.25])
travel('Under the airport motorway and Line 14',bike,cycles.bike)
travel('Back to the western ponds',bike.toReversed(),cycles.bike)

const deck=paths.find(f=>f.pts[0]===-4087)
const landing=[-4087,-15979.125],cast=[-4126.5,-15894.9]
travel('Lagoon to the Wei',[...vertices(deck).reverse(),[-4093,-15962],[-4113,-15947],[-4137,-15914],[-4131,-15903],cast])
travel('West boardwalk',paths.filter(f=>f.flags===1&&f.pts[0]!==-4659.375&&f.pts[0]!==-4087)
  .sort((a,b)=>b.pts[0]-a.pts[0]).flatMap(vertices).toReversed().slice(0,-1))
const [x,z]=cast
checkLayout({space,sites:[{id:'wei',name:'渭河',x,z,yaw:2.635}]})
assert.ok(data.water(x,z)>data.land(x,z))
assert.ok(space.height(x,z)>data.water(x,z))
assert.ok(space.ground(...landing)<data.land(...landing)+.26)

const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.4)
for(const level of [0,1,2]){
  const ground=new Group(),paving=new Group(),u={}
  for(const id of data.wei.tiles.keys())drawWei(ground,data,{id},level,u)
  const seen=new Set()
  for(const [a,b] of [[-4543.61,-16097.75],[-4096,-16172.4],[-3222,-16331.75],
    [-4087.16,-16014.2],[-4065.75,-16048.875],[-4407.07,-16001.99],cast]){
    const h=space.height(a,b,data.grade(a,b)+.32)
    const tile=data.tile(a,b)
    if(!seen.has(tile.id)){
      drawPaving(paving,data,tile,level,u)
      seen.add(tile.id)
    }
    ray.ray.origin.set(a,h+.19,b)
    const hit=ray.intersectObject(ground)
    assert.ok(hit.length&&Math.abs(hit[0].point.y-h)<.05,'No matching floor at '+[level,a,b,h])
    assert.equal(ray.intersectObject(paving).length,0,'Second floor in the street mesh at '+[level,a,b])
  }
  for(const root of [ground,paving])for(const child of root.children)child.geometry.dispose()
}
