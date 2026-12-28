import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,PerspectiveCamera} from 'three'
import {create} from './index.js'
import {fishes} from '../../src/models/angling/species.js'

const dt=1/60
const site={id:'test-dock',name:'测试码头',x:0,z:0,yaw:Math.PI,habitat:'estuary',depth:8.7}

function withDraw(draw,size,fn){
  const random=Math.random,sample=[draw,size]
  Math.random=()=>sample.shift()??.35
  try{return fn()}finally{Math.random=random}
}

function harness({sites=[site],openShore=false,touch=false,save={},world={},pay=()=>true}={}){
  const camera=new PerspectiveCamera(43,1.77,.1,180),group=new Group()
  const profile={x:0,y:0,z:0,yaw:Math.PI,face:Math.PI,pitch:-.16}
  const events={messages:[],sounds:[],poses:[],rewards:[],cameraCuts:0,renders:[],captures:[],gallery:[],writes:0}
  let time=0,owner=false,platform=null,instance
  let saved=structuredClone(save)
  camera.position.set(1,2.4,-3.2)
  camera.lookAt(0,1,2)
  camera.updateMatrixWorld()
  const ctx={
    sites,config:{openShore},touch,reducedMotion:false,
    get available(){return !owner},
    get player(){return Object.freeze({...profile,down:0,velocity:Object.freeze({x:0,y:0,z:0})})},
    get time(){return time},
    focus:{
      get active(){return owner},get owns(){return owner},get platform(){return platform},
      start(payload){
        if(owner)return false
        owner=true
        if(instance.enter(payload)===false){owner=false;return false}
        return true
      },
      end(reason='leave'){
        if(!owner)return false
        if(instance.exit(reason)===false)return false
        owner=false
        return true
      }
    },
    avatar:{
      outfit:()=>({token:Symbol(),remove(){}}),
      pose:p=>{Object.assign(profile,p);events.poses.push(p)},
      settle:()=>events.poses.push('settled'),
      gesture:p=>events.poses.push({rod:p.object.children[0].name,brace:p.brace,tip:p.tip.clone()}),
      anchor:()=>Object.freeze({x:.43,y:1.72,z:1.5}),
      heal:n=>events.poses.push(['heal',n])
    },
    events:{emit:key=>events.poses.push(key)},
    camera:{view:camera,cut:()=>events.cameraCuts++},
    water:{level:()=>-.9,depth:()=>4.2,vessels:()=>[],wave:()=>.019,...world.water},
    terrain:{land:(x,z)=>z>3?-9:0,ground:(x,z)=>z>3?-9:0,blocked:()=>false,...world.terrain},
    weather:()=>({day:1,cover:0}),
    stage:{add:o=>group.add(o),remove:o=>group.remove(o)},
    save:{
      read:()=>structuredClone(saved),
      write(value){saved=structuredClone(value);events.writes++;return true},
      award(amount,value){
        if(!pay())return false
        events.rewards.push(amount)
        return this.write(value)
      }
    },
    media:{mount(_parent,key,name,photo,detail){
      const card={key,name,photo,detail}
      events.gallery.push(card)
      return card
    },capture(key,complete,compact){
      events.captures.push({key,compact})
      complete('data:image/jpeg;base64,unit-test')
    }},
    notify:text=>events.messages.push(text),
    sound:Object.assign((...args)=>events.sounds.push(args),{pulse:()=>{}})
  }
  instance=create(ctx)
  const frame={
    width:520,height:320,quality:true,
    render(scene,cam,target){events.renders.push({shape:scene.type,camera:cam.type,offscreen:!!target})},
    world(cam,target){events.renders.push({shape:'world',camera:cam.type,offscreen:!!target})}
  }
  function tick({taps=[],keys=[],mx=0,mz=0}={}){
    time+=dt
    const input={taps:new Set(taps),keys:new Set(keys),mx,mz}
    if(owner)instance.update(dt,input)
    else instance.idle(dt)
  }
  function until(predicate,limit,step=tick){
    for(let i=0;i<limit&&!predicate();i++)step()
    assert.ok(predicate(),instance.status()||JSON.stringify(instance.state))
  }
  function key(code){return instance.actions().find(a=>a.code===code)?.run()}
  function bite(){until(()=>instance.state.stage==='bite',460)}
  function reel(control='KeyJ',pressure='KeyK'){
    tick({taps:[control],keys:[control]})
    let going=true,warning=false
    until(()=>instance.state.stage==='landing',1000,()=>{
      const {tension,warning:surge}=instance.state
      if(tension>=.56)going=false
      if(tension<=.29)going=true
      warning||=surge
      tick({keys:[...(going?[control]:[]),...(surge&&tension>.35?[pressure]:[])]})
    })
    assert.ok(warning,'fight includes a rod-pressure window')
  }
  return {ctx,instance,events,group,key,tick,until,bite,reel,frame,
    setPlatform:value=>{platform=value},saved:()=>structuredClone(saved),
    dispose(){ctx.focus.end('dispose');instance.dispose();assert.equal(group.children.length,0)}
  }
}

