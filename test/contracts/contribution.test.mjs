import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,rmSync,unlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import test from 'node:test'
import {auditContribution} from '../../tools/plugins/contribution.mjs'

function trial(t){
  const cwd=mkdtempSync(join(tmpdir(),'citypatch-scope-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const git=(...args)=>execFileSync('git',['-c','user.name=Scope test','-c','user.email=scope@citypatch.invalid',
    '-c','commit.gpgsign=false','-c','core.hooksPath='+join(cwd,'no-hooks'),...args],{cwd,encoding:'utf8'}).trim()
  function write(path,content='{}'){
    mkdirSync(dirname(join(cwd,path)),{recursive:true})
    writeFileSync(join(cwd,path),content)
  }
  function commit(){
    git('add','-A')
    git('commit','-qm','Fixture')
    return git('rev-parse','HEAD')
  }
  git('init','-q')
  const cities=['alpha','beta']
  for(const city of cities)write('cities/'+city+'/city.json')
  write('plugins/existing/index.js')
  write('src/client/main.js')
  const base=commit()
  write('plugins/added/index.js','throw Error("This audit must never import the package")')
  write('plugins/added/plugin.json','{"id":"added"}')
  for(const city of cities){
    write('cities/'+city+'/plugins/added.json','{"enabled":true}')
    for(const language of ['en','zh-CN','zh-TW'])write('cities/'+city+'/locales/plugins/added/'+language+'.json')
  }
  return {cwd,write,commit,git,review:()=>auditContribution(base,'added',cities,cwd)}
}

test('a dual-city package is reviewable before staging, in the index and after a local commit',t=>{
  const {review,git,commit}=trial(t)
  assert.equal(review().untracked.length,10)
  git('add','plugins')
  assert.equal(review().staged.length,2)
  const ref=commit()
  const final=review()
  assert.equal(final.clean,true)
  assert.equal(final.added.length,10)
  assert.deepEqual(final.commits,[ref])
})

test('reject unrelated files including hidden changes in the index and a reverted host intervention',t=>{
  const {review,write,git,commit,cwd}=trial(t)
  commit()
  for(const path of ['tools/build.mjs','cities/beta/locales/en.json','cities/alpha/runtime.js','plugins/added-neighbour/test.mjs',
    'cities/beta/locales/plugins/added/runtime.js','cities/elsewhere/plugins/added.json']){
    write(path)
    assert.throws(review,/Untracked files.*outside/)
    unlinkSync(join(cwd,path))
  }
  write('plugins/existing/index.js','different')
  assert.throws(review,/Working tree.*existing/)
  write('plugins/existing/index.js')
  write('src/client/main.js','edited')
  git('add','src')
  write('src/client/main.js')
  assert.throws(review,/Index.*main.js/)
  write('src/client/main.js','edited')
  const intervention=commit()
  write('src/client/main.js')
  commit()
  assert.equal(git('status','--short'),'')
  assert.throws(review,new RegExp(intervention+'.*main.js'))
})
