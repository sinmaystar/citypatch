import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp, writeFile, mkdir, rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {site} from '../../tools/build/site.mjs'
import {serve} from '../../serve.mjs'
import {gameURL} from '../game-url.mjs'

test('a simulation never guesses a port or opens a remote game', () => {
  const prev = process.env.SG_URL
  try {
    delete process.env.SG_URL
    assert.throws(gameURL, /npm run simulate/)
    process.env.SG_URL = 'https://example.org'
    assert.throws(gameURL, /local/)
    process.env.SG_URL = 'http://127.0.0.1:18231/'
    assert.equal(gameURL(),process.env.SG_URL)
  } finally {
    if (prev === undefined) delete process.env.SG_URL
    else process.env.SG_URL = prev
  }
})

test('per-worktree servers have distinct ownership, bounded assets and independent cleanup',async t => {
  const directory = await mkdtemp(join(tmpdir(),'citypatch-server-test-'))
  t.after(()=>rm(directory,{recursive:true,force:true}))
  await mkdir(join(directory,'assets'))
  await writeFile(join(directory,'index.html'),'Game')
  await writeFile(join(directory,'manifest.json'),'{"assets/live.js":4}')
  await assert.rejects(serve({directory}),/release[.]json/)
  const app=site(directory,'production','test')
  app.page('port','index.html','Game')
  app.page('hill','hill/index.html','Hill')
  app.put('assets/live.js','1234')
  app.finish()
  await writeFile(join(directory,'assets/stale.js'),'old')
  const open = async id => {
    const server = await serve({directory,headers:{'X-Instance':id}})
    t.after(server.close)
    return server
  }
  const one = await open('one'), two = await open('two')
  assert.notEqual(one.url,two.url)
  const home = await fetch(one.url)
  assert.equal(home.headers.get('x-instance'),'one')
  assert.equal(await home.text(),'Game')
  assert.equal(await (await fetch(one.url+'hill/')).text(),'Hill')
  for(const path of ['.env','.git/config','assets/stale.js','assets/%2e%2e%2f.env']) {
    assert.equal((await fetch(one.url+path)).status,404,path)
  }
  const partial = await fetch(one.url+'assets/live.js',{headers:{Range:'bytes=1-2'}})
  assert.equal(partial.status,206)
  assert.equal(await partial.text(),'23')
  await one.close()
  await assert.rejects(fetch(one.url))
  assert.equal((await fetch(two.url)).headers.get('x-instance'),'two')
})

test('preview rejects unknown channels and mismatched asset inventories',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'citypatch-channel-'))
  t.after(()=>rm(directory,{recursive:true,force:true}))
  const publish=channel=>{
    const app=site(directory,channel,'test')
    app.page('garden','index.html','Garden')
    app.finish()
  }
  publish('untracked')
  await assert.rejects(serve({directory}),/Unknown release channel/)
  publish('production')
  await writeFile(join(directory,'manifest.json'),'{"assets/stale.js":5}')
  await assert.rejects(serve({directory}),/Stale asset manifest/)
})
