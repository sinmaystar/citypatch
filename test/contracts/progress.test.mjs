import assert from 'node:assert/strict'
import {test} from 'node:test'
import {saveKey,pluginSave} from '../../src/engine/progress.js'
import {profile} from '../../src/client/profile.js'

function memory(){
  const slots=new Map()
  return {slots,getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)}
}

test('city profiles and plugin documents never adopt, rewrite or duplicate earlier saves',()=>{
  const storage=memory()
  const old='{"archive":true}'
  for(const name of ['citypatch:v1','citypatch:city:bay:v1'])storage.setItem(name,old)
  const city=profile('bay',storage)
  assert.equal(city.data.coins,0)
  assert.equal(city.error,undefined)
  city.data.coins=7
  assert(city.persist())
  const a=pluginSave('bay','craft',{storage}),b=pluginSave('port','craft',{storage})
  const c=pluginSave('bay','crafts',{storage})
  const entry={stars:[1],photo:'a'.repeat(48000)}
  a.write(entry)
  entry.stars.push(7)
  a.read().stars.push(5)
  assert.deepEqual(a.read().stars,[1])
  assert.deepEqual(b.read(),{})
  assert.deepEqual(c.read(),{})
  assert.deepEqual(pluginSave('bay','craft',{storage}).read(),a.read())
  assert.equal(profile('port',storage).data.coins,0)
  assert.equal(profile('bay',storage).data.coins,7)
  assert(!Object.hasOwn(profile('bay',storage).data,'craft'))
  assert.equal(storage.slots.size,4)
  for(const [key,value] of storage.slots)if(key.endsWith(':v1'))assert.equal(value,old)
})

test('invalid keys, unsafe values and accidental record aliases cannot escape isolation',()=>{
  for(const value of ['../port','constructor','a:b','prototype',null]){
    assert.throws(()=>saveKey(value))
    assert.throws(()=>saveKey('bay',value))
  }
  const save=pluginSave('bay','craft',{storage:memory()})
  save.write({ok:true})
  for(const data of [null,[],{other:undefined},{a:NaN},{nested:{constructor:1}},JSON.parse('{"__proto__":{"ok":false}}')]){
    assert.throws(()=>save.write(data))
    assert.deepEqual(save.read(),{ok:true})
  }
})

test('damaged documents are never overwritten, quota failures keep the local round and recover',()=>{
  const storage=memory(),key=saveKey('harbour','craft'),states=[]
  storage.setItem(key,'{"unfinished')
  const broken=pluginSave('harbour','craft',{storage})
  assert.equal(broken.write({new:true}),false)
  assert.equal(storage.getItem(key),'{"unfinished')
  const local=pluginSave('harbour','route',{storage,status:ok=>states.push(ok)})
  const set=storage.setItem
  storage.setItem=()=>{throw Error('quota')}
  assert.equal(local.write({count:1}),false)
  assert.deepEqual(local.read(),{count:1})
  storage.setItem=set
  assert.equal(local.write({count:2}),true)
  assert.deepEqual(states,[false,true])
  assert.deepEqual(pluginSave('harbour','route',{storage}).read(),{count:2})
  const cityKey=saveKey('harbour')
  storage.setItem(cityKey,'{"coins":-2,"torch":"off","unknown":3,"perks":null}')
  const clean=profile('harbour',storage)
  assert.equal(Object.hasOwn(clean.data,'perks'),false)
  assert.equal(clean.data.coins,0)
  assert(!Object.hasOwn(clean.data,'unknown'))
  assert(!Object.hasOwn(clean.data,'torch'))
})

