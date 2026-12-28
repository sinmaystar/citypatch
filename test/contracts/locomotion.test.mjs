import test from 'node:test'
import assert from 'node:assert/strict'
import {avatar} from '../../src/client/avatar.js'
import {onFoot} from '../../src/client/on-foot.js'
import {Space} from '../../src/engine/space.js'
import {mountPlugins} from '../../src/engine/plugins.js'
import {makeActor} from '../../src/models/actors/actors.js'
import {poseWalker} from '../../src/models/actors/walker.js'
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

test('a walking turn releases the old support before it can drag the hips down',()=>{
  for(const hz of [60,30,120])for(const [first,count,pause,next] of [
    ['KeyW',64,0,'KeyS'],['KeyW',65,5,'KeyD'],['KeyW',83,8,'KeyD'],['KeyA',79,0,null]
  ]){
    const {player}=floor(hz)
    player.p.set(0,1,80)
    player.hero=makeActor()
    player.strolling=true
    let prior
    for(const [key,frames] of [[null,30],[first,count],[null,pause],[next,48]]){
      const input={keys:new Set(key?[key]:[]),taps:new Set()}
      for(let i=0;i<Math.round(frames*hz/60);i++){
        player.t+=1/hz
        onFoot(player,1/hz,input)
        poseWalker(player,1/hz)
        const points=['left-foot','right-foot','torso'].map(name=>player.hero.userData.anchor(name,V()))
        if(prior){
          const ankle=Math.max(points[0].distanceTo(prior[0]),points[1].distanceTo(prior[1]))*hz
          assert.ok(ankle<9,`ankle snapped at ${hz} Hz during ${first} to ${next}`)
          assert.ok(points[2].y-player.p.y>.72,'hips collapsed over planted shoe')
          assert.ok(Math.abs(points[2].y-prior[2].y)*hz<2.5,'abrupt hip correction')
        }
        prior=points
      }
    }
  }
})

for(const [turn,lead,pause,next,dir] of [
  ['reversal',64,0,['KeyS'],[-1,0]],
  ['right turn after braking',65,5,['KeyD'],[0,1]],
  ['left turn at toe-off',70,0,['KeyA'],[0,-1]],
  ['diagonal reversal',96,0,['KeyS','KeyA'],[-1,-1]],
  ['diagonal turn',66,0,['KeyW','KeyD'],[1,1]]
])test(`a walking ${turn} keeps the knees and shoes aligned with the hips`,async t=>{
  for(const hz of [30,60,120])await t.test(hz+' Hz',()=>{
    const {player}=floor(hz)
    player.p.set(0,1,80)
    player.hero=makeActor()
    player.strolling=true
    const {anchor}=player.hero.userData
    const hipAxis=()=>anchor('right-thigh',V()).sub(anchor('left-thigh',V())).setY(0).normalize()
    let minFootSpacing=Infinity,minKneeSpacing=Infinity
    const maxHeadingError={left:0,right:0}
    let minHeight=Infinity
    for(const [keys,frames] of [[[],30],[['KeyW'],lead],[[],pause],[next,48]]){
      const input={keys:new Set(keys),taps:new Set()}
      for(let i=0;i<Math.round(frames*hz/60);i++){
        player.t+=1/hz
        onFoot(player,1/hz,input)
        poseWalker(player,1/hz)
        if(keys!==next)continue
        minHeight=Math.min(minHeight,anchor('torso',V()).y-player.p.y)
        const across=hipAxis(),forward=V(across.z,0,-across.x)
        const left=anchor('left-foot',V()),right=anchor('right-foot',V())
        minFootSpacing=Math.min(minFootSpacing,right.clone().sub(left).dot(across))
        minKneeSpacing=Math.min(minKneeSpacing,anchor('right-shin',V()).sub(anchor('left-shin',V())).dot(across))
        for(const [side,ankle] of [['left',left],['right',right]]){
          const shoeForward=anchor(side+'-foot',V(0,0,-1)).sub(ankle).setY(0)
          maxHeadingError[side]=Math.max(maxHeadingError[side],forward.angleTo(shoeForward)*180/Math.PI)
        }
      }
    }
    const exitAxis=V(dir[0],0,dir[1]).normalize()
    assert.ok(hipAxis().dot(exitAxis)>.9,'hips did not turn to face the exit path')
    assert.ok(minHeight>.8,`torso dropped to ${minHeight.toFixed(3)} m over a trailing shoe`)
    assert.ok(minFootSpacing>0&&minKneeSpacing>0&&maxHeadingError.left<60&&maxHeadingError.right<60,
      `minimum foot and knee spacing ${minFootSpacing.toFixed(3)} and ${minKneeSpacing.toFixed(3)} m. `+
      `Maximum left and right shoe heading error ${maxHeadingError.left.toFixed(1)}° and ${maxHeadingError.right.toFixed(1)}°.`)
  })
})

test('the wrists carry their running swing through takeoff',()=>{
  for(const hz of [60,120,30])for(const sprint of [true,false]){
    const {player}=floor(hz)
    player.p.set(0,1,80)
    const hero=player.hero=makeActor()
    const input={keys:new Set(),taps:new Set()}
    const wrists=()=>hero.userData.paddles.slice(0,2).map(elbow=>
      hero.worldToLocal(V(0,-.319,0).applyMatrix4(elbow.matrixWorld)))
    const lead=(sprint?88:86)*hz/60
    for(let i=-hz/2;i<lead;i++){
      if(i===0){
        input.keys.add('KeyW')
        if(sprint)input.keys.add('ShiftLeft')
      }
      player.t+=1/hz
      onFoot(player,1/hz,input)
      poseWalker(player,1/hz)
    }
    hero.updateMatrixWorld(true)
    const before=wrists()
    input.keys.add('Space')
    player.t+=1/hz
    onFoot(player,1/hz,input)
    poseWalker(player,1/hz)
    hero.updateMatrixWorld(true)
    assert.ok(player.air)
    for(const [i,wrist] of wrists().entries())
      assert.ok(wrist.distanceTo(before[i])<.09+6/hz,'wrist snapped on takeoff at '+hz+' Hz')
  }
})
