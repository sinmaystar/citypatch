// Each world has a bounded queue. A map jump can promote an existing request
// without duplicating it. The byte limit is for the reusable, off-screen cache.
// Models needed by the current view or by an explicit arrival stay resident.
export function placeAssets(load,{parallel=3,cacheBytes=64*1024*1024,now=()=>performance.now()}={}){
  const ready=new Map(),pending=new Map(),queued=[],retryAt=new Map()
  let wanted=new Set(),destination=new Set(),running=0

  function drain(){
    while(running<parallel&&queued.length){
      const job=queued.shift(),{id}=job
      if(!job.priority&&!wanted.has(id)){
        pending.delete(id)
        job.resolve()
        continue
      }
      running++
      Promise.resolve().then(()=>load(id)).then(value=>{
        retryAt.delete(id)
        ready.set(id,value)
        pending.delete(id)
        job.resolve()
      },err=>{
        retryAt.set(id,now()+15000)
        pending.delete(id)
        job.reject(err)
      }).finally(()=>{running--;drain()})
    }
  }

  function request(id,priority){
    let job=pending.get(id)
    if(!job){
      job={id,priority:false}
      job.promise=new Promise((resolve,reject)=>{job.resolve=resolve;job.reject=reject})
      pending.set(id,job)
      queued.push(job)
    }
    if(priority&&!job.priority){
      job.priority=true
      queued.sort((a,b)=>Number(b.priority)-Number(a.priority))
    }
    drain()
    return job.promise
  }

  function prepare(ids){
    destination=new Set(ids)
    const jobs=[]
    for(const id of destination)if(!ready.has(id))jobs.push(request(id,true))
    return jobs.length?Promise.all(jobs):null
  }

  function watch(ids){
    wanted=new Set(ids)
    for(const id of wanted){
      if(ready.has(id)){
        const asset=ready.get(id)
        ready.delete(id)
        ready.set(id,asset)
      }else if(!pending.has(id)&&!(retryAt.get(id)>now())){
        // An automatic prefetch failure must not interrupt another journey.
        // The atlas bypasses this cooldown and reports explicit failures.
        request(id,false).catch(()=>{})
      }
    }
    let spare=0
    for(const [id,asset] of [...ready].reverse()){
      if(wanted.has(id)||destination.has(id))continue
      spare+=asset.bytes
      if(spare>cacheBytes){
        spare-=asset.bytes
        ready.delete(id)
        asset.dispose()
      }
    }
  }

  return {prepare,watch,has:id=>ready.has(id),
    failed:id=>retryAt.has(id),cancel(){destination.clear()}}
}
