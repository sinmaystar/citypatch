import assert from 'node:assert/strict'

// A GitHub-hosted runner may rasterize the whole city on its CPU. Keep the
// 150-minute job boundary independent of how many languages or profiles
// a contributor adds. An individual journey always stays on one runner.
export function journeyMatrix(features){
  const jobs=[]
  const size=3
  const valid=/^[a-z0-9][a-z0-9-]*$/
  for(const [name,group] of Object.entries(features)){
    const entries=Object.keys(group.entries)
    assert(valid.test(name)&&entries.length,'Invalid or empty feature '+name)
    for(const id of entries)assert(valid.test(id),'Invalid journey '+name+'/'+id)
    const batches=Math.ceil(entries.length/size)
    for(let index=0;index<batches;index++){
      const batch=entries.slice(index*size,(index+1)*size)
      jobs.push({
        feature:batches===1?name:name+'.'+(index+1)+'-of-'+batches,
        entries:batch.map(id=>name+'/'+id)
      })
    }
  }
  assert(jobs.length>0&&jobs.length<=256,'Expected 1–256 player jobs, got '+jobs.length)
  return jobs
}

if(import.meta.main){
  const {features}=await import('./features.mjs')
  console.log('features='+JSON.stringify(journeyMatrix(features)))
}
