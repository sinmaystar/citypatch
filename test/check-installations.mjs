import assert from 'node:assert/strict'
import {spawnSync,execFileSync} from 'node:child_process'
import {constants,cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {parseArgs} from 'node:util'
import {installations} from '../tools/installation.mjs'
import {pluginsOnDisk} from '../tools/test-fixtures.mjs'
import {env,revision,source} from './support/checkout.mjs'

const {values:{player}}=parseArgs({options:{player:{type:'boolean'}}})
const scenarios=[
  {name:'one-city',city:'hong-kong'},
  {name:'removed-activities',city:'singapore',exclude:['rail','spectacles','fishing','tank','combat']}
]
const installed=installations('cities',null)
const optional=pluginsOnDisk()
const evidence=join(source,'test/output/installations',Date.now().toString())
mkdirSync(evidence,{recursive:true})
const git=(...args)=>execFileSync('git',args,{cwd:source,env,stdio:'inherit'})
const read=path=>JSON.parse(readFileSync(path,'utf8'))

function verify({name,city,exclude}){
  if(!installed.some(pack=>pack.id===city)){
    console.log('OMIT',name,'city '+city+' is absent')
    return {name,city,omitted:true}
  }
  const scratch=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-installation-')))
  const checkout=join(scratch,'game')
  const report={name,city,revision,excludedCities:[],excludedPlugins:[],danglingSettings:[],steps:[],passed:false}
  const argvEnv={...env}
  const graph=join(scratch,'graph')
  function npm(...args){
    console.log('CHECK',name,'npm',...args)
    const step={args,passed:false}
    report.steps.push(step)
    execFileSync('npm',args,{cwd:checkout,env:argvEnv,stdio:'inherit'})
    step.passed=true
  }

  let registered=false
  try{
    git('worktree','add','--quiet','--detach',checkout,revision)
    registered=true
    cpSync(join(source,'node_modules'),join(checkout,'node_modules'),{
      recursive:true,mode:constants.COPYFILE_FICLONE,verbatimSymlinks:true
    })
    const cities=join(checkout,'cities')
    if(exclude===undefined){
      // Before physical removal, reject imports of unrelated build hooks
      // while every installed plugin is still discoverable.
      execFileSync(process.execPath,['--import','./test/support/edition-imports.mjs','build.mjs','--web'],{
        cwd:checkout,env:{...argvEnv,CITYPATCH_CITIES:city},stdio:'inherit'
      })
      report.isolatedBuild=true
      for(const id of readdirSync(cities)){
        if(id===city)continue
        rmSync(join(cities,id),{recursive:true})
        report.excludedCities.push(id)
      }
      assert.deepEqual(readdirSync(cities),[city])
    }

    const settings=join(cities,city,'plugins')
    const used=new Set(existsSync(settings)?readdirSync(settings).map(name=>name.slice(0,-5)):[])
    const mapPath=join(cities,city,'map.json')
    const originalMap=readFileSync(mapPath)
    const removedParking=new Set()
    const candidates=exclude??optional.filter(id=>!used.has(id))
    for(const id of candidates){
      const packagePath=join(checkout,'plugins',id)
      if(!existsSync(packagePath))continue
      if(used.has(id)){
        const placement=read(join(settings,id+'.json'))
        for(const [index,row] of (placement.vehicles??[]).entries())removedParking.add(row.id??id+'-'+index)
      }
      rmSync(packagePath,{recursive:true})
      report.excludedPlugins.push(id)
      const references=readdirSync(cities).map(pack=>({
        path:'cities/'+pack+'/plugins/'+id+'.json',
        catalog:join(cities,pack,'locales/plugins',id)
      }))
      const dangling=references.filter(ref=>existsSync(join(checkout,ref.path)))
      if(dangling.length){
        const result=spawnSync(process.execPath,['tools/cities.mjs'],{cwd:checkout,env:argvEnv,encoding:'utf8'})
        if(result.error)throw result.error
        assert.equal(result.status,1,result.stdout+result.stderr)
        const found=dangling.find(ref=>result.stderr.includes(ref.path+' — Unknown plugin '+id))
        assert(found,result.stdout+result.stderr)
        report.danglingSettings.push(found.path)
        console.log('REJECTED',found.path)
      }
      for(const {path,catalog} of references){
        rmSync(join(checkout,path),{force:true})
        rmSync(catalog,{recursive:true,force:true})
      }
    }
    npm('run','check:cities')
    mkdirSync(graph)
    argvEnv.CITYPATCH_GRAPH_DIR=graph
    npm('run','check')
    delete argvEnv.CITYPATCH_GRAPH_DIR
    npm('run','test:regional','--','--city',city)
    const {id,pages}=read(join(checkout,'dist/release.json'))
    assert(Object.hasOwn(pages,city),'The public release must contain '+city)
    if(exclude===undefined)assert.deepEqual(pages,{[city]:'index.html'})
    assert(originalMap.equals(readFileSync(mapPath)),'A deletion required a shared map edit')
    const html=readFileSync(join(checkout,'dist',pages[city]),'utf8')
    const pack=JSON.parse(html.match(/id="city-pack">([^<]+)</)[1])
    report.parkingIds=pack.map.vehicles.map(v=>v.id)
    for(const id of report.parkingIds)assert(!removedParking.has(id),'Parking outlived its removed owner '+id)
    console.log('PARKING',city,report.parkingIds)
    const graphs=readdirSync(graph)
    for(const id of Object.keys(pages))assert(graphs.includes(id+'.json'),'Missing production graph for '+id)
    const inputs=graphs.flatMap(file=>Object.keys(read(join(graph,file)).inputs))
    assert(inputs.length,'Missing production input records')
    for(const removed of report.excludedPlugins){
      assert(!existsSync(join(checkout,'plugins',removed)))
      assert(!inputs.some(path=>path.startsWith('plugins/'+removed+'/')),'Removed package in the build graph: '+removed)
    }
    report.release=id
    report.pages=pages
    report.buildInputs=new Set(inputs).size
    if(player){
      argvEnv.CITYPATCH_EXPECT_RELEASE=id
      npm('run','verify','--','run','arrival/'+city+'-button','arrival/'+city+'-touch')
    }
    report.passed=true
  }catch(error){
    report.error=error.message
    process.exitCode=1
    console.error(error)
  }finally{
    const folder=join(checkout,'test/output/verification')
    if(existsSync(folder))cpSync(folder,join(evidence,name+'-player'),{recursive:true})
    if(registered)git('worktree','remove','--force',checkout)
    rmSync(scratch,{recursive:true})
    report.cleaned=!existsSync(scratch)
    writeFileSync(join(evidence,name+'.json'),JSON.stringify(report,null,2)+'\n')
  }
  return report
}

const results=scenarios.map(verify)
console.log('Installation matrix',evidence)
for(const report of results)console.log(report.omitted?'OMIT':report.passed?'PASS':'FAIL',report.name,report.release??'')
