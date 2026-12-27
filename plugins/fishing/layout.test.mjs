import assert from 'node:assert/strict'
import {test} from 'node:test'
import {PerspectiveCamera,Raycaster,Vector2} from 'three'
import {areaName,fishingGround} from './sites.js'
import {check,checkLayout} from './build.mjs'
import {Space} from '../../src/engine/space.js'
import {hookGround} from './models/hook-reef.js'
import {waterUniforms} from '../../src/models/angling/fish-water.js'

const site={id:'jetty',name:'码头',x:0,z:0,yaw:Math.PI}
const layout=(blocked=false,hasWater=true)=>{
  const land=(x,z)=>hasWater&&z>=3?-4:0
  return new Space({
    bounds:{west:-50,east:50,north:-50,south:50},land,ground:land,surface:land,
    water:()=>-.9,occluded:(x,y,z)=>y<land(x,z),trace:(_from,_ray,range)=>blocked?.1:range
  })
}

test('manifest and editor diagnose missing site, heading, or open shoreline',()=>{
  assert.throws(()=>check({config:{},sites:[]}),/at least one fishing site/)
  assert.doesNotThrow(()=>check({config:{openShore:true},sites:[]}))
  assert.throws(()=>check({config:{},sites:[{id:site.id}]}),/jetty needs a yaw/)
  assert.doesNotThrow(()=>checkLayout({space:layout(),sites:[site]}))
  assert.throws(()=>checkLayout({space:layout(true),sites:[site]}),/cast at 码头 \(jetty\)/)
  assert.throws(()=>checkLayout({space:layout(false,false),sites:[site]}),/cast at 码头 \(jetty\)/)
})

test('submerged floor reaches the visible foreground on wide and narrow screens',()=>{
  const floor=hookGround(waterUniforms(),'reef',false,49)
  const caster=new Raycaster()
  for(const aspect of [1.77,393/852,.39,.34]){
    const camera=new PerspectiveCamera(38,aspect,.012,27)
    camera.position.set(.126,.04,1.439*Math.min(4.03,Math.max(1,1.423/aspect)))
    camera.lookAt(0,-.013,0)
    camera.updateMatrixWorld()
    for(const x of [-.93,0,.93]){
      caster.setFromCamera(new Vector2(x,-.99),camera)
      assert.ok(caster.intersectObject(floor).length,'Missing seabed at '+[x,aspect])
    }
  }
  floor.geometry.dispose()
  floor.material.dispose()
  floor.userData.release()
})

test('fishing owns zone populations and falls back by habitat when a zone has no sample',()=>{
  const ctx={
    config:{populations:{quarry:[0,1,2,3,4,5]}},
    water:{depth:()=>4},
    layers:{'water-regions':{at:x=>({habitat:'reef',zone:x===0?'quarry':'unsurveyed',weights:[99,99,99,99,99,99]})}}
  }
  assert.deepEqual(fishingGround(ctx,{x:0,z:0}).weights,[0,1,2,3,4,5])
  assert.deepEqual(fishingGround(ctx,{x:4,z:0}).weights,[0,11,0,59,9,21])
  assert.deepEqual(fishingGround(ctx,{x:0,z:0},{habitat:'shore'}).weights,[0,52,0,18,24,6])
})

test('a configured fishing area owns its fish, pilings and translated catch label',()=>{
  const pier={name:'Bedok Jetty',habitat:'shore',pilings:true,
    circle:{x:6703,z:-3347,radius:69},
    outline:[6601.48,-3563,6655.48,-3563,6732.415,-3340,6678.415,-3340]}
  const populations={'pier': [0,42,0,23,24,11],seafront:[0,49,0,26,20,5]}
  const ctx={
    config:{areas:{pier},populations},sites:[],
    water:{depth:()=>4},
    layers:{'water-regions':{at:()=>({name:'The coast',habitat:'shore',zone:'seafront'})}}
  }
  for(const p of [{x:6703,z:-3347},{x:6640,z:-3545}]){
    const ground=fishingGround(ctx,p)
    assert.equal(ground.area,'Bedok Jetty')
    assert.deepEqual(ground.weights,[0,42,0,23,24,11])
    assert.equal(ground.pilings,true)
    assert.equal(areaName(ctx,ground.location),'Bedok Jetty')
    assert.equal(areaName({...ctx,config:{areas:{pier:{...pier,name:'勿洛碼頭'}}}},ground.location),'勿洛碼頭')
  }
  const unknown=fishingGround(ctx,{x:6703,z:-3590})
  assert.equal(unknown.area,'The coast')
  assert.deepEqual(unknown.weights,[0,49,0,26,20,5])
  assert.equal(unknown.pilings,false)
  const unset=fishingGround({...ctx,config:{populations}},{x:6703,z:-3347})
  assert.equal(unset.area,'The coast')
  assert.equal(unset.pilings,false)
  assert.throws(()=>check({sites:[],config:{openShore:true,areas:{pier:{...pier,outline:[0,0,1,0,1,1,2]}}}}),
    /\/config\/areas\/pier\/outline needs x, z pairs/)
})
