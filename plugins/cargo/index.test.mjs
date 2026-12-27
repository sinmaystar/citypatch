import assert from 'node:assert/strict'
import test from 'node:test'
import {translator} from '../../src/engine/locale.js'
import {readCatalog} from '../../tools/locales.mjs'
import {check,checkLayout,layoutVolumes} from './build.mjs'
import {create} from './index.js'
import {hitBay,layout} from './panel.js'
import {marks,operate,scores,select,start,undo} from './yard.js'

const tables=readCatalog('plugins/cargo/locales')
const site={x:30,z:12,y:3,yaw:1.22}

// All edges cost one completed transfer. Enumerate by distance independently
// of the supplied targets, then replay a shortest path through the real rules.
function shortest(bays){
  const key=stacks=>stacks.join('/')
  const first=bays.map(b=>b.join(''))
  const seen=new Set([key(first)]),queue=[[first,[]]]
  for(const [stacks,path] of queue){
    if(stacks.every((s,i)=>!s||s===marks[i]?.repeat(s.length)))return path
    for(const [from,source] of stacks.entries()){
      if(!source)continue
      for(const [to,target] of stacks.entries()){
        if(to===from||target.length===3)continue
        const next=stacks.slice()
        next[from]=source.slice(0,-1)
        next[to]+=source.at(-1)
        if(seen.has(key(next)))continue
        seen.add(key(next))
        queue.push([next,[...path,[from,to]]])
      }
    }
  }
  assert.fail('Unsolvable load')
}

for(const shift of ['dawn','dusk'])test(shift+' has three solvable loads with exact increasing targets',()=>{
  let last=0
  for(let i=0;i<3;i++){
    const game=start(shift,i)
    const path=shortest(game.bays)
    assert.equal(path.length,game.par)
    assert(game.par>last)
    last=game.par
    for(const [from,to] of path){
      assert(!game.won)
      select(game,from)
      assert.equal(operate(game),'lift')
      select(game,to)
      assert.equal(operate(game),'drop')
    }
    assert.equal(game.history.length,game.par)
    assert(game.won)
    assert.deepEqual(game.bays,marks.map(m=>Array(i?3:2).fill(m)).concat([[]]))
  }
})

test('empty, full, cancelled and reversed moves preserve boxes and cost no turns',()=>{
  const game=start('dawn',1),before=structuredClone(game.bays)
  select(game,3)
  assert.equal(operate(game),'empty')
  select(game,0)
  operate(game)
  select(game,1)
  assert.equal(operate(game),'full')
  assert.deepEqual(game.load,{from:0,mark:'D'})
  undo(game)
  assert.deepEqual(game.bays,before)
  operate(game)
  select(game,3)
  operate(game)
  assert.equal(game.history.length,1)
  undo(game)
  undo(game)
  assert.equal(game.feedbackKey,'nothing')
  assert.equal(game.history.length,0)
  assert.deepEqual(game.bays,before)
})

test('only attainable integer counts for this shift can unlock a load',()=>{
  const shift='dawn'
  for(const record of [undefined,null,{},false,{shift,best:'bad'},{shift:'dusk',best:[3,7,10]},
    {shift,best:[-3,5,9]},{shift,best:[3.1,Infinity,'10']}]){
    assert.deepEqual(scores(shift,record),[0,0,0])
  }
  assert.deepEqual(scores(shift,{shift,best:[4,7,10,2]}),[4,7,10])
})

function fixture({locale='en',record={},reject=false}={}){
  const models=new Set(),writes=[],volumes=[]
  const t=translator('cargo',tables,locale,assert.fail)
  const api=create({
    config:{shift:'dawn'},sites:[site],t,sound:{pulse(){}},
    physics:{block:(...args)=>volumes.push(args)},stage:{add:m=>models.add(m),remove:m=>models.delete(m)},
    save:{read:()=>record,write:next=>{writes.push(next);return !reject||writes.length>1}}
  })
  function keys(sequence){
    for(const ch of sequence)api.update(.016,{taps:new Set(['Key'+ch.toUpperCase()])})
  }
  function transfer(from,to){
    let cursor=1
    while(!api.status().includes(t('selected',{bay:cursor})))assert(++cursor<=4)
    keys('d'.repeat((from-cursor+4)%4)+'j'+'d'.repeat((to-from+4)%4)+'j')
  }
  const solve=()=>{transfer(1,4);transfer(2,1);transfer(4,2)}
  api.enter()
  return {api,models,volumes,writes,t,keys,transfer,solve}
}

