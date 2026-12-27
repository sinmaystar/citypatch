import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {rewardStorage} from '../../test/support/venue-sdk.mjs'
import {create} from './index.js'
import {mazeSite} from './route.js'
import {fmt} from './hud.js'
import {first,goal,solve,steps} from './board.js'

const route=[41,40,39,38,37,36,35,28,21,14,7,0]
const board=new Array(42).fill(0)
for(let i=1;i<route.length;i++){
 const a=route[i-1],b=route[i],direction=steps.indexOf(b-a)
 board[a]|=1<<direction
 board[b]|=1<<((direction+2)%4)
}
const rows=Array.from({length:17},()=> ' '.repeat(25))
const placement={origin:[0,0],yaw:0,level:27.18,boards:[board,board,board],makeArt:()=>new Group(),layout:{
 center:[0,0],rotation:0,step:2.075,plan:rows,tower:[1.08,-1.0375,2.048,2.448],
 steps:[-4.087,-.705,-1.0375,14,1.488],plaques:[[1,2,0],[2,0,0],[3,1,-Math.PI/2]],
 entrance:[1,7],end:[3,3],exit:[11,6],
 anchors:{stair:[-4.554,-1.0375],approach:[-9.3375,10.92],entry:[-9.3375,8.3],exit:[12.45,5.1875],departure:[15.3,5.1875]}
}}
const site=mazeSite(placement)
const arrows=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']

function session({touch=false,stored={},persistence}={}){
 let owner=false,time=0,position=site.approach,reward=0,writes=0,hidden=false
 const notices=[],cues=[],group=new Group()
 const sound=Object.assign(name=>cues.push(name),{pulse(){}})
 const save=persistence?.save??{
    read:()=>structuredClone(stored),
    write(value){stored=structuredClone(value);writes++;return true},
    award(amount,value){reward+=amount;return this.write(value)}
 }
 const ctx={
    config:{center:[0,28.39,0],halfSize:[20,1.51,19],firstReward:245},
    layers:{'canopy-maze':placement},touch,
    get available(){return !owner},
    get time(){return time},
    get player(){return {...position,grounded:true,velocity:{x:0,y:0,z:0}}},
    camera:{hideAvatar(){hidden=true}},sound,
    avatar:{settle(){}},
    stage:{add:object=>group.add(object),remove:object=>group.remove(object)},
    save,
    notify:value=>notices.push(value),
    focus:{
       start(value){owner=true;return play.enter(value)},
       end(){play.exit('leave');owner=false}
    }
 }
 const play=create(ctx)
 function tick(seconds,...keys){
    time+=seconds
    if(owner)play.update(seconds,{taps:new Set(keys),keys:new Set()})
    else play.idle(seconds)
 }
 return {
    play,tick,group,notices,cues,stand:(where)=>{position=where},
    get reward(){return persistence?.balance??reward},get stored(){return save.read()},get writes(){return writes},
    get time(){return time},
    get owner(){return owner},get hidden(){return hidden},
    interact:()=>play.near().fn()
 }
}

function solveRound(s){
    s.stand(site.approach)
    assert.match(s.play.near().text,/开始计时/)
    s.interact()
    s.play.actions().find(event=>event.code==='KeyF').run()
    assert.equal(s.play.state.guidance.title,'种子')
    const camera=new PerspectiveCamera()
    assert.equal(s.play.ambientEye(camera,.5),true)
    assert.equal(s.hidden,true)
    for(const [i,plaque] of site.plaques.entries()){
       s.stand(plaque)
       assert.match(s.play.near().text,/解开迷宫牌/)
       s.interact()
       assert.equal(s.owner,true)
       assert.equal(s.group.children.at(-1).visible,true)
       assert.equal(s.play.state.board.position,first)
       if(i===0){
          s.tick(.81,'ArrowRight')
          assert.equal(s.play.state.board.position,first)
          s.tick(.15,'KeyF')
          assert.equal(s.play.state.board.tip,40)
          s.tick(.15,'ArrowLeft')
          s.tick(.15,'KeyJ')
          assert.equal(s.play.state.board.position,first)
       }
       for(let j=1;j<route.length;j++)s.tick(.15,arrows[steps.indexOf(route[j]-route[j-1])])
       assert.equal(s.play.state.board.position,goal)
       assert.equal(s.play.state.stamps,i+1)
       s.tick(.88)
       s.tick(.45)
       assert.equal(s.owner,false)
       assert.equal(s.group.children.at(-1).visible,false)
       s.tick(.065)
    }
    s.stand(site.tower)
    assert.match(s.play.near().text,/集齐三枚印记/)
}

