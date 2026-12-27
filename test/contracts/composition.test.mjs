import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compose} from '../../tools/plugins/composition.mjs'
import {localizePack} from '../../src/engine/city-text.js'

test('optional rows leave no unused copy or broken bindings when an earlier group is absent',()=>{
  const config={tours:[{name:'secret'},{name:'hello',lines:['also secret','kept']}]}
  const bindings=[
    [['config','tours',0,'name'],'first'],
    [['config','tours',1,'name'],'second'],
    [['config','tours',1,'lines',0],'gone'],
    [['config','tours',1,'lines',1],'last'],
    [['sites',0,'name'],'site']
  ]
  const values=(second,last)=>({site:'shore',first:'secret',gone:'secret',second,last})
  const tables={en:values('hello','kept'),'zh-CN':values('你好','保留'),'zh-TW':values('您好','留下')}
  const source={config,labels:{bindings,tables}}
  const projected=compose(source,({config,omit,enabled})=>{
    if(!enabled('ferry')){
      omit(config.tours,0)
      omit(config.tours[1].lines,0)
    }
  },()=>false)
  assert(!JSON.stringify(projected).includes('secret'))
  assert.deepEqual(projected.config,{tours:[{name:'hello',lines:['kept']}]})
  for(const [locale,table] of Object.entries(tables)){
    const row={...structuredClone(projected),sites:[{name:'x'}]}
    const cityLabels={title:'Test',description:'Sample'}
    localizePack({plugins:[row],city:{id:'test'},labels:{tables:{en:cityLabels,[locale]:cityLabels},bindings:[]},cities:[]},locale)
    assert.deepEqual(row,{sites:[{name:'shore'}],config:{tours:[{name:table.second,lines:[table.last]}]}})
  }
  assert.deepEqual(source.config.tours[1].lines,['also secret','kept'])
  assert.equal(source.labels.bindings.length,5)
  assert.throws(()=>compose(source,({omit})=>omit(config,'wrong'),()=>false),/missing field wrong/)
})
