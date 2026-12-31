import test from 'node:test'
import assert from 'node:assert/strict'
import {resolvePlan} from '../../tools/plugins/registry.mjs'
import {create} from './index.js'

const stop=(level,y)=>({x:0,y,z:0,yaw:.8,pitch:-.1,level})
const painted=(level,y,name,button)=>({...stop(level,y),name,short:name,door:[2,0],button})

function session({touch=false,authoredOnly=false}={}){
 let owner=false,time=0,position={x:0,y:2,z:0},cut=0
 const moves=[],notes=[],sounds=[]
 const pair={venue:'Published library',stops:[painted(1,2,'大厅','上楼'),painted(16,82,'展厅','下楼')]}
 const ctx={
    get time(){return time},get player(){return position},get available(){return !owner},
    config:{banks:[pair],layer:{venue:'Towers',labels:{1:'广场',3:'平台',26:'花园',50:'连廊'},pitch:-.12}},
    layers:{'lift-landings':{banks:[{name:'A',landings:[stop(1,2),stop(3,8),stop(26,81),stop(50,158)]
       .map(p=>({...p,x:100}))}]}},
    touch,
    notify:value=>notes.push(value),sound:Object.assign(()=>{},{pulse(...args){sounds.push(args)}}),
    avatar:{settle(){},pose(pose){position=pose.position;moves.push(pose)}},
    camera:{cut(){cut++}},
    focus:{
       start(payload){owner=true;play.enter(payload);return true},
       end(){if(play.exit('leave')!==false)owner=false}
    }
 }
 if(authoredOnly){delete ctx.layers;delete ctx.config.layer}
 const play=create(ctx)
 return {
    play,notes,sounds,moves,get owner(){return owner},get cut(){return cut},
    stand(value){position=value},interact:()=>play.near().fn(),
    tick(dt){time+=dt;if(owner)play.update()}
 }
}
test('two-stop lift arrives on its chosen floor once, then offers a return trip',()=>{
 const s=session({authoredOnly:true})
 s.stand({x:3.8,y:2,z:0})
 assert.equal(s.play.near().text,'上楼')
 s.interact()
 s.tick(.87)
 assert.equal(s.moves.length,0)
 s.tick(.02)
 assert.deepEqual(s.moves[0],{position:{x:0,y:82,z:0},yaw:.8,face:.8,pitch:-.1})
 assert.equal(s.cut,1)
 s.tick(.56)
 assert.equal(s.sounds.length,7)
 assert.equal(s.owner,true)
 s.tick(.7)
 assert.equal(s.owner,false)
 assert.equal(s.notes.at(-1),'展厅 · 16 层')
 assert.equal(s.play.near(),undefined)
 s.tick(.31)
 assert.equal(s.play.near().text,'下楼')
 s.interact()
 s.tick(2.1)
 assert.equal(s.moves.length,2)
 assert.equal(s.moves[1].position.y,2)
 assert.equal(s.notes.at(-1),'大厅 · 1 层')
})
test('multi-stop bank cycles destinations through the same touch and desktop action',()=>{
 for(const touch of [false,true]){
    const s=session({touch})
    s.stand({x:100,y:2,z:0})
    assert.match(s.play.near().text,/50 层 连廊/)
    assert.equal(s.play.near().text.includes('R 换层'),!touch)
    const action=s.play.actions().find(event=>event.code==='KeyR')
    assert.equal(action.label,'换层')
    action.run()
    assert.match(s.play.near().text,/26 层 花园/)
    s.interact()
    assert.equal(s.play.actions().length,0)
    s.tick(2.05)
    assert.equal(s.moves[0].position.y,81)
    assert.equal(s.notes.at(-1),'花园 · 26 层')
    s.tick(.31)
    assert.match(s.play.near().text,/1 层 广场/)
 }
})

test('a package with only authored lift banks resolves without installed scenery',()=>{
 const config={banks:[{venue:'Reading room',stops:[painted(1,2,'Lobby','Up'),painted(3,9,'Hall','Down')]}]}
 const plan=()=>resolvePlan([{enabled:true,id:'lifts',config}],{city:'sample',available:new Set(['avatar','camera','sound','physics'])})
 assert.deepEqual(plan()[0].layers,[])
 config.banks=[]
 assert.throws(plan,/sample\/plugins\/lifts.json.*bank/)
})

test('authored banks can advertise the selected floor without a survey layer',()=>{
 const stops=[1,2,3,4].map(i=>({...stop(i,4*i),short:'Mall',name:'Gallery '+i,door:[2,0]}))
 const bank={name:'City Mall',venue:'Mall',stops}
 const plan=()=>resolvePlan([{enabled:true,id:'lifts',config:{banks:[bank]}}],{city:'sample',available:new Set(['avatar','camera','sound','physics'])})
 assert.deepEqual(plan()[0].layers,[])
 delete bank.name
 assert.throws(plan,/button/)
 bank.name='City Mall'
 delete stops[0].door
 assert.throws(plan,/door/)
})
