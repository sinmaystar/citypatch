import assert from 'node:assert/strict'
import {mkdirSync,lstatSync,readFileSync,readdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {languages} from '../../src/engine/locale.js'
import {digest,json} from '../build/site.mjs'
import {identify,folder,fresh,retired,write} from './session.mjs'

export function verifyReceipt(run,dir,expected){
  const bytes=readFileSync(join(dir,'report.json'))
  assert.equal(digest(bytes),JSON.parse(readFileSync(join(dir,'receipt.json'))).report,'Changed trace in '+dir)
  const item=JSON.parse(bytes)
  assert(item.run===run.id&&item.build===run.build.id&&item.pass,dir+' failed or belongs to another build')
  assert.deepEqual(item.source,run.source)
  assert.deepEqual(item.errors,[])
  if(expected){
    const {attempt,city,name,id,locale}=expected
    assert(languages.includes(locale),'Missing or invalid language in drive')
    assert.equal(item.locale,locale,'Unexpected proof language')
    assert.equal(item.identity?.language,locale,'Unexpected launch language')
    assert.deepEqual([item.attempt,item.city,item.feature,item.entry],[attempt,city,name,id],'Unexpected proof entry')
  }
  assert(item.frames.length>=2 && item.frames.at(-1).after>=2 && item.actions.some(a=>a.completed),'Missing proof of a real action')
  let previous=0
  for(const [index,frame] of item.frames.entries()){
    assert.match(frame.name,/^\d{2,}-[a-z0-9-]+$/)
    assert.equal(Number(frame.name.split('-')[0]),index+1)
    assert(frame.after>=previous&&frame.after<=item.actions.length,'Frame outside action trace')
    assert.equal(new URL(frame.url).origin,new URL(run.url).origin,'Frame from a different origin')
    previous=frame.after
    const prefix=join(dir,frame.name)
    assert.equal(digest(readFileSync(prefix+'.png')),frame.sha256,'Changed screenshot '+prefix)
    const text=readFileSync(prefix+'.aria.txt')
    assert(text.toString().trim(),'Empty ARIA snapshot')
    assert.equal(digest(text),frame.ariaSha256,'Changed ARIA snapshot '+prefix)
  }
  for(const frame of item.effects.motion?.frames??[]){
    assert.match(frame.name,/^\d{4}\.png$/)
    assert.equal(digest(readFileSync(join(dir,'motion',frame.name))),frame.sha256)
  }
  if(item.effects.download){
    const {name,size,sha256}=item.effects.download
    assert.match(name,/^[\p{L}\p{N}][\p{L}\p{N} _.-]{0,148}\.[A-Za-z0-9]{1,12}$/u,'Unsafe download name')
    assert(!/^(?:report\.json|receipt\.json|\d{2,}-.*\.(?:png|aria\.txt))$/i.test(name),'Reserved proof filename')
    const file=join(dir,name)
    assert(lstatSync(file).isFile(),'Expected a regular download file')
    const data=readFileSync(file)
    assert(data.length>0,'Empty download')
    if(size!==undefined)assert.equal(data.length,size)
    assert.equal(digest(data),sha256)
  }
  return item.feature+'/'+item.entry
}

// A receipt proves one entry. The drive record states the complete intent
// before the first browser opens. A killed or partial run cannot silently
// shrink its claim to whatever files happen to be left.
export function planDrive(run,cases){
  const attempt=fresh()
  const dir=join(folder(run.id),'drives')
  mkdirSync(dir,{recursive:true})
  const path=join(dir,attempt+'.json')
  const plan={attempt,session:run.id,build:run.build.id,source:run.source,completed:false,
    entries:cases.map(({name,id,city,locale='zh-CN'})=>({name,id,city,locale})),doctors:[]}
  write(path,plan)
  return {
    attempt,
    doctor(check){
      const other=join(folder(run.id),'doctor-'+check.city+'.json')
      write(other,check)
      plan.doctors.push({city:check.city,sha256:digest(json(check))})
      write(join(dir,attempt+'.'+check.city+'.json'),check)
      write(path,plan)
    },
    async complete(){
      // Recheck ownership, release and source after the last browser closes.
      // A developer may have edited files in parallel with this long run.
      await identify(run.id)
      plan.completed=true
      write(path,plan)
    }
  }
}

function readPlan(run,base,file){
  const dir=join(base,'drives')
  const plan=JSON.parse(readFileSync(join(dir,file)))
  const {attempt}=plan
  assert.equal(attempt+'.json',file)
  assert(plan.session===run.id&&plan.build===run.build.id&&plan.completed,'Incomplete or mismatched drive '+attempt)
  assert.deepEqual(plan.source,run.source)
  assert(plan.entries.length>0,'Empty drive')
  const cities=new Set(plan.entries.map(entry=>entry.city))
  assert.deepEqual(plan.doctors.map(p=>p.city),[...cities],'Missing Doctor for a starting city')
  for(const {city,sha256} of plan.doctors){
    assert.match(city,/^[a-z0-9-]+$/)
    const bytes=readFileSync(join(dir,attempt+'.'+city+'.json'))
    assert.equal(digest(bytes),sha256,'Changed Doctor for '+city)
    const probe=JSON.parse(bytes)
    assert.deepEqual([probe.id,probe.build,probe.source,probe.city,probe.errors],[run.id,run.build.id,run.source,city,[]])
    assert(probe.ready.button&&new URL(probe.ready.url).origin===new URL(run.url).origin,'Missing readiness proof')
  }
  return plan.entries.map(entry=>{
    const {name,id}=entry
    for(const text of [name,id])assert.match(text,/^[a-z0-9-]+$/)
    const path=join(base,'proof',name,id+'-'+attempt)
    assert(existsSync(join(path,'receipt.json')),'Missing receipt for '+name+'/'+id)
    return verifyReceipt(run,path,{...entry,attempt})
  })
}

export function reviewDrive(run,base,expected=[]){
  const attempts=readdirSync(join(base,'drives')).filter(s=>/^\d{14}-[a-f\d]{8}\.json$/.test(s))
  assert(attempts.length>0,'No drive records')
  const coverage=attempts.sort().flatMap(file=>readPlan(run,base,file))
  const receipts=readdirSync(join(base,'proof'),{recursive:true}).filter(f=>f.endsWith('report.json'))
  assert.equal(coverage.length,receipts.length,'Unaccounted proof, check interrupted drives')
  const missing=expected.filter(key=>!coverage.includes(key))
  assert(!missing.length,'Missing expected entries '+missing.join(', '))
  return coverage
}

export function evidenceCheck(id,expected=[]){
  const run=retired(id)
  const base=folder(id)
  assert.equal(run.proofVersion,2,'These receipts predate drive records. Review them using the original revision.')
  const coverage=reviewDrive(run,base,expected)
  console.log('RETAINED',id,coverage.join(', '),join(base,'proof'))
  return coverage
}
