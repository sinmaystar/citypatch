import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {crowdBatch} from '../cities/xian/life/batch.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {installLife} from '../cities/xian/life/layout.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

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


const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const layout=layoutSurface(bytes,survey)
const {data}=layout
const life=installLife(data)
const space=layout.createSpace(map)
assert.equal(life.stalls.length,6)
for(const {id,x,y,z,yaw,vendor} of life.stalls){
  const front=new Vector3(Math.sin(yaw),0,-Math.cos(yaw))
  const middle=new Vector3(x,y,z)
  const entry=middle.clone().addScaledVector(front,2.8)
  entry.y=space.height(entry.x,entry.z)
  assert.ok(Math.abs(entry.y-y)<.19,id+' has a step in front of it')
  assert.ok(life.reserve(entry.x,entry.z))
  assert.equal(space.move(entry,0,0,.44,1.93,.18),false,id+' is blocked')
  assert.ok(data.push({...vendor},y,.385,1.83,.17),id+' has no physical counter')
  const hit=data.trace(entry.clone().add(new Vector3(0,.82,0)),front.clone().negate(),4)
  assert.ok(hit>1.84&&hit<1.96,id+' has a displaced counter')
  for(const side of [-1,1]){
    const lane=entry.clone().addScaledVector(new Vector3(front.z,0,-front.x),side*1.75)
    assert.equal(space.move(lane,0,0,.38,1.78,.18),false,id+' blocks the pavement')
  }
}
console.log('Xi’an kiosks, walkable approaches and counter faces')
