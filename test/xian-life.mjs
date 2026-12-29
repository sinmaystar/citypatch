import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {crowdBatch} from '../cities/xian/life/batch.js'

const street=new Group()
const passengers=crowdBatch(street,32,undefined,5)
const carriage=Array.from({length:27},(_,i)=>Object.freeze({
  x:i%2,y:401,z:-i,yaw:.25,seed:i,style:[0,1,4,16][i%4],
  role:i%3?'seated':'commuter',seatHeight:.445,pitch:.014,bank:.06
}))
const eye=new Vector3(0,402,2)
passengers.draw(carriage,0,eye)
function visible(scene){
  const poses=[]
  for(const body of scene.children){
    if(!body.visible)continue
    assert.ok(body.layers.isEnabled(5)&&!body.layers.isEnabled(0))
    for(let i=0;i<body.count;i++){
      const matrix=new Matrix4()
      body.getMatrixAt(i,matrix)
      assert.ok(matrix.elements.every(Number.isFinite))
      poses.push(new Vector3().setFromMatrixPosition(matrix))
    }
  }
  return poses.sort((a,b)=>b.z-a.z)
}
const drawn=visible(street)
assert.equal(drawn.length,carriage.length)
for(const [i,point] of drawn.entries())assert.ok(point.distanceTo(carriage[i])<.001)
passengers.draw([],1,eye)
assert.equal(visible(street).length,0,'Passengers remain after the train leaves')
passengers.draw(carriage,2,eye)
assert.deepEqual(visible(street),drawn)
passengers.dispose()
assert.equal(street.children.length,0)
console.log('Xi’an standing and seated passengers, layers and departure')
