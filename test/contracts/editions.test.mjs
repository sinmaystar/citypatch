import test from 'node:test'
import assert from 'node:assert/strict'
import {checkEditions,editionCases} from '../../tools/verification/plugin-recipes.mjs'
import {mergePair} from '../support/merge-pair.mjs'

test('edition proofs are selected by installation and all required plugins',()=>{
  const group={needsPlugins:['score'],editions:[{city:'canal',needsPlugins:['pier']},{city:'hill'}]}
  const catalogue={rowing:group,other:{}}
  const installed=new Map([['canal',new Set(['rowing','score','pier'])],['hill',new Set(['rowing'])]])
  assert.deepEqual(editionCases(catalogue,installed),[{plugin:'rowing',city:'canal'}])
  installed.get('canal').delete('pier')
  assert.deepEqual(editionCases(catalogue,installed),[])
  installed.get('hill').add('score')
  assert.deepEqual(editionCases(catalogue,installed),[{plugin:'rowing',city:'hill'}])
  installed.delete('hill')
  assert.deepEqual(editionCases(catalogue,installed),[])
})

test('edition declarations reject script paths, typos, duplicates and invalid selectors',()=>{
  const check=rows=>checkEditions(rows,'plugins/rowing/verify.mjs')
  for(const rows of [null,[],[null],[{city:'../other'}],[{city:'canal',script:'other.mjs'}],
    [{city:'canal',needsPlugins:'pier'}],[{city:'canal',needsPlugins:[5]}],[{city:'hill'},{city:'hill'}]]){
    assert.throws(()=>check(rows),/plugins\/rowing\/verify.mjs .*editions/)
  }
  check([{city:'canal',needsPlugins:['pier']}])
})

test('a merge exercise never removes a dependency or assumes a particular city',()=>{
  const cities=[{id:'glade'},{id:'canal',preset:'survey'}]
  const installed=new Map([['glade',new Set(['a','b'])],['canal',new Set(['a','b','c'])]])
  const packages=new Map([['a',{dependencies:{}}],['b',{dependencies:{a:'*'}}],['c',{dependencies:{}}]])
  const pair=()=>mergePair(cities,installed,packages)
  assert.equal(pair().city,'canal')
  assert.deepEqual(pair().ids,['b','c'])
  installed.delete('canal')
  assert.equal(pair(),undefined)
})
