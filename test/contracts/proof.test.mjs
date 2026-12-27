import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {digest,json} from '../../tools/build/site.mjs'
import {verifyReceipt,reviewDrive} from '../../tools/verification/proof.mjs'

test('retained proof binds the action trace, build, frames, accessibility tree and download',t=>{
  const base=mkdtempSync(join(tmpdir(),'citypatch-proof-'))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  const attempt='20260615120102-011bb01c',city='singapore'
  const dir=join(base,'proof','map-data','title-'+attempt)
  mkdirSync(dir,{recursive:true})
  mkdirSync(join(base,'drives'))
  const run={id:'local',url:'http://127.0.0.1:4179/',source:{revision:'a',inputs:'b'},build:{id:'pack',maps:{[city]:{name:'Singapore-Data.zip'}}}}
  const file='Singapore-Data.zip'
  const trace={
    run:run.id,attempt,city,locale:'en',identity:{language:'en'},build:run.build.id,source:run.source,pass:true,errors:[],feature:'map-data',entry:'title',
    actions:[{action:'open'},{action:'click',completed:'ok'}],
    frames:['01-ready','02-downloaded'].map((name,i)=>({
      name,url:run.url,after:i+1,sha256:digest('image'),ariaSha256:digest('tree')
    })),
    effects:{download:{name:file,sha256:digest('valid bytes')}}
  }
  const put=(f,body)=>writeFileSync(join(dir,f),body)
  const original={'report.json':json(trace),'receipt.json':json({report:digest(json(trace))}),[file]:'valid bytes'}
  for(const {name} of trace.frames){
    original[name+'.png']='image'
    original[name+'.aria.txt']='tree'
  }
  for(const [file,data] of Object.entries(original))put(file,data)
  assert.equal(verifyReceipt(run,dir),'map-data/title')
  const receipt=(name,size=11)=>{
    const bytes=json({...trace,feature:'soundwalk',effects:{download:{...trace.effects.download,name,size}}})
    put('report.json',bytes)
    put('receipt.json',json({report:digest(bytes)}))
    return verifyReceipt(run,dir)
  }
  put('路线 3.csv','valid bytes')
  assert.equal(receipt('路线 3.csv'),'soundwalk/title')
  assert.throws(()=>receipt('路线 3.csv',12))
  for(const name of ['../x','sub/asset.png','/a.jpg','report.json','01-ready.png','02-downloaded.aria.txt']){
    assert.throws(()=>receipt(name),/Unsafe|Reserved/)
  }
  put('report.json',original['report.json'])
  put('receipt.json',original['receipt.json'])
  for(const [file,data] of Object.entries(original)){
    put(file,'altered')
    assert.throws(()=>verifyReceipt(run,dir))
    put(file,data)
  }
  assert.throws(()=>verifyReceipt({...run,build:{id:'stale'}},dir))
  assert.throws(()=>verifyReceipt({...run,url:'http://127.0.0.1:4989/'},dir))

  const doctor={id:run.id,build:run.build.id,source:run.source,city,errors:[],ready:{url:run.url,button:'Play'}}
  const probe=join(base,'drives',attempt+'.'+city+'.json')
  writeFileSync(probe,json(doctor))
  const plan={session:run.id,source:run.source,build:run.build.id,attempt,completed:true,
    doctors:[{city,sha256:digest(json(doctor))}],entries:[{name:'map-data',id:'title',city,locale:'en'}]}
  const save=fields=>writeFileSync(join(base,'drives',attempt+'.json'),json({...plan,...fields}))
  save()
  assert.deepEqual(reviewDrive(run,base,['map-data/title']),['map-data/title'])
  assert.throws(()=>reviewDrive(run,base,['map-data/title','map-data/atlas']),/Missing expected entries map-data\/atlas/)
  save({entries:[{...plan.entries[0],locale:'zh-TW'}]})
  assert.throws(()=>reviewDrive(run,base),/Unexpected proof language/)
  save()
  const mixed=json({...trace,identity:{language:'zh-CN'}})
  put('report.json',mixed)
  put('receipt.json',json({report:digest(mixed)}))
  assert.throws(()=>reviewDrive(run,base),/Unexpected launch language/)
  put('report.json',original['report.json'])
  put('receipt.json',original['receipt.json'])
  save({completed:false})
  assert.throws(()=>reviewDrive(run,base),/Incomplete/)
  save({entries:[...plan.entries,{name:'map-data',id:'atlas',city}]})
  assert.throws(()=>reviewDrive(run,base),/Missing receipt for map-data\/atlas/)
  save()
  writeFileSync(probe,'changed')
  assert.throws(()=>reviewDrive(run,base),/Changed Doctor/)
  writeFileSync(probe,json(doctor))
  put('report.json','{}')
  assert.throws(()=>reviewDrive(run,base),/Changed trace/)
})
