import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {massing} from '../cities/xian/terrain/massing.js'
import {key,Survey,contains} from '../src/engine/survey/data.js'
import {refineBlocks,refineWing} from '../cities/xian/blocks/layout.js'
import {footprintOrder,restoreBlocks,signature} from '../cities/xian/blocks/levels.js'
import {BAY} from '../cities/xian/blocks/atlas.js'
import {drawBlocks} from '../cities/xian/blocks/view.js'

// North run of 40 from the survey, in both traversal orders. Keep the
// deck height independent of the solver so that the test also covers a
// future height revision, without changing the folded stair geometry.
const ring=[[-6738.375,7087.75],[-6735.5,7097.875],[-6670.75,7081],[-6673.125,7070.625]]
const west=[[-6800.75,7073.75],[-6797.5,7085.125],[-6742.625,7068.875],[-6745.125,7058]]
const name='绿地世纪城新里仕嘉公寓A区-40号楼'
function fixture(reverse=false,plan=ring){
  const data=Object.assign(Object.create(Survey.prototype),{
    buildings:[],walls:new Map(),lines:new Map(),places:[],
    land:()=>410,base:f=>f.baseY,zone:()=>1,blockHeight:()=>43
  })
  const f=data.obstacle((reverse?plan.toReversed():plan).flat(),410,reverse?49.4:71.4)
  const centre=i=>plan.reduce((sum,p)=>sum+p[i],0)/plan.length
  Object.assign(f,{x:centre(0),z:centre(1),type:2,flags:0,name:plan===west?name.replace('40','39'):name,profile:7<<16})
  data.buildings.push(f)
  return {f,data}
}

const original=fixture(),roofs=[]
refineBlocks(original.data,()=>false,f=>roofs.push(f))
assert.deepEqual(roofs,[original.f])
assert.ok(original.f.shijia)
const replay=fixture(),bytes=new Uint8Array(22)
const header=new DataView(bytes.buffer)
header.setUint32(0,signature,true)
header.setUint32(4,1,true)
header.setUint32(8,footprintOrder(original.data.buildings),true)
header.setUint32(12,1,true)
header.setUint16(16,Math.round(original.f.h*10),true)
restoreBlocks(replay.data,()=>false,bytes)
assert.deepEqual(replay.f.shijia,original.f.shijia)
{
  // A long view should keep the pair of stairs when the full tile unloads.
  const {data,f}=replay
  const id=key(Math.floor(f.x/256),Math.floor(f.z/256))
  data.blocks=new Map([[id,{buildings:[f]}]])
  data.grade=data.land
  const {node,cover}=massing(data,{},false)
  const eye=new PerspectiveCamera(50,1,.2,11000)
  eye.position.set(f.x,510,f.z-1700)
  eye.lookAt(f.x,454,f.z)
  eye.updateMatrixWorld()
  node.update(eye)
  const {geometry:g}=node.children[0]
  const {details,base}=g.attributes
  assert.equal(g.instanceCount,5)
  assert(details.getX(0)<=0)
  for(let i=1;i<5;i++){
    const rise=details.getX(i)
    assert(Math.abs(rise-(i%2?4.42:5.04))<.01)
    assert.ok(contains(f,base.getX(i),base.getZ(i)))
  }
  cover(id,true)
  node.update(eye)
  assert.equal(g.instanceCount,0)
}
for(const extra of [
  {name:name.replace('A区','B区')},{name:name.replace('40','43')},
  {x:-6200},{flags:4},{bot:8},{type:3}
]){
  const {data,f}=fixture()
  Object.assign(f,extra)
  refineWing(data,f)
  assert.equal(f.shijia,undefined)
}

