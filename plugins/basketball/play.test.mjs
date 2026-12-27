import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,PerspectiveCamera} from 'three'
import {courtFrame,dimensions,fixtures} from '../../src/engine/courts.js'
import {check} from './build.mjs'
import {create} from './index.js'

test('basketball requires a basketball court in the build inventory',()=>{
  assert.doesNotThrow(()=>check({courtKinds:new Set(['basketball'])}))
  assert.throws(()=>check({courtKinds:new Set(['badminton'])}),/Missing a basketball court/)
})

test('play a five-station drill and return to the same raised court',()=>{
  const court=courtFrame(71,'basketball',24,-16,.29,dimensions('basketball',16,30))
  court.y=9
  fixtures(court,()=>{})
  const start={...court.point(1,-4,.2),yaw:.7,pitch:-.1,face:.31}
  let player={...start,y:0},owns=false,ready=false,visible=true
  let record={},balance=0,writes=0,pulses=0
  let uniforms
  const swishes=[]
  const stage=new Group(),camera=new PerspectiveCamera(60,16/9,.07,500)
  let audience
  const ctx={
    layers:{courtside:{follow:read=>{audience=read}}},
    get player(){return Object.freeze({...player})},
    get available(){return ready&&!owns},
    get time(){return elapsed},
    touch:false,
    focus:{
      get owns(){return owns},
      start(q){owns=true;sport.enter(q);return true},
      end(reason='leave'){sport.exit(reason);owns=false;visible=true;return true}
    },
    courts:{
      at:(_x,_z,_pad,ceiling)=>ceiling>=court.y?court:undefined,
      deform(part,effect){
        assert.equal(part,'hardware')
        uniforms=effect.uniforms
      }
    },
    avatar:{
      settle(){},
      pose({position,yaw,pitch,face,visible:shown}){
        player={x:position.x,y:position.y,z:position.z,yaw,pitch,face}
        if(shown!==undefined)visible=shown
      }
    },
    weather:()=>({night:.2}),
    terrain:{land:()=>court.y,soffit:()=>Infinity,inside:()=>null},
    stage,
    get camera(){return {view:camera.clone()}},
    save:{
      read:()=>structuredClone(record),
      write(value){record=structuredClone(value);writes++;return true},
      award(value,data){balance+=value;return this.write(data)}
    },
    sound:Object.assign(()=>{},{pulse(){pulses++}})
  }
  let elapsed=0
  const sport=create(ctx)
  function frame(taps=[],keys=[]){
    assert.ok(owns)
    elapsed+=1/60
    sport.update(1/60,{taps:new Set(taps),keys:new Set(keys),mx:0,mz:0})
    sport.beforeRender()
    if(uniforms.hoopTime.value===0)swishes.push([...uniforms.hoopImpact.value])
  }
  const labels=[],lines=[]
  const finite=(...values)=>assert.ok(values.every(Number.isFinite),'finite projected coordinates')
  const canvas={
    save(){},restore(){},beginPath(){},fill(){},stroke(){},roundRect:finite,
    moveTo(x,y){finite(x,y);lines.push([x,y])},lineTo:finite,
    fillText(text,x,y){finite(x,y);labels.push(text)},
    measureText(text){return {width:text.length*8}}
  }
  function draw(){
    assert.equal(sport.eye(camera,1/60),true)
    sport.draw(canvas,960,540)
  }

  assert.equal(sport.near(),undefined)
  assert.equal(audience(),undefined)
  ready=true
  assert.equal(sport.near(),undefined,'the upper court cannot be entered from the street')
  player=start
  assert.equal(sport.near().text,'篮球 · 半场')
  sport.near().fn()
  assert.equal(owns,true)
  assert.equal(visible,false)
  assert.equal(sport.describe({court:'basketball'}).label,'半场 · 对抗或定点投篮')
  assert.match(sport.status(),/自由投篮.*出手 0 次/)
  draw()
  assert.ok(labels.includes('自由投篮'))
  assert.ok(lines.some(([x,y])=>x>0&&x<960&&y>0&&y<540),'ground ring projects into the frame')
  assert.deepEqual(sport.state.spectacle.court,{x:court.x,y:court.y,z:court.z,yaw:court.yaw,width:court.width,length:court.length})
  assert.deepEqual(audience(),sport.state.spectacle)

  frame(['KeyF'])
  assert.match(sport.status(),/单挑/)
  frame(['KeyF'])
  assert.match(sport.status(),/五点投篮/)
  assert.equal(sport.buttons.KeyE,'退场')
  assert.equal(sport.buttons.Mouse0,'投篮')
  for(let shot=1;shot<=15;shot++){
    frame(['KeyJ'],['KeyJ'])
    const before=sport.state.releaseIn
    for(let i=0;i<27;i++)frame([],['KeyJ'])
    if(shot===1){
      assert(before>0)
      assert(sport.state.releaseIn<before)
      assert.equal(sport.state.court,71)
    }
    frame()
    for(let i=0;i<600;i++){
      if(sport.state.phase==='end'||sport.state.phase==='handle'&&sport.state.attempts===shot)break
      frame()
    }
    assert.equal(sport.state.attempts,shot)
  }
  assert.match(sport.status(),/比赛结束/)
  draw()
  assert.ok(labels.some(text=>text.includes('/ 15 命中')))
  assert.equal(writes,1)
  assert.equal(record.drills,1)
  assert.equal(record.last.id,71)
  assert.equal(record.last.mode,2)
  assert.equal(record.best,record.last.score)
  assert.ok(record.best>0)
  assert.equal(swishes.length,record.last.made)
  const {rim}=court.hoops.find(h=>h.side===-1)
  for(const [x,y,z] of swishes)assert(Math.hypot(x-rim.x,y-rim.y,z-rim.z)<.0001)
  assert.equal(balance,record.best*2)
  assert.ok(pulses>0)

  assert.equal(sport.near().text,'离场')
  sport.near().fn()
  assert.deepEqual(player,start)
  assert.equal(visible,true)
  assert.equal(stage.children[0].visible,false)
  assert.deepEqual(sport.buttons,{})
  assert.equal(sport.status(),'')
  elapsed+=12
  sport.beforeRender()
  assert.equal(uniforms.hoopTime.value,10,'the empty court returns to rest')
  assert.equal(audience(),undefined)
  assert.equal(sport.near().text,'篮球 · 半场')
  sport.dispose()
  assert.equal(stage.children.length,0)
  const reopened=create(ctx)
  assert.deepEqual(reopened.record(),record)
  assert.equal(reopened.summary(),'五点投篮 1 轮')
})
