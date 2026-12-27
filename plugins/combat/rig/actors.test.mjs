import {strikeEdge} from './contacts.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Box3,PerspectiveCamera,Vector3} from 'three'
import {makeActor} from '../../../src/models/actors/actors.js'
import {heroGear,makeOpponent} from './index.js'

test('combat equips weapon meshes and removes them without replacing the avatar',()=>{
 const hero=makeActor()
 for(const name of ['tool-0','tool-1','tool-2','Cutlass trail'])
   assert.equal(hero.getObjectByName(name),undefined)

 const gear=heroGear()
 const detach=gear.mount(hero.userData)
 hero.userData.pose({animation:{weapon:1,attack:.77,aim:true},dt:1/60})
 assert.equal(hero.getObjectByName('tool-1').visible,true)
 assert.equal(hero.getObjectByName('tool-0').visible,false)
 assert.ok(hero.getObjectByName('slide1').position.z>=0)
 const muzzle=hero.userData.anchor('tool-tip',new Vector3())
 assert.ok(muzzle.z<-.5)
 hero.userData.pose({animation:{weapon:2,combo:1,attack:.74}})
 const edge=strikeEdge({anchor:(name,{offset={x:0,y:0,z:0}}={})=>hero.userData.anchor(name,new Vector3().copy(offset))},
   gear.articulation,{weapon:2,combo:1,attack:.74})
 assert.ok(edge.a.distanceTo(edge.b)>.84)
 detach()
 for(const name of ['tool-0','tool-1','tool-2','Cutlass trail'])
   assert.equal(hero.getObjectByName(name),undefined)
 assert.ok(hero.userData.headJoint.parent)
 gear.dispose()
})

test('opponents retain in-world combat poses with their own geometry',()=>{
 for(const kind of ['gunner','brute','boss','drone']){
   const model=makeOpponent(kind)
   model.userData.pose({t:.75,dt:1/60,wind:.41,attack:.7})
   assert.ok(model.children.length)
   assert.ok(model.userData.muzzle.getWorldPosition(new Vector3()).length()>0)
 }
})

test('opponent profiles retain dimensions and ground support through a knockdown',()=>{
 const camera=new PerspectiveCamera(61)
 camera.position.set(0,2,100)
 camera.updateMatrixWorld(true)
 for(const [kind,scale,range] of [['gunner',1,34],['brute',1.183,42],['boss',1.76,74]]){
   const model=makeOpponent(kind)
   const lod=model.getObjectByProperty('type','LOD'),near=lod.levels[0].object
   const {anchor,pose}=model.userData
   const upright=anchor('head',new Vector3()).y
   assert.equal(model.scale.y,scale)
   assert.equal(lod.levels[1].distance,range)
   lod.update(camera)
   assert.equal(near.visible,false)
   model.userData.falling=true
   for(const impact of [.52,1.57,2.35,-1.57]){
     pose({fall:1,hit:1,hitAngle:impact})
     model.updateWorldMatrix(true,true)
     lod.update(camera)
     assert.equal(near.visible,true)
     assert.ok(anchor('head',new Vector3()).y<upright*.4)
     const soles=model.getObjectsByProperty('name',kind+'-foot')
     const gap=Math.min(...soles.map(mesh=>new Box3().setFromObject(mesh,true).min.y))
     assert.ok(Math.abs(gap-.012*scale)<1e-8,'the lower sole stays against the deck')
   }
   model.userData.falling=false
   pose({})
   lod.update(camera)
   assert.equal(near.visible,false)
   assert.ok(anchor('head',new Vector3()).y>upright*.95)
 }
})
