import {spawnSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fixtureEdition,pluginsOnDisk,readFixtures,selectFixtures} from './test-fixtures.mjs'

const [mode,...ids]=process.argv.slice(2)
assert(['logic','contracts','plugin'].includes(mode))

function tests(directory){
  return readdirSync(directory,{recursive:true,withFileTypes:true})
    .filter(file=>file.isFile()&&file.name.endsWith('.test.mjs'))
    .map(file=>file.parentPath+'/'+file.name).sort()
}

const installed=pluginsOnDisk()
const files=[]
if(mode==='plugin'){
  assert(ids.length,'Use npm run test:plugin -- <id> [<id> ...]')
  for(const id of new Set(ids)){
    assert(installed.includes(id),'Missing plugin '+id)
    const local=tests('plugins/'+id)
    assert(local.length,'No *.test.mjs files in plugins/'+id)
    files.push(...local)
  }
}else{
  assert(!ids.length,'Unexpected test selection '+ids.join(' '))
  files.push(...(mode==='contracts'?tests('test/contracts'):['test/parking.mjs','test/survey-buffer.mjs']))
  files.push(...selectFixtures(readFixtures(),fixtureEdition(),[mode]).map(entry=>entry.test))
  for(const id of installed){
    files.push(...tests('plugins/'+id).filter(file=>file.endsWith('.logic.test.mjs')===(mode==='logic')))
  }
}
assert(files.length,'Empty test selection for '+mode)
const run=spawnSync(process.execPath,['--test','--test-concurrency='+(mode==='logic'?2:4),...new Set(files)],{
  stdio:'inherit',env:{...process.env,LANG:'zh_CN.UTF-8',LC_ALL:'zh_CN.UTF-8'}
})
if(run.error)throw run.error
process.exitCode=run.status??1
