import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,PerspectiveCamera} from 'three'
import {courtFrame,dimensions,fixtures} from '../../src/engine/courts.js'
import {check} from './build.mjs'
import {create} from './index.js'

test('badminton requires a badminton court in the build inventory',()=>{
  assert.doesNotThrow(()=>check({courtKinds:new Set(['badminton'])}))
  assert.throws(()=>check({courtKinds:new Set(['basketball'])}),/Missing a badminton court/)
})

test('serve and score through the singles controls, draw the shuttle and save only a finished match',()=>{
  const court=courtFrame(72,'badminton',-20,54,-.71,dimensions('badminton',8,16))
  court.y=2
  fixtures(court,()=>{})
  const start={...court.point(1,-4,.19),yaw:.7,pitch:-.1,face:.3}
  let player=start,ready=false,owns=false,visible=true,released=''
  let record={},writes=0,pulses=0
  let elapsed=0,uniforms
  const contacts=[]
  const stage=new Group(),camera=new PerspectiveCamera(60,390/736,.07,500)
  let audience
  const ctx={
    layers:{courtside:{follow:read=>{audience=read}}},
    get player(){return Object.freeze({...player})},
    get available(){return ready&&!owns},
    get time(){return elapsed},
    touch:true,
    focus:{
      get owns(){return owns},
      start(q){owns=true;sport.enter(q);return true},
      end(reason='leave'){released=reason;sport.exit(reason);owns=false;visible=true;return true}
    },
    courts:{
      at:()=>court,
      deform(part,effect){
        assert.equal(part,'netting')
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
    weather:()=>({night:.4}),
    terrain:{land:()=>court.y,soffit:()=>Infinity,inside:()=>null},
    stage,
    get camera(){return {view:camera.clone()}},
    save:{
      read:()=>structuredClone(record),
      write(value){record=structuredClone(value);writes++;return true}
    },
    sound:Object.assign(()=>{},{pulse(){pulses++}})
  }
  const sport=create(ctx)
  const labels=[],arcs=[]
  const finite=(...values)=>assert.ok(values.every(Number.isFinite),'finite projected coordinates')
  const canvas={
    save(){},restore(){},beginPath(){},fill(){},stroke(){},roundRect:finite,
    moveTo:finite,lineTo:finite,
    arc(x,y,r){finite(x,y,r);arcs.push([x,y,r])},
    fillText(text,x,y){finite(x,y);labels.push(text)},
    measureText(text){return {width:text.length*8}}
  }
  function draw(){
    assert.equal(sport.eye(camera,1/60),true)
    sport.draw(canvas,390,736)
  }
  function frame(code,keys=[]){
    assert.ok(owns)
    elapsed+=1/60
    sport.update(1/60,{taps:new Set(code?[code]:[]),keys:new Set(keys),mx:0,mz:0})
    sport.beforeRender()
    if(uniforms.racketNetTime.value===0)contacts.push([...uniforms.racketNetStrike.value])
  }

  assert.equal(sport.near(),undefined)
  assert.equal(audience(),undefined)
  ready=true
  assert.equal(sport.near().text,'羽毛球 · 单打')
  sport.near().fn()
  assert.equal(visible,false)
  assert.match(sport.status(),/我方发球.*0 比 0.*自动跑位/)
  draw()
  assert.ok(labels.includes('单打    /    5 分制'))
  assert.ok(arcs.some(([x,y,r])=>x>0&&x<390&&y>0&&y<736&&r===1.7),'the service target projects into the frame')
  assert.equal(sport.buttons.Mouse0,'长发')
  const {rivalX,rivalZ,score,court:code}=sport.state
  assert.equal(code,72)
  assert.deepEqual(score,[0,0])
  assert(Number.isFinite(rivalX)&&Number.isFinite(rivalZ))
  for(let i=0;i<160&&!sport.state.serveReady;i++)frame()
  assert(sport.state.serveReady)
  frame('KeyF')
  assert.match(sport.status(),/手动跑位/)
  frame('Mouse0')
  for(let i=0;i<120&&sport.state.phase!=='rally';i++)frame()
  assert.equal(sport.state.phase,'rally','initial serve must reach a rally')
  draw()
  assert.ok(labels.some(text=>text.endsWith(' 拍')))
  assert.ok(Object.values(sport.state.spectacle.ball).every(Number.isFinite))
  assert.deepEqual(audience(),sport.state.spectacle)
  assert.equal(writes,0,'a rally does not save a result')

  frame('KeyF')
  for(let i=0;i<4200&&sport.state.phase!=='final';i++){
    const {serveReady,returnIn,rivalX}=sport.state
    const hit=returnIn!=null&&returnIn<.988
    frame(serveReady?'Mouse0':hit?'Space':undefined,hit?[rivalX>.04?'KeyA':'KeyD']:[])
  }
  assert.match(sport.status(),/比赛结束/)
  draw()
  assert.ok(labels.includes('单打结束'))
  assert.equal(writes,1)
  assert.equal(record.games,1)
  assert.equal(record.last.court,72)
  assert.ok(Math.max(record.last.home,record.last.away)>=5)
  assert.ok(record.longest>0)
  assert.ok(pulses>0)
  assert(contacts.length>0,'a shuttle touching the net starts a scenery ripple')
  for(const [x,z,dx,dz] of contacts){
    const {u,v}=court.local(x,z)
    assert(Math.abs(v)<.0001&&Math.abs(u)<=court.net.halfWidth+.0001)
    assert(Math.hypot(dx,dz)>.031)
  }

  assert.equal(sport.near().text,'离场')
  sport.near().fn()
  assert.deepEqual(player,start)
  assert.equal(visible,true)
  assert.equal(stage.children[0].visible,false)
  assert.deepEqual(sport.buttons,{})
  assert.equal(sport.status(),'')
  elapsed+=12
  sport.beforeRender()
  assert.equal(uniforms.racketNetTime.value,10,'the empty court returns to rest')
  assert.equal(audience(),undefined)
  sport.near().fn()
  assert.match(sport.status(),/我方发球.*0 比 0/)
  ctx.focus.end('reset')
  assert.equal(released,'reset')
  assert.equal(writes,1,'exiting an unfinished singles match keeps the previous result')
  sport.dispose()
  assert.equal(stage.children.length,0)
  const reopened=create(ctx)
  assert.deepEqual(reopened.record(),record)
  assert.equal(reopened.summary(),'羽毛球 1 局')
})
