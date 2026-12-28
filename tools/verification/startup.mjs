import assert from 'node:assert/strict'

export function checkStartup(city,sample){
  // Cold localhost profile, all files served verbatim. Do not impose a
  // throughput or wall-time threshold on software or shared CI machines.
  assert(sample.body>0&&sample.bytes>0&&sample.resources>0,'Missing browser timing entries')
  assert.deepEqual(sample.duplicates,[],city+' repeated a cold asset request: '+sample.duplicates)
  assert.equal(sample.survey,0,'The map source download must be opt-in')
  const limit=city==='singapore'?80:120
  assert(sample.bytes<=limit*1024*1024,city+' cold start exceeded '+limit+' MiB ('+sample.bytes+' bytes)')
  return sample
}

export async function measureStartup(page,city){
  const sample=await page.evaluate(()=>{
    const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
      .filter(e=>e.name.startsWith(location.origin+'/'))
    const seen=new Set(),duplicates=[]
    for(const entry of entries){
      const path=new URL(entry.name).pathname
      if(!path.startsWith('/assets/'))continue
      if(seen.has(path))duplicates.push(path)
      seen.add(path)
    }
    return {
      duplicates,
      elapsedMs:Math.round(performance.now()),
      firstPaintMs:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime??0),
      resources:entries.length,
      bytes:entries.reduce((s,e)=>s+e.transferSize,0),
      body:entries.reduce((s,e)=>s+e.encodedBodySize,0),
      survey:entries.filter(e=>/-survey-\d+\.bin$/.test(e.name)).length
    }
  })
  return checkStartup(city,sample)
}
