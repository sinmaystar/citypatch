import test from 'node:test'
import assert from 'node:assert/strict'
import {Player} from '../../src/client/player.js'

test('a stationary board retains only its own backdrop while play and captures stay live',()=>{
  const player=Object.create(Player.prototype)
  const board={draw(){},backdrop:'still'}
  const canvas={width:320,height:640}
  let paints=0,presented=0
  Object.assign(player,{
    software:true,places:{update(){}},renderer:{domElement:canvas},audio:{},hud:{},
    plugins:{
      current:board,beforeRender(){},composite(){return false},
      presented(){presented++},audio(){return {}}
    }
  })
  function pair(extra){
    const count=paints,callbacks=presented
    for(let i=0;i<2;i++)player.presentFrame(()=>paints++)
    assert.equal(paints-count,extra)
    assert.equal(presented-callbacks,2)
  }
  pair(1)
  pair(0)
  canvas.width=640
  pair(1)
  player.plugins.current={...board}
  pair(1)
  player.plugins.capturing=true
  pair(2)
  player.plugins.capturing=false
  pair(1)
  player.hud.hidden=true
  pair(2)
  player.hud.hidden=false
  player.software=false
  pair(2)
  player.compact=true
  pair(1)
  player.plugins.current={...board,composite(){}}
  pair(2)
  player.plugins.current={draw(){}}
  pair(2)
  player.plugins.current=undefined
  pair(2)
})
