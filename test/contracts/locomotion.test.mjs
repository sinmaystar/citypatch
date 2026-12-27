import test from 'node:test'
import assert from 'node:assert/strict'
import {avatar} from '../../src/client/avatar.js'
import {onFoot} from '../../src/client/on-foot.js'
import {Space} from '../../src/engine/space.js'
import {mountPlugins} from '../../src/engine/plugins.js'
import {V} from '../../src/engine/math.js'
import {trainingSpace} from '../support/range.mjs'

function floor(hz){
  const sounds=[]
  const player={
    p:V(23,3.5,-16),vel:V(),yaw:0,face:0,t:0,casual:true,space:trainingSpace(),
    audio:{play:cue=>sounds.push(cue)},fx:{plumes:{emit(){}}},
    plugins:{contact:(_source,body)=>body,emit(){},movement:()=>({})}
  }
  function tick(count=1,jump=false){
    const input={keys:new Set(jump?['Space']:[]),taps:new Set(),mx:0,mz:0}
    for(let i=0;i<count;i++){
      player.t+=1/hz
      onFoot(player,1/hz,input)
    }
  }
  return {player,sounds,tick}
}

test('The locomotion controller gives a short coyote window to jump and rejects a repeated held input',()=>{
  for(const hz of [30,60,90]){
    const {player:p,sounds,tick}=floor(hz)
    tick();p.p.y+=1.1
    tick(1,true)
    assert(p.vel.y>6&&p.edgeGrace===0&&p.jumpWait===0)
    tick(Math.ceil(hz*.12),true)
    assert.equal(sounds.filter(cue=>cue==='jump').length,1)
  }
})

test('Coyote time expires before an airborne press after 99 ms',()=>{
  for(const hz of [30,60,90]){
    const {player:p,sounds,tick}=floor(hz)
    tick();p.p.y+=2
    tick(Math.ceil(hz*.099));tick(1,true)
    assert(p.vel.y<0)
    assert(!sounds.includes('jump'))
  }
})

test('A buffered early press is consumed on landing within 90 ms',()=>{
  for(const hz of [30,60,90]){
    const {player:p,sounds,tick}=floor(hz)
    tick();p.p.y+=.146;p.vel.y=-4.4
    tick(1,true);tick(Math.ceil(hz*.06))
    assert(p.vel.y>5&&sounds.includes('jump'))
  }
})

test('The jump buffer expires before a longer fall',()=>{
  for(const hz of [30,60,90]){
    const {player:p,sounds,tick}=floor(hz)
    p.p.y+=1.53;p.vel.y=-4.4
    tick(1,true);tick(Math.ceil(hz*.38))
    assert(!sounds.includes('jump'))
  }
})

test('dry ground mobility crosses an installed deck but stops at water when the deck ends',()=>{
  const bed=()=>-3
  const space=new Space({water:()=>0,ground:bed,land:bed,surface:bed,
    bounds:{west:-100,east:100,north:-100,south:100}})
  const deck=space.block(0,0,9,3,-1,2.6)
  const p=V(0,2.6,0)
  assert.equal(space.move(p,2,0,.35,2,.25,'ground'),false)
  assert.equal(p.x,2)
  assert.equal(space.move(p,0,4,.35,2,.25,'ground'),true)
  assert.equal(p.z,0)
  space.removeBlocks(new Set([deck]))
  assert.equal(space.move(p,2,0,.35,2,.25,'ground'),true)
  assert.equal(space.move(p,2,0,.35,2,.25,'water'),false)
})

test('a foreground walk can direct the body, follow slopes and reserve the hands',()=>{
  const {player:g}=floor(60)
  const input={keys:new Set(['Space','KeyA']),taps:new Set()}
  let intent,height,contact
  g.walk=(...args)=>onFoot(g,...args)
  g.plugins.movement=value=>{intent=value;return {}}
  g.plugins.contact=(_,body)=>{contact=body;return body}
  g.space.move=(p,x,z,r,h)=>{height=h;p.x+=x;p.z+=z}
  const body=avatar(g,{owns:true})
  for(const options of [{heading:Infinity},{height:-1},{speed:NaN},{roll:true},{motion:{x:3}}])
    assert.throws(()=>body.walk(.016,input,options),/Invalid avatar.walk/)
  g.jumpWait=.09
  body.walk(.016,input,{heading:Math.PI/2,face:1,snapFacing:true,followSlope:true,stairAssist:false,
    height:.95,response:35,handsFree:false,speed:8,jump:false})
  assert.equal(g.vel.y,0)
  assert.equal(intent.handsFree,false)
  assert.equal(height,.95)
  assert.equal(contact.type,'pedestrian')
  assert.equal(contact.height,.95)
  assert.ok(g.p.x>23)
  assert.equal(g.face,1)
})

test('A moving floor supplies a finite foot offset for this step only',()=>{
  const {player,tick}=floor(60)
  let offset={ridingX:.01,ridingZ:0,centreX:0,centreZ:-.03,noise:{value:1}}
  const motion=mountPlugins([{id:'pier'}],()=>({api:{
    contact(body){
      if(!body.grounded)return
      return {support:offset,position:{...body.position,x:body.position.x+.01}}
    }
  }}),{player:()=>player.p})
  player.plugins.contact=motion.contact
  tick()
  assert.deepEqual(player.support,{ridingX:.01,ridingZ:0,centreX:0,centreZ:-.03,ridingTime:player.t})
  offset.ridingX=Infinity
  assert.equal(player.support.ridingX,.01)
  assert.throws(()=>tick(),/pier.contact returned an invalid support/)
  tick(1,true)
  assert.equal(player.support,null)
  motion.dispose()
})
