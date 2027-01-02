import test from 'node:test'
import assert from 'node:assert/strict'
import {worldPointer} from '../../src/client/action-deck.js'

function target(){
  const listeners=new Map()
  return {
    addEventListener(type,fn,{signal}={}){
      if(signal?.aborted)return
      let list=listeners.get(type)
      if(!list)listeners.set(type,list=new Set())
      list.add(fn)
      signal?.addEventListener('abort',()=>list.delete(fn),{once:true})
    },
    emit(type,event){
      for(const fn of [...listeners.get(type)??[]])fn(event)
    },
    listenerCount(type){return listeners.get(type)?.size??0}
  }
}

function harness({direct=true,locked=false,captureFail=false}={}){
  const win=target(),doc=target(),samples=[],keys=new Set(),taps=new Set()
  const input={dx:0,dy:0}
  let directPointer=direct,active=true,paused=0
  const world={
    captured:new Set(),
    focus(){},
    setPointerCapture(id){
      if(captureFail)throw Error('capture denied')
      this.captured.add(id)
    }
  }
  doc.pointerLockElement=locked?world:null
  const abort=new AbortController()
  const controller=worldPointer(world,{
    win,doc,
    active:()=>active,
    directPointer:()=>directPointer,
    menuLocked:()=>false,
    chartHit:()=>false,
    sample(event,phase,dx=0,dy=0){
      samples.push({phase,button:event.button,buttons:event.buttons,dx,dy})
      return false
    },
    pause(){paused++},
    input,
    hold(key){if(!keys.has(key))taps.add(key);keys.add(key)},
    release(key){keys.delete(key)},
    signal:abort.signal
  })
  const event=(type,{target:el=world,pointerId=1,pointerType='mouse',button=0,buttons=0,clientX=100,clientY=100,movementX=0,movementY=0}={})=>({
    type,target:el,pointerId,pointerType,button,buttons,clientX,clientY,movementX,movementY
  })
  return {
    win,doc,world,keys,taps,input,samples,controller,abort,event,
    setDirect(v){directPointer=v},
    setActive(v){active=v},
    get paused(){return paused}
  }
}

test('chorded mouse buttons release Mouse0 cleanly and allow aiming while firing',()=>{
  const h=harness()
  // LMB down -> RMB down -> LMB up -> RMB up (the classic trackpad/chorded stuck-fire sequence).
  h.world.onpointerdown(h.event('pointerdown',{button:0,buttons:1}))
  assert(h.keys.has('Mouse0'))
  h.world.onpointermove(h.event('pointermove',{button:2,buttons:3}))
  assert(h.keys.has('Mouse0')&&h.keys.has('Mouse2'))
  h.world.onpointermove(h.event('pointermove',{button:0,buttons:2}))
  assert(!h.keys.has('Mouse0'),'releasing LMB while RMB stays held must immediately stop fire')
  assert(h.keys.has('Mouse2'))
  h.world.onpointerup(h.event('pointerup',{button:2,buttons:0}))
  assert.equal(h.keys.size,0)

  // Reverse order: hold RMB to aim, click LMB to shoot, release LMB, release RMB.
  h.taps.clear()
  h.world.onpointerdown(h.event('pointerdown',{button:2,buttons:2}))
  assert(h.keys.has('Mouse2'))
  h.world.onpointermove(h.event('pointermove',{button:0,buttons:3}))
  assert(h.keys.has('Mouse0')&&h.taps.has('Mouse0'))
  h.world.onpointermove(h.event('pointermove',{button:0,buttons:2}))
  assert(!h.keys.has('Mouse0')&&h.keys.has('Mouse2'))
  h.world.onpointerup(h.event('pointerup',{button:2,buttons:0}))
  assert.equal(h.keys.size,0)
})

