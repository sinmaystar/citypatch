import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {simulation} from '../../tools/simulate.mjs'
import {studyCatalogue} from '../support/graphics.mjs'

test('Singapore game captures use the same pack builder and a bounded loopback URL',async()=>{
  for(const file of readdirSync('test').filter(f=>/^sg-.+\.mjs$/.test(f))){
    const text=readFileSync('test/'+file,'utf8')
    assert.doesNotMatch(text,/process\.env\.SG_URL|['"](?:\.?\.?\/)?cities\/singapore\/runtime\/(?:main\.js|page\.html)|\.goto\(['"]http/,file)
    if(text.includes('qa.')&&text.includes('.goto(')){
      assert.match(text,/\.goto\((?:gameURL\(\)|url)[,)]/,file)
      if(file!=='sg-build-field.mjs'){
        assert.equal((await simulation(file.slice(0,-4))).path,'test/'+file)
      }
    }
  }
  for(const name of ['books','commuters','inn','jewel-tour','pod','shuttle','stairs','transfer']){
    assert.equal((await simulation('sg-build-'+name)).path,'test/sg-build-'+name+'.mjs')
  }
  for(const file of ['sg-build-field','sg-build-preview','sg-../example','../index']){
    await assert.rejects(simulation(file),/simulation/)
  }
})

test('only the explicit model study selects QA substitutions and its catalogue must be plain data',async()=>{
  const args=['frames','1104','altis','entrydebugstudydetail','2']
  assert.deepEqual((await simulation('sg-cars-play',args)).flags,['--uniform-check','--study'])
  assert.deepEqual((await simulation('sg-cars-play',['study','1280','altis','entry'])).flags,[])
  assert.deepEqual((await simulation('sg-street-game',args)).flags,[])
  const data='export const catalogue=[{"id":"car"}]'
  assert.equal(studyCatalogue(data),data)
  assert.throws(()=>studyCatalogue(data+'; alert()'),SyntaxError)
  assert.throws(()=>studyCatalogue('export const catalogue=[]'),/Empty/)
})
