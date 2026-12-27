// Replay independent additions from reviewed plugin packages, including their
// tests, cities and translations. The final Git tree must be byte-identical.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {env,exportCity,revision,source} from './support/checkout.mjs'

import {mergePair} from './support/merge-pair.mjs'
import {available,installations} from '../tools/installation.mjs'
import {activePlugins} from '../tools/verification/plugin-recipes.mjs'

const choices=installations().filter(available).filter(c=>!process.argv[2]||c.id===process.argv[2])
const pair=mergePair(choices,activePlugins(choices.map(c=>c.id)))
assert(pair,'Choose an installed city with at least two independently removable plugins')
const city=pair.city
const ids=process.argv.length>3?process.argv.slice(3):pair.ids
assert(/^[a-z][a-z0-9-]{0,47}$/.test(city))
assert(ids.length===2&&ids[0]!==ids[1]&&ids.every(id=>/^[a-z][a-z0-9-]{0,47}$/.test(id)),
  'Choose two independent plugins enabled in the same city')
const evidence=join(source,'test/output/editions','merge-'+city+'-'+Date.now())
mkdirSync(evidence,{recursive:true})
const scratch=mkdtempSync(join(tmpdir(),'citypatch-merge-'))
const game=join(scratch,'game')
const options={cwd:game,env,encoding:'utf8'}
const git=(...args)=>execFileSync('git',['-c','user.name=CityPatch test','-c','user.email=test@citypatch.invalid',
  '-c','core.autocrlf=false','-c','commit.gpgsign=false','-c','core.hooksPath='+join(scratch,'no-hooks'),...args],options).trim()
const report={revision,city,ids,patches:[],checks:[],passed:false}
function stage(){
  git('add','-A')
  return git('write-tree')
}
function clean(){
  assert.equal(git('status','--porcelain','--untracked-files=all'),'')
}
function check(label,...args){
  const result=spawnSync('npm',['run',...args],{...options,maxBuffer:16*1024*1024})
  const output=(result.stdout??'')+(result.stderr??'')
  writeFileSync(join(evidence,label+'.log'),output)
  report.checks.push({label,args,status:result.status})
  if(result.error)throw result.error
  assert.equal(result.status,0,label+' failed. See '+evidence+'/'+label+'.log\n'+output.slice(-1100))
  clean()
  console.log('PASS',label)
}
function move(from,to,path){
  const dest=join(to,path)
  mkdirSync(dirname(dest),{recursive:true})
  renameSync(join(from,path),dest)
}
console.log('MERGE',revision,city,...ids,evidence)
try{
  exportCity(game,city)
  git('init','-q','-b','base')
  report.expected=stage()
  for(const id of ids){
    const config='cities/'+city+'/plugins/'+id+'.json'
    assert.equal(JSON.parse(readFileSync(join(game,config))).enabled,true,id+' must start enabled')
    const scope=['plugins/'+id,config]
    const locales='cities/'+city+'/locales/plugins/'+id
    if(existsSync(join(game,locales)))scope.push(locales)
    for(const path of scope)move(game,scratch,path)
    report.patches.push({id,scope})
  }
  stage()
  git('commit','-qm','One city, two plugins absent')
  report.base=git('rev-parse','HEAD')
  check('base','check')
  for(const patch of report.patches){
    const {id,scope}=patch
    git('switch','-qc','feature/'+id,'base')
    for(const path of scope)move(scratch,game,path)
    stage()
    git('commit','-qm','Install '+id)
    patch.head=git('rev-parse','HEAD')
    patch.files=git('diff','--name-only','base','HEAD').split('\n')
    assert(patch.files.every(f=>scope.some(path=>path===f||f.startsWith(path+'/'))),'Patch touched shared code')
    assert(patch.files.some(f=>f.endsWith('.test.mjs'))&&patch.files.some(f=>f.endsWith('/verification.md')))
    check(id+'-scope','check:contribution','--',report.base,id,city)
    check(id,'test:plugin','--',id)
    check(id+'-map','check:cities')
  }
  const [first,last]=report.patches
  assert(!first.files.some(f=>last.files.includes(f)))
  git('merge','--no-ff','-qm','Combine local contributions',first.head)
  report.merged=git('rev-parse','HEAD')
  assert.deepEqual(git('show','-s','--format=%P','HEAD').split(' '),[last.head,first.head])
  report.actual=git('rev-parse','HEAD^{tree}')
  assert.equal(report.actual,report.expected,'Combined tree differs from both original packages')
  check('merged','check')
  report.release=JSON.parse(readFileSync(join(game,'dist/release.json'))).id
  report.passed=true
  console.log('PASS two branches merged with no edits',report.actual)
}catch(error){
  report.failure=error.stack
  throw error
}finally{
  try{rmSync(scratch,{recursive:true,force:true});report.cleaned=true}
  finally{writeFileSync(join(evidence,'report.json'),JSON.stringify(report,null,2)+'\n')}
}
