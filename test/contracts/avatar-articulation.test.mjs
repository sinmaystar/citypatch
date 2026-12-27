import assert from 'node:assert/strict'
import {test} from 'node:test'
import {BoxGeometry,Group,Mesh,PerspectiveCamera,Vector3} from 'three'
import {acquireAvatar,avatar} from '../../src/client/avatar.js'
import {makeActor} from '../../src/models/actors/actors.js'
import {poseWalker} from '../../src/models/actors/walker.js'

test('measure attached props and body points in world coordinates',()=>{
  const hero=makeActor(),stage=new Group()
  stage.position.set(5,0,1)
  stage.add(hero)
  const pose={hero,p:new Vector3(2,0,3),face:.3,mount:null}
  const api=avatar(pose,{owns:true},()=>{})
  const prop=new Group(),offset=new Vector3(.03,-.04,.9)
  prop.position.copy(offset)
  const release=api.attach('tool-frame',prop)
  assert(api.anchor('tool-frame',{offset}).distanceTo(prop.getWorldPosition(new Vector3()))<1e-10)
  assert.equal(prop.parent.parent,null)
  assert.equal(prop.parent.getObjectById(hero.id),undefined)
  assert.equal(hero.getObjectById(prop.id),prop)
  assert.deepEqual(offset.toArray(),[.03,-.04,.9])
  for(const name of ['left-forearm','right-forearm','left-foot','right-foot']){
    assert.notDeepEqual(api.anchor(name).toArray(),api.anchor('root').toArray())
  }
  for(const name of ['strike-edge','guard-point','constructor'])assert.equal(api.anchor(name),undefined)
  release()
  assert.equal(prop.parent,null)
})

test('foreground activities can take turns supplying independent articulation',()=>{
  const hero=makeActor(),pose={hero,p:new Vector3(),face:0}
  const left={owns:true},right={owns:false},cleanups=[]
  const first=avatar(pose,left,cleanup=>cleanups.push(cleanup))
  const second=avatar(pose,right,cleanup=>cleanups.push(cleanup))
  const from=sign=>({reach=0})=>({
    hands({tool,gripL,gripR}){
      tool.position.set(sign*reach,.28,-.4)
      gripL.set(-.25,.25,-.24)
      gripR.set(.25,.25,-.24)
      return true
    }
  })
  first.articulation(from(-1))
  second.articulation(from(1))
  first.repose({reach:.3})
  assert(first.anchor('tool-frame').x<-.28)
  assert.throws(()=>second.repose({reach:.4}),/foreground ownership/)
  left.owns=false;right.owns=true
  second.repose({reach:.4})
  assert(second.anchor('tool-frame').x>.38)
  for(const cleanup of cleanups)cleanup()
  assert.throws(()=>second.repose({reach:.7}),/Avatar capability released/)
  hero.userData.repose({reach:.7})
  assert(second.anchor('tool-frame').x<.5)
})

test('gesture props cannot traverse back to avatar joints and detach on release',()=>{
  const hero=makeActor(),prop=new Group()
  hero.userData.hold(prop)
  assert.equal(prop.parent.parent,null)
  assert.equal(prop.parent.getObjectById(hero.id),undefined)
  assert.equal(hero.getObjectById(prop.id),prop)
  hero.userData.hold(null)
  assert.equal(prop.parent,null)
  assert.equal(hero.getObjectById(prop.id),undefined)
})

test('a mount owns its motion and outfit and releases both when disposed',()=>{
  const hero=makeActor(),scene=new Group(),seat=new Group(),cleanups=[]
  const approach=new Vector3(2,0,3)
  const g={scene,hero,camera:new PerspectiveCamera(),p:approach.clone(),vel:new Vector3(),
    yaw:.3,pitch:.2,face:.3,t:0,casual:true,space:{ground:()=>0}}
  scene.add(hero,seat)
  hero.position.copy(approach)
  const api=avatar(g,{owns:true},release=>cleanups.push(release))
  const coat=new Mesh(new BoxGeometry(.35,.6,.22))
  coat.name='fixture coat'
  const material=coat.material
  let built=0,stopped=0,channels
  const outfit=api.outfit(()=>{built++;return {torso:coat}})
  assert.equal(built,0)
  const release=acquireAvatar(g)
  const frame={outfit:outfit.token,transition:{create:()=>({
    advance(target,input){
      assert.deepEqual(Object.keys(target),['position','rotation','quaternion','scale'])
      assert.equal(input.mounted.seat,seat)
      assert.deepEqual(input.mounted.approach.position.toArray(),approach.toArray())
      channels=target
      target.position.set(.4,.1,0)
      target.rotation.set(0,.238,0)
      target.scale.setScalar(.97)
      return {rider:frame,progress:.5}
    },
    reset(){stopped++}
  })}}
  const mount=api.seat(seat,frame)
  api.pose({position:seat.position})
  poseWalker(g,1/60)
  assert(mount.crossing)
  assert.deepEqual(hero.position.toArray(),[.4,.1,0])
  assert.equal(hero.rotation.y,.238)
  assert.equal(hero.scale.x,.97)
  for(const key of Object.keys(channels))assert.notEqual(channels[key],hero[key])
  channels.position.set(9,8,7)
  channels.quaternion.identity()
  channels.scale.setScalar(0)
  assert.equal(hero.position.x,.4)
  assert.equal(hero.rotation.y,.238)
  assert.equal(hero.scale.x,.97)
  assert.equal(built,1)
  assert.equal(seat.getObjectById(hero.id),undefined)
  const fitted=hero.getObjectByName(coat.name)
  assert.equal(fitted.visible,true)
  assert.equal(fitted.geometry,coat.geometry)
  assert.notEqual(fitted.material,material)
  assert.equal(coat.parent,null)
  assert.equal(coat.material,material)
  assert.equal(hero.getObjectByName('City • shaded walkwear').visible,false)
  assert(mount.cancel())
  assert.deepEqual(g.p.toArray(),approach.toArray())
  release('dispose')
  for(const end of cleanups.reverse())end()
  poseWalker(g,1/60)
  assert.equal(stopped,1)
  channels.rotation.y=8
  channels.scale.setScalar(3)
  assert.equal(hero.rotation.y,-.3)
  assert.equal(hero.scale.x,1)
  assert.equal(fitted.parent,null)
  assert.equal(hero.getObjectByName('City • shaded walkwear').visible,true)
  assert.equal(hero.parent,scene)
})

test('articulation and locomotion edits apply during their frame without leaking live transforms',()=>{
  const hero=makeActor(),pose={hero,p:new Vector3(),face:0}
  const api=avatar(pose,{owns:true},()=>{})
  let tool,joints
  api.articulation(()=>({hands(data){
    tool=data.tool
    tool.position.set(.4,.2,.1)
    return true
  }}))
  api.repose({})
  const after=api.anchor('tool-frame')
  tool.position.x+=9
  assert.deepEqual(api.anchor('tool-frame'),after)
  hero.userData.pose({locomotion:{frame(skeleton){
    joints=skeleton
    skeleton.arms[0].elbow.position.set(.32,.09,.11)
  }}})
  const arm=api.anchor('left-forearm')
  joints.arms[0].elbow.position.y=92
  joints.pelvis.scale.x=0
  assert.deepEqual(api.anchor('left-forearm'),arm)
  assert.throws(()=>hero.userData.pose({locomotion:{frame(rig){rig.head.rotation.x=NaN}}}),/Invalid avatar pose/)
  assert.throws(()=>api.locomotion(()=>{},{offsetY:Infinity}),/offset/)
})
