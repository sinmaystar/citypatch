import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4} from 'three'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {roadBlocked} from '../../src/engine/hulls.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {destructionSolids} from '../../src/engine/destruction/solids.js'

function street(){
  const data=new Survey(new Uint8Array(520),{grid:{x:-64,z:-64,width:16,height:16,step:8},projection:{}})
  data.land=()=>2
  const solids=destructionSolids(data)
  const removed=new Set()
  data.destruction={structures:{hides:f=>removed.has(f),encloses:()=>false},solids}
  const space=new Space(surveySurface({},data))
  return {data,solids,removed,space}
}

test('street placement can check a damaged footprint while assembling the city surface',()=>{
  const {data,solids}=street()
  const block={x:0,z:0,w:2,d:2,y:1.9,top:4.1}
  solids.set({},[block,{...block,x:4,y:6,top:7},{...block,x:8,traceOnly:true}])
  data.surface=(x,z)=>data.inside(x,z)?data.land(x,z):data.land(x,z)+.184
  assert.equal(data.surface(0,0),2)
  assert.equal(data.surface(4,0),2.184)
  assert.equal(data.surface(8,0),2.184)
})

test('a breach opens the right prism only and respects jambs, headroom, floors and hulls',()=>{
  const {data,space,solids,removed}=street()
  const front=data.obstacle([-6,0,6,0,6,9,-6,9],2,15)
  const neighbour=data.obstacle([-2,6,2,6,2,10,-2,10],2,10)
  const sight=(x=0,y=3)=>space.trace(V(x,y,-3),V(0,0,1),20)
  const through=(height=2,width=1.7)=>roadBlocked(space,{p:V(0,2.01,0),yaw:0,
    spec:{width,length:3,height}},.23,height)
  assert.equal(sight(),3)
  assert.equal(space.ground(0,2),17)
  assert.equal(through(),true)
  removed.add(front)
  const post={x:3.6,z:.15,w:4.8,d:.3,y:1.5,top:6}
  solids.set(front,[post,{...post,x:-3.6},{...post,x:0,w:2.4,y:4.2},
    {pts:front.pts,y:5.8,top:6}])
  assert.equal(sight(),9)
  assert.equal(data.inside(0,2),null)
  assert.equal(data.inside(0,7),neighbour)
  assert.equal(space.ground(0,2),6)
  assert.equal(space.ground(0,2,4),2)
  assert.equal(data.soffit(0,2,2),5.8)
  assert.equal(data.soffit(0,.05,2),4.2)
  assert.ok(Math.abs(space.trace(V(0,4,2),V(0,1,0),10)-1.8)<1e-6)
  assert.equal(through(),false)
  assert.equal(through(2.6),true)
  assert.equal(through(1.7,2.8),true)
  assert.equal(sight(1.5),3)
  assert.equal(sight(0,4.4),3)
  assert.equal(solids.contact(V(2,3,0)).owner,front)
  assert.equal(solids.contact(V(2,3,0)).solid,post)
  assert.equal(solids.contact(V(0,3,0)),undefined)
  const walk=V(0,2,-1.5)
  for(let k=0;k<30;k++)space.move(walk,0,.12,.34,1.77,.45)
  assert.ok(walk.z>1.9)
  const blocked=V(2,2,-1.5)
  for(let k=0;k<30;k++)space.move(blocked,0,.12,.34,1.77,.45)
  assert.ok(blocked.z<-.32)
  solids.set(front,[])
  assert.equal(space.ground(0,2),2)
  assert.equal(sight(1.5),9)
  assert.equal(space.ground(0,7),12)
})