test('a purchase commits the level and debit together across failures and interrupted cleanup',()=>{
  for(const failure of ['prepare','debit','compact','debit+compact','none']){
    const storage=memory(),city='bay',id='trade'
    const wallet=profile(city,storage)
    wallet.data.coins=10
    assert(wallet.persist())
    const shop=pluginSave(city,id,{storage,progress:wallet})
    assert(shop.write({level:2}))
    const set=storage.setItem
    const snapshots=[]
    storage.setItem=(k,v)=>{
      const step=k===wallet.key?'debit':v.startsWith('[')?'prepare':'compact'
      if(failure.split('+').includes(step))throw Error('Out of space')
      set(k,v)
      snapshots.push([step,new Map(storage.slots)])
    }
    const paid=['compact','none'].includes(failure)
    assert.equal(shop.purchase(5,{level:3}),paid,failure)
    assert.equal(wallet.data.coins,paid?5:10)
    assert.deepEqual(shop.read(),{level:paid?3:2})
    for(const [step,slots] of snapshots){
      const committed=step!=='prepare'&&paid
      const view={getItem:key=>slots.get(key)??null}
      assert.equal(profile(city,view).data.coins,committed?5:10,step)
      assert.equal(pluginSave(city,id,{storage:view}).read().level,committed?3:2,step)
    }
    storage.setItem=set
    const reopened=profile(city,storage)
    const resumed=pluginSave(city,id,{storage,progress:reopened})
    assert.equal(reopened.data.coins,paid?5:10)
    assert.equal(resumed.read().level,paid?3:2)
    assert.equal(resumed.purchase(11,{level:99}),false)
    assert.throws(()=>resumed.purchase(-1,{}))
    assert.throws(()=>resumed.purchase(1,{level:NaN}))
    assert.equal(resumed.purchase(3,{level:4}),true)
    assert.equal(pluginSave(city,id,{storage}).read().level,4)
    assert.equal(profile(city,storage).data.coins,paid?2:7)
    assert.deepEqual(pluginSave(city,'sail',{storage}).read(),{})
    assert.equal(profile('port',storage).data.coins,0)
    assert.throws(()=>pluginSave('port',id,{storage,progress:wallet}).purchase(1,{}))
  }
})

test('damaged records preserve their original bytes and cannot cost coins',()=>{
  for(const plugin of [undefined,'craft']){
    const storage=memory()
    const key=saveKey('bay',plugin)
    storage.setItem(saveKey('bay'),'{"coins":10}')
    storage.setItem(key,'{"damaged":')
    const original=new Map(storage.slots)
    const wallet=profile('bay',storage)
    if(!plugin)wallet.data.coins=10
    const shop=pluginSave('bay','craft',{storage,progress:wallet})
    assert.equal(shop.purchase(5,{level:1}),false)
    assert.equal(wallet.data.coins,10)
    assert.deepEqual(shop.read(),{})
    assert.deepEqual(storage.slots,original)
  }
})

test('an older tab can change sound or earn coins without reversing another tab’s purchase',()=>{
  const storage=memory(),city='bay',id='trade'
  const buyer=profile(city,storage)
  buyer.data.coins=270
  assert(buyer.persist())
  const other=profile(city,storage)
  const trade=pluginSave(city,id,{progress:buyer,storage})
  const old=pluginSave(city,id,{progress:other,storage})
  assert(trade.purchase(250,{health:1}))
  other.data.sound=false
  assert(other.persist())
  const latest=profile(city,storage)
  assert.equal(latest.data.sound,false)
  assert.equal(latest.data.coins,20)
  assert.equal(latest.receipt(id),1)
  assert.equal(other.data.coins,20)
  assert.equal(old.write({health:0}),false)
  assert.equal(old.purchase(1,{health:1}),false)
  assert.deepEqual(pluginSave(city,id,{storage}).read(),{health:1})
  buyer.data.coins+=45
  assert(buyer.persist())
  other.data.coins+=20
  assert(other.persist())
  assert.equal(profile(city,storage).data.coins,85)
  assert.equal(profile(city,storage).data.sound,false)
  assert(trade.purchase(10,{health:2}))
  assert.equal(profile(city,storage).data.coins,75)
  assert.equal(profile(city,storage).receipt(id),2)
})

test('a late storage failure never overwrites corrupt progress or a second tab’s plugin state',()=>{
  const storage=memory()
  const city=profile('bay',storage)
  const shop=pluginSave('bay','trade',{progress:city,storage})
  storage.setItem(city.key,'malformed')
  city.data.coins=10
  assert(!city.persist())
  assert(!shop.award(20,{count:1}))
  assert.equal(storage.getItem(city.key),'malformed')
  assert.equal(storage.getItem(saveKey('bay','trade')),null)
})
