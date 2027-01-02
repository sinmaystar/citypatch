import assert from 'node:assert/strict'
import test from 'node:test'
import {PerspectiveCamera,Scene} from 'three'
import {damageWorld} from '../../src/engine/damage.js'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {Survey,index} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {installDestruction} from '../../src/client/destruction.js'
import {Effects} from '../../src/models/effects.js'

function streetScene(){
  const data=new Survey(new Uint8Array(8200),{grid:{x:-256,z:-256,width:64,height:64,step:8},projection:{}})
  data.land=()=>4
  const road={type:16,flags:0,pts:[-100,0,100,0],h:10,top:0,bottom:0,left:-100,right:100}
  index(data.lines,road,6)
  const space=new Space(surveySurface({},data))
  const scene=new Scene(),p=V(0,4,-4),played=[]
  const player={space,scene,p,fx:new Effects(scene),audio:{play:(...args)=>played.push(args)}}
  player.damage=damageWorld((...args)=>space.trace(...args),event=>player.destruction.hit(event))
  player.destruction=installDestruction(player)
  const camera=new PerspectiveCamera()
  const makeTree=(x,z,radius=.42,height=9,palm=false)=>{
    const entry={x,y:4,z,radius,height,palm,tileId:data.tile(x,z).id,
      get disabled(){return !!data.destruction?.trees?.isDown(x,z)}}
    ;(data.streetTrees??=[]).push(entry)
    return entry
  }
  const frames=(n,eye=p)=>{
    for(let i=0;i<n;i++){
      player.damage.step(1/60)
      player.destruction.step(1/60,eye)
      player.fx.update(camera,1/60)
    }
    scene.updateMatrixWorld()
  }
  return {data,space,scene,player,played,makeTree,frames}
}

test('blasts fell exposed street trees respecting cover, clear collision and rays, and persist cleanly across leave and return',()=>{
  const {data,space,scene,player,played,makeTree,frames}=streetScene()
  const {trees,dirtyCanopy}=data.destruction
  const exposed=makeTree(0,4,.44,9.5,false)
  const palm=makeTree(3.5,4,.22,10,true)
  const shielded=makeTree(-6,4,.44,9.5,false)
  const boulder={x:2.2,y:4,z:7,radius:.6,height:1.2,masonry:true}
  data.streetTrees.push(boulder)
  // Place a solid wall shielding the tree at (-6, 4) from a blast at (0, 2.5).
  space.block(-3,3.2,.3,3,4,10)

  const blocked=t=>data.push({x:t.x+.1,z:t.z},4.6,.3,1.7,.2)
  assert(blocked(exposed)&&blocked(palm)&&blocked(shielded))
  assert(data.treesNear(exposed.x,exposed.z,.1))
  assert(space.trace(V(0,5.2,0),V(0,0,1),8)<4,'standing trunk intercepts shots')

  player.damage.blast({kind:'shell',position:V(1.2,5.0,2.2),radius:10.75,damage:230,force:14})
  assert.equal(trees.isDown(exposed.x,exposed.z),true)
  assert.equal(trees.isDown(palm.x,palm.z),true)
  assert.equal(trees.isDown(shielded.x,shielded.z),false,'wall shields the tree behind cover')
  assert.equal(trees.isDown(boulder.x,boulder.z),false,'masonry obstacles are ignored by tree destruction')
  assert.equal(exposed.disabled,true)
  assert(!blocked(exposed)&&!data.treesNear(exposed.x,exposed.z,.1),'standing trunk collider clears immediately')
  assert(space.trace(V(0,5.2,0),V(0,0,1),8)>7,'shots pass cleanly once tree is felled')
  assert(dirtyCanopy.has(exposed.tileId),'tile canopy flagged dirty for impostor refresh')
  assert(played.some(([cue])=>cue==='fracture'))

  // While falling, animated tree meshes appear; once settled, one batched stump+trunk mesh remains.
  frames(12)
  const group=scene.getObjectByName('Damaged street trees')
  assert(group,'Damaged street trees group should attach')
  assert(group.getObjectByName('Falling street tree'),'falling trunk animates before landing')
  frames(180)
  assert(!group.getObjectByName('Falling street tree'),'falling animation finishes cleanly')
  const staticBatch=group.getObjectByName('Felled street trees and stumps')
  assert(staticBatch,'settled stumps and fallen logs merge into one static batch')
  // Settled fallen trunk registers a solid obstacle where it landed along +z.
  assert(space.trace(V(0,8,6.5),V(0,-1,0),6)<4.1,'fallen trunk is solid and grounded')

  // Track geometry disposal on leaving the district.
  let disposed=0
  const origDispose=staticBatch.geometry.dispose.bind(staticBatch.geometry)
  staticBatch.geometry.dispose=()=>{disposed++;origDispose()}

  frames(4,V(2200,4,2200))
  assert(!scene.getObjectByName('Damaged street trees'),'leaving disposes and detaches tree destruction GPU meshes')
  assert(disposed>0,'static tree destruction geometry was disposed on leave')

  // Simulate tile reload (fresh streetTrees list with the same coordinates) and return.
  data.streetTrees=[]
  const reloaded=makeTree(0,4,.44,9.5,false)
  assert.equal(reloaded.disabled,true,'reloaded tile inherits persistent felled state')
  frames(4,V(0,4,-4))
  assert(scene.getObjectByName('Damaged street trees')?.getObjectByName('Felled street trees and stumps'),
    'returning restores grounded stumps and fallen trunks')
})

