import {spawnSync} from 'node:child_process'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {fixtureEdition,readFixtures,selectFixtures} from './test-fixtures.mjs'

const {values,positionals}=parseArgs({allowPositionals:true,options:{
  city:{type:'string'},diagnostics:{type:'boolean'}
}})
const {city,diagnostics}=values
const fixtures=readFixtures().filter(row=>!city||row.city===city)
assert(!city||fixtures.length,'No reviewed regional fixtures for '+city)
const groups=[...new Set(fixtures.map(row=>row.suite))].filter(group=>!['logic','contracts','diagnostics'].includes(group))
assert(!diagnostics||!positionals.length,'Diagnostic selection takes no regression groups')
for(const group of positionals)assert(groups.includes(group),'Choose from '+groups.join(', '))
const chosen=diagnostics?['diagnostics']:positionals.length?positionals:groups
const entries=selectFixtures(fixtures,fixtureEdition(),chosen)
const env={...process.env,LANG:'zh_CN.UTF-8',LC_ALL:'zh_CN.UTF-8',CITYPATCH_STRICT_REGRESSION:'1'}
function run(args,defaults=env){
  const result=spawnSync(process.execPath,args,{stdio:'inherit',env:defaults})
  if(result.error)throw result.error
  if(result.status!==0)process.exitCode=result.status??1
}
if(diagnostics){
  for(const {test,args,env:settings,simulation} of entries){
    console.log('DIAGNOSTIC',test,...args)
    const script=simulation?['tools/simulate.mjs',test.slice(5,-4)]:[test]
    run([...script,...args],{...env,...settings})
  }
}else{
  const files=[...new Set(entries.map(entry=>entry.test))]
  console.log('Regional regressions · '+chosen.join(', ')+' · '+files.length+' files')
  if(files.length)run(['--test','--test-reporter=spec','--test-concurrency=2','--test-timeout=240000',...files])
}
