import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash,randomUUID} from 'node:crypto'
import {existsSync,lstatSync,mkdirSync,readFileSync,realpathSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
import {serve} from '../../serve.mjs'
import {checkRelease} from '../build/check.mjs'
import {json,digest} from '../build/site.mjs'

export const evidence = resolve('test/output/verification')
const read = path=>JSON.parse(readFileSync(path,'utf8'))
const file = id=>join(folder(id),'session.json')
const scratch = id=>join(folder(id),'.scratch')
export const fresh = ()=>new Date().toISOString().replace(/\D/g,'').slice(0,14)+'-'+randomUUID().slice(0,8)
export function folder(id) {
  assert(typeof id==='string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,71}$/.test(id),'Supply a unique run ID using letters, numbers, _ or -')
  const path=join(evidence,id)
  if(existsSync(path)) assert.equal(realpathSync(path),path,'Do not follow links in verification output')
  return path
}

export function write(path,value){
  const tmp=path+'.'+randomUUID()+'.tmp'
  writeFileSync(tmp,json(value))
  renameSync(tmp,path)
}

// A clean commit is not required. Dirty source files must still identify this build.
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024}).trimEnd()
function source(){
  const files=git('ls-files','--cached','--others','--exclude-standard','-z','--',
    'src','plugins','cities','models','art','design','tools','schema','test/launch.mjs','.agents/skills/verify-citypatch','build.mjs','serve.mjs','citypatch.json','package.json','package-lock.json')
  const h=createHash('sha256')
  for(const path of files.split('\0').filter(Boolean).sort()){
    if(!existsSync(path))continue
    if(!lstatSync(path).isFile()) throw Error('Unsupported verification input: '+path)
    h.update(path).update('\0').update(digest(readFileSync(path)))
  }
  return {revision:git('rev-parse','HEAD'),inputs:h.digest('hex')}
}

function record(id){
  const run=read(file(id))
  assert.equal(run.id,id)
  assert.equal(run.checkout,digest(process.cwd()),'Wrong worktree')
  return run
}

export async function identify(id){
  const run=record(id)
  assert.equal(run.state,'live','This session is not live')
  assert.deepEqual(source(),run.source,'Source or HEAD changed. Clean up and launch a fresh run.')
  assert.match(run.url,/^http:\/\/127\.0\.0\.1:\d+\/$/)
  const response=await fetch(run.url+'release.json',{signal:AbortSignal.timeout(6000),redirect:'error'})
  assert(response.ok,'No release metadata')
  assert.equal(response.headers.get('x-citypatch-run'),run.owner,'Port belongs to another run')
  const release=await response.json()
  assert.equal(release.product,'CityPatch')
  assert.equal(release.channel,'production')
  assert.equal(release.id,run.build.id,'Wrong build')
  assert.equal(digest(json(release)),run.manifest,'Release changed since launch')
  return run
}

export async function start(id) {
  mkdirSync(evidence,{recursive:true})
  const dir=folder(id)
  mkdirSync(dir)
  const work=scratch(id)
  mkdirSync(work)
  const directory=join(work,'site')
  const run={id,proofVersion:2,pid:process.pid,checkout:digest(process.cwd()),owner:randomUUID(),created:new Date().toISOString(),state:'building'}
  write(file(id),run)
  writeFileSync(join(work,'owner'),run.owner,{flag:'wx'})
  let app,closing
  async function close(){
    if(closing)return closing
    closing=(async()=>{
      await app?.close()
      if(app){
        const res=await fetch(app.url+'release.json',{signal:AbortSignal.timeout(1200),redirect:'manual'}).catch(()=>null)
        assert.notEqual(res?.headers.get('x-citypatch-run'),run.owner,'Owned server did not close')
      }
      rmSync(assertOwnedScratch(run),{recursive:true})
      run.state='closed'
      run.closed=new Date().toISOString()
      write(file(id),run)
      console.log('CLEANUP',id,'closed · evidence',dir)
    })()
    return closing
  }
  try {
    console.log('LAUNCH',id,'·',dir)
    run.source=source()
    const builder=spawn(process.execPath,['build.mjs','--web'],{
      stdio:'inherit',env:{...process.env,CITYPATCH_BUILD_DIR:directory,CITYPATCH_GRAPH_DIR:''}
    })
    run.builder=builder.pid
    write(file(id),run)
    const [status,signal]=await once(builder,'close')
    delete run.builder
    assert.equal(status,0,'Build exited with '+(signal??status))
    run.build=checkRelease(directory)
    if(process.env.CITYPATCH_EXPECT_RELEASE)assert.equal(run.build.id,process.env.CITYPATCH_EXPECT_RELEASE,'Different build from CI candidate')
    run.manifest=digest(readFileSync(join(directory,'release.json')))
    app=await serve({directory,headers:{'X-CityPatch-Run':run.owner}})
    run.url=app.url
    run.state='live'
    write(file(id),run)
    return {run,close}
  } catch (error) {
    run.failure=error.message.slice(0,900)
    await close()
    throw error
  }
}

