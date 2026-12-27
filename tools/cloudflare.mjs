// Run *only* the local Workers runtime and a credential-free deploy dry run.
// Use an isolated copy of the public candidate, never .dev.vars or .env.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {execFileSync,fork} from 'node:child_process'
import {readdirSync,readFileSync,cpSync,writeFileSync,appendFileSync,mkdirSync,rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {checkRelease} from './build/check.mjs'
import {json,digest} from './build/site.mjs'
import {fresh} from './verification/session.mjs'
import {withBrowser} from './verification/browser.mjs'

const require=createRequire(import.meta.url)
const cli=require.resolve('wrangler')
const release=checkRelease('dist')
if(process.env.CITYPATCH_EXPECT_RELEASE)assert.equal(release.id,process.env.CITYPATCH_EXPECT_RELEASE,'Different build from CI candidate')
const root=resolve('test/output/cloudflare',fresh())
const cwd=join(root,'.scratch')
const report={release:release.id,requests:[],browsers:[],steps:[],errors:[],pass:false}
mkdirSync(cwd,{recursive:true})
console.log('Local Cloudflare checks · '+root)
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'})
const refs=()=>digest(git('rev-parse','HEAD')+git('for-each-ref','--format=%(refname) %(objectname)'))
const list=()=>readdirSync(cwd,{recursive:true}).filter(f=>!f.startsWith('dist/')).sort()
const captured=name=>readFileSync(join(root,name+'.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s))

function command(name,args){
  const env={
    PATH:process.env.PATH,HOME:cwd,USERPROFILE:cwd,XDG_CONFIG_HOME:join(cwd,'config'),
    XDG_CACHE_HOME:join(cwd,'cache'),WRANGLER_LOG_PATH:join(cwd,'logs'),TMPDIR:cwd,
    CI:'true',CLOUDFLARE_CF_FETCH_ENABLED:'false',WRANGLER_SEND_METRICS:'false',WRANGLER_LOAD_DEV_VARS_FROM_DOT_ENV:'false',
    CITYPATCH_NETWORK_LOG:join(root,name+'.jsonl'),NO_COLOR:'1'
  }
  const proc=fork(cli,args,{cwd,env,silent:true,execArgv:[
    '--no-warnings','--import',new URL('./build/observe.mjs',import.meta.url).href
  ]})
  const output=chunk=>appendFileSync(join(root,name+'.log'),chunk)
  proc.stdout.on('data',output)
  proc.stderr.on('data',output)
  const ended=new Promise((resolve,reject)=>{
    proc.once('error',reject)
    proc.once('exit',(code,signal)=>resolve({code,signal}))
  })
  const ready=new Promise(resolve=>{
    proc.on('message',packet=>{
      const msg=typeof packet==='string'?JSON.parse(packet):packet
      if(msg.event==='DEV_SERVER_READY')resolve(msg)
    })
  })
  const stop=async()=>{
    if(proc.exitCode==null&&proc.signalCode==null){
      proc.kill('SIGTERM')
      const closed=await Promise.race([ended,delay(6500,null,{ref:false})])
      if(!closed)proc.kill('SIGKILL')
    }
    return ended
  }
  return {args,proc,ready,ended,stop}
}

async function testHost(base){
  const hashes=JSON.parse(readFileSync('dist/release.json')).hashes
  async function request(path,{status=200,headers={},method='GET',file,redirect='manual'}={}){
    const res=await fetch(new URL(path,base),{headers,method,redirect,signal:AbortSignal.timeout(15000)})
    const data=Buffer.from(await res.arrayBuffer())
    const entry={path,status:res.status,method,size:data.length,type:res.headers.get('content-type'),
      length:res.headers.get('content-length'),cache:res.headers.get('cache-control'),location:res.headers.get('location')}
    report.requests.push(entry)
    assert([status].flat().includes(res.status),JSON.stringify(entry))
    if(file)assert.equal(digest(data),hashes[file],'File mismatch at '+path)
    if(file?.startsWith('assets/'))assert.match(entry.cache??'',/max-age=31536000, immutable/)
    return {res,data,entry}
  }
  const meta=await request('/release.json')
  assert.equal(JSON.parse(meta.data).id,release.id)
  assert.match(meta.entry.cache??'',/no-cache/)
  const pages=JSON.parse(meta.data).pages
  for(const [id,file] of Object.entries(pages)){
    const path=release.routes[id]
    const {res,entry}=await request(path,{file})
    assert.match(entry.type,/^text\/html/)
    assert.equal(res.headers.get('x-content-type-options'),'nosniff')
    assert.match(entry.cache??'',/no-cache/)
    if(path!=='/'){
      const direct=await request(path.slice(0,-1),{redirect:'follow',file})
      assert.equal(new URL(direct.res.url).pathname,path)
    }
  }
  for(const {page,parts,sha256} of Object.values(release.maps)){
    const survey=await request('/'+page,{redirect:'follow',file:page})
    assert(survey.data.toString().includes(sha256))
    for(const file of parts)await request('/'+file,{file})
  }
  const glb=Object.keys(hashes).find(f=>f.endsWith('.glb'))
  if(glb){
    const model=await request('/'+glb,{file:glb})
    assert.equal(model.data.toString('ascii',0,4),'glTF')
    const head=await request('/'+glb,{method:'HEAD'})
    assert.equal(head.data.length,0)
    assert.match(head.entry.type,/^model\/gltf-binary/)
    // workerd may omit an optional length on HEAD. Independently check the
    // entire GET above. Probe the local runtime’s optional Range support below.
    if(head.entry.length!==null)assert.equal(+head.entry.length,model.data.length)
    const part=await request('/'+glb,{headers:{Range:'bytes=8-83'},status:[200,206]})
    report.range=part.res.status===206?'partial':'full-body fallback'
    if(part.res.status===206){
      assert.deepEqual(part.data,model.data.subarray(8,84))
      assert.equal(part.res.headers.get('content-range'),'bytes 8-83/'+model.data.length)
    }else{
      // Every game loader reads a complete file. Miniflare may ignore the
      // range and return 200. Never mistake it for a successful partial read.
      assert.equal(digest(part.data),hashes[glb])
      console.log('RANGE unsupported locally · exact full response verified')
    }
  }
  for(const path of ['/missing/','/.env','/.git/config','/.local/models/x/model.glb','/_headers','/test/local.html','/src/client/main.js'])
    await request(path,{status:404})
  console.log('STATIC',report.requests.length,'HTTP checks · '+base)
  await withBrowser(async browser=>{
    for(const [city,state] of Object.entries(release.spawns)){
      const context=await browser.newContext({viewport:{width:1440,height:810}})
      const page=await context.newPage()
      const entry={city,requests:[],browser:browser.version(),actions:[]}
      report.browsers.push(entry)
      try{
        page.on('request',req=>{
          const url=new URL(req.url())
          if(['blob:','data:'].includes(url.protocol))return
          if(url.origin!==new URL(base).origin||req.method()!=='GET')report.errors.push('Unexpected '+url.origin)
          entry.requests.push(url.pathname)
        })
        page.on('pageerror',e=>report.errors.push(e.message))
        page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,300))})
        page.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url().slice(0,200)])})
        entry.url=base+release.routes[city].slice(1)
        await page.goto(entry.url,{waitUntil:'domcontentloaded',timeout:120000})
        const start=page.locator('#city:enabled')
        await start.waitFor({timeout:180000})
        await page.screenshot({path:join(root,city+'-ready.png')})
        entry.actions.push('click #city')
        await start.click()
        await page.locator('#play-status').filter({hasText:state}).waitFor({state:'attached'})
        entry.state=await page.locator('#play-status').textContent()
        await page.screenshot({path:join(root,city+'-walk.png')})
        assert(!entry.requests.some(path=>path.includes('-survey-')),'Survey download must be on demand')
        assert.deepEqual(report.errors,[])
        console.log('BROWSER',entry.state,entry.requests.length,'requests')
      }finally{await context.close()}
    }
  })
}

