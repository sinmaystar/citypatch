import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group} from 'three'
import {surveyStreet} from '../../test/support/survey-street.mjs'
import {V} from '../../src/engine/math.js'
import {advance} from './motion.js'

test('a cycle follows the kerb and stays free to reach the verge',()=>{
  const {space}=surveyStreet(),p=V(3,space.ground(3,0),0),model=new Group()
  model.userData.pose=()=>{}
  const v={kind:'bike',p,model,yaw:Math.PI/2,speed:0,turn:0,collider:{update(){},blocked:()=>false}}
  const ctx={terrain:{ground:space.ground.bind(space),height:space.height,land:space.land},
    physics:{move:space.move.bind(space),contact:body=>body},settings:{},time:0,
    sound(){},stage:{burst(){},plume(){}}}
  let high=p.y,pitch=0,travel=0
  for(let i=0;i<62;i++){
    ctx.time+=1/60
    travel+=advance(v,ctx,1/60,{steering:0,throttle:1,boost:false}).metres
    pitch=Math.max(pitch,model.rotation.x)
    high=Math.max(high,p.y)
  }
  assert(high>4.17)
  assert(pitch>.02)
  assert(travel>2&&p.x>5)
  assert.equal(p.y,4)
})

test('a motorcycle reports forward impact independently of its rebound',()=>{
  const {space}=surveyStreet(),p=V(0,space.ground(0,0),0),model=new Group()
  model.userData.pose=()=>{}
  const v={kind:'moto',p,model,yaw:0,speed:28,turn:0,collider:{update(){},blocked:()=>false}}
  space.vehicles.push({p,yaw:0,spec:{width:.796,length:2.256,height:1.24}},
    {p:V(0,p.y,-3.4),yaw:0,spec:{width:2,length:4,height:1.6}})
  let contact
  const ctx={terrain:{ground:space.ground.bind(space),height:space.height,land:space.land},
    physics:{move:space.move.bind(space),contact:body=>contact=body},settings:{},time:0,
    avatar:{pose(){}},sound(){},stage:{burst(){},plume(){}}}
  advance(v,ctx,1/60,{steering:0,throttle:1})
  assert.ok(contact.speed<0)
  assert.equal(contact.impact?.speed,28)
  assert.ok(contact.impact.position.z<contact.position.z)
})