test('shore keyboard enters, swaps lure, jigs, cancels without a catch, and retains bait',()=>{
  const h=harness()
  const {instance,tick,events}=h
  assert.match(instance.near().text,/测试码头/)
  assert.ok(instance.actions().find(a=>a.code==='KeyJ'))
  assert.equal(h.key('KeyJ'),true)
  assert.equal(instance.state.habitat,'estuary')
  assert.equal(instance.state.depth,8.7)
  assert.equal(instance.state.lure,'shrimp')
  assert.equal(instance.buttons.Mouse2,'换饵')
  tick({taps:['KeyK']})
  assert.equal(instance.state.lure,'minnow')
  h.until(()=>instance.status().includes('轻点逗饵'),250)
  tick({taps:['KeyJ']})
  assert.match(instance.status(),/轻抽后停顿/)
  instance.near().fn()
  assert.equal(h.ctx.focus.owns,false)
  assert.equal(instance.state.stage,'idle')
  assert.equal(events.messages.at(-1),'已收竿 · 测试码头')
  assert.deepEqual(events.rewards,[])
  assert.deepEqual(h.saved(),{species:{},lure:1})
  instance.near().fn()
  assert.equal(instance.state.lure,'minnow')
  tick({mx:.57})
  assert.equal(h.ctx.focus.owns,false)
  h.dispose()
})

test('open shore responds to the rod shortcut, rejects blocked casts and respects deck speed',()=>{
  const onFoot=harness({sites:[],openShore:true})
  assert.equal(onFoot.instance.near(),undefined)
  assert.equal(onFoot.key('KeyJ'),undefined)
  onFoot.key('Digit5')
  assert.equal(onFoot.instance.state.armed,true)
  assert.ok(onFoot.instance.near())
  assert.equal(onFoot.key('KeyJ'),true)
  assert.equal(onFoot.instance.state.stage,'wait')
  onFoot.dispose()
  const blocked=harness({world:{terrain:{blocked:()=>true}}})
  assert.equal(blocked.key('KeyJ'),false)
  assert.equal(blocked.ctx.focus.owns,false)
  assert.equal(blocked.group.children.length,0)
  assert.match(blocked.events.messages.at(-1),/开阔水面/)
  blocked.dispose()
  const aboard=harness({sites:[]})
  aboard.setPlatform({role:'deck',speed:1})
  assert.equal(aboard.instance.near().fn(),false)
  assert.match(aboard.events.messages.at(-1),/船速/)
  aboard.setPlatform({role:'deck',speed:.2})
  assert.equal(aboard.instance.near().fn(),true)
  aboard.setPlatform({role:'deck',speed:1.3})
  aboard.tick()
  assert.equal(aboard.ctx.focus.owns,false)
  aboard.dispose()
})

test('open shore does not claim inland touch controls and retains the desktop rod attempt',()=>{
  const world={terrain:{land:()=>0,ground:()=>0}}
  const inland=harness({sites:[],openShore:true,touch:true,world})
  assert.equal(inland.instance.near(),undefined)
  assert.equal(inland.key('KeyJ'),undefined)
  assert.equal(inland.instance.directPointer,false)
  inland.dispose()

  const shore=harness({sites:[],openShore:true,touch:true})
  assert.equal(shore.instance.near().text,'抛竿')
  assert.equal(shore.instance.directPointer,true)
  assert.equal(shore.key('KeyJ'),true)
  shore.dispose()

  const desktop=harness({sites:[],openShore:true,world})
  desktop.key('Digit5')
  assert.equal(desktop.key('KeyJ'),false)
  assert.match(desktop.events.messages.at(-1),/开阔水面/)
  desktop.dispose()
})

test('missed bite, broken line and slack exit focus without payment or a record',()=>{
  for(const [control,message] of [[null,/吃掉/],['held',/绷断/],['release',/挣脱/]]){
    const h=harness()
    withDraw(.23,.47,()=>h.instance.near().fn())
    h.bite()
    if(control)h.tick({taps:['KeyJ'],keys:['KeyJ']})
    h.until(()=>!h.ctx.focus.owns,310,()=>h.tick(control==='held'?{keys:['KeyJ']}:{}))
    assert.match(h.events.messages.at(-1),message)
    assert.deepEqual(h.events.rewards,[])
    assert.deepEqual(h.saved(),{})
    h.dispose()
  }
})

test('a brief tension spike can recover when the player lets go',()=>{
  const h=harness({touch:true})
  const hold=()=>h.tick({keys:['Mouse0']})
  withDraw(.23,.47,()=>h.instance.near().fn())
  h.bite()
  h.tick({taps:['Mouse0'],keys:['Mouse0']})
  h.until(()=>!h.ctx.focus.owns||h.instance.state.tension>=.98,180,hold)
  for(let i=0;i<12;i++)hold()
  assert.equal(h.ctx.focus.owns,true,'Brief overload leaves time to ease off')
  assert.match(h.instance.status(),/鱼线太紧/)
  h.until(()=>h.instance.state.tension<.7,180)
  assert.equal(h.ctx.focus.owns,true)
  assert.doesNotMatch(h.instance.status(),/鱼线太紧/)
  h.dispose()
})