test('mismatched up button, lost capture, buttons=0 move, window up and pointerlockchange never strand Mouse0',()=>{
  // macOS Ctrl+click / trackpad button mismatch: down button 0, up button 2 with buttons=0.
  const mismatch=harness()
  mismatch.world.onpointerdown(mismatch.event('pointerdown',{button:0,buttons:1}))
  assert(mismatch.keys.has('Mouse0'))
  mismatch.world.onpointerup(mismatch.event('pointerup',{button:2,buttons:0}))
  assert.equal(mismatch.keys.size,0)

  // Lost pointer capture without pointerup releases Mouse0 and cancels plugin pointer once.
  const lost=harness()
  lost.world.onpointerdown(lost.event('pointerdown',{button:0,buttons:1}))
  lost.world.onlostpointercapture(lost.event('lostpointercapture',{button:0,buttons:0}))
  assert.equal(lost.keys.size,0)
  assert.equal(lost.samples.at(-1).phase,'cancel')

  // Normal pointerup followed by automatic lostpointercapture emits up once and no duplicate cancel.
  const normal=harness()
  normal.world.onpointerdown(normal.event('pointerdown',{button:0,buttons:1}))
  normal.world.onpointerup(normal.event('pointerup',{button:0,buttons:0}))
  normal.world.onlostpointercapture(normal.event('lostpointercapture',{button:0,buttons:0}))
  assert.deepEqual(normal.samples.map(s=>s.phase),['down','up'])

  // pointermove with buttons=0 (both outside and inside Pointer Lock, and over another element) clears stuck Mouse0.
  for(const locked of [false,true]){
    const moved=harness({locked})
    moved.world.onpointerdown(moved.event('pointerdown',{button:0,buttons:1}))
    assert(moved.keys.has('Mouse0'))
    moved.world.onpointermove(moved.event('pointermove',{button:-1,buttons:0,movementX:4,movementY:2}))
    assert.equal(moved.keys.size,0)
    assert.equal(moved.samples.at(-1).phase,'cancel')
  }
  const overHud=harness({captureFail:true})
  overHud.world.onpointerdown(overHud.event('pointerdown',{button:0,buttons:1}))
  overHud.win.emit('pointermove',overHud.event('pointermove',{target:{},button:-1,buttons:0}))
  assert.equal(overHud.keys.size,0)

  // Pointer Lock exit clears held Mouse0 and drag even when pointerup is never delivered.
  const lockExit=harness({locked:true})
  lockExit.world.onpointerdown(lockExit.event('pointerdown',{button:0,buttons:1}))
  assert(lockExit.keys.has('Mouse0'))
  lockExit.doc.pointerLockElement=null
  lockExit.doc.emit('pointerlockchange',{})
  assert.equal(lockExit.keys.size,0)
  assert.equal(lockExit.samples.at(-1).phase,'cancel')

  // Release outside world (e.g. Pointer Lock without capture) clears Mouse0 via window listener.
  const outside=harness({locked:true})
  outside.world.onpointerdown(outside.event('pointerdown',{button:0,buttons:1}))
  outside.win.emit('pointerup',outside.event('pointerup',{target:{},button:0,buttons:0}))
  assert.equal(outside.keys.size,0)
})

test('walking drag into directPointer does not spuriously fire and touch drags preserve deck Mouse0',()=>{
  const h=harness({direct:false})
  h.world.onpointerdown(h.event('pointerdown',{button:0,buttons:1,clientX:100,clientY:100}))
  assert.equal(h.keys.size,0)
  h.setDirect(true)
  h.world.onpointermove(h.event('pointermove',{button:-1,buttons:1,clientX:130,clientY:105}))
  assert.equal(h.keys.size,0,'continuing a walking drag after equipping a weapon cannot start firing')
  assert.deepEqual(h.input,{dx:30,dy:5})
  h.world.onpointerup(h.event('pointerup',{button:0,buttons:0}))

  // Touch swipe on world while a touch deck button holds Mouse0 must not clear the deck button.
  h.keys.add('Mouse0')
  h.world.onpointerdown(h.event('pointerdown',{pointerId:2,pointerType:'touch',button:0,buttons:1}))
  h.world.onpointermove(h.event('pointermove',{pointerId:2,pointerType:'touch',button:-1,buttons:0}))
  h.world.onpointerup(h.event('pointerup',{pointerId:2,pointerType:'touch',button:0,buttons:0}))
  assert(h.keys.has('Mouse0'))

  h.abort.abort()
  assert.equal(h.win.listenerCount('pointermove'),0)
  assert.equal(h.win.listenerCount('pointerup'),0)
  assert.equal(h.win.listenerCount('pointercancel'),0)
  assert.equal(h.doc.listenerCount('pointerlockchange'),0)
})
