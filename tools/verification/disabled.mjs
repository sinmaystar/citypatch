import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename,join} from 'node:path'
import {serve} from '../../serve.mjs'
import {checkRelease} from '../build/check.mjs'
import {withBrowser,journey} from './browser.mjs'
import {enter} from './enter.mjs'
import {folder,fresh} from './session.mjs'
import {env,exportCity,revision} from '../../test/support/checkout.mjs'

export async function verifyDisabled({city,disabled,expected,removed,drive,alone=[]}){
  const id='disabled-'+disabled[0]+'-'+fresh()
  const evidence=folder(id)
  mkdirSync(evidence,{recursive:true})
  const scratch=mkdtempSync(join(tmpdir(),'citypatch-disabled-'))
  const source=join(scratch,'source')
  const read=path=>JSON.parse(readFileSync(path,'utf8'))
  const json=(path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n')
  // Include declared exclusive layer inputs. A city's optional model can
  // live outside the package and share a chunk with the scene loader.
  const exclusive=new Set(expected)
  const omitted=path=>exclusive.has(path)||disabled.some(plugin=>path.startsWith('plugins/'+plugin+'/'))
  const report={revision,city,disabled,evidence,pass:false}

  function build(edition) {
    const output=join(scratch,edition),graph=output+'-graph'
    mkdirSync(graph)
    const log=execFileSync(process.execPath,['build.mjs','--web'],{
      encoding:'utf8',cwd:source,env:{...env,CITYPATCH_BUILD_DIR:output,CITYPATCH_GRAPH_DIR:graph}
    })
    writeFileSync(join(evidence,edition+'-build.log'),log)
    const {inputs,outputs}=read(join(graph,city+'.json'))
    const pluginInputs=Object.keys(inputs).filter(omitted)
    const pluginFiles=Object.entries(outputs).filter(([,meta])=>
      Object.keys(meta.inputs).some(omitted)).map(([path])=>'/assets/'+basename(path))
    return {output,pluginInputs,pluginFiles,release:checkRelease(output)}
  }

  try {
    exportCity(source,city)
    const enabled=build('enabled')
    for(const path of expected)assert(enabled.pluginInputs.includes(path),path+' missing from enabled build')
    assert(enabled.pluginFiles.length>0)
    report.enabled={build:enabled.release.id,inputs:enabled.pluginInputs,files:enabled.pluginFiles}
    for(const plugin of disabled){
      const path=join(source,'cities',city,'plugins',plugin+'.json')
      json(path,{...read(path),enabled:false})
    }
    const off=build('disabled')
    assert.deepEqual(off.pluginInputs,[])
    assert.deepEqual(off.pluginFiles,[])
    const scripts=readdirSync(join(off.output,'assets')).filter(name=>name.endsWith('.js'))
    for(const name of scripts)assert.doesNotMatch(readFileSync(join(off.output,'assets',name),'utf8'),removed,name)
    report.disabledBuild={build:off.release.id,scripts:scripts.length,inputs:off.pluginInputs,files:off.pluginFiles}
    const app=await serve({directory:off.output,headers:{'X-CityPatch-Run':off.release.id}})
    try {
      const run={id,url:app.url,owner:off.release.id,build:off.release,source:{revision}}
      await withBrowser(async browser=>{
        for(const mobile of [false,true]){
          const device=mobile?'touch':'keyboard'
          await journey(run,browser,'disabled-'+disabled[0],device,async ui=>{
            await enter(ui)
            await drive(ui)
            for(const plugin of disabled){
              assert.equal(await ui.p.locator('[data-plugin="'+plugin+'"]:visible').count(),0)
            }
            const blocked=new Set(enabled.pluginFiles)
            assert.deepEqual(ui.report.requests.filter(request=>blocked.has(request.pathname)),[])
            ui.report.effects.absentControls=true
            ui.report.effects.blockedFiles=enabled.pluginFiles
          },{city,mobile},device)
        }
      })
    } finally {await app.close()}
    if(alone.length){
      const dir=join(source,'cities',city,'plugins')
      for(const name of readdirSync(dir).filter(file=>file.endsWith('.json'))){
        const path=join(dir,name)
        json(path,{...read(path),enabled:disabled.includes(basename(name,'.json'))})
      }
      const edition=build('alone')
      const inputs=Object.keys(read(join(edition.output+'-graph',city+'.json')).inputs)
      const loaded=new Set(inputs.filter(file=>file.startsWith('plugins/')).map(file=>file.split('/')[1]))
      assert.deepEqual(loaded,new Set(disabled))
      report.alone={build:edition.release.id,plugins:[...loaded]}
      const server=await serve({directory:edition.output,headers:{'X-CityPatch-Run':edition.release.id}})
      try{
        const run={id,url:server.url,owner:edition.release.id,build:edition.release,source:{revision}}
        await withBrowser(async browser=>{
          for(const item of alone){
            const device=item.mobile?'touch':'keyboard'
            await journey(run,browser,'alone-'+disabled[0],device,item.drive,{...item,city},item.locale)
          }
        })
      }finally{await server.close()}
    }
    report.pass=true
  } catch(error) {
    report.failure=error.stack
    throw error
  } finally {
    rmSync(scratch,{recursive:true,force:true})
    report.cleaned=true
    json(join(evidence,'edition.json'),report)
    console.log('EDITION',city,...disabled,report.pass?'PASS':'FAIL',evidence)
  }
}
