import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {makeActor} from '../../src/models/actors/actors.js'
import {stepResponse} from '../../src/engine/footwork.js'

function walker(hz=60){
  const hero=makeActor(),dt=1/hz
  const floorAt=()=>0
  let t=0
  function tick(speed,turn=0,travel=speed){
    t+=dt
    const yaw=hero.rotation.y+=turn*dt
    hero.position.x-=Math.sin(yaw)*travel*dt
    hero.position.z-=Math.cos(yaw)*travel*dt
    hero.userData.pose({t,dt,speed,floorAt,casual:true})
  }
  const point=(name,y=0,z=0)=>hero.worldToLocal(hero.userData.anchor(name,new Vector3(0,y,z)))
  return {hero,tick,point}
}

test('a quick launch keeps a toe planted through the first push',()=>{
  for(const speed of [2.55,5.85,9.1]){
    const {hero,tick}=walker(30)
    const toes=()=>['left-foot','right-foot'].map(name=>hero.userData.anchor(name,new Vector3(0,-.1195,-.22184)))
    tick(0)
    const planted=toes()
    tick(speed)
    assert.ok(toes().some((toe,i)=>toe.distanceTo(planted[i])<.001),'launch at '+speed)
  }
})

test('the opposite elbow leads when a knee drives forward at walking and running speeds',()=>{
  for(const speed of [1.53,2.74,5.85,9.1]){
    const {tick,point}=walker()
    let left=0,right=0,opposed=0
    for(let i=0;i<180;i++){
      tick(speed)
      if(i<60)continue
      const knees=point('left-shin').z-point('right-shin').z
      if(Math.abs(knees)<.2)continue
      if(knees<0)left++
      else right++
      const elbows=point('left-forearm').z-point('right-forearm').z
      if(elbows*knees<0)opposed++
    }
    assert(left&&right&&opposed>.9*(left+right),`${speed} m/s, ${opposed} opposed of ${left+right}`)
  }
})

test('the chest banks and the face looks into a curve, then both settle on the straight',()=>{
  for(const hz of [30,60,120]){
    const {tick,point}=walker(hz)
    const straight=walker(hz)
    for(const turn of [-2,2,0]){
      for(let i=0;i<hz;i++){
        tick(3.55,turn)
        straight.tick(3.55)
      }
      for(const [name,y,z] of [['torso',.5,0],['head',0,-.3]]){
        const shift=point(name,y,z).x-straight.point(name,y,z).x
        if(turn)assert(shift*Math.sign(turn)<-.025)
        else assert(Math.abs(shift)<.003)
      }
    }
  }
})

test('idle weight moves between both feet without sliding either sole',()=>{
  const {tick,point}=walker()
  tick(0)
  const feet=['left-foot','right-foot'].map(name=>[name,point(name)])
  const weights=[]
  for(let i=0;i<600;i++){
    tick(0)
    weights.push(point('torso').x)
    for(const [name,start] of feet)assert(point(name).distanceTo(start)<.001)
  }
  assert(Math.min(...weights)<-.015&&Math.max(...weights)>.015)
})

test('the chest eases into a sprint and recovers when a wall stops the runner',()=>{
  const {tick,point}=walker()
  const pitch=()=>point('torso',.5).z-point('torso').z
  tick(0)
  const rest=pitch()
  tick(5.85)
  const start=pitch()
  for(let i=0;i<60;i++)tick(5.85)
  const running=pitch()
  tick(5.85,0,0)
  const braking=pitch()
  for(let i=0;i<30;i++)tick(0)
  assert(running<-.06&&pitch()>0)
  assert(running<braking&&braking<start&&start<rest)
})

