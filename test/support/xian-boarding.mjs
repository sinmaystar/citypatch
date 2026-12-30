import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Scene} from 'three'
import {layer} from '../../cities/xian/layers/guideway.js'
import {drawOverhead} from '../../cities/xian/overhead/view.js'
import {metroTraffic} from '../../cities/xian/railway/fleet.js'
import {platformReflection} from '../../cities/xian/rolling/platform.js'
import {local} from '../../cities/xian/overhead/survey.js'

const away={x:0,y:410,z:0}

// The near screen jamb can fall outside a portrait frame yet block
// the approach from the same spot on a landscape phone.
function clearView(root,view){
  const camera=new PerspectiveCamera(view.fov,2.24,.038,30)
  camera.position.set(view.x,view.y,view.z)
  camera.rotation.set(view.pitch,-view.yaw,0,'YXZ')
  camera.updateMatrixWorld()
  root.updateMatrixWorld()
  const ray=new Raycaster()
  ray.near=camera.near
  ray.far=9
  for(const x of [-1,-.8,-.5,0,.5,.8,1])for(const y of [-1,0,1]){
    ray.setFromCamera({x,y},camera)
    const opaque=ray.intersectObject(root,true).find(hit=>!hit.object.material.transparent)
    assert.ok(!opaque,'obstructed platform view at '+[x,y])
  }
}

export function boarding(data,count){
  let dispose
  const line=layer({data},{onDispose(fn){dispose=fn}})
  const initial=count(),scene=new Scene()
  const tick=metroTraffic(scene,data,{})
  const station=platformReflection(data.overhead.sites)
  const stops=list=>list.map(c=>c.code)
  assert.equal(line.outward.length,18)
  assert.deepEqual(stops(line.outward),stops(line.inward).reverse())
  assert.throws(()=>line.follow(true,NaN,false))
  let time=50,right=0,places=0
  for(const forward of [true,false])for(const call of forward?line.outward:line.inward){
    const {code,at,depart,wait,side}=call
    const q=data.overhead.sites.find(p=>p.shuttle===code)
    station.focus(wait)
    const {carStation:{value:origin},carFrame:{value:axis},carUprights:{value:wall}}=station.fields
    const [u,v]=local(q,wait.x,wait.z)
    const a=wait.x-origin.x,b=wait.z-origin.z
    assert.ok(Math.abs(a*axis.x+b*axis.y-u)<.001&&Math.abs(a*axis.z+b*axis.w-v)<.001)
    assert.ok(Math.abs(origin.y+origin.w-wait.y)<.02)
    assert.ok(wall.x>=Math.abs(u)&&wall.y>=Math.abs(v)&&wall.z>3.5&&wall.w>0)
    station.focus(away)
    assert.equal(wall.x,0,'No platform reflections in the city centre')
    const [id]=[...data.overhead.tiles].find(([,sites])=>sites.includes(q))
    const root=new Group()
    drawOverhead(root,data,{id},2,{})
    if(call.view)clearView(root,call.view)
    const doors=()=>root.children.filter(c=>c.position.length()>.05)
    assert.equal(doors().length,0)
    assert.equal(line.follow(forward,at-.78,true).aperture,0)
    const opening=line.follow(forward,at+1,true).aperture
    assert.ok(opening>.2&&opening<.8)
    const p=line.follow(forward,at+3,true)
    assert.equal(p.stop,code)
    assert.equal(p.speed,0)
    assert.equal(p.aperture,1)
    assert.equal(doors().length,2,'both leaves at the leading car')
    assert.ok(doors()[0].position.clone().add(doors()[1].position).length()<.001)
    const c=Math.cos(p.yaw),s=-Math.sin(p.yaw),dx=wait.x-p.x,dz=wait.z-p.z
    assert.ok(Math.abs(dx*c+dz*s-line.door)<.001)
    assert.ok(Math.abs((dz*c-dx*s)*side-2.654)<.001)
    assert.ok(Math.abs(wait.y-p.y-1.02)<.002)
    if(side>0)right++
    tick(time+=.128,wait)
    const train=scene.children[0].children.find(g=>g.children[0].position.distanceTo(p)<.001)
    assert.ok(train&&!train.children[0].visible&&train.children[1].visible)
    const half=line.follow(forward,depart-1.5,true).aperture
    assert.ok(half>.2&&half<.8)
    assert.equal(line.follow(forward,depart-.2,true).aperture,0)
    assert.equal(doors().length,0)
    line.follow(forward,at+3,true)
    tick(time+=.125,wait)
    line.release()
    tick(time+=.125,wait)
    assert.ok(train.children[0].visible)
    assert.ok(train.children[0].position.distanceTo(p)<.002,'jump on release')
    assert.equal(doors().length,0)
    root.traverse(o=>o.geometry?.dispose())
    tick(time+=.125,away)
    assert.equal(count(),initial)
    places++
  }
  assert.equal(right,10)
  const shidai=line.outward.find(c=>c.code==='shidai')
  const pose=line.follow(true,shidai.view.second,false)
  assert.ok(pose.speed>10&&shidai.at-shidai.view.second>7)
  assert.ok(pose.roll>.05)
  dispose()
  console.log('SkyShuttle door pairs, running positions and unloading',{places,right})
}
