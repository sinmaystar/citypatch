import assert from 'node:assert/strict'
import test from 'node:test'
import {readCatalog} from '../../tools/locales.mjs'
import {translator} from '../../src/engine/locale.js'
import {create} from './index.js'
import {count,start,trace,records} from './rules.js'
import {layout} from './chart.js'
import {check,layoutVolumes} from './build.mjs'

const tables=readCatalog('plugins/beacon/locales')
const site={x:8,y:2,z:10,yaw:.5}

test('every chart and its reflection are solvable without a free win',()=>{
  for(const reflect of [false,true]){
    for(let index=0;index<count;index++){
      const chart=start(index,reflect)
      assert(!trace(chart).won)
      let best=Infinity
      for(let bits=0;bits<2**chart.mirrors.length;bits++){
        const attempt=start(index,reflect)
        for(const [i,m] of attempt.mirrors.entries()){
          if(bits&(1<<i)){m.slope*=-1;attempt.turns++}
        }
        const result=trace(attempt)
        assert(result.path.length<40)
        if(result.won){
          assert.equal(result.lit.size,attempt.buoys.length)
          best=Math.min(best,attempt.turns)
        }
      }
      assert.equal(best,[2,2,4][index])
    }
    const decoy=trace(start(1,reflect))
    assert(decoy.arrived)
    assert.equal(decoy.lit.size,0)
  }
})

test('the second chart permits a shorter route that visits two mirrors twice',()=>{
  const q=start(1)
  for(const n of [0,4])q.mirrors[n].slope*=-1
  const result=trace(q)
  assert(result.won)
  assert.equal(result.path.filter(p=>p.x===1&&p.y===2).length,2)
  assert.equal(result.path.filter(p=>p.x===4&&p.y===2).length,2)
})

test('malformed records cannot unlock a chart or create a bogus score',()=>{
  for(const bad of [null,{},true,{best:'bad'},{best:[-1,1.1,'4']},{best:[Infinity,0,NaN]}]){
    assert.deepEqual(records(bad),[0,0,0])
  }
  assert.deepEqual(records({best:[2,3,5,7]}),[2,3,5])
})

function fixture({saved={},locale='en',fail=false}={}){
  const writes=[],nodes=[],boxes=[]
  const t=translator('beacon',tables,locale,assert.fail)
  const api=create({
    t,sites:[site],config:{},sound:{pulse(){}},
    stage:{add:m=>nodes.push(m),remove:m=>nodes.splice(nodes.indexOf(m),1)},
    physics:{block:(...args)=>boxes.push(args)},
    save:{read:()=>saved,write:value=>{writes.push(value);return !fail||writes.length>1}}
  })
  const tap=(...keys)=>{
    for(const code of keys)api.update(.016,{taps:new Set([code])})
  }
  api.enter(site)
  return {api,tap,writes,nodes,boxes,t}
}

test('interruption, reset and teardown release the controls and stand',()=>{
  assert.throws(()=>check({sites:[]}),/sites/)
  assert.throws(()=>check({sites:[{x:0,z:1}]}),/sites\/0\/y/)
  const {api,tap,writes,nodes,boxes}=fixture()
  assert.equal(nodes.length,1)
  assert.deepEqual(layoutVolumes({sites:[site]}),boxes)
  tap('KeyJ','KeyD','KeyR','KeyJ')
  api.exit('travel')
  assert.deepEqual(api.buttons,{})
  assert.equal(api.status(),undefined)
  api.enter(site)
  assert.match(api.status(),/0 turns/)
  assert.deepEqual(writes,[])
  api.dispose()
  assert.equal(nodes.length,0)
})

test('only committed turns light the shore lantern and unlock the next chart',()=>{
  for(const locale of Object.keys(tables)){
    const {api,tap,writes,nodes,t}=fixture({locale,fail:true})
    const lights=()=>nodes[0].children.filter(m=>m.material.emissive.getHex()===0x5ce8cc)
    tap('KeyJ','KeyD','KeyJ')
    assert.equal(api.buttons.KeyJ,t('retry'))
    assert(api.status().includes(t('unsaved')))
    tap('KeyR','KeyA')
    assert.equal(writes.length,1)
    assert.equal(lights().length,0)
    tap('KeyJ')
    assert.deepEqual(writes,[{best:[2,0,0]},{best:[2,0,0]}])
    assert.equal(lights().length,1)
    assert(api.status().includes(t('clear')))
    tap('KeyJ')
    assert(api.status().includes(t('unlit')))
    assert.equal(writes.length,2)
    api.dispose()
  }
})

test('a replay can improve the log and cannot replace a better result',()=>{
  for(const [before,after] of [[4,2],[2,2]]){
    const {api,tap,writes}=fixture({saved:{best:[before,3,5]}})
    if(before===2)tap('KeyJ','KeyJ')
    tap('KeyJ','KeyD','KeyJ')
    assert.deepEqual(writes,[{best:[after,3,5]}])
    api.dispose()
  }
})

test('the whole chart fits beside the deck in both orientations',()=>{
  for(const [w,h] of [[457,991],[991,457],[372,660],[800,374],[1280,720]]){
    const {x,y,unit,wide,cx}=layout(w,h,true)
    assert(x-unit*.5>=0&&y-unit*.5>=83)
    assert(cx-wide*.5>=0)
    assert(y+unit*4.5+69<h)
    if(w>h)assert(cx+wide*.5<w-200)
    else assert(y+unit*4.5+69<h-200)
  }
})

test('dragging off a mirror or losing pointer capture cancels the turn',()=>{
  const {api,writes}=fixture()
  const canvas=new Proxy({},{
    get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}
  })
  const width=1280,height=720
  api.draw(canvas,width,height)
  const {x,y,unit}=layout(width,height,false)
  const pointer=(phase,col=3)=>api.pointer({phase,x:x+unit*col,y:y+unit*3,button:0,width,height})
  pointer('down')
  pointer('up',4)
  pointer('down')
  pointer('cancel')
  pointer('up')
  assert.match(api.status(),/0 turns/)
  pointer('down')
  pointer('up')
  assert.match(api.status(),/1 turn/)
  assert.deepEqual(writes,[])
  api.dispose()
})
