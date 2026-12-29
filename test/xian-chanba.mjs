import {Group,Raycaster,Vector3} from 'three'
import {drawChanba} from '../cities/xian/chanba/view.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {claimsChanba} from '../cities/xian/chanba/layout.js'

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey),space=scene.createSpace(map)
const {data}=scene
for(const f of data.buildings.filter(claimsChanba)){
  assert.ok(scene.reserved(f))
  assert.ok(!data.tile(f.x,f.z).buildings.includes(f))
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