test('a rotated slab crosses bins and a moved owner leaves no invisible blocks',()=>{
  const {space,solids}=street()
  const owner={}
  const slab={x:16,z:16,w:8,d:.4,y:2,top:2.9,yaw:Math.PI/4,material:'metal'}
  solids.set(owner,[slab])
  assert.equal(space.ground(15,15),2.9)
  assert.equal(space.ground(17,17),2.9)
  assert.equal(space.ground(15,17),2)
  assert.equal(space.impact(V(17,2.9,17)).kind,'metal')
  const impact=space.trace(V(15,2.6,12),V(0,0,1),10)
  assert.ok(Math.abs(impact-3+.2*Math.SQRT2)<1e-6)
  assert.equal(space.trace(V(11,4,16),V(1,0,0),8),8)
  solids.set(owner,[{...slab,x:-16,z:-16}])
  assert.equal(space.ground(15,15),2)
  assert.equal(space.trace(V(15,2.6,12),V(0,0,1),8),8)
  assert.equal(space.ground(-16,-16),2.9)
  const v={p:V(-16,2,-16),yaw:0,spec:{width:2.2,length:5,height:2}}
  assert.equal(roadBlocked(space,v,.2,2),true)
  solids.set(owner,[{...slab,x:-16,z:-16,traceOnly:true}])
  assert.equal(roadBlocked(space,v,.2,2),false)
  assert.equal(space.ground(-16,-16),2)
  assert.ok(space.trace(V(-16,3,-16),V(0,-1,0),1)<.11)
})

test('the depression covers unmarked asphalt and road strips without changing the survey grade',()=>{
  const {space,data}=street()
  data.destruction.asphalt={depression:x=>x<1?.6:0,elevation:(x,z,y)=>x<1?y-.6:y}
  assert.equal(space.ground(0,0),1.4)
  assert.equal(space.height(0,0),1.4)
  assert.equal(space.land(0,0),2)
  data.lines.set(0,[{h:5,top:0,bottom:0,left:-9,right:9,pts:[-9,0,9,0]}])
  assert.ok(Math.abs(space.ground(0,0)-1.465)<1e-6)
  assert.equal(space.ground(3,0),2.065)
})

test('a concave slab can catch a turned chassis between its bumper probes',()=>{
  const {space,solids}=street()
  const owner={}
  const vehicle={p:V(0,2,0),yaw:Math.PI/4,spec:{width:2,length:6,height:2}}
  const blocked=(step=.18)=>roadBlocked(space,vehicle,step,2)
  const beam={pts:[-1.24,.67,-.96,.84,-.92,1.07,-1.04,1.06,-1.24,.91],y:2,top:2.4}
  solids.set(owner,[beam])
  assert.equal(blocked(),true)
  assert.equal(blocked(.41),false)
  solids.set(owner,[{...beam,y:4.1,top:4.3}])
  assert.equal(blocked(),false)
  solids.set(owner,[beam])
  vehicle.yaw=-Math.PI/4
  assert.equal(blocked(),false)
  solids.set(owner,[{pts:[-7,-7,7,-7,7,7,-7,7],y:2.4,top:2.7}])
  assert.equal(blocked(),true)
})

test('feet, ceiling, oblique rays and the impact normal follow an inclined plate on both sides of a bin',()=>{
  const {solids,space,data}=street()
  const slab={x:16,z:2,pts:[10,0,22,0,22,4,10,4],y:4.78,top:5,riseX:.25,riseZ:-.1}
  solids.set({},[slab])
  for(const [x,z] of [[11,1],[15.9,2],[16.1,2],[21,3]]){
    const cap=5+(x-16)*.25-(z-2)*.1
    assert.equal(space.ground(x,z),cap)
    assert(Math.abs(space.trace(V(x,10,z),V(0,-1,0),12)-(10-cap))<1e-6)
    assert(Math.abs(space.trace(V(x,2.01,z),V(0,1,0),7)-(cap-.22-2.01))<1e-6)
    const normal=V(-.25,1,.1).normalize()
    assert(solids.contact(V(x,cap,z)).normal.distanceTo(normal)<1e-6)
    assert(solids.contact(V(x,cap-.22,z)).normal.distanceTo(normal.negate())<1e-6)
  }
  assert(Math.abs(data.soffit(20,2,2)-5.78)<1e-6)
  assert(Math.abs(space.trace(V(12,5,2),V(1,0,0),12)-4)<1e-6)
  assert(Math.abs(space.trace(V(23,6.4,2),V(-1,0,0),20)-1)<1e-6)
  assert.equal(data.push(V(20,2,2),2,.31,1.84,.33),false)
})

