import assert from 'node:assert/strict'
import test from 'node:test'
import {BoxGeometry,Group,Mesh} from 'three'
import {shoreScenery} from './shore-scene.js'

test('optional angling props accompany a shore visit and release their geometry on disposal',()=>{
  assert.equal(shoreScenery({}),undefined)
  const player={x:400,y:2,z:0}
  const stage=new Group(),root=new Group(),box=new BoxGeometry(),guests=[]
  root.add(new Mesh(box))
  let builds=0,disposed=0
  box.addEventListener('dispose',()=>disposed++)
  const scenic=shoreScenery({player,layers:{'shore-anglers':{x:0,z:0,radius:150,
    cast(figure){guests.push({...figure})},
    fixtures(){builds++;return root},
    markers:[{pose:{x:0,y:2,z:0,identity:999},fx:1,fz:0}]
  }},weather:()=>({night:0}),stage:{
    add(item){stage.add(item);return item},
    remove(item){stage.remove(item)}
  }})
  scenic.update(1/60)
  assert.equal(builds,0)
  assert.deepEqual(guests,[])
  player.x=.2
  scenic.update(1/60)
  assert.equal(builds,1)
  assert.equal(root.visible,true)
  assert.equal(stage.children[0],root)
  assert(guests[0].x<0,'Leave space for the player at the railing')
  player.x=450
  scenic.update(1/60)
  assert.equal(root.visible,false)
  player.x=10
  scenic.update(1/60)
  assert.equal(builds,1)
  assert.equal(root.visible,true)
  scenic.dispose()
  assert.equal(disposed,1)
  assert.deepEqual(stage.children,[])
})
