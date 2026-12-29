import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {drawLintong} from '../cities/xian/lintong/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=scene
const space=scene.createSpace(plan)

// Fit the hall axes to the mapped corners of Pit One. The height, entrances
// and visitor route must agree with the actual ground and building index.
function pit(x,z){
  const c=.99942,s=.03406
  return [30404.1875+x*c-z*s,-13751.53125+x*s+z*c]
}

function visitor([x,z]){
  return {x,z,y:space.height(x,z)}
}

function walk(points){
  for(const route of [points,[...points].reverse()]){
    const p=visitor(route[0])
    for(const [u,v] of route.slice(1)){
      const {x,z}=p
      const n=Math.ceil(Math.hypot(u-x,v-z)/.147)
      for(let j=1;j<=n;j++){
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n
        assert.equal(space.move(p,a-p.x,b-p.z,.36,1.78,.208,'pedestrian'),false,'blocked at '+[a,b])
        const top=space.ground(a,b,p.y+.47)
        assert.ok(Math.abs(top-p.y)<.195,'step at '+[a,b,top-p.y])
        assert.ok(top>data.water(a,b)+.081,'water at '+[a,b])
        assert.ok(scene.ceiling(p)>p.y+2.112,'low clearance at '+[a,b])
        p.y=top
      }
    }
  }
}

function barrier(from,to){
  const p=visitor(from),start=p.y
  const dx=to[0]-p.x,dz=to[1]-p.z
  const n=Math.ceil(Math.hypot(dx,dz)/.125)
  for(let i=0;i<n;i++){
    if(space.move(p,dx/n,dz/n,.34,1.78,.45,'pedestrian'))return
    p.y=space.ground(p.x,p.z,p.y+.47)
    assert.ok(Math.abs(p.y-start)<.22,'fall at '+[p.x,p.z])
  }
  assert.fail('unprotected edge at '+to)
}

function hall(...points){walk(points.map(([x,z])=>pit(x,z)))}

for(const side of [-1,1]){
  hall([182,side*16],[142,side*16],[142,0],[84,0],[84,side*32],[-91,side*32],[-91,0],[-108,0])
  for(const x of [-86,-22,8,59,82])barrier(pit(x,32*side),pit(x,27*side))
  barrier(pit(120,0),pit(120,15*side))
  barrier(pit(149,9*side),pit(149,0))
}
for(const z of [-23,-16,0,17,23])barrier(pit(86,z),pit(80,z))
for(const z of [-21,0,21])barrier(pit(-92,z),pit(-86,z))
for(const z of [-10,-5,0,5,10])hall([142,z],[94,z])
for(const p of [pit(89,0),pit(118,0),pit(17,-31)])assert.ok(scene.enclosed(visitor(p)))
for(const p of [pit(143,10),pit(-100,0),pit(-10,39)])assert.ok(!scene.enclosed(visitor(p)))
for(const p of [pit(131,3),pit(91,-26),pit(92,25)])assert.ok(scene.stairs(visitor(p)))
const east=visitor([30488.1,-13748.67])
assert.ok(!space.move(east,0,0,.36,1.79,.18))
assert.ok(east.y-data.land(...pit(47,0))>6.5)
assert.ok(east.y-space.height(...pit(40,31))>1.42)
assert.ok(data.ground(...pit(2,0))-east.y>16)

function rendered(level){
  const root=new Group(),u={}
  for(const id of data.lintong.tiles.keys())drawLintong(root,data,{id},level,u)
  root.updateMatrixWorld(true)
  const staticMeshes=[],sculptures=[]
  root.traverse(node=>{
    if(!node.isMesh)return
    const g=node.geometry
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius),'invalid streamed geometry')
    if(node.isInstancedMesh){
      // Match one distance level of each group when probing the floor.
      if(node.parent.children.at(-1)===node)sculptures.push(node)
    }else staticMeshes.push(node)
  })
  const down=new Vector3(0,-1,0)
  const cast=(origin,direction,range,objects=staticMeshes)=>
    new Raycaster(origin,direction,0,range).intersectObjects(objects,false)[0]
  if(level>=1){
    for(const [x,z] of [[85,0],[89,13],[91,-26.35],[88,24.55],[110,-6],[132,0],
      [137.91,7],[143,15],[31,31.7],[-12,-33],[-92,4],[-99,0]].map(p=>pit(...p))){
      const y=space.height(x,z)
      const hit=cast(new Vector3(x,y+.37,z),down,.68)
      assert.ok(hit&&Math.abs(hit.point.y-y)<.041,'floor at '+[x,z,y,hit?.point.y])
    }
    for(const z of [-10,-5,0,5,10]){
      const [x,b]=pit(132,z)
      assert.ok(!cast(new Vector3(x,east.y+1.64,b),new Vector3(-.99942,0,-.03406),39),'closed doorway')
    }
  }
  if(level===2){
    const eye=new Vector3(east.x,east.y+1.62,east.z)
    const axis=new Vector3(-.99942,0,-.03406)
    assert.ok(!cast(eye,axis,158),'blocked hall')
    const back=cast(eye.clone().add(new Vector3(0,0,13)),axis,200)
    assert.ok(back&&back.distance>158&&back.distance<182,'missing west wall')
    assert.ok(data.trace(eye,axis,160)>157,'blocked sightline')
    for(const z of [-20,-13,-8,0,7,13,20]){
      const [x,b]=pit(4,z)
      const roof=cast(new Vector3(x,515,b),down,35)
      assert.ok(roof&&Math.abs(roof.point.y-data.ground(x,b))<.13,'roof at '+[x,b])
    }
    // First and last lanes of the central formation as well as the middle.
    for(const z of [-21.68,0,21.68]){
      let count=0
      for(let i=-6;i<=6;i++){
        const [x,b]=pit(76,z+i*.21)
        const hit=cast(new Vector3(x,483.77,b),axis,9,sculptures)
        if(hit&&hit.distance>0)count++
      }
      assert.ok(count>=7,'missing warrior ranks at '+z)
    }
  }
  const size=staticMeshes.reduce((n,m)=>n+m.geometry.index.count,0)
  root.traverse(m=>{
    if(m.isInstancedMesh)m.dispose()
    if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()
  })
  return size
}
const [far,near,full]=[-2,1,2].map(rendered)
assert.ok(far<near&&near<full)
console.log('Verified Lintong visitor routes, protected archaeology and streamed geometry.')