test('a spinning pitched panel changes bins, moves its ceiling and retires on the landing tick',()=>{
  const {solids,space,data}=street(),owner={}
  const panel={kind:'slab',x:0,z:0,pts:[-2,-1,2,-1,2,1,-2,1],y:0,top:.22,riseX:.24,riseZ:-.1}
  const body={pieces:[panel],pose:new Matrix4().makeTranslation(-23,5,17)}
  solids.set(owner,[],[body])
  const ahead=(x,z)=>solids.barriersIn(x-1,z-2,x+1,z+2)
  assert(ahead(-23,17))
  assert(!ahead(17,-15))
  const vehicle={p:V(-23,4,17),yaw:0,spec:{width:1.9,length:4,height:2}}
  assert(roadBlocked(space,vehicle,.16,2))
  assert(solids.footprint(owner).right<0)
  for(const [x,z,angle] of [[-16,16,.06],[.2,0,.25],[16,-16,.65],[17,-15,-.38]]){
    body.pose.makeRotationZ(angle).setPosition(x,5,z)
    solids.refit(owner)
    assert(ahead(x,z))
    const normal=V(-.24,1,.1).transformDirection(body.pose)
    const cap=V(0,.22,0).applyMatrix4(body.pose)
    const bottom=V(0,0,0).applyMatrix4(body.pose)
    assert(Math.abs(space.ground(cap.x,cap.z)-cap.y)<1e-6)
    assert(Math.abs(data.soffit(bottom.x,bottom.z,2)-bottom.y)<1e-6)
    assert(solids.contact(cap).normal.distanceTo(normal)<1e-6)
    const start=cap.clone().addScaledVector(normal,8)
    assert(Math.abs(solids.trace(start,normal.clone().negate(),10)-8)<1e-6)
    assert.equal(roadBlocked(space,vehicle,.16,2),false)
    const bounds=solids.footprint(owner)
    assert(bounds.left<x&&bounds.right>x&&bounds.top<z&&bounds.bottom>z)
  }
  vehicle.p.set(17,4,-15)
  assert(!ahead(-23,17))
  assert(roadBlocked(space,vehicle,.16,2))
  body.landed=true
  solids.refit(owner)
  assert(!ahead(17,-15))
  assert.equal(solids.hasBarriers,false)
  assert.equal(solids.footprint(owner),undefined)
  assert.equal(space.ground(17,-15),2)
  assert.equal(roadBlocked(space,vehicle,.16,2),false)
})

test('people and cars pass under the raised end of a toppling wall but hit the low end',()=>{
  const {solids,space,data}=street()
  const wall={kind:'wall',x:0,z:0,w:6,d:.28,y:0,top:9,yaw:0}
  const body={pieces:[wall],pose:new Matrix4().makeRotationX(Math.PI/4).setPosition(0,2,0)}
  solids.set({},[],[body])
  const car=z=>roadBlocked(space,{p:V(0,2,z),yaw:0,spec:{width:1.7,length:3,height:2}},.18,2)
  const pedestrian=z=>data.push(V(0,2,z),2,.28,1.8,.25)
  assert(Math.abs(space.ground(0,5)-(7+.14*Math.SQRT2))<1e-6)
  assert(Math.abs(space.trace(V(0,3.4,8),V(0,0,-1),12)-(6.6-.14*Math.SQRT2))<1e-6)
  assert.equal(car(5.3),false)
  assert.equal(pedestrian(5),false)
  assert.equal(data.inside(0,5),null)
  assert.equal(car(1.2),true)
  assert.equal(pedestrian(1),true)
  assert(data.inside(0,1))
  assert.equal(pedestrian(2.4),false)
  assert.equal(car(3.4),true)
})

test('long descending shots still meet a tilted slab exactly on a four-bin corner',()=>{
  const {solids}=street()
  const slab={x:16,z:-16,pts:[12,-20,20,-20,20,-12,12,-12],y:4.78,top:5,riseX:.25,riseZ:-.1}
  solids.set({},[slab,{x:16,z:-16,w:10,d:10,y:1,top:2}])
  const corner=V(16,5,-16)
  for(const x of [-2,2])for(const z of [-2,2]){
    const direction=V(x,-1,z).normalize()
    const start=corner.clone().addScaledVector(direction,-1248)
    assert(Math.abs(solids.trace(start,direction,1400)-1248)<1e-7)
    assert.equal(solids.trace(start,direction,1247.99),1247.99)
    assert(Math.abs(solids.trace(corner.clone().addScaledVector(direction,-.33),direction,1)-.33)<1e-7)
  }
})
