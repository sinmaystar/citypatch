import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import {drawTang} from '../cities/xian/tang/view.js'
import {besideTang,tangReflection} from '../cities/xian/tang/reflection.js'

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const layout=layoutSurface(bytes,survey)
const {data}=layout
const space=layout.createSpace(map)
const district=data.tang

function walk([x,z],[u,v],radius){
  const actor={x,z,y:space.height(x,z)}
  const n=Math.ceil(Math.hypot(u-x,v-z)/.229)
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n,y=space.height(a,b)
    assert.equal(space.move(actor,a-actor.x,b-actor.z,radius,1.78,.2),false,'blocked at '+[a,b])
    assert.ok(Math.abs(y-actor.y)<.2,'step at '+[a,b,actor.y,y])
    assert.ok(y>data.water(a,b)+.08,'wet deck at '+[a,b])
    actor.y=y
  }
}

function route(points,radius=.38){
  for(let i=1;i<points.length;i++)walk(points[i-1],points[i],radius)
}

// From the lotus court, climb to the main room and descend to the gate.
// Both vaulted side crossings and the two independent staircases work too.
function palace(){
  route([[2401,5132],[2401,5311]])
  route([[2401,5252],[2401,5161]])
  for(const z of [5199,5218.5]){
    route([[2357,z],[2379.64,z]])
    route([[2422.4,z],[2445,z]])
  }
  for(const x of [2369.5625,2432.4375])route([[x,5218.5],[x,5262.4]])
  route([[2348,5154.125],[2455.75,5154.125]],1.12)
  route([[2357.25,5314.75],[2446.375,5314.75]],1.12)
}

// Travel from the lakeside stop onto the jetty, around the first pavilion,
// and out across the other branches. The original angling site stays open.
function easternBank(){
  route([[2746,5130],[2747.875,5134.875],[2746.375,5136.375],[2730.25,5138.25],
    [2727.25,5138.25],[2727.25,5124.75],[2734.75,5124.75]])
  route([[2741.3,5035.25],[2725.625,5035.25],[2725.625,5057.6],[2733.6,5057.6]])
  route([[2546,4958],[2546,4954.75]])
  route([[2615,4924],[2615,4945]])
  route([[2596.79,4975.34],[2591.15,4982]])
  route([[2288.5,5063.125],[2287.625,5052.375]])
  route([[2471.375,5057.9],[2471.375,5055.5]])
}

function actors(){
  const position=(x,z)=>({x,z,y:space.height(x,z)})
  for(const [x,z] of [[1476,5502.25],[1468,5044],[1550,5835],[2401,5205],[2725.625,5048]]){
    const p=position(x,z)
    assert.ok(district.indoors(p),'missing canopy at '+[x,z])
    assert.ok(!district.indoors({...p,y:p.y+45}))
  }
  for(const [x,z] of [[2401,5158],[2546,4958],[2746,5130],[2401,5177],[1501,5430],[2592,4981]]){
    assert.ok(!district.indoors(position(x,z)),'phantom canopy at '+[x,z])
  }
  for(const [x,z] of [[1510.75,5000.6],[2401,5179],[2369.56,5241]]){
    const p=position(x,z)
    assert.ok(district.stairs(p),'missing stairs at '+[x,z])
    assert.ok(!district.stairs({...p,y:p.y+16}))
  }
  for(const {from:[x,z],to:[a,b],y} of district.paths){
    if(x<1900)continue
    assert.ok(Math.hypot(x-a,z-b)>=6)
    for(let i=0;i<=10;i++){
      const u=x+(a-x)*i/10,v=z+(b-z)*i/10
      const floor=data.surface(u,v,y+.19)
      assert.ok(Math.abs(y-floor)<.17,'visitor floor at '+[u,v])
      assert.ok(!data.push({x:u,z:v},floor,.39,1.86,.17),'visitor obstruction at '+[u,v])
    }
  }
}

const probes=[[2401,5145],[2401,5173.78],[2401,5202.7],[2401,5236.16],[2401,5301],
  [2369.56,5199],[2432.44,5218.5],[2615,4934],[2725.625,5035.25],[2727.25,5124.75],
  [2592,4981],[2471.375,5057.9]]
const tiles=[]
for(const [id,sites] of district.tiles){
  if(!sites.some(p=>p.x>1900))continue
  const tile=data.blocks.get(id)
  assert.ok(tile,'missing anchor tile '+id)
  tiles.push(tile)
  for(const p of sites){
    if(p.kind!=='walkway')continue
    const a=Math.sin(p.angle)*p.d*.5,b=Math.cos(p.angle)*p.d*.5
    route([[p.x+a,p.z-b],[p.x-a,p.z+b]])
    probes.push([p.x,p.z])
  }
}

function meshes(level){
  const root=new Group()
  const uniforms={}
  for(const tile of tiles)drawTang(root,data,tile,level,uniforms)
  let count=0
  for(const mesh of root.children){
    const g=mesh.geometry
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius))
    count+=g.index.count/3
  }
  const down=new Vector3(0,-1,0)
  if(level>=0)for(const [x,z] of probes){
    const y=space.height(x,z)
    const ray=new Raycaster(new Vector3(x,y+.19,z),down,0,.38)
    const hit=ray.intersectObjects(root.children)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'floor at '+[level,x,z,y,hit?.point.y])
  }
  for(const mesh of root.children)mesh.geometry.dispose()
  root.clear()
  return count
}

function water(id,point){
  const layer=besideTang([...point,...point])
  assert.equal(layer,id)
  const result=tangReflection(district,layer)
  assert.ok(result.uniforms.tgPlots.value.length>0)
  result.uniforms.tgLights?.value.dispose()
}

palace()
easternBank()
actors()
assert.equal(besideTang([0,0,0,256,0,256]),0)
water(1,[2400,428.564,5037])
const tris=[-2,0,1,2].map(meshes)
assert.ok(tris.every((n,i)=>i===0||n>tris[i-1]))
palace()
easternBank()
console.log('Lake walks',tiles.length,'tiles,',probes.length,'floor probes, triangles by level',tris)
