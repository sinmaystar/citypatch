import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename,join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {checkRelease} from '../../tools/build/check.mjs'
import {withBrowser,journey} from '../../tools/verification/browser.mjs'
import {folder,fresh,write} from '../../tools/verification/session.mjs'
import {serve} from '../../serve.mjs'
import {exportCity,env,revision} from '../../test/support/checkout.mjs'
import {workshop} from './verify.mjs'

const city='singapore',off=['glider','combat','tank'],hidden=['thrust','penetration']
const id='workshop-editions-'+fresh()
const output=folder(id)
mkdirSync(output,{recursive:true})
const report={id,revision,off,hidden,cleaned:false}
const scratch=mkdtempSync(join(tmpdir(),'citypatch-workshop-'))
const game=join(scratch,'source')
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const inactive=path=>off.some(plugin=>path.startsWith('plugins/'+plugin+'/'))

function build(name){
  const directory=join(scratch,name)
  const proof=join(output,name)
  mkdirSync(proof)
  const result=spawnSync(process.execPath,['build.mjs','--web'],{
    cwd:game,env:{...env,CITYPATCH_BUILD_DIR:directory,CITYPATCH_GRAPH_DIR:proof},encoding:'utf8'
  })
  writeFileSync(join(proof,'build.log'),(result.stdout??'')+(result.stderr??''))
  if(result.error)throw result.error
  assert.equal(result.status,0,result.stderr)
  const release=checkRelease(directory)
  assert.deepEqual(release.cities,[city])
  write(join(proof,'release.json'),read(join(directory,'release.json')))
  const manifest=read(join(directory,'manifest.json'))
  write(join(proof,'manifest.json'),manifest)
  const html=readFileSync(join(directory,'index.html'),'utf8')
  const pack=JSON.parse(html.match(/<script type="application\/json" id="city-pack">(.+?)<\/script>/)[1])
  const graph=read(join(proof,city+'.json'))
  const modules=Object.keys(graph.inputs).filter(inactive)
  const paths=Object.entries(graph.outputs)
    .filter(([,file])=>Object.keys(file.inputs).some(inactive))
    .map(([path])=>'assets/'+basename(path))
  const declared=pack.plugins.filter(({id})=>off.includes(id))
  const assets=JSON.stringify(declared.map(({assets})=>assets)).match(/assets\/[\w.-]+/g)??[]
  const descriptor=pack.plugins.find(({id})=>id==='workshop')
  const stock=descriptor.config.stock.map(({id})=>id)
  const keys=Object.keys(descriptor.labels.tables.en)
  report[name]={release:release.id,modules,paths,assets,stock,keys}
  return {directory,release,manifest,modules,paths,assets,descriptor}
}

try{
  exportCity(game,city)
  const full=build('full')
  assert.deepEqual(report.full.stock,['thrust','health','penetration','boost'])
  for(const plugin of off)assert(full.modules.some(path=>path.startsWith('plugins/'+plugin+'/')))
  for(const plugin of off){
    const path=join(game,'cities',city,'plugins',plugin+'.json')
    write(path,{...read(path),enabled:false})
  }
  const reduced=build('reduced')
  assert.deepEqual(report.reduced.stock,['health','boost'])
  assert.deepEqual(reduced.modules,[])
  assert.deepEqual(reduced.paths,[])
  assert.deepEqual(reduced.assets,[])
  const blocked=[...new Set([...full.paths,...full.assets])]
  assert(blocked.length>0)
  assert.deepEqual(blocked.filter(path=>Object.hasOwn(reduced.manifest,path)),[])
  const text=Object.values(full.descriptor.labels.tables).flatMap(table=>Object.entries(table)
    .filter(([key])=>hidden.some(item=>key.startsWith('config.stock.'+item+'.')))
    .map(([,label])=>label))
  assert.equal(text.length,12)
  const inspect=(site,path)=>readFileSync(join(site.directory,path),'utf8')
  const fullHtml=inspect(full,'index.html')
  for(const label of text)assert(fullHtml.includes(label),label)
  const scripts=['index.html',...Object.keys(reduced.manifest).filter(path=>path.endsWith('.js'))]
  for(const path of scripts){
    const body=inspect(reduced,path)
    for(const label of text)assert(!body.includes(label),path+' still contains '+label)
  }

  const owner=randomUUID()
  const server=await serve({directory:reduced.directory,headers:{'X-CityPatch-Run':owner}})
  try{
    const run={id,owner,url:server.url,build:reduced.release,source:{revision}}
    await withBrowser(async browser=>{
      report.browser=browser.version()
      for(const [locale,mobile] of [['en',false],['zh-CN',false],['zh-TW',true]]){
        await journey(run,browser,'workshop',locale.toLowerCase(),async ui=>{
          await workshop(ui,['health','boost'])
          const names=ui.report.requests.map(({pathname})=>pathname.slice(1))
          assert.deepEqual(blocked.filter(path=>names.includes(path)),[])
          ui.report.effects.absentRequests=blocked
        },{city,locale,mobile},'reduced')
      }
    })
  }finally{
    await server.close()
    assert.equal(await fetch(server.url+'release.json',{signal:AbortSignal.timeout(1500)}).catch(()=>null),null)
  }
}catch(error){
  report.failure=error.stack
  throw error
}finally{
  try{rmSync(scratch,{recursive:true});report.cleaned=true}
  finally{write(join(output,'edition-report.json'),report)}
}
console.log('RETAINED',output)
