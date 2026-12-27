import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {lstatSync,readFileSync,realpathSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {strictJSON} from '../strict-json.mjs'

// This audit uses only Git and data files. It can review a new contribution
// before installing it or importing any of the contributor's JavaScript.
export function auditContribution(base,id,cities,cwd=process.cwd()){
  assert(base&&id&&cities.length,'Use npm run check:contribution -- <base> <new-plugin> <city> [<city> ...]')
  for(const name of [id,...cities])assert(/^[a-z][a-z0-9-]{0,47}$/.test(name),'Invalid package ID '+name)
  assert.equal(new Set(cities).size,cities.length,'Choose distinct cities')
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',cwd,maxBuffer:16*1024*1024})
  const paths=(...args)=>git(...args).split('\0').filter(Boolean)
  const resolveCommit=ref=>git('rev-parse','--verify','--end-of-options',ref+'^{commit}').trim()
  const start=resolveCommit(base),revision=resolveCommit('HEAD')
  assert.equal(git('merge-base',start,revision).trim(),start,'The baseline must be an ancestor of HEAD')
  const folder='plugins/'+id+'/'
  const files=cities.map(city=>'cities/'+city+'/plugins/'+id+'.json')
  const locales=cities.map(city=>'cities/'+city+'/locales/plugins/'+id+'/')
  const existing=paths('ls-tree','-r','--name-only','-z',start,'--',folder,...files,...locales)
  assert.equal(existing.length,0,'Expected a new package. Already present in baseline: '+existing.slice(0,3).join(', '))
  for(const city of cities){
    const manifest='cities/'+city+'/city.json'
    assert(paths('ls-tree','--name-only','-z',start,'--',manifest).includes(manifest),'Missing baseline city '+city)
  }
  function review(label,entries){
    for(const path of entries){
      const owned=path.startsWith(folder)||files.includes(path)||locales.some(root=>
        path.startsWith(root)&&['en.json','zh-CN.json','zh-TW.json'].includes(path.slice(root.length)))
      assert(owned,label+' touched '+JSON.stringify(path)+' outside '+id+' and its city settings')
    }
    return entries
  }
  const diff=(...args)=>paths('diff','--no-ext-diff','--no-renames','--name-only','-z',...args,'--')
  const commits=git('rev-list','--reverse',start+'..'+revision).trim().split('\n').filter(Boolean)
  // An edit to the host that was later reverted is still an intervention.
  for(const commit of commits)review(commit,paths('diff-tree','--root','-m','--no-renames','--no-commit-id','-r','--name-only','-z',commit))
  const staged=review('Index',diff('--cached'))
  const unstaged=review('Working tree',diff())
  const untracked=review('Untracked files',paths('ls-files','--others','--exclude-standard','-z'))
  const added=review('Full change',[...new Set([...diff(start),...untracked])].sort())
  for(const path of added){
    const file=join(cwd,path)
    assert(lstatSync(file).isFile()&&realpathSync(file)===resolve(realpathSync(cwd),path),'Expected a local file at '+path)
  }
  const read=path=>strictJSON(readFileSync(join(cwd,path)))
  for(const path of [folder+'plugin.json',folder+'index.js',...files])assert(added.includes(path),'Missing new file '+path)
  assert.equal(read(folder+'plugin.json').id,id,'Manifest ID mismatch')
  for(const path of files)assert.equal(read(path).enabled,true,path+' must enable '+id)
  return {base:start,revision,id,cities,commits,added,staged,unstaged,untracked,clean:![...staged,...unstaged,...untracked].length}
}

if(import.meta.main){
  const [base,id,...cities]=process.argv.slice(2)
  console.log(JSON.stringify(auditContribution(base,id,cities),null,2))
}