const before=report.before={refs:refs(),release:release.id}
let processOwner
try{
  cpSync('dist',join(cwd,'dist'),{recursive:true})
  cpSync('wrangler.jsonc',join(cwd,'wrangler.jsonc'))
  const config=JSON.parse(readFileSync(join(cwd,'wrangler.jsonc')))
  assert.deepEqual(Object.keys(config).sort(),['$schema','assets','compatibility_date','dependencies_instrumentation','name','send_metrics'])
  assert.deepEqual(config.assets,{directory:'./dist',html_handling:'auto-trailing-slash',not_found_handling:'none'})
  assert.equal(config.send_metrics,false)
  assert.equal(config.dependencies_instrumentation.enabled,false)
  assert.equal(checkRelease(join(cwd,'dist')).id,before.release)
  before.files=list()
  const dry=processOwner=command('dry',['deploy','--dry-run','--outdir','dry-output'])
  const result=await Promise.race([dry.ended,delay(60000,null,{ref:false})])
  report.dry={args:dry.args,result,files:list(),refs:refs(),network:captured('dry')}
  assert.equal(result?.code,0,'Inspect dry.log in '+root)
  assert.equal(report.dry.refs,before.refs)
  assert.equal(checkRelease(join(cwd,'dist')).id,before.release)
  assert.equal(report.dry.network[0].event,'watch')
  assert(!report.dry.network.some(e=>e.origin?.includes('api.cloudflare.com')||e.hostname==='api.cloudflare.com'))
  report.steps.push('deploy dry run')
  console.log('DRY',report.dry.network.length-1,'Node network events, refs unchanged')
  const dev=processOwner=command('dev',['dev','--local','--ip','127.0.0.1','--port','0','--inspector-port','0','--no-live-reload','--no-show-interactive-dev-session'])
  const info=await Promise.race([dev.ready,dev.ended,delay(65000,null,{ref:false})])
  assert(info?.port&&info.ip==='127.0.0.1','No ready signal. Inspect dev.log in '+root)
  report.base='http://127.0.0.1:'+info.port+'/'
  await testHost(report.base)
  report.steps.push('local workerd and browser')
  report.after={refs:refs(),release:checkRelease('dist').id,network:captured('dev')}
  assert.equal(report.after.refs,before.refs)
  assert.equal(report.after.release,before.release)
  report.pass=true
}catch(error){
  report.failure=String(error.stack).slice(0,4000)
  throw error
}finally{
  try{
    await processOwner?.stop()
    if(report.base){
      const res=await fetch(report.base+'release.json',{signal:AbortSignal.timeout(1000)}).catch(()=>null)
      assert(!res,'Wrangler still listening')
    }
    report.closed=true
  }finally{
    rmSync(cwd,{recursive:true,force:true})
    writeFileSync(join(root,'report.json'),json(report))
    console.log('Retained',root)
  }
}
