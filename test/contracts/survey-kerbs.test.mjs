import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,Raycaster} from 'three'
import {onFoot} from '../../src/client/on-foot.js'
import {V} from '../../src/engine/math.js'
import {streets} from '../../src/models/survey/streets.js'
import {surveyStreet} from '../support/survey-street.mjs'

test('rendered survey kerbs supply the same contact height in both close detail levels',()=>{
  const {data,way,space}=surveyStreet(true)
  const ray=new Raycaster(V(0,6,0),V(0,-1,0))
  for(const detail of [1,2]){
    const scene=new Group()
    streets(scene,data,{ways:[way]},detail)
    scene.updateMatrixWorld(true)
    for(const z of [-1.8,0,1.1,2.6,6.8])for(const x of [4.02,4.13,4.25,-4.10]){
      ray.ray.origin.set(x,10,z)
      const [hit]=ray.intersectObject(scene)
      assert(hit,'The near tile should show the kerb')
      assert(Math.abs(hit.point.y-space.ground(x,z))<.0001,'The visible top must support the wheel')
    }
    scene.traverse(o=>o.geometry?.dispose())
  }
  assert.equal(space.ground(4.13,0,4.10),4)
  assert.equal(space.ground(4.34,0),4)
  assert.equal(space.ground(4.13,12.15),data.land(4.13,12.15))
})

test('a walker steps onto a survey kerb and reaches the verge',()=>{
  const {space}=surveyStreet()
  const g={space,p:V(3.5,space.ground(3.5,0),0),yaw:Math.PI/2,face:Math.PI/2,vel:V(),t:0,
    audio:{play(){}},fx:{plumes:{emit(){}}},
    plugins:{movement:()=>({}),contact:(_owner,body)=>body,emit(){}}}
  const input={keys:new Set(['KeyW']),taps:new Set()}
  let high=g.p.y
  for(let i=0;i<100;i++){
    g.t+=1/60
    onFoot(g,1/60,input,{speed:1.6})
    high=Math.max(high,g.p.y)
  }
  assert(high>4.17)
  assert(g.p.x>5.5)
  assert.equal(g.p.y,4)
  assert(!g.swim&&!g.air)
})
