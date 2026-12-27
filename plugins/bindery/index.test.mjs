import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from './index.js'
import {t} from './messages.js'

function session({touch=false,player={x:0,y:2,z:2}}={}){
 let owner=false,time=0,settled=0,sounds=0
 const ctx={
    t,
    config:{origin:[0,2,0],heading:0,title:'回忆录',
       counter:{halfWidth:4,minDepth:1,maxDepth:6,greetingDepth:4.5,centerHalfWidth:1.3,
          pageBreaks:[2.5,3.7],heightTolerance:.5}},touch,player,
    layers:{'book-art':{pages:[{},{},{},{}]}},
    get time(){return time},
    get available(){return !owner},
    avatar:{settle(){settled++}},
    sound:{pulse(){sounds++}},
    focus:{
       start(page){owner=play.enter(page)!==false;return owner},
       end(){play.exit();owner=false}
    }
 }
 const play=create(ctx)
 function tick(dt,...keys){
    time+=dt
    if(owner)play.update(dt,{taps:new Set(keys)})
 }
 return {
    play,tick,open:()=>play.near().fn(),
    get owner(){return owner},get settled(){return settled},get sounds(){return sounds}
 }
}

test('reader enters at the authored browsing spot and completes queued keyboard turns',()=>{
 const s=session({player:{x:2,y:2,z:3}})
 assert.match(s.play.near().text,/翻看《回忆录》/)
 s.open()
 assert.equal(s.play.state.page,2)
 assert.equal(s.settled,1)
 s.tick(.31)
 s.tick(.1,'ArrowRight')
 s.tick(.1,'ArrowRight')
 s.tick(.45)
 assert.equal(s.play.state.page,3)
 s.tick(.56)
 assert.equal(s.play.state.page,0)
 assert.ok(s.sounds>=6)
 assert.equal(s.play.escape(),true)
 s.tick(.25)
 assert.equal(s.owner,false)
 assert.equal(s.play.state.active,false)
 s.open()
 assert.equal(s.play.state.page,2)
})

test('compact reading supports swipe, illustration, scroll and touch close',()=>{
 const s=session({touch:true})
 s.open()
 s.tick(.35)
 const pointer=(phase,x,y)=>s.play.pointer({phase,x,y,width:390,height:844,button:0})
 pointer('down',312,399)
 pointer('up',145,402)
 s.tick(.6)
 assert.equal(s.play.state.page,1)
 s.tick(.01,'KeyI')
 assert.equal(s.play.state.illustration,true)
 s.play.scroll(34)
 s.play.scroll(34)
 s.tick(.56)
 assert.equal(s.play.state.page,2)
 s.tick(.56)
 assert.equal(s.play.state.page,2)
 assert.equal(s.play.buttons.KeyE,'合书')
 s.tick(.25,'KeyE')
 assert.equal(s.owner,false)
})

test('reading prompt is scoped to its floor and gives nearby people priority at the far shelf',()=>{
 assert.equal(session({player:{x:2,y:4,z:3}}).play.near(),undefined)
 assert.equal(session({player:{x:2,y:2,z:7}}).play.near(),undefined)
 assert.equal(session({player:{x:2,y:2,z:5}}).play.near().priority,-1)
})
