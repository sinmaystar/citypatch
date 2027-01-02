import assert from 'node:assert/strict'
import test from 'node:test'
import {Group} from 'three'
import {V} from '../../src/engine/math.js'
import {Space} from '../../src/engine/space.js'
import {mountPlugins} from '../../src/engine/plugins.js'
import {damageWorld} from '../../src/engine/damage.js'
import {physicsTools,vehicleTools} from '../../src/client/world-queries.js'
import {assets} from '../../plugins/driving/build.mjs'
import {create,prepare} from '../../plugins/driving/index.js'
import {drive,hull,registerHull} from '../../plugins/tank/chassis.js'

const vehicles=[{id:4,kind:'car',fleet:'ioniq5',x:0,z:0,yaw:0}]
const config={platePrefix:'CP'}
const library=await prepare({vehicles,config,assets:assets({map:{vehicles},config,asset:(_,data)=>data})})
const noop=()=>{},flat=()=>0

for(const [fps,gap] of [[60,.15],[60,.09],[20,.41],[30,.32],[90,.13]])test(`Tank at ${fps} Hz damages a parked car only on contact, starting gap ${gap} m`,t=>{
  const canvas={fillRect:noop,fillText:noop}
  globalThis.document={createElement:()=>({getContext:()=>canvas})}
  t.after(()=>{delete globalThis.document})
  const terrain={cover:flat,soffit:()=>null,ground:flat,height:flat,land:flat,surface:flat,water:()=>-2,underpass:()=>false,
    bounds:{west:-100,east:100,north:-100,south:100}}
  const space=new Space(terrain),scene=new Group()
  const g={space,vehicles:space.vehicles,damage:damageWorld((...args)=>space.trace(...args))}
  const stage={add(o){scene.add(o);return o},remove:o=>scene.remove(o),burst:noop,plume:noop}
  const ctx={sites:[],config,city:{name:'Singapore'},save:{read:()=>({}),write:noop},camera:{},navigation:{},
    player:V(0,0,10),time:0,terrain,
    settings:{},weather:()=>({wet:0}),stage,sound:noop,avatar:{pose:noop}}
  const car=create({...ctx,physics:physicsTools(g,{},noop),vehicles:vehicleTools(g,vehicles,noop,{})},library)
  t.after(()=>g.plugins.dispose())
  g.plugins=mountPlugins([{id:'driving'}],()=>({api:car}),{player:()=>ctx.player})
  const driver={}
  ctx.vehicles=vehicleTools(g,[],noop,driver)
  ctx.physics=physicsTools(g,driver,noop)
  const dt=1/fps,speed=13.6
  const z=(hull.length+library.fleet[0].length)*.5+gap+speed*dt
  const tank={id:'tank',p:V(0,0,z),yaw:0,speed,turn:0,model:new Group()}
  tank.model.userData.pose=noop
  tank.collider=registerHull(ctx,tank)
  const paint=scene.children.find(o=>o.userData.state?.paint).userData.state.paint
  const intact=paint.value.w
  function step(){
    drive(ctx,tank,dt,{x:0,z:1})
    car.idle(dt)
  }
  step()
  assert.equal(tank.speed,speed)
  assert.equal(paint.value.w,intact,'gap still open')
  step()
  assert.ok(tank.speed<0,'tank rebounded')
  assert.ok(paint.value.w>intact,'collision damaged parked car')
})
