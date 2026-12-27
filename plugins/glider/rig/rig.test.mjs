import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {avatar} from '../../../src/client/avatar.js'
import {makeActor} from '../../../src/models/actors/actors.js'
import {poseWalker} from '../../../src/models/actors/walker.js'
import {mountFlightRig} from './index.js'

function fixture(){
  const hero=makeActor(),world=new Group(),active={owns:true},releases=[]
  world.add(hero)
  const g={hero,p:new Vector3(),vel:new Vector3(),face:0,t:0,air:false,swim:false,casual:true,pitch:0,
    space:{ground:()=>0}}
  const foreground=avatar(g,active,release=>releases.push(release))
  const attached=avatar(g,{owns:false},release=>releases.push(release))
  const plumes=[]
  const ctx={avatar:attached,get time(){return g.t},
    camera:{view:new PerspectiveCamera()},
    stage:{add:object=>world.add(object),remove:object=>object.removeFromParent(),plume:(...args)=>plumes.push(args)}}
  let state={thrust:false,launched:false,gliding:false}
  const rig=mountFlightRig(ctx,()=>state)
  return {hero,g,foreground,world,rig,plumes,releases,
    step(next,frames=1){
      state=next
      for(let i=0;i<frames;i++){
        g.t+=1/60
        poseWalker(g,1/60)
        // Flight phase comes from the mounted plugin's own reader.
        rig.afterPose(1/60,{airborne:g.air,jet:false,gliding:false,launched:false})
      }
    },
    hands(){
      const offset={x:0,y:-.319,z:0}
      return foreground.anchor('left-forearm',{offset}).distanceTo(foreground.anchor('right-forearm',{offset}))
    }}
}

test('Jet and wing art follows plugin state through launch, glide, and touchdown',()=>{
  const {hero,world,g,rig,step,plumes,releases}=fixture()
  const exhaust=hero.getObjectByName('avatar-thrust')
  const fins=[];hero.traverse(node=>{if(node.name==='starlight-foil')fins.push(node.parent)})
  assert.equal(fins.length,2)
  g.air=true;g.vel.set(10,7,0)
  step({thrust:true,launched:true},12)
  assert(exhaust.visible&&plumes.length>=24)
  assert(fins.every(node=>!node.visible))
  g.vel.set(14,-2,0)
  step({launched:true,gliding:true},12)
  const angle=fins[0].rotation.y
  assert(!exhaust.visible&&fins.every(node=>node.visible))
  step({launched:true,gliding:true},4)
  assert(Math.abs(fins[0].rotation.y)<Math.abs(angle))
  g.air=false
  step({},1)
  assert(fins.every(node=>!node.visible))
  rig.dispose();rig.dispose()
  assert.equal(hero.getObjectByName('avatar-thrust'),undefined)
  assert.deepEqual(world.children,[hero])
  for(const release of releases)release()
})

test('Flight pose coexists with foreground articulation and releases its grant',()=>{
  const {g,foreground,step,hands,rig}=fixture()
  const mesh=new Group()
  foreground.attach('tool-frame',mesh)
  foreground.articulation(({aim})=>({
    aiming:aim,
    visibility(_seat,hidden){mesh.visible=!hidden},
    hands({gripL,gripR}){
      gripL.set(-.18,.35,-.51)
      gripR.set(.18,.35,-.51)
      return true
    }
  }))
  g.air=true;g.vel.set(14,-2,0);g.casual=false
  foreground.motion({animation:()=>({aim:false})})
  step({launched:true},6)
  const carried=hands()
  assert(mesh.visible)
  step({launched:true,gliding:true},24)
  assert(!mesh.visible)
  assert(hands()>carried+.2)
  foreground.motion({animation:()=>({aim:true})})
  step({launched:true,gliding:true},2)
  assert(Math.abs(hands()-carried)<.05)
  rig.dispose()
  step({launched:true,gliding:true})
  assert(mesh.visible)
  assert(Math.abs(hands()-carried)<.05)
})

test('The equipped pack keeps contact with the ground through a roll',()=>{
  const {g,hero,foreground,step,rig}=fixture()
  g.casual=false
  g.vel.set(0,0,-10.7)
  let touchesWithPack=false
  for(let i=0;i<64;i++){
    foreground.motion({roll:1-i/64})
    step({})
    hero.updateMatrixWorld(true)
    let contact=Infinity,pack=Infinity
    hero.traverseVisible(node=>{
      if(!node.name||!node.geometry)return
      const positions=node.geometry.attributes.position.array,m=node.matrixWorld.elements
      let low=Infinity
      for(let k=0;k<positions.length;k+=3)
        low=Math.min(low,m[1]*positions[k]+m[5]*positions[k+1]+m[9]*positions[k+2]+m[13])
      if(node.name==='pack')pack=low
      contact=Math.min(contact,low)
    })
    assert(Number.isFinite(pack))
    assert(contact>-.012&&contact<.008)
    if(Math.abs(pack-contact)<1e-8)touchesWithPack=true
  }
  assert(touchesWithPack)
  rig.dispose()
})