function near(a,b,tolerance=.002){
  assert.ok(Math.abs(a-b)<tolerance,`${a} is not within ${tolerance} of ${b}`)
}
for(const reverse of [false,true]){
  const {data,f}=fixture(reverse)
  const before={pts:f.pts.slice(),h:f.h}
  refineWing(data,f)
  assert.deepEqual(before,{pts:f.pts,h:f.h})
  const walls=()=>[...new Set([...data.walls.values()].flat())]
  const added=walls()
  assert.ok(added.length>1)
  refineWing(data,f)
  assert.deepEqual(walls(),added)
  for(const o of added){
    if(o===f)continue
    assert.equal(o.bot,f.h)
    for(let i=0;i<o.pts.length;i+=2)assert.ok(contains(f,o.pts[i],o.pts[i+1]))
  }

  const [x,z]=ring[3],dx=ring[0][0]-x,dz=ring[0][1]-z
  const width=Math.hypot(dx,dz),c=dx/width,s=dz/width,deck=data.base(f)+f.h
  const at=(u,h,d)=>new Vector3(x+c*u-s*d,deck+h,z+s*u+c*d)
  const inward=new Vector3(s,0,-c),down=new Vector3(0,-1,0)
  assert.equal(data.trace(at(2,1.6,-6),new Vector3(c,0,s),width-4),width-4)
  for(let u=2;u<width-2;u+=.44){
    const p=at(u,0,-6)
    assert.equal(data.ground(p.x,p.z),deck)
    assert.equal(data.push(p,deck,.32,1.78,.4),false)
  }

  for(const level of [-2,-1,0,1,2]){
    const root=new Group()
    drawBlocks(root,data,data,level,{compact:{value:true}})
    function height(u,d,h){
      const p=at(u,8,d)
      const hit=new Raycaster(p,down,0,9).intersectObject(root)[0]
      near(hit.point.y,deck+h)
      near(data.ground(p.x,p.z),deck+h)
      near(data.trace(p,down,9),hit.distance,.17)
    }
    height(width/2,-.17,1.07)
    height(width/2,-1,0)
    const p=at(width/2,.75,-1)
    const out=inward.clone().negate()
    const wall=new Raycaster(p,out,0,2).intersectObject(root)[0]
    near(wall.distance,.666)
    near(data.trace(p,out,2),wall.distance)
    function facade(u){
      const p=at(u,-8.74,2)
      const hit=new Raycaster(p,inward,0,2.5).intersectObject(root)[0]
      assert.ok(hit,'Opening in the north wall')
      return hit.object.geometry.attributes.coat.getW(hit.face.a)
    }
    for(let u=.1;u<width;u+=.19)facade(u)
    const floors=Math.round(f.h/3.05)
    const podium=-(f.h-3.41)*(floors-2)/(floors-1)
    for(const door of [4,14]){
      const u=width*(door+.5)/19
      for(const side of [-1,1]){
        assert.equal(facade(u+side*.51),BAY.stairs)
        assert.equal(facade(u+side*5.07),BAY.loggia)
        const vent=u+side*7.43
        assert.equal(facade(vent),BAY.vent)
        // A thin plate over another solid face can flicker at distance.
        const slats=new Raycaster(at(vent,-8.74,2),inward,0,2.5)
        assert.equal(slats.intersectObject(root).length,1)
        // The projecting room and its lowest sill must not both draw
        // the same soffit. Overlapping faces flicker from the doorway.
        const below=at(u+side*5.28,podium-.48,.69)
        const up=new Raycaster(below,new Vector3(0,1,0),0,.72)
        const hit=up.intersectObject(root)
        assert.ok(hit.length)
        if(hit.length>1)assert.ok(hit[1].distance-hit[0].distance>.04)
      }
      height(u,-2,4.42)
      height(u,-4.2,5.04)
      height(u+.51,-.489,(4.42+.55)/2)
      const p=at(u+.51,3.22,2)
      const glass=new Raycaster(p,inward,0,4).intersectObject(root)[0]
      near(glass.distance,2.044+.89*(3.22-.55)/(4.42-.55))
      near(data.trace(p,inward,4),glass.distance,.042)
      const back=at(u,0,-5.05)
      assert.ok(data.push(back,deck,.32,1.78,.4))
      near(back.distanceTo(at(u,0,-4.81)),.32)
    }
  }
}
// Reproduce the two night comparisons at the east end of 39. Check the
// standing clearance and the near wall with both the world and the mesh.
for(const [x,z,h,yaw,pitch,fov,blocked] of [
  [-6744.144,7065.660,1.62,1.989632,.116964,55.91,true],
  [-6744.152,7065.623,1.8,1.990141,.114742,56.13,false]
]){
  const {data,f}=fixture(false,west),root=new Group()
  refineWing(data,f)
  drawBlocks(root,data,data,2,{compact:{value:true}})
  const y=data.base(f)+f.h
  assert.equal(data.ground(x,z),y)
  assert.equal(data.push({x,z},y,.34,1.78,.4),false)
  const camera=new PerspectiveCamera(fov,4/3,.1,200)
  camera.position.set(x,y+h,z)
  camera.lookAt(x+Math.sin(yaw),y+h+Math.tan(pitch),z-Math.cos(yaw))
  camera.updateMatrixWorld()
  const corner=new Raycaster()
  corner.setFromCamera({x:1,y:-1},camera)
  assert.equal(data.trace(camera.position,corner.ray.direction,2)<2,blocked)
  assert.equal(corner.intersectObject(root)[0]?.distance<2,blocked)
}
console.log('Shijia roof replay, parapet sightlines, clear route, glazed stairs and lift contacts')
