// Exercise HEAD with a single real package on disk, independent of any
// edition flag. A failed run keeps its evidence and never moves the user's
// working files. Do not use worktree --force or inherit a stale build path.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,renameSync,readdirSync,existsSync,readFileSync,writeFileSync,cpSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {available,installations,standardScene} from '../tools/installation.mjs'

const args=process.argv.slice(2)
const name=args.find(arg=>!arg.startsWith('--'))
const configured=installations('cities',null)
const playable=configured.filter(available)
const preferred=playable.find(c=>c.preset==='survey'&&standardScene(c.id))
const id=name??(preferred??playable[0])?.id
assert(id&&/^[a-z][a-z0-9-]{0,47}$/.test(id),'Choose a playable city to install by itself')
const folder=mkdtempSync(join(tmpdir(),'citypatch-standalone-'))
const game=join(folder,'game')
const env={...process.env}
for(const key of ['CITYPATCH_CITIES','CITYPATCH_EXPECT_RELEASE','CITYPATCH_BUILD_DIR','CITYPATCH_GRAPH_DIR','INIT_CWD','GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE'])delete env[key]
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',env}).trim()
const revision=git('rev-parse','HEAD')
const evidence=resolve('test/output/editions',id+'-'+Date.now())
mkdirSync(evidence,{recursive:true})
const report={id,revision,excluded:[],steps:[],passed:false}
function run(...args){
  console.log('CHECK',...args)
  const command={args:[...args],passed:false}
  report.steps.push(command)
  execFileSync(args.shift(),args,{cwd:game,env,stdio:'inherit'})
  command.passed=true
}
const npm=(...args)=>run('npm',...args)
const read=path=>JSON.parse(readFileSync(join(game,path),'utf8'))
console.log('ISOLATE',revision,'·',id,'·',evidence)
try{
  git('worktree','add','--quiet','--detach',game,revision)
  const packages=join(game,'cities')
  for(const dir of readdirSync(packages)){
    if(dir===id)continue
    renameSync(join(packages,dir),join(folder,'held-'+dir))
    report.excluded.push(dir)
  }
  assert.deepEqual(readdirSync(packages),[id])
  assert(!existsSync(join(game,'geo')),'Unexpected global map directory')
  const manifest=read('cities/'+id+'/city.json')
  assert(available(manifest))
  report.manifest=manifest
  npm('ci','--ignore-scripts','--no-audit','--no-fund','--prefer-offline')
  npm('run','check')
  const release=read('dist/release.json')
  assert.deepEqual(release.pages,{[id]:'index.html'})
  env.CITYPATCH_EXPECT_RELEASE=report.release=release.id
  npm('run','verify','--','run','all')
  for(const session of readdirSync(join(game,'test/output/verification'))){
    npm('run','verify','--','evidence',session,'all')
    const {build,state}=read('test/output/verification/'+session+'/session.json')
    assert.equal(state,'closed')
    assert.equal(build.home,id)
    assert.deepEqual(build.upcoming,[])
    report.build=build
  }
  assert(report.build)
  npm('run','test:loading')
  npm('run','test:offline')
  if(args.includes('--edge'))npm('run','check:edge')
  report.passed=true
}finally{
  try{
    if(existsSync(join(game,'test/output')))cpSync(join(game,'test/output'),evidence,{recursive:true})
  }finally{
    for(const dir of report.excluded)renameSync(join(folder,'held-'+dir),join(game,'cities',dir))
    if(existsSync(join(game,'.git')))git('worktree','remove',game)
    rmdirSync(folder)
    report.cleaned=true
    writeFileSync(join(evidence,'edition.json'),JSON.stringify(report,null,2)+'\n')
  }
}
console.log('VERIFIED',id,'alone ·',report.release,'·',evidence)