test('timed walking round completes three physical plaques and pays only the first finish',()=>{
 const s=session()
 function run(){
    solveRound(s)
    s.interact()
    assert.equal(s.play.state.active,false)
 }
 run()
 assert.equal(s.reward,245)
 assert.equal(s.stored.wins,1)
 assert.ok(s.stored.best>0)
 assert.match(s.notices.at(-1),/新纪录/)
 const initialBest=s.stored.best
 run()
 assert.equal(s.reward,245)
 assert.equal(s.writes,2)
 assert.equal(s.stored.wins,2)
 assert.ok(s.stored.best<=initialBest)
 assert.equal(session({stored:s.stored}).play.record().wins,2)
 assert.deepEqual(session().play.record(),{})
 s.play.dispose()
 assert.equal(s.group.children.length,0)
})

for(const part of ['plugin','wallet']){
 test('a solved maze retries a failed '+part+' write with the original finish time',()=>{
    const storage=rewardStorage('canopy'),persistence=storage.open()
    const s=session({persistence})
    storage.block(part)
    solveRound(s)
    const duration=s.time
    s.interact()
    assert.equal(s.play.state.active,true)
    assert.equal(s.play.state.stamps,3)
    assert.match(s.play.near().text,/重试保存/)
    assert.match(s.notices.at(-1),/保存失败/)
    assert.deepEqual(s.play.record(),{})
    assert.deepEqual(storage.open().save.read(),{})
    assert.equal(storage.open().balance,0)
    assert.deepEqual(persistence.earned,[])
    assert(!s.cues.includes('coin'))

    storage.restore()
    s.tick(30)
    s.interact()
    assert.equal(s.play.state.active,false)
    const reopened=storage.open(),saved=reopened.save.read()
    assert.equal(saved.wins,1)
    assert.equal(saved.best,duration)
    assert.match(s.notices.at(-1),/245/)
    assert.equal(reopened.balance,245)
    assert.equal(reopened.receipt,1)
    assert.deepEqual(persistence.earned,[245])

    const replay=session({persistence:reopened})
    solveRound(replay)
    replay.interact()
    assert.equal(storage.open().balance,245)
    assert.equal(storage.open().receipt,1)
    assert.equal(storage.open().save.read().wins,2)
    assert(!replay.cues.includes('coin'))
 })
}

test('touch drag moves the tracer and closing a plaque preserves its walk progress',()=>{
 const s=session({touch:true})
 s.stand(site.plaques[0])
 s.interact()
 s.tick(.8)
 s.play.pointer({phase:'down',buttons:1,width:390,height:844})
 s.play.pointer({phase:'move',buttons:1,width:390,height:844,dx:-60,dy:0})
 s.tick(.15)
 assert.equal(s.play.state.board.position,40)
 assert.ok(s.play.buttons.KeyJ)
 s.play.escape()
 s.tick(.45)
 assert.equal(s.owner,false)
 assert.equal(s.play.state.active,true)
 s.tick(.065)
 s.interact()
 assert.equal(s.play.state.board.position,40)
 assert.equal(s.writes,0)
})

test('board solver reaches the green goal through open rails',()=>{
 assert.deepEqual(solve(board),route)
 assert.deepEqual(solve(board,35),[35,28,21,14,7,0])
})

test('maze times keep tenths and carry rounded seconds into the next minute',()=>{
 assert.equal(fmt(2.04),'0′02.0″')
 assert.equal(fmt(59.96),'1′00.0″')
})
