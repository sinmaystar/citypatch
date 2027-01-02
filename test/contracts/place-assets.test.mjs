import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as turn} from 'node:timers/promises'
import {placeAssets} from '../../src/engine/place-assets.js'

test('a travel request promotes visible homes, drops obsolete prefetch and never fetches a model twice',async()=>{
  const order=[],work=new Map()
  const pool=placeAssets(id=>{
    order.push(id)
    const job=Promise.withResolvers()
    work.set(id,job)
    return job.promise
  },{parallel:1})
  pool.watch(['east','shed','unused','west','west'])
  const trip=pool.prepare(['west','west'])
  pool.watch(['east','shed'])
  await turn()
  assert.deepEqual(order,['east'])
  work.get('east').resolve({bytes:1})
  await turn()
  assert.deepEqual(order,['east','west'])
  work.get('west').resolve({bytes:1})
  await trip
  await turn()
  assert(pool.has('west'))
  assert.equal(pool.prepare(['west']),null)
  work.get('shed').resolve({bytes:1})
  await turn()
  assert.deepEqual(order,['east','west','shed'])
})

test('a small inactive cache keeps its most recent mesh and pins explicit arrivals',async()=>{
  const freed=[]
  const pool=placeAssets(async id=>({bytes:5,dispose(){freed.push(id)}}),{cacheBytes:6})
  await pool.prepare(['a','b'])
  pool.watch(['a','b'])
  await pool.prepare(['c'])
  pool.watch(['a'])
  assert.deepEqual(freed,[])
  pool.cancel()
  pool.watch(['d'])
  assert.deepEqual(freed,['c','b'])
  assert(pool.has('a'))
  await turn()
  pool.watch(['d'])
  assert(pool.has('d'))
  assert(!pool.has('b'))
  await pool.prepare(['b'])
  pool.watch(['b'])
  assert(pool.has('b'))
  assert(!pool.has('a'))
})

test('dropped network requests back off automatically and explicit travel can retry immediately',async()=>{
  let time=0,calls=0
  const pool=placeAssets(async()=>{
    if(++calls<=2)throw Error('offline')
    return {bytes:1}
  },{now:()=>time})
  pool.watch(['loft'])
  await turn()
  assert(pool.failed('loft'))
  for(let i=0;i<10;i++)pool.watch(['loft'])
  assert.equal(calls,1)
  time=100
  await assert.rejects(pool.prepare(['loft']),/offline/)
  await pool.prepare(['loft'])
  assert.equal(calls,3)
  assert(pool.has('loft'))
  assert(!pool.failed('loft'))
})

test('a late map response cannot replace a newer or cancelled destination',async()=>{
  const {arrival}=await import('../../src/client/arrival.js')
  const first=Promise.withResolvers(),later=Promise.withResolvers(),visited=[]
  const chooser=arrival({places:{prepare:q=>q.promise},arrive:()=>true},q=>visited.push(q.id),()=>{})
  first.id='first';later.id='later'
  const b={firstChild:{nodeValue:'Go'},isConnected:true,title:'Jump',setAttribute(){},removeAttribute(){},getClientRects:()=>[{}]}
  chooser.visit(b,first)
  assert.equal(b.disabled,true)
  chooser.visit(b,later)
  first.resolve()
  await turn()
  assert.deepEqual(visited,[])
  later.resolve()
  await turn()
  assert.deepEqual(visited,['later'])
  assert.equal(b.firstChild.nodeValue,'Go')
  const last=Promise.withResolvers()
  chooser.visit(b,{...last,id:'cancelled'})
  chooser.cancel()
  last.resolve()
  await turn()
  assert.deepEqual(visited,['later'])
  assert(!b.disabled)
})

test('a dismissed plugin visit releases its button and waits for both kinds of scenery',async()=>{
  const {arrival}=await import('../../src/client/arrival.js')
  const homes=Promise.withResolvers(),detail=Promise.withResolvers(),events=[]
  const trip=arrival({
    places:{prepare:()=>homes.promise},landmarks:{prepare:()=>detail.promise},
    arrive:p=>events.push(p)
  },null,()=>{})
  const button={firstChild:{nodeValue:'Visit'},title:'',isConnected:true,setAttribute(){},removeAttribute(){},getClientRects:()=>[{}]}
  trip.visit(button,'first',()=>events.push('first menu'))
  homes.resolve()
  await turn()
  assert.equal(button.disabled,true)
  button.isConnected=false
  detail.resolve()
  await turn()
  assert.deepEqual(events,[])
  assert.equal(button.disabled,false)
  assert.equal(button.firstChild.nodeValue,'Visit')
  button.isConnected=true
  trip.visit(button,'second',()=>events.push('second menu'))
  await turn()
  assert.deepEqual(events,['second','second menu'])
})