// The foreground owner is the only process allowed to close server handles.
// No PID signalling and no extra HTTP lifecycle endpoints.
export async function hold(run) {
  const marker=join(scratch(run.id),'stop')
  const expires=Date.now()+45*60*1000
  console.log('READY',run.id,run.url,'· expires in 45 min · Ctrl+C or npm run verify -- cleanup '+run.id)
  while(Date.now()<expires){
    if(existsSync(marker)&&readFileSync(marker,'utf8')===run.owner)return
    await wait(250)
  }
}

// Existence probe only. A reused or inaccessible PID is never proof that an
// owner has exited. No signals are delivered, even to the historical PID.
function hasExited(pid) {
  if(!Number.isSafeInteger(pid)||pid<=0)return false
  try { process.kill(pid,0) }
  catch(error){ return error.code==='ESRCH' }
  return false
}

function assertOwnedScratch(run){
  const work=scratch(run.id)
  assert(lstatSync(work).isDirectory()&&realpathSync(work)===work,'Expected the original scratch directory')
  const marker=join(work,'owner')
  assert(lstatSync(marker).isFile()&&readFileSync(marker,'utf8')===run.owner,'Wrong scratch owner')
  return work
}

async function recover(run){
  assert(!run.builder||hasExited(run.builder),'Build process still present. Retry cleanup after it exits.')
  if(run.url){
    assert.match(run.url,/^http:\/\/127\.0\.0\.1:\d+\/$/)
    const res=await fetch(run.url+'release.json',{signal:AbortSignal.timeout(1500),redirect:'manual'})
      .catch(e=>{if(e.cause?.code!=='ECONNREFUSED')throw e})
    assert.notEqual(res?.headers.get('x-citypatch-run'),run.owner,'Owner is still serving this session')
  }
  if(lstatSync(scratch(run.id),{throwIfNoEntry:false})){
    const path=assertOwnedScratch(run)
    rmSync(path,{recursive:true})
  }
  run.interrupted=run.state
  run.state='closed'
  run.closed=new Date().toISOString()
  write(file(run.id),run)
  console.log('RECOVERED',run.id,'· interrupted run, diagnosis only',folder(run.id))
}

export async function cleanup(id) {
  const run=record(id)
  if(run.state==='closed'){
    assert(!existsSync(scratch(id)),'Scratch still present')
    console.log('CLOSED',id,'· retained',folder(id))
    return
  }
  assert(['building','live'].includes(run.state),'Unknown session state')
  if(hasExited(run.pid))return recover(run)
  assert.equal(run.state,'live','Wait for launch to finish')
  const stop=join(assertOwnedScratch(run),'stop')
  try {writeFileSync(stop,run.owner,{flag:'wx'})}
  catch(error){
    if(record(id).state==='closed')return cleanup(id)
    if(error.code!=='EEXIST'||!lstatSync(stop).isFile()||readFileSync(stop,'utf8')!==run.owner)throw error
  }
  for(let i=0;i<120;i++){
    if(record(id).state==='closed')return cleanup(id)
    await wait(250)
  }
  throw Error('Owner did not respond. Inspect the original launch terminal. Do not kill an unrelated browser or port.')
}
export function retired(id){
  const run=record(id)
  assert.equal(run.state,'closed')
  assert(!run.interrupted&&!run.failure,'Interrupted or failed session. Diagnosis only.')
  assert(!existsSync(scratch(id)),'Scratch still present')
  return run
}
