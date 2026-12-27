import test from 'node:test'
import assert from 'node:assert/strict'
import {propulsion} from './propulsion.js'

function trial(){
  const player={yaw:1,pitch:-.9,velocity:{y:0},grounded:true,airborne:false}
  const cues=[],events=new Map()
  const ctx={time:0,player,events:{on:(key,fn)=>events.set(key,fn)},settings:{bonus:{}},sound:key=>cues.push(key)}
  const drive=propulsion(ctx)
  function tick(input,dt=.016){
    ctx.time+=dt
    const result=drive.movement(player,{grounded:player.grounded,forward:1,side:.5,...input},dt)
    if(result?.airborne){player.airborne=true;player.grounded=false}
    drive.idle(dt)
    return result
  }
  return {ctx,player,cues,events,drive,tick}
}

test('a tap jumps normally, a held launch drains once and a released wing limits descent',()=>{
  const {drive,tick,player,cues}=trial()
  assert.equal(tick({jump:true,hold:.15}),undefined)
  const boost={jump:true,hold:.18}
  const first=tick(boost)
  assert(first.airborne&&first.vertical>0)
  assert.equal(first.speed,14.5)
  assert.equal(drive.state.fuel,6-.016)
  assert.equal(drive.framing().fov,71)
  while(drive.state.fuel>0)tick(boost)
  assert.equal(tick(boost).fallSpeed,5.9)
  const glide=tick({sprint:true})
  assert.equal(drive.state.gliding,true)
  assert.equal(glide.speed,32)
  assert.equal(glide.heading,1.37)
  assert.equal(drive.framing().center,true)
  assert.equal(tick({sprint:true,forward:-1}).speed,19)
  assert.equal(tick({sprint:true,handsFree:false}).fallSpeed,5.9)
  assert.equal(drive.framing(),undefined)
  player.grounded=true
  player.airborne=false
  assert.equal(tick(boost),undefined)
  assert(drive.state.fuel>0)
  assert.equal(drive.state.launched,false)
  assert.equal(drive.state.flying,false)
  tick({})
  assert(tick(boost).airborne)
  assert.deepEqual(cues,['wing'])
})

test('holding an exhausted button through landing needs a release before relaunch',()=>{
  const {drive,tick,player}=trial()
  const boost={jump:true,hold:1}
  while(drive.state.fuel>0)tick(boost,.1)
  player.grounded=true
  player.airborne=false
  for(let i=0;i<10;i++)assert.equal(tick(boost),undefined)
  assert(drive.state.fuel>0&&!drive.state.flying)
  tick({})
  assert(tick(boost).airborne)
})

test('fuel remains local across upgrades, rides, resting, swim recovery and reset',()=>{
  const {ctx,player,events,drive,tick}=trial()
  const other=trial()
  const boost={jump:true,hold:.5}
  tick(boost,.5)
  assert.equal(other.drive.state.fuel,6)
  player.seated=true
  ctx.time+=.2
  drive.idle(.2)
  assert.equal(drive.state.fuel,5.7)
  assert.equal(drive.state.launched,false)
  events.get('player.restored')()
  assert.equal(drive.state.fuel,6)
  player.seated=false
  ctx.settings.bonus.thrust=2
  assert.equal(tick(boost,.5).speed,18)
  assert.equal(drive.state.capacity,10.8)
  player.swimming=true
  tick({},.25)
  assert(Math.abs(drive.state.fuel-10.65)<1e-6)
  drive.reset()
  assert.equal(drive.state.fuel,10.8)
  assert.equal(other.drive.state.capacity,6)
})
