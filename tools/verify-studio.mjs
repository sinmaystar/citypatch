#!/usr/bin/env node
// Short-lived creator verification. Each entry owns a fresh directory,
// ephemeral studio, browser and cleanup. No ambient preview URL is used.
import assert from 'node:assert/strict'
import {mkdtempSync,realpathSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {newCity} from './cities.mjs'
import {studio} from './studio.mjs'
import {studioDoctor,closeStudio,retained} from './verification/authoring.mjs'
import {withBrowser} from './verification/browser.mjs'

const workflows={
  reload:()=>import('../test/studio.mjs'),
  layout:()=>import('../test/plan.mjs'),
  language:()=>import('../test/studio-language.mjs'),
  blender:()=>import('../test/studio-blender.mjs')
}
const [command,...args]=process.argv.slice(2)
switch(command){
  case 'doctor':{
    const base=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-studio-doctor-')))
    let owner
    try{
      newCity('studio-probe','Studio probe',base)
      owner=await studio({base,watchFiles:false})
      const probe=await withBrowser(async browser=>{
        const page=await browser.newPage()
        return studioDoctor(owner,page,false)
      })
      console.log(JSON.stringify(probe))
    }finally{
      try{await closeStudio(owner)}finally{rmSync(base,{recursive:true,force:true})}
      console.log('CLEANUP doctor')
    }
    break
  }
  case 'run': {
    const list=args.length?args:['reload','layout','language']
    assert(list.every(key=>Object.hasOwn(workflows,key))&&new Set(list).size===list.length,
      'Choose reload, layout, language or blender. Only request blender for a trusted starter and exporter.')
    for(const key of list)await workflows[key]()
    break
  }
  case 'evidence':
    assert(args.length,'Supply one or more retained IDs')
    for(const id of args)retained(id)
    break
  default:
    console.log('npm run verify:studio -- doctor | run [reload layout language] | run blender | evidence <id> ...')
    if(command&&command!=='help')process.exitCode=1
}