test('a failed first-catch payout can be retried when taking the photograph',()=>{
  let blocked=true
  const h=harness({touch:true,pay:()=>!blocked})
  withDraw(.21,.36,()=>h.instance.near().fn())
  for(let i=0;i<54;i++)h.tick()
  h.bite()
  h.reel('Mouse0','Mouse2')
  const {species:id}=h.instance.state
  assert.match(h.instance.status(),/未保存/)
  assert.deepEqual(h.events.rewards,[])
  assert.deepEqual(h.instance.record().species,{})
  blocked=false
  h.tick({taps:['Mouse0']})
  for(let i=0;i<133&&!h.instance.state.photographed;i++){
    h.tick()
    h.instance.composite(h.frame)
  }
  assert.equal(h.saved().species[id].count,1)
  assert.deepEqual(h.events.rewards,[fishes[id][2]+65])
  assert.ok(h.saved().species[id].photo)
  h.dispose()
})

test('touch landing, captured print, release, reload and city-isolated records',()=>{
  const h=harness({touch:true})
  withDraw(.21,.36,()=>h.instance.near().fn())
  for(let i=0;i<54;i++)h.tick()
  assert.equal(h.instance.composite(h.frame),true)
  assert.ok(h.events.renders.some(r=>r.shape==='world'&&r.offscreen))
  assert.ok(h.events.renders.some(r=>r.shape==='Scene'&&!r.offscreen))
  h.bite()
  assert.equal(h.instance.buttons.Mouse0,'提竿')
  h.reel('Mouse0','Mouse2')
  const {species:id}=h.instance.state
  assert.ok(fishes[id])
  assert.equal(h.saved().species[id].count,1)
  assert.equal(h.saved().species[id].best.location.site,site.id)
  assert.deepEqual(h.events.rewards,[fishes[id][2]+65])
  assert.ok(h.events.poses.some(p=>Array.isArray(p)&&p[0]==='heal'))
  assert.ok(h.events.poses.includes('player.restored'))
  assert.ok(h.events.poses.some(p=>p?.rod==='fishing-rod'&&p.brace>0&&p.tip.y<-.1))
  for(let i=0;i<6*60;i++)h.tick()
  assert.equal(h.ctx.focus.owns,true,'The catch waits for the player to act')
  assert.match(h.instance.status(),/抄网/)
  assert.equal(h.instance.buttons.Mouse0,'留影')
  assert.equal(h.instance.buttons.Mouse2,'放流')
  h.tick({taps:['Mouse0']})
  h.until(()=>h.instance.state.phase>.26,130)
  assert.equal(h.instance.composite(h.frame),true)
  assert.equal(h.instance.state.photographed,true)
  assert.deepEqual(h.events.captures,[{key:'catch-'+id,compact:true}])
  for(let i=0;i<6*60;i++)h.tick()
  assert.match(h.instance.status(),/已留影/)
  h.tick({taps:['Mouse2']})
  assert.match(h.instance.status(),/正在放流/)
  h.until(()=>h.instance.state.released,140)
  assert.match(h.instance.status(),/已放流/)
  h.until(()=>!h.ctx.focus.owns,180)
  assert.match(h.instance.near().text,/测试码头/)
  const save=h.saved()
  h.dispose()

  const reload=harness({save,sites:[{...site,name:'新名称'}]})
  const headings=[]
  const gallery={ownerDocument:{createElement:tag=>({tag})},append:element=>headings.push(element)}
  reload.instance.collection(gallery)
  assert.deepEqual(headings,[{tag:'h3',textContent:'渔获图鉴 · 1 / '+fishes.length}])
  const [card]=reload.events.gallery
  assert.equal(card.key,'catch-'+id)
  assert.equal(card.photo.src,'data:image/jpeg;base64,unit-test')
  assert.match(card.detail,/最长.*新名称/)
  withDraw(.21,.83,()=>reload.instance.near().fn())
  reload.bite()
  reload.reel()
  assert.deepEqual(reload.events.rewards,[fishes[id][2]])
  assert.ok(reload.saved().species[id].best.cm>save.species[id].best.cm)
  assert.deepEqual(reload.saved().species[id].photo,save.species[id].photo)
  assert.equal(reload.saved().species[id].count,2)
  assert.equal(reload.saved().species[id].photo.location.site,site.id)
  reload.dispose()

  const elsewhere=harness({sites:[{...site,name:'别处岸边'}]})
  withDraw(.21,.83,()=>elsewhere.instance.near().fn())
  elsewhere.bite()
  elsewhere.reel()
  assert.deepEqual(elsewhere.events.rewards,[fishes[id][2]+65])
  assert.equal(elsewhere.saved().species[id].best.location.site,site.id)
  assert.equal(elsewhere.saved().species[id].photo,undefined)
  assert.equal(save.species[id].count,1)
  elsewhere.dispose()
})
