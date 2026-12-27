// Fast-forward simulations only. Never use the QA interface for player proof.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {serve} from '../serve.mjs'

async function run(args,env) {
  const proc=spawn(process.execPath,args,{env:{...process.env,LANG:'zh_CN.UTF-8',LC_ALL:'zh_CN.UTF-8',...env},stdio:'inherit'})
  const stop=()=>proc.kill('SIGTERM')
  process.once('SIGINT',stop)
  process.once('SIGTERM',stop)
  try {
    const [code]=await once(proc,'exit')
    return code??1
  } finally {
    process.off('SIGINT',stop)
    process.off('SIGTERM',stop)
  }
}

export async function simulation(name,args=[]){
  if(!/^sg-[a-z0-9-]+$/.test(name)||name==='sg-build-field')throw Error('Expected a simulation such as sg-passport')
  const path='test/'+name+'.mjs'
  const script=await readFile(path,'utf8')
  if(!/from '\.\/(game-url|support\/capture|sg-build-field)\.mjs'/.test(script)){
    throw Error(path+' is not a standalone simulation bound to SG_URL')
  }
  const mode=name==='sg-cars-play'?args[3]??'':''
  const flags=[]
  if(mode.includes('debug'))flags.push('--uniform-check')
  if(mode.includes('study'))flags.push('--study')
  return {path,flags}
}

export async function runSimulation(name,args){
  const {path,flags}=await simulation(name,args)
  const directory=await mkdtemp(join(tmpdir(),'citypatch-simulation-'))
  let app
  try {
    const build=await run(['build.mjs','--web','--test',...flags],{CITYPATCH_BUILD_DIR:directory,CITYPATCH_CITIES:'singapore'})
    if(build)throw new Error('QA build failed')
    app=await serve({directory})
    console.log('Simulation only · '+app.url)
    return await run([path,...args],{
      SG_URL:app.url, SG_PASSPORT_OUT:resolve('test/output/sg-passport')
    })
  } finally {
    await app?.close()
    await rm(directory,{recursive:true,force:true})
  }
}

if(import.meta.main)process.exitCode=await runSimulation(process.argv[2],process.argv.slice(3))
