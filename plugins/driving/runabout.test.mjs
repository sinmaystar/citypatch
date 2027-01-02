import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster} from 'three'
import {V} from '../../src/engine/math.js'
import {damageWorld} from '../../src/engine/damage.js'
import {fleetDamage} from '../../src/gameplay/driving/damage.js'
import {makeRunabout,runabout} from './runabout.js'

test('Strait leaves its sides and roof open but has a breakable windscreen',t=>{
  const model=makeRunabout(),v={p:V(),yaw:0,speed:0,spec:runabout,model}
  const damage=damageWorld((_o,_d,r)=>r)
  const fleet=fleetDamage({physics:{damage},stage:{particle(){}},sound(){}},visit=>visit(v))
  t.after(()=>{fleet.dispose();model.userData.dispose()})
  model.updateMatrixWorld(true)
  const cross=V(-3,1.49,0),right=V(1,0,0)
  assert.equal(new Raycaster(cross,right,0,6).intersectObject(model).length,0)
  assert.equal(damage.trace(cross,right,6)?.part,undefined)
  assert.equal(damage.trace(V(0,3,0),V(0,-1,0),3)?.part,'body')

  const front=V(0,1.49,-3),back=V(0,0,1)
  const [pane]=new Raycaster(front,back).intersectObject(model)
  const hit=damage.trace(front,back,6)
  assert.equal(hit.part,'windshield')
  assert.ok(Math.abs(hit.distance-pane.distance)<.1)
  assert.equal(hit.hit({kind:'bullet',damage:22}).effect,'shatter')
  model.userData.damage(v.damage)
  assert.equal(pane.object.visible,false)
  assert.equal(damage.trace(front,back,6)?.part,undefined)
})
