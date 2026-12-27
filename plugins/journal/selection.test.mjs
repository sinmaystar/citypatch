import {test} from 'node:test'
import assert from 'node:assert/strict'
import {select} from './build.mjs'

test('the journal drops stops without providers and a walk with no stops',()=>{
  const stop=id=>({progress:{topic:id+'.record'}})
  const config={walks:[{stops:[stop('first'),stop('second')]},{stops:[stop('third')]}]}
  const removed=[]
  select({config,enabled:id=>id==='second',omit:(list,index)=>removed.push([list,index])})
  assert.deepEqual(removed,[[config.walks[0].stops,0],[config.walks[1].stops,0],[config.walks,1]])
  assert.throws(()=>select({config,enabled:()=>false,omit(){}}),/No itinerary stops/)
})

test('keep progress and keyboard guidance when a touch menu is absent',()=>{
  const keyboard='7',touch='Open the counter'
  const stop={keyboard,touch,touchRequires:['counter'],progress:{topic:'bike.record'}}
  for(const menu of [true,false]){
    const removed=[]
    select({config:{walks:[{stops:[stop]}]},enabled:id=>id==='bike'||menu,omit:(row,key)=>removed.push([row,key])})
    assert.deepEqual(removed,menu?[[stop,'touchRequires']]:[[stop,'touch'],[stop,'touchRequires']])
  }
})

test('a shortened itinerary does not advertise the missing activity',()=>{
  const route={travel:'Walking and cycling',stops:['walking','bike'].map(id=>({progress:{topic:id+'.record'}}))}
  const removed=[]
  select({config:{walks:[route]},enabled:id=>id==='walking',omit:(target,key)=>removed.push([target,key])})
  assert.deepEqual(removed,[[route.stops,1],[route,'travel']])
})