test('the cabinet is on level ground and releases its stage resources',()=>{
  assert.throws(()=>check({sites:[]}),/sites/)
  assert.throws(()=>check({sites:[{x:0,z:0}]}),/sites\/0\/y/)
  assert.throws(()=>checkLayout({sites:[site],space:{ground:()=>2}}),/level/)
  const {models,volumes,api}=fixture()
  assert.equal(models.size,1)
  assert.deepEqual(volumes,layoutVolumes({sites:[site]}))
  api.dispose()
  assert.equal(models.size,0)
})

test('leaving with a box, reset and re-entry discard only the unfinished load',()=>{
  const {keys,api,writes}=fixture()
  keys('jajr')
  assert.match(api.status(),/0 moves/)
  keys('j')
  api.exit('travel')
  assert.equal(api.status(),undefined)
  assert.deepEqual(api.buttons,{})
  api.enter()
  assert.equal(api.buttons.KeyJ,'Lift')
  assert.deepEqual(writes,[])
  api.dispose()
})

test('a rejected save keeps the solved load open and lights the cabinet only after retry',()=>{
  for(const locale of Object.keys(tables)){
    const {api,models,solve,writes,t,keys}=fixture({locale,reject:true})
    const lights=()=>[...models][0].children.filter(part=>part.material.emissive.getHex()!==0)
    solve()
    assert(api.status().includes(t('failed')))
    assert.equal(api.buttons.KeyJ,t('retry'))
    keys('rkd')
    assert.equal(lights().length,0)
    assert.equal(writes.length,1)
    keys('j')
    assert.deepEqual(writes,Array(2).fill({shift:'dawn',best:[3,0,0]}))
    assert.equal(lights().length,1)
    assert(api.status().includes(t('perfect')))
    keys('j')
    assert(api.status().includes(t('par',{value:6})))
    api.dispose()
  }
})

test('a replay can improve one score without replacing better counts or other loads',()=>{
  for(const old of [3,5]){
    const {api,transfer,solve,writes}=fixture({record:{shift:'dawn',best:[old,7,11]}})
    if(old===3){transfer(1,4);transfer(4,1)}
    solve()
    assert.deepEqual(writes,[{shift:'dawn',best:[3,7,11]}])
    api.dispose()
  }
})

test('bays scale with the HUD and avoid the touch deck',()=>{
  for(const [w,h] of [[457,991],[991,457],[372,660],[800,374],[1280,720]]){
    const frame=layout(w,h,true)
    const {x,y,unit,wide}=frame
    assert(y>=82&&x+2*unit>=wide/2)
    if(w>h)assert(x+2*unit+wide/2<w-210)
    else assert(y+2.46*unit+82<h-220)
    for(let i=0;i<4;i++){
      assert.equal(hitBay(frame,{x:(x+(i+.5)*unit)*.86,y:(y+unit)*.86,width:w*.86,height:h*.86}),i)
    }
    assert.equal(hitBay(frame,{x:0,y:0,width:w,height:h}),null)
  }
})

test('dragging away and losing pointer capture never lift a box',()=>{
  const {api}=fixture()
  const c=new Proxy({},{get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}})
  const width=1280,height=720
  api.draw(c,width,height)
  const {x,y,unit}=layout(width,height,false)
  const point=(phase,n=0)=>api.pointer({phase,button:0,x:x+(n+.5)*unit,y:y+unit,width,height})
  point('down')
  point('up',1)
  point('down')
  point('cancel')
  point('up')
  assert.equal(api.buttons.KeyJ,'Lift')
  point('down')
  point('up')
  assert.equal(api.buttons.KeyJ,'Drop')
  api.dispose()
})
