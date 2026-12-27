import test from 'node:test'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtempSync,rmSync,writeFileSync,readFileSync,truncateSync} from 'node:fs'
import {notices} from '../../tools/build/notices.mjs'
import {stage,site,limit,digest} from '../../tools/build/site.mjs'
import {inventory,checkRelease} from '../../tools/build/check.mjs'

function tmp(t) {
  const root = mkdtempSync(join(tmpdir(),'citypatch-release-test-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return root
}

function sample(target,{mode='production',body='export {}',hash=digest('abc'),terms=notices}={}) {
  return stage(target, async directory=>{
    const out = site(directory,mode,'test')
    const script = out.asset('test.js',body)
    const grid = out.asset('survey.gz','grid')
    const part = out.asset('survey-01.bin','abc')
    out.put('survey.html','<a href="/'+part+'" download="survey-01.bin"></a><code>'+hash+'</code>')
    out.page('coast','index.html','<meta name="citypatch-city" content="coast">'+
      '<script type="application/json" id="city-pack">'+JSON.stringify({
        city:{id:'coast',preset:'survey'},map:{spawn:{name:'Beach'}},
        survey:{url:'/'+grid,sha256:digest('grid')},
        archive:{name:'Test.zip',path:'survey.html',size:3,sha256:hash,parts:[{url:part,size:3,sha256:hash}]},
        cities:[{id:'coast',url:'/',status:'playable'}],notices:terms,placements:[],privateMode:false
      })+'</script>'+
      '<script type="module" src="/'+script+'"></script>openstreetmap.org/copyright '+
      'opendatacommons.org/licenses/odbl <a data-map-archive href="/survey.html">Map</a>')
    out.finish()
  })
}

test('never publish QA, a stale script, unrelated files, altered bytes or a broken survey', async t=>{
  const target = join(tmp(t),'site')
  await sample(target,{mode:'simulation'})
  assert.throws(()=>checkRelease(target),/simulation/)
  for(const terms of ['',notices.slice(0,-100)]){
    await sample(target,{terms})
    assert.throws(()=>checkRelease(target),/Runtime notices are incomplete on coast/)
  }
  await sample(target,{body:'window.qa={}'})
  assert.throws(()=>checkRelease(target),/Debug/)
  await sample(target,{body:'fetch("/_studio.json")'})
  assert.throws(()=>checkRelease(target),/Debug/)
  await sample(target,{body:'import "/assets/missing.js"'})
  assert.throws(()=>checkRelease(target),/Unknown asset/)
  await sample(target,{hash:digest('ab')})
  assert.throws(()=>checkRelease(target),/reassembly/)
  await sample(target)
  const first = checkRelease(target)
  await assert.rejects(stage(target, async()=>{throw Error('interrupted')}),/interrupted/)
  assert.equal(checkRelease(target).id,first.id)
  writeFileSync(join(target,first.maps.coast.parts[0]),'bad')
  assert.throws(()=>checkRelease(target),/Changed bytes/)
  await sample(target)
  assert.equal(checkRelease(target).id,first.id)
  writeFileSync(join(target,'private.txt'),'scratch')
  assert.throws(()=>checkRelease(target),/Unexpected/)
  await assert.rejects(sample(target),/Unmanaged/)
  assert.equal(readFileSync(join(target,'private.txt'),'utf8'),'scratch')
})

test('reject a single oversized static asset even if the network compresses it', t=>{
  const root = tmp(t)
  const file = join(root,'too-large.js')
  writeFileSync(file,'')
  truncateSync(file,limit+1)
  assert.throws(()=>inventory(root),/oversized/)
})