test('heavy vehicle and tank ramming fells street trees by momentum while scrapes leave mature trunks standing',()=>{
  const {data,space,player,makeTree,frames}=streetScene()
  const {trees}=data.destruction
  const mature=makeTree(0,-6,.50,10,false)
  const slender=makeTree(6,-6,.22,9,true)
  const behindWall=makeTree(12,-6,.42,9,false)
  space.block(12,-4.6,2,.15,4,9)

  // Bicycle cannot fell either tree.
  assert.equal(player.damage.ram({position:V(0,4,-6),yaw:0,width:.7,length:1.8,height:1.1,speed:11,mass:190},1/60),false)
  assert.equal(trees.isDown(mature.x,mature.z),false)

  // Ordinary sedan at moderate speed scrapes a thick mature tree without felling it.
  assert.equal(player.damage.ram({position:V(0,4,-6),yaw:0,width:1.9,length:4.6,height:1.5,speed:10,mass:1600},1/60),false)
  assert.equal(trees.isDown(mature.x,mature.z),false)
  frames(35)

  // Fast sedan can snap a slender palm trunk.
  assert.equal(player.damage.ram({position:V(6,4,-6),yaw:0,width:1.9,length:4.6,height:1.5,speed:15,mass:1600},1/60),true)
  assert.equal(trees.isDown(slender.x,slender.z),true)

  // Heavy tank crushes the thick mature street tree even at low speed.
  assert.equal(player.damage.ram({position:V(0,4,-6),yaw:0,width:3.2,length:5.1,height:2.5,speed:5,mass:42000},1/60),true)
  assert.equal(trees.isDown(mature.x,mature.z),true)
  assert.equal(mature.disabled,true)

  // Wall cover prevents ramming a tree on the opposite side.
  assert.equal(player.damage.ram({position:V(12,4,-3.5),yaw:0,width:3.2,length:5.1,height:2.5,speed:12,mass:42000},1/60),false)
  assert.equal(trees.isDown(behindWall.x,behindWall.z),false)

  // Crater undercut lowers a settled fallen tree cleanly.
  frames(180)
  const before=space.ground(0,-9)
  player.damage.blast({kind:'bomb',position:V(0,4.1,-6),radius:21,damage:336})
  frames(12)
  assert(space.ground(0,-6)<before-.5,'road crater undercuts the felled tree site')
})
