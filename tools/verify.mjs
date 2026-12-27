#!/usr/bin/env node
// The stock client, local HTTP and a new browser profile for each real entry.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {start,fresh,folder,hold,cleanup,write,identify} from './verification/session.mjs'
import {withBrowser,closeBrowsers,doctor,journey} from './verification/browser.mjs'
import {planDrive,evidenceCheck} from './verification/proof.mjs'
// A broken manifest may be precisely why a contributor needs to stop a
// server. Teardown must not try to load the current set of cities.
const features=process.argv[2]==='cleanup'?{}:(await import('./verification/features.mjs')).features
const listCommand='npm run verify -- list'

function select(keys) {
  if(!keys.length)throw Error('Choose an installed feature, feature/entry, or all. See '+listCommand+'.')
  const cases=[]
  assert(!keys.includes('all')||keys.length===1,'Use all by itself')
  for(const key of keys.includes('all')?Object.keys(features):keys){
    const [name,entry,...excess]=key.split('/')
    assert(Object.hasOwn(features,name)&&!excess.length,
      'Unknown or unavailable feature '+key+'. See '+listCommand+' for the selected edition.')
    const {city,entries}=features[name]
    if(entry!==undefined)assert(Object.hasOwn(entries,entry),
      'Unknown or unavailable entry '+key+'. Available entries: '+Object.keys(entries).map(id=>name+'/'+id).join(', '))
    for(const id of entry?[entry]:Object.keys(entries))cases.push({name,id,city,...entries[id]})
  }
  assert.equal(new Set(cases.map(c=>c.name+'/'+c.id)).size,cases.length,'Do not request an entry twice in one drive')
  return cases
}

async function drive(id,cases){
  const run=await identify(id)
  const plan=planDrive(run,cases)
  await withBrowser(async browser=>{
    for(const city of new Set(cases.map(c=>c.city))){
      const check=await doctor(id,browser,city,true)
      plan.doctor(check)
    }
    const failures=[]
    for(const {name,id:entry,drive,...options} of cases){
      try{await journey(run,browser,name,entry,drive,options,plan.attempt)}
      catch(error){
        if(!browser.isConnected()||cases.length===1)throw error
        const key=name+'/'+entry
        console.error('FAIL',key,error.message)
        failures.push(new Error(key+' — '+error.message,{cause:error}))
      }
    }
    if(failures.length)throw new AggregateError(failures,failures.length+' of '+cases.length+' journeys failed. Retain for diagnosis, then rerun.')
  })
  await plan.complete()
}

async function own(id,cases,city){
  const owner=await start(id)
  async function interrupt(){
    owner.run.interrupted='live'
    await closeBrowsers()
    await owner.close()
    process.exit(130)
  }
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,interrupt)
  try {
    if(cases)await drive(id,cases)
    else {
      const result=await withBrowser(b=>doctor(id,b,city,true))
      write(join(folder(id),'doctor-'+result.city+'.json'),result)
      await hold(owner.run)
    }
  } finally {
    await owner.close()
    for(const signal of ['SIGINT','SIGTERM'])process.off(signal,interrupt)
  }
  if(cases)evidenceCheck(id,cases.map(c=>c.name+'/'+c.id))
}

const [command,id,...keys]=process.argv.slice(2)
switch(command){
  case 'list':
    for(const [name,{city,entries,plugin,recipe}] of Object.entries(features)){
      console.log(recipe??(plugin?'plugins/'+plugin+'/verification.md':'.agents/skills/verify-citypatch/features/'+name+'.md'))
      for(const [key,entry] of Object.entries(entries)){
        console.log('  '+name+'/'+key+' · '+(entry.city??city)+' · '+(entry.locale??'zh-CN')+(entry.mobile?' · touch':''))
      }
    }
    break
  case 'run': await own(fresh(),select([id,...keys].filter(Boolean)));break
  case 'launch': await own(id,null,keys[0]);break
  case 'doctor': await withBrowser(b=>doctor(id,b,keys[0]));break
  case 'drive': await drive(id,select(keys));break
  case 'cleanup': await cleanup(id);break
  case 'evidence': {
    const expected=keys.length?select(keys).map(c=>c.name+'/'+c.id):[]
    const coverage=evidenceCheck(id,expected)
    for(const name of new Set(coverage.map(c=>c.split('/')[0]))){
      if(!Object.hasOwn(features,name))continue
      const missing=Object.keys(features[name].entries).filter(entry=>!coverage.includes(name+'/'+entry))
      if(missing.length)console.log('PARTIAL',name,'· current map also lists',missing.join(', '))
    }
    break
  }
  default:
    console.log(listCommand)
    console.log('npm run verify -- run '+Object.keys(features).join(' '))
    console.log('Or launch ID [city] | doctor ID [city] | drive ID feature[/entry] | cleanup ID | evidence ID [feature or all]')
    if(command&&command!=='help')process.exitCode=1
}
