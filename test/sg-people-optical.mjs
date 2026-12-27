// Regress the actual player rig, on-camera glass state and turret mechanism.
// The game targets are synthetic. No external coordinates or game assets.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {stepLens,recoilLens} from '../src/models/lens.js'
import {rifleLens} from '../plugins/combat/camera.js'
import {heroGear} from '../plugins/combat/rig/index.js'
import {gunnerLens} from '../plugins/tank/view.js'
import {makeActor} from '../src/models/actors/actors.js'
import {makeTank} from '../plugins/tank/model.js'

const rates=[20,30,60,120],v=()=>new T.Vector3()

test('rifle and carbine eye, visor and two hands converge through elevation and crouch',()=>{
 const h=makeActor(),gear=heroGear()
 const detach=gear.mount(h.userData),m=h.getObjectByName('tool-0').parent
 const head=h.userData.headJoint
 const hand=h.userData.paddles.slice(0,2)
 const from=(o,x,y,z)=>m.worldToLocal(o.localToWorld(new T.Vector3(x,y,z)))
 const a={grip:0,eye:0,reach:1,visor:Infinity,frames:0}
 const positions=[v(),v()]
 for(const weapon of [0,1])for(const hz of rates)for(const crouch of [0,.5,1]){
   positions[0].set(-.047,.036,weapon?-.231:-.236)
   const n=2*hz
   for(let i=-hz;i<=n;i++){
     const pitch=-1.125*Math.cos(Math.PI*Math.max(0,i)/n)
     h.userData.pose({t:i/hz,dt:1/hz,animation:{weapon,aim:true},pitch,crouch})
     if(i<0)continue
     h.updateMatrixWorld(true)
     const eye=from(head,.033,.012,-.067)
     a.eye=Math.max(a.eye,Math.hypot(eye.x,eye.y-(weapon?.257:.247)))
     const visor=from(head,.033,.012,-.157)
     a.visor=Math.min(a.visor,visor.z-(weapon?.075:-.021))
     for(const [j,p] of hand.entries()){
        a.reach=Math.max(a.reach,p.scale.y)
        a.grip=Math.max(a.grip,from(p,0,-.319,0).distanceTo(positions[j]))
     }
     a.frames++
   }
 }
 console.log('sight contact',a)
 assert.ok(a.eye<.0001&&a.grip<.0001)
 assert.ok(a.visor>.045)
 assert.ok(a.reach<1.05)
 detach();gear.dispose()
})

test('turret impulse is progressive, settles at neutral and cannot lift track shoes',()=>{
 const tank=makeTank(),d=tank.userData
 for(const hz of rates)for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   d.turret.rotation.y=angle;d.recoil()
   const out=1.057,first=d.barrel.position.z-out
   let peak=first,bounce=0,start=-Infinity
   assert.ok(first>.1&&first<.28)
   for(let i=1;i<=hz;i++){
     d.pose({dt:1/hz})
     const offset=d.barrel.position.z-out
     peak=Math.max(peak,offset)
     bounce=Math.min(bounce,offset)
     if(offset>.02)start=i/hz
     assert.equal(d.turret.parent.parent.rotation.x,0)
     assert.ok(Math.abs(d.turret.parent.rotation.x)<.032)
   }
   assert.ok(peak>.319&&peak<.35)
   assert.ok(bounce<-.005&&bounce>=-.01)
   assert.ok(start>.21&&start<.331)
   assert.equal(d.barrel.position.z,out)
   assert.equal(d.turret.parent.position.length(),0)
 }
})

test('glass transient, sudden yaw wrap, rapid re-entry, reset and low motion',()=>{
 for(const hz of rates)for(const profile of [rifleLens,gunnerLens])for(const shake of [true,false]){
    const dt=1/hz,lens={}
    let time=0,pitch=0,yaw=Math.PI-.01
    const step=(on=true,reset=false)=>{
       time+=dt
       const o=stepLens(lens,{time,dt,yaw,pitch,profile:on?profile:null,instant:reset,shake,sway:.008})
       if(o){
          assert.ok(Math.abs(o.u)<.285&&Math.abs(o.v)<.372)
          if(!shake)assert.equal(Math.abs(o.u)+Math.abs(o.v),0)
       }
       return o
    }
    const start=step().enter
    assert.ok(start>0&&start<.26)
    for(let i=0;i<hz;i++)step()
    assert.equal(lens.active.focus,1)
    yaw=-Math.PI+.01
    assert.ok(Math.abs(step().u)<.05)
    yaw=1.734;pitch=-.594;step()
    recoilLens(lens,time,shake,1)
    assert.ok(step().jolt!==0)
    step(false)
    assert.ok(lens.exit?.enter>.546)
    assert.ok(step().enter>.742)
    for(let i=0;i<hz;i++)step(false)
    assert.equal(lens.active,null)
    assert.equal(lens.exit,null)
    assert.equal(step(true,true).enter,1)
    step(false,true)
    assert.equal(lens.exit,null)
 }
})
