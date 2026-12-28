import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {makeActor} from '../../src/models/actors/actors.js'

function cross(floorAt,hz,pace=1.53){
  const hero=makeActor(),feet=hero.userData.paddles.slice(2)
  const sample=new Vector3(),dt=1/hz
  let hipY,drop=0,penetration=0,gap=0,low=Infinity,high=-Infinity
  for(let i=0;i<3*hz;i++){
    const speed=i<hz/2?0:pace
    hero.position.z-=speed*dt
    hero.position.y=floorAt(0,hero.position.z)
    hero.userData.pose({t:i*dt,dt,speed,casual:true,floorAt})
    hero.updateMatrixWorld(true)
    const y=hero.userData.anchor('torso',sample.set(0,0,0)).y
    if(hipY!=null)drop=Math.max(drop,Math.abs(hipY-y)/dt)
    hipY=y
    low=Math.min(low,y-hero.position.y)
    high=Math.max(high,y-hero.position.y)
    let support=Infinity
    for(const foot of feet){
      for(const z of [.071768,-.22184])for(const x of [-.04,.04]){
        sample.set(x,-.1195,z).applyMatrix4(foot.matrixWorld)
        const d=sample.y-floorAt(sample.x,sample.z)
        penetration=Math.max(penetration,-d)
        support=Math.min(support,d)
      }
    }
    gap=Math.max(gap,support)
  }
  return {drop,penetration,gap,low,high}
}

test('the loaded sole sits flush on either camber through a walking stride',()=>{
  for(const side of [-1,1]){
    const {penetration,gap}=cross((x,z)=>side*.2*x+.087*z,60)
    assert.ok(penetration<.001,'downhill edge in the pavement by '+penetration)
    assert.ok(gap<.005,'no foot supporting the body for '+gap)
  }
})

test('the hips cross a riser progressively while the soles clear its edge',()=>{
  for(const hz of [30,60,120])for(const sign of [-1,1]){
    const {drop,penetration,gap}=cross((x,z)=>z<-.82?sign*.164:0,hz)
    assert.ok(drop<3.2,'vertical hip speed '+drop+' m/s at '+hz+' Hz')
    assert.ok(penetration<.002,'embedded sole by '+penetration)
    assert.ok(gap<.025,'unsupported stride by '+gap)
  }
})

test('a short flight of stairs does not bounce the hips or catch the next tread',()=>{
  for(const hz of [30,60,120])for(const sign of [-1,1]){
    const {drop,penetration,gap}=cross((x,z)=>sign*Math.floor(-z/.36)*.162,hz)
    assert.ok(drop<2,'vertical hip speed '+drop+' m/s at '+hz+' Hz')
    assert.ok(penetration<.002,'embedded sole by '+penetration)
    assert.ok(gap<.025,'unsupported stride by '+gap)
  }
})

test('at the stair sprint limit the hips keep up even when one shoe spans two risers',()=>{
  for(const hz of [30,60,120])for(const sign of [-1,1]){
    const {low,high,penetration}=cross((x,z)=>sign*Math.floor(-z/.27)/6,hz,3.49)
    assert.ok(low>.6&&high<1,'hips relative to ground '+low+' .. '+high)
    assert.ok(penetration<.002,'embedded sole by '+penetration)
  }
})
