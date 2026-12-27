import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from './index.js'
import {resolvePlan,registry} from '../../tools/plugins/registry.mjs'
import {languages} from '../../src/engine/locale.js'

function item(id,appliesTo,scale=1){
  return {id,title:id,detail:id+' upgrade',appliesTo,prices:[25,50,75],bonuses:{[id]:scale}}
}
const config={stock:[
  item('thrust',['glider']),item('health',['workshop'],40),
  item('penetration',['combat']),item('boost',['driving','boating','tank'])
]}
const bindings=config.stock.flatMap(({id},index)=>['title','detail'].map(key=>
  [['config','stock',index,key],'config.stock.'+id+'.'+key]))
const tables=Object.fromEntries(languages.map(language=>[language,
  Object.fromEntries(bindings.map(([,key])=>[key,language+' '+key]))]))
const source=[{id:'workshop',enabled:true,config,labels:{bindings,tables}}]
const options={city:'harbour',available:new Set(['avatar','save','sound']),
  plugins:new Map([['workshop',registry.get('workshop')],...config.stock.flatMap(item=>
    item.appliesTo.filter(id=>id!=='workshop').map(id=>[id,{
      requires:[],dependencies:{},conflicts:[],validate(){}
    }]))])}

function plan(ids,rows=source){
  return resolvePlan([...rows,...ids.map(id=>({id,enabled:true}))],options).find(row=>row.id==='workshop')
}

test('installed activities retain their stock and labels, with each suppressed row removed',()=>{
  const all=plan(['glider','combat','tank','driving','boating'])
  assert.deepEqual(all.config.stock.map(({id})=>id),['thrust','health','penetration','boost'])
  const reduced=plan(['boating'])
  assert.deepEqual(reduced.config.stock.map(({id})=>id),['health','boost'])
  assert(reduced.config.stock.every(row=>!Object.hasOwn(row,'appliesTo')))
  for(const table of Object.values(reduced.labels.tables)){
    assert.deepEqual(Object.keys(table).sort(),[
      'config.stock.boost.detail','config.stock.boost.title','config.stock.health.detail','config.stock.health.title'
    ])
  }
  assert.deepEqual(reduced.labels.bindings,[
    [['config','stock',0,'title'],'config.stock.health.title'],
    [['config','stock',0,'detail'],'config.stock.health.detail'],
    [['config','stock',1,'title'],'config.stock.boost.title'],
    [['config','stock',1,'detail'],'config.stock.boost.detail']
  ])
  assert.deepEqual(plan([]).config.stock.map(({id})=>id),['health'])
})

test('unavailable saved levels do not give bonuses or appear in the workshop record',()=>{
  const saved={health:2,boost:1,penetration:2,thrust:3}
  const createFor=ids=>create({config:plan(ids).config,save:{read:()=>saved}})
  const reduced=createFor(['driving'])
  assert.deepEqual({...reduced.bonuses()},{health:80,boost:1})
  assert.deepEqual(reduced.record(),{health:2,boost:1})
  const restored=createFor(['driving','glider','combat'])
  assert.deepEqual({...restored.bonuses()},{thrust:3,health:80,penetration:2,boost:1})
  assert.deepEqual(restored.record(),saved)
  reduced.record().health=3
  assert.equal(reduced.record().health,2)
})

test('stock can define independent prices, numeric bonuses and level caps',()=>{
  const stock=[
    {id:'first',title:'First',detail:'One moving part',appliesTo:['workshop'],prices:[50],bonuses:{stride:1.5}},
    {id:'second',title:'Second',detail:'Two moving parts',appliesTo:['workshop'],prices:[25,75],bonuses:{stride:0.5}}
  ]
  const compiled=plan([],[{id:'workshop',enabled:true,config:{stock}}])
  const shop=create({config:compiled.config, save:{read:()=>({first:1,second:2})}})
  assert.deepEqual({...shop.bonuses()},{stride:2.5})
  const invalid=create({config:compiled.config, save:{read:()=>({first:2,second:-1})}})
  assert.deepEqual(invalid.record(),{first:0,second:0})
  const empty=plan([],[{id:'workshop',enabled:true,config:{stock:[{...stock[0],appliesTo:['absent']}]}}])
  assert.deepEqual(create({config:empty.config,save:{read:()=>({first:1})}}).menus(),[])
})

test('duplicate IDs, missing activity tags and invalid prices identify the authored field',()=>{
  const [first]=config.stock
  const check=stock=>plan([],[{id:'workshop',enabled:true,config:{stock}}])
  assert.throws(()=>check([first,first]),/stock\/1\/id.*duplicate workshop item thrust/)
  const {appliesTo,...untagged}=first
  assert.throws(()=>check([untagged]),/stock\/0\/appliesTo/)
  assert.throws(()=>check([{...first,prices:[0]}]),/stock\/0\/prices\/0/)
})
