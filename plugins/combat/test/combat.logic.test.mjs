// Component tests use real poses and spatial queries on a controlled deck.
import test from 'node:test'
import assert from 'node:assert/strict'
import {V} from '../../../src/engine/math.js'
import {spawn,fire,melee,simulate,reload} from '../simulation.js'
import {range} from './range-fixture.mjs'

function field(){
  const fixture=range()
  Object.assign(fixture.sim.weapon,{selected:1,aim:true})
  fixture.ctx.physics.move=()=>{}
  return fixture
}
function frame(fixture,n=1){
  for(let i=0;i<n;i++)fixture.step()
}
test('Melee active frame, one impact per enemy, direction, queued second tap',()=>{
 const fixture=field()
 fixture.sim.weapon.selected=2
 const front=spawn(fixture.sim,'gunner',fixture.pilot.p.clone().add(V(0,0,-1.41)))
 const behind=spawn(fixture.sim,'gunner',fixture.pilot.p.clone().add(V(0,0,.831)))
 const flank=spawn(fixture.sim,'gunner',fixture.pilot.p.clone().add(V(.661,0,.083)))
 melee(fixture.sim,false);frame(fixture,6)
 assert.equal(fixture.impactLog.length,0)
 frame(fixture,3);assert.equal(fixture.impactLog.length,1)
 assert.equal(front.hp,25);assert.equal(behind.hp,82);assert.equal(flank.hp,82)
 frame(fixture,6);melee(fixture.sim,false);frame(fixture,5)
 assert.equal(fixture.sim.weapon.combo,1)
 frame(fixture,11);assert.equal(fixture.impactLog.length,2)
 assert.ok(front.hp<=0);assert.equal(fixture.economy.coins,35)
})
test('Fist three-hit chain with held input and finishing kick',()=>{
 const fixture=field();fixture.sim.weapon.selected=3
 const e=spawn(fixture.sim,'brute',fixture.pilot.p.clone().add(V(0,0,-1.23)))
 for(let i=0;i<60;i++){melee(fixture.sim,false);frame(fixture)}
 assert.deepEqual(fixture.impactLog.map(x=>x.dmg),[38,38,61]);assert.ok(e.hp<=0)
})
test('Through-wall melee and vision rejection, reacquisition',()=>{
 const fixture=field();fixture.sim.weapon.selected=2
 const e=spawn(fixture.sim,'gunner',fixture.pilot.p.clone().add(V(0,0,-1.36)))
 fixture.space.block(23,-11.72,2,.02,3,7)
 melee(fixture.sim,false);frame(fixture,36)
 assert.equal(e.hp,82);assert.equal(e.sees,false);assert.equal(e.alert,0)
 fixture.pilot.p.x+=6;frame(fixture,14)
 assert.equal(e.sees,true)
 fixture.pilot.p.x-=6;frame(fixture,14);assert.equal(e.sees,false)
 const last=e.seen.clone()
 fixture.pilot.p.z+=1;frame(fixture,40);assert.ok(e.seen.equals(last))
})
test('Rifle barrel cannot poke through a low thin wall',()=>{
 const fixture=field(),e=spawn(fixture.sim,'gunner',fixture.pilot.p.clone().add(V(0,0,-15)))
 fixture.space.block(23,-11.48,2,.04,3,5.055)
 fixture.aimAt(e);fire(fixture.sim);assert.equal(e.hp,82)
})
test('No fire while loading, cooldown or underwater',()=>{
 const fixture=field();fixture.sim.weapon.ammo[1]=3
 reload(fixture.sim);fire(fixture.sim);assert.equal(fixture.sim.weapon.ammo[1],3)
 fixture.sim.weapon.reload=0;fixture.sim.weapon.cool=.1;fire(fixture.sim);assert.equal(fixture.sim.weapon.ammo[1],3)
 fixture.sim.weapon.cool=0;fixture.pilot.swimming=true;fire(fixture.sim);assert.equal(fixture.sim.weapon.ammo[1],3)
})
test('Swept projectile in front of and behind cover',()=>{
 for(const wall of [null,-.96,.4]){
   const fixture=field()
   if(wall!==null)fixture.space.block(fixture.pilot.p.x,fixture.pilot.p.z+wall,1,.025,3,7)
   fixture.sim.shots.push({p:fixture.pilot.p.clone().add(V(0,1.03,-1.21)),v:V(0,0,32),ttl:1,dmg:12})
   simulate(fixture.sim,.08)
   assert.equal(fixture.pilot.hp,wall===-.96?100:88)
   assert.equal(fixture.sim.shots.length,0)
 }
})
test('Enemy gunner telegraph precedes damage',()=>{
 for(const kind of ['gunner','brute','drone']){
   const fixture=field(),e=spawn(fixture.sim,kind,V(23,kind==='drone'?6.3:3.5,-21))
   if(kind==='brute')fixture.pilot.p.z=e.p.z+1.8
   e.a=Math.PI;e.cd=0;frame(fixture,5)
   assert.ok(e.wind>0,kind);assert.equal(fixture.pilot.hp,100)
   frame(fixture,72);assert.ok(fixture.pilot.hp<100,kind)
 }
})
test('Scope FOV selects higher-detail opponent geometry',()=>{
 const fixture=field(),e=spawn(fixture.sim,'gunner',V(0,0,-80))
 e.model.updateMatrixWorld(true)
 const lod=e.model.children.find(n=>n.isLOD)
 lod.update(fixture.camera);assert.equal(lod.getCurrentLevel(),1)
 fixture.camera.fov=17;lod.update(fixture.camera);assert.equal(lod.getCurrentLevel(),0)
})