test('a level walk carries the free toe forward and loads the knee without a snap',()=>{
  for(const hz of [30,60,120]){
    const {tick,point,hero}=walker(hz)
    tick(0)
    const speed=1.53
    let prior,least=180,most=0
    for(let i=0;i<hz*6;i++){
      tick(speed)
      if(i<hz)continue
      const toe=hero.userData.anchor('right-foot',new Vector3(0,-.1195,-.22184))
      const knee=point('right-shin'),foot=point('right-foot')
      const femur=point('right-thigh').sub(knee)
      const flex=femur.angleTo(knee.sub(foot))*180/Math.PI
      least=Math.min(least,flex)
      most=Math.max(most,flex)
      if(prior){
        if(Math.min(toe.y,prior.toe.y)>.002)
          assert.ok(toe.z<=prior.toe.z+.001,'airborne toe reversed at '+hz+' Hz')
        assert.ok(Math.abs(flex-prior.flex)*hz<480,'knee snapped at '+hz+' Hz')
        // A constant walking speed should not produce a sudden reversal
        // of ankle velocity when the pivot changes from toe to heel.
        const velocity=(foot.y-prior.height)*hz
        if(prior.velocity!=null)
          assert.ok(Math.abs(velocity-prior.velocity)*hz<48,'ankle jerk at '+hz+' Hz')
        prior={toe,flex,height:foot.y,velocity}
      }else prior={toe,flex,height:foot.y}
    }
    assert.ok(least>4&&least<16&&most>48&&most<70,'knee loading and recovery at '+hz+' Hz')
  }
})

test('slowing to a walk carries the shoe to the new footprint before touchdown',()=>{
  const {hero,tick}=walker()
  const ankle=side=>hero.userData.anchor(side+'-foot',new Vector3())
  const sides=['left','right']
  // Begin braking at different points in the jog, including mid-swing.
  for(let lead=0;lead<12;lead++){
    for(let i=0;i<30;i++)tick(0)
    for(let i=0;i<60+lead;i++)tick(2.74)
    let prior=sides.map(ankle)
    for(let i=0;i<42;i++){
      tick(1.53)
      const feet=sides.map(ankle)
      for(const [j,foot] of feet.entries()){
        if(i>6)assert.ok(foot.distanceTo(prior[j])<.115,'shoe jumped to its new stance')
      }
      prior=feet
    }
  }
})

test('the trailing foot finishes its last step on a repeated walking stop',()=>{
  for(const hz of [30,60,120])for(const [first,wait,second] of [[70,42,118],[15,40,68],[15,40,69]]){
    const {hero,tick}=walker(hz)
    const v=new Vector3(),goal=new Vector3(),step={force:0}
    const ankle=()=>hero.userData.anchor('right-foot',new Vector3())
    let prior
    for(const [speed,frames] of [[0,30],[1.53,first],[0,wait],[1.53,second],[0,30]]){
      goal.z=-speed
      for(let i=0;i<Math.round(frames*hz/60);i++){
        stepResponse(step,v,goal,1/hz)
        tick(-v.z,0,-step.dz*hz)
        const next=ankle()
        if(!speed&&prior)assert.ok(next.distanceTo(prior)*hz<7,'trailing shoe snapped at '+hz+' Hz')
        prior=next
      }
    }
  }
})

test('releasing a jog keeps both ankles moving smoothly through the stop',()=>{
  for(const hz of [30,60,120]){
    for(const lead of [66,75]){
      const {hero,tick}=walker(hz)
      const v=new Vector3(),goal=new Vector3(),step={force:0}
      const ankles=()=>['left-foot','right-foot'].map(name=>hero.userData.anchor(name,new Vector3()))
      let prior
      for(const [speed,frames] of [[0,30],[2.74,lead],[0,36]]){
        goal.z=-speed
        for(let i=0;i<Math.round(frames*hz/60);i++){
          stepResponse(step,v,goal,1/hz)
          tick(-v.z,0,-step.dz*hz)
          const feet=ankles()
          if(!speed&&prior)for(const [j,foot] of feet.entries()){
            const rate=foot.distanceTo(prior[j])*hz
            assert.ok(rate<9,`ankle moved at ${rate.toFixed(2)} m/s at ${hz} Hz, stop frame ${i}`)
          }
          prior=feet
        }
      }
    }
  }
})
