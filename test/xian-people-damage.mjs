import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {damageWorld} from '../src/engine/damage.js'
import {installLife} from '../cities/xian/life/layout.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import {layer} from '../cities/xian/layers/crowd-actors.js'
import {dress} from '../cities/xian/life/wardrobe.js'
import {pose} from '../cities/xian/life/pose.js'

const eye=new Vector3(30000,410,30010)
function street(blocked=false){
  const flat=()=>410
  const trace=(_,__,range)=>range
  const data={surface:flat,grade:flat,land:flat,trace,push:()=>false,obstacle:()=>{},
    mall:{inside:()=>true},lines:new Map()}
  const {paths,walkers}=installLife(data)
  paths.push({from:[29920,30000],to:[30080,30000],kind:'street',street:'试验路',spacing:6,
    y:410,open:0,close:24,turnout:()=>1})
  const people=pedestrians(data,true)
  people.update(0,eye,12)
  const [a,b]=walkers.sort((a,b)=>Math.abs(a.x-eye.x)-Math.abs(b.x-eye.x))
  walkers.length=2
  const damage=damageWorld(blocked?()=>0:trace)
  damage.register(data.bystanderDamage)
  let frame=0
  function advance(count){
    for(let i=0;i<count;i++){
      damage.step(1/60)
      people.update(++frame/60,eye,12)
    }
  }
  function aim(h){
    const dir=new Vector3(-Math.sin(a.yaw),0,Math.cos(a.yaw))
    const eye=new Vector3(a.x,a.y+a.height*h,a.z).addScaledVector(dir,-2)
    return damage.trace(eye,dir,4)
  }
  return {a,b,damage,advance,aim,data,people}
}

{
  const {a,b,advance,aim,data}=street()
  const residents=layer({data})
  const [talk]=residents.nearby('residents',a,1)
  const chat={kind:'speak',time:0,seconds:60}
  assert.ok(talk.respond(chat))
  const contact=aim(1.15)
  assert.equal(contact.part,'torso')
  assert.deepEqual(contact.hit({kind:'bullet',damage:30}),{killed:false,effect:'wounded'})
  assert.equal(talk.respond(chat),false)
  assert.equal(talk.read().occupancy,0)
  assert.deepEqual(residents.nearby('residents',a,1),[])
  const gap=Math.abs(b.x-a.x)
  advance(12)
  assert.ok(a.responding.flinch>.5)
  advance(99)
  assert.ok(Math.abs(b.x-a.x)>gap,'nearby witness should run away along the lane')
  assert.ok(b.speed>3)
  advance(278)
  assert.ok(!a.responding&&!b.responding)
  assert.ok(talk.respond({...chat,time:7}))
}

{
  const {a,aim,advance,data,people}=street()
  const p={x:a.x,z:a.z}
  const hit=aim(1.62)
  assert.equal(hit.part,'head')
  assert.equal(hit.hit({kind:'rifle',damage:60}).killed,true)
  const state=dress(a),rows=new Float32Array(224)
  for(let i=0;i<90;i++){
    advance(1)
    pose(a,state,(i+1)/60,rows,0)
    assert.ok(rows.every(Number.isFinite))
  }
  assert.ok(rows[16+13]>.11&&rows[16+13]<.4,'head did not settle near the pavement')
  assert.equal(aim(1.15),undefined)
  advance(480)
  assert.deepEqual({x:a.x,z:a.z},p)
  assert.equal(a.responding.fall,1)
  data.destruction={asphalt:{revision:1}}
  data.surface=()=>409.6
  advance(1)
  assert.equal(a.y,409.6,'body should settle on crater floor')
  data.mall.inside=()=>false
  data.metro={tiles:new Map()}
  data.tile=()=>({id:0})
  const away=eye.clone()
  away.x+=125
  people.update(10,away,12)
  assert.ok(people.distant.includes(a))
  assert.equal(people.blend(a,10).responding.fall,1)
  people.update(10.2,eye,12)
  assert.ok(data.life.walkers.includes(a))
  assert.equal(a.responding.fall,1)
}

for(const blocked of [true,false]){
  const {a,damage,advance,aim}=street(blocked)
  damage.blast({kind:'grenade',position:new Vector3(a.x,a.y+1,a.z+1),radius:5,damage:52})
  advance(54)
  if(blocked){
    assert.equal(a.health,undefined,'solid cover must absorb the blast')
    assert.ok(a.responding)
  }else{
    assert.ok(a.health>0&&a.health<100)
    assert.equal(aim(1.15),undefined,'no standing hitbox after knockdown')
    assert.ok(aim(.2))
    advance(150)
    assert.ok(aim(1.15),'standing hitbox should return after recovery')
  }
}

{
  const {a,damage,advance}=street()
  damage.ram({position:new Vector3(a.x,a.y,a.z+1),yaw:0,width:2,length:4,height:1.6,speed:9},1/60)
  advance(51)
  assert.equal(a.responding.fall,1)
}

console.log('Xi’an pedestrian damage, cover, fall, recovery, collision and witness response')
