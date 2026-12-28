import assert from 'node:assert/strict'

export function checkStartup(city,sample){
  // Cold localhost profile, all files served verbatim. Do not impose a
  // throughput or wall-time threshold on software or shared CI machines.
  assert(sample.body>0&&sample.bytes>0&&sample.resources>0,'Missing browser timing entries')
  assert.deepEqual(sample.duplicates,[],city+' repeated a cold asset request: '+sample.duplicates)
  assert.equal(sample.survey,0,'The map source download must be opt-in')
  assert(sample.bytes<=120*1024*1024,city+' cold start exceeded 120 MiB ('+sample.bytes+' bytes)')
  if(sample.covers?.length){
    const selected=sample.covers.filter(c=>c.selected)
    assert.equal(selected.length,1,city+' must select one title cover')
    for(const cover of sample.covers){
      assert.equal(cover.requests,Number(cover.selected),city+' unexpected title cover requests for '+cover.path)
    }
  }
  return sample
}

export async function measureStartup(page,city){
  const sample=await page.evaluate(()=>{
    const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
      .filter(e=>e.name.startsWith(location.origin+'/'))
    const seen=new Set(),duplicates=[]
    for(const entry of entries){
      const path=new URL(entry.name).pathname
      if(!/^\/assets\/[a-f0-9]{16}-/.test(path))continue
      if(seen.has(path))duplicates.push(path)
      seen.add(path)
    }
    const covers=[...document.querySelectorAll('link[data-title-cover]')].map(link=>({
      path:new URL(link.href).pathname,
      selected:matchMedia(link.media).matches,
      requests:entries.filter(e=>e.name===link.href).length
    }))
    return {
      covers,duplicates,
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
