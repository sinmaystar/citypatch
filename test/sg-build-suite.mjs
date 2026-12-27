// Run one geometry builder per process to exercise its own startup order
// and keep the peak memory bounded when running on the full city snapshot.
import {spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync,renameSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const report=new URL('sg-build-output/resort/inspection.json',import.meta.url)
const suites=[
 ['basin'],['resort'],['garden'],['wheel'],['helix'],['square'],['island'],['book-stairs'],
 ['finance','--full'],['finance','--full','--beach'],
 ['jewel'],['escalator'],['passages'],['crowd','--steps','1060','--passing','--strict'],
 ['skytrain'],['hotel'],['curb'],['crown'],
 ['airside'],['check','--full']
]
const selected=new Set(process.argv.slice(2))
for(const token of selected){
 if(!suites.some(([name])=>name===token))throw Error('Unknown architecture suite '+token)
}
const checks=[]
for(const [suite,...options] of suites){
 if(selected.size&&!selected.has(suite))continue
 const args=[`test/sg-build-${suite}.mjs`,...options]
 const result=spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024})
 const status=result.status===0?'passed':'failed'
 const output=result.stdout?.trimEnd()||''
 const error=result.error?.message||result.stderr?.trimEnd()||''
 checks.push({args,status,output,error})
 console.log(status,args.join(' '),output.split('\n').at(-1))
 if(status!=='passed')console.error(error.slice(-600))
}
if(selected.size===0){
 mkdirSync(new URL('./',report),{recursive:true})
 const temp=new URL('inspection-'+process.pid+'.tmp',report)
 writeFileSync(temp,JSON.stringify({checks},null,2)+'\n')
 renameSync(temp,report)
}
if(checks.some(q=>q.status!=='passed'))process.exitCode=1
else console.log(checks.length,'geometry and gameplay checks passed')

