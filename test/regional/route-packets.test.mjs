import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {gunzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {routePackets} from '../../cities/singapore/route-packets.mjs'
import {travelTable} from '../../cities/singapore/travel/guidance.js'

test('the web route tables recover on retry and preserve every directed cost and path',async t=>{
  const root='cities/singapore'
  const table=name=>JSON.parse(readFileSync(root+'/art/sg-street-markings/'+name+'.json'))
  const {signature,size,count}=table('pivots')
  const graph={signature,joints:{size},sg:{ways:{length:count}}}
  const {outputFiles}=await build({
    stdin:{contents:`
      export {travelTable,readyDistances} from './cities/singapore/travel/guidance.js'
      export {readyFootpaths} from './cities/singapore/world/footpath.js'
    `,resolveDir:process.cwd()},
    plugins:[routePackets()],bundle:true,format:'esm',outdir:'test/output/routes',write:false
  })
  const entry=outputFiles.find(file=>file.path.endsWith('.js'))
  const web=await import('data:text/javascript;base64,'+Buffer.from(entry.contents).toString('base64'))
  const requests=[]
  t.mock.method(globalThis,'fetch',async url=>{
    requests.push(url)
    if(requests.length===1)return new Response(null,{status:503})
    const file=outputFiles.find(f=>f.path.endsWith(url.slice(1)))
    return new Response(file.contents)
  })
  await assert.rejects(web.readyDistances(),/request failed/)
  await Promise.all([web.readyDistances(),web.readyFootpaths()])
  assert.deepEqual(web.travelTable(graph),travelTable(graph))
  assert.equal(web.travelTable({...graph,signature:0}),null)
  const foot=outputFiles.find(f=>f.path.includes('/foot-'))
  assert.deepEqual(gunzipSync(foot.contents),gunzipSync(Buffer.from(table('foot').bytes,'base64')))
  await Promise.all([web.readyDistances(),web.readyFootpaths()])
  assert.equal(requests.length,3)
})
